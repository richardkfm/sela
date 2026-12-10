-- Step 20c (Phase B, docs/domain/decision-memo-agripv.md, decided 2026-12-10):
-- the Brandenburg agricultural sources onto the region's cells. Staged by
-- 18b_agripv_sources.sh; a source that was not staged is skipped, and what it
-- would have written stays NULL ("noch nicht eingelesen"), never zero.
-- Invoke with: psql "$DATABASE_URL" -v pilot_region='uckermark-12073' -f 20c_sample_agripv.sql
--
-- Writes
--   staging.raw_sample   agripv_farmland — the class-deciding category (G3): the
--                        dominant Feldblock category where Feldblöcke of category
--                        AL, GL or DK cover at least half the cell — 1 Ackerland,
--                        2 Dauergrünland, 3 Dauerkultur — else 0
--   staging.agripv_farmland_dominant  the share behind that value, for its confidence (21)
--   field_block_overlap  every Feldblock per cell (G3, G6)
--   crop_overlap         every reported crop per cell (G4)
--   agripv_cell_fact     farmland / grassland / GLÖZ-2 Moor shares and the
--                        Bodenschätzung figures (G2, G5)
--
-- The DFBK, the GLÖZ-2 Kulisse and the ALKIS Bodenschätzung are each free of
-- overlaps within themselves; the Agrarantrag is not (cooperatives report the
-- same land twice, per the publisher's documentation), so crops are unioned per code.

\set ON_ERROR_STOP on
SET client_min_messages = warning;

SELECT to_regclass('staging.dfbk_fb') IS NOT NULL AS has_dfbk,
       to_regclass('staging.antrag_hnf') IS NOT NULL AS has_antrag,
       to_regclass('staging.gloez2_moor') IS NOT NULL AS has_moor,
       to_regclass('staging.alkis_bodenschaetzung') IS NOT NULL AS has_soil
\gset

CREATE TEMP TABLE cells AS
SELECT id, geom, ST_Area(geom) AS area
FROM spatial_unit
WHERE pilot_region = :'pilot_region' AND kind = 'hex_grid';
CREATE INDEX ON cells USING gist (geom);
ANALYZE cells;

CREATE TEMP TABLE fb_share (id uuid, fb_id text, category text, base text, ha double precision, year smallint, share double precision);
CREATE TEMP TABLE crop_share (id uuid, code text, name text, year smallint, share double precision);
CREATE TEMP TABLE moor_cell (id uuid PRIMARY KEY, share double precision);
CREATE TEMP TABLE soil_cell (id uuid PRIMARY KEY, mean double precision, zmin smallint, zmax smallint, covered double precision);

\if :has_dfbk
CREATE TEMP TABLE fb_parts AS
SELECT fb_id, hbn_kat, fl_brutto, fgue_jahr, ST_Subdivide(geom, 128) AS geom
FROM staging.dfbk_fb WHERE geom IS NOT NULL AND fb_id IS NOT NULL;
CREATE INDEX ON fb_parts USING gist (geom);
ANALYZE fb_parts;

INSERT INTO fb_share
SELECT s.id, s.fb_id, s.hbn_kat,
       CASE WHEN split_part(s.hbn_kat, '-', 1) IN ('AL', 'GL', 'DK') THEN split_part(s.hbn_kat, '-', 1) ELSE 'other' END,
       s.fl_brutto, s.fgue_jahr::smallint, least(s.share, 1)
FROM (
  SELECT c.id, p.fb_id, p.hbn_kat, p.fl_brutto, p.fgue_jahr,
         ST_Area(ST_Intersection(c.geom, ST_Union(p.geom))) / c.area AS share
  FROM cells c JOIN fb_parts p ON ST_Intersects(c.geom, p.geom)
  GROUP BY c.id, c.geom, c.area, p.fb_id, p.hbn_kat, p.fl_brutto, p.fgue_jahr
) s
WHERE s.share > 0;
\endif

\if :has_antrag
CREATE TEMP TABLE crop_parts AS
SELECT code, code_bez, antragjahr, ST_Subdivide(geom, 128) AS geom
FROM staging.antrag_hnf WHERE geom IS NOT NULL AND code IS NOT NULL;
CREATE INDEX ON crop_parts USING gist (geom);
ANALYZE crop_parts;

INSERT INTO crop_share
SELECT s.id, s.code, coalesce(nullif(trim(s.code_bez), ''), s.code), s.antragjahr::smallint, least(s.share, 1)
FROM (
  SELECT c.id, p.code, min(p.code_bez) AS code_bez, p.antragjahr,
         ST_Area(ST_Intersection(c.geom, ST_Union(p.geom))) / c.area AS share
  FROM cells c JOIN crop_parts p ON ST_Intersects(c.geom, p.geom)
  GROUP BY c.id, c.geom, c.area, p.code, p.antragjahr
) s
WHERE s.share > 0;
\endif

\if :has_moor
CREATE TEMP TABLE moor_parts AS
SELECT ST_Subdivide(geom, 128) AS geom FROM staging.gloez2_moor WHERE geom IS NOT NULL;
CREATE INDEX ON moor_parts USING gist (geom);
ANALYZE moor_parts;

INSERT INTO moor_cell
SELECT c.id, least(ST_Area(ST_Intersection(c.geom, ST_Union(p.geom))) / c.area, 1)
FROM cells c JOIN moor_parts p ON ST_Intersects(c.geom, p.geom)
GROUP BY c.id, c.geom, c.area;
\endif

\if :has_soil
CREATE TEMP TABLE soil_parts AS
SELECT acker_gruenlandzahl AS z, ST_Subdivide(geom, 128) AS geom
FROM staging.alkis_bodenschaetzung
WHERE acker_gruenlandzahl IS NOT NULL AND acker_gruenlandzahl > 0;
CREATE INDEX ON soil_parts USING gist (geom);
ANALYZE soil_parts;

-- Pieces under 1 m² are slivers of neighbouring polygons; they would set the
-- range without saying anything about the cell.
INSERT INTO soil_cell
SELECT id, sum(z * a) / sum(a), min(z), max(z), least(sum(a) / area, 1)
FROM (
  SELECT c.id, c.area, p.z, ST_Area(ST_Intersection(c.geom, p.geom)) AS a
  FROM cells c JOIN soil_parts p ON ST_Intersects(c.geom, p.geom)
) x
WHERE a >= 1
GROUP BY id, area;
\endif

BEGIN;
DELETE FROM field_block_overlap o USING spatial_unit su WHERE su.id = o.spatial_unit_id AND su.pilot_region = :'pilot_region';
DELETE FROM crop_overlap o USING spatial_unit su WHERE su.id = o.spatial_unit_id AND su.pilot_region = :'pilot_region';
DELETE FROM agripv_cell_fact o USING spatial_unit su WHERE su.id = o.spatial_unit_id AND su.pilot_region = :'pilot_region';
DELETE FROM staging.raw_sample r USING spatial_unit su
WHERE su.id = r.spatial_unit_id AND su.pilot_region = :'pilot_region' AND r.criterion_id = 'agripv_farmland';

INSERT INTO field_block_overlap (spatial_unit_id, field_block_id, category, field_block_ha, validity_year, share, source_id)
SELECT id, fb_id, category, coalesce(ha, 0), year, share, 'mleuv-bb-dfbk' FROM fb_share;

INSERT INTO crop_overlap (spatial_unit_id, crop_code, crop_name, application_year, share, source_id)
SELECT id, code, name, year, share, 'mleuv-bb-antragsdaten' FROM crop_share;

INSERT INTO agripv_cell_fact (
  spatial_unit_id, farmland_share, grassland_share, field_block_source, moor_share, moor_source,
  soil_quality_mean, soil_quality_min, soil_quality_max, soil_covered_share, soil_source)
SELECT c.id,
       CASE WHEN :'has_dfbk'::boolean THEN least(coalesce(fb.farmland, 0), 1) END,
       CASE WHEN :'has_dfbk'::boolean THEN least(coalesce(fb.grassland, 0), 1) END,
       CASE WHEN :'has_dfbk'::boolean THEN 'mleuv-bb-dfbk' END,
       CASE WHEN :'has_moor'::boolean THEN coalesce(m.share, 0) END,
       CASE WHEN :'has_moor'::boolean THEN 'mluk-bb-gloez2-moor' END,
       s.mean, s.zmin, s.zmax, s.covered,
       CASE WHEN s.id IS NOT NULL THEN 'lgb-bb-alkis-bodenschaetzung' END
FROM cells c
LEFT JOIN (
  SELECT id, sum(share) FILTER (WHERE base <> 'other') AS farmland, sum(share) FILTER (WHERE base = 'GL') AS grassland
  FROM fb_share GROUP BY id
) fb ON fb.id = c.id
LEFT JOIN moor_cell m ON m.id = c.id
LEFT JOIN soil_cell s ON s.id = c.id
WHERE :'has_dfbk'::boolean OR :'has_moor'::boolean OR s.id IS NOT NULL;

-- The class-deciding value (G3). Only where the Feldblockkataster was read:
-- without it Agri-PV keeps the PV land-cover class (lib/scoring/agripv-rules.ts).
DELETE FROM staging.agripv_farmland_dominant d USING spatial_unit su
WHERE su.id = d.spatial_unit_id AND su.pilot_region = :'pilot_region';
INSERT INTO staging.agripv_farmland_dominant
-- One pass over fb_share (a per-cell LATERAL scanned it once per cell).
WITH per_base AS (
  SELECT id, base, sum(share) AS share FROM fb_share WHERE base <> 'other' GROUP BY id, base
), ranked AS (
  SELECT id, base, share,
         sum(share) OVER (PARTITION BY id) AS farmland,
         row_number() OVER (PARTITION BY id ORDER BY share DESC, base) AS rn
  FROM per_base
)
SELECT c.id,
       CASE WHEN coalesce(r.farmland, 0) >= 0.5 THEN CASE r.base WHEN 'AL' THEN 1 WHEN 'GL' THEN 2 WHEN 'DK' THEN 3 END ELSE 0 END,
       -- confidence share: the dominant category's own share, or the non-farmland share for 0
       CASE WHEN coalesce(r.farmland, 0) >= 0.5 THEN least(r.share, 1) ELSE 1 - least(coalesce(r.farmland, 0), 1) END
FROM cells c
LEFT JOIN ranked r ON r.id = c.id AND r.rn = 1
WHERE :'has_dfbk'::boolean;

INSERT INTO staging.raw_sample (spatial_unit_id, criterion_id, source_id, raw_value, unit)
SELECT spatial_unit_id, 'agripv_farmland', 'mleuv-bb-dfbk', code, 'DFBK-Kategorie'
FROM staging.agripv_farmland_dominant
ON CONFLICT (spatial_unit_id, criterion_id) DO UPDATE
  SET raw_value = EXCLUDED.raw_value, unit = EXCLUDED.unit, source_id = EXCLUDED.source_id;
COMMIT;

SELECT count(*) AS cells,
       count(*) FILTER (WHERE farmland_share >= 0.5) AS farmland_cells,
       count(*) FILTER (WHERE moor_share >= 0.01) AS moor_cells,
       count(*) FILTER (WHERE soil_source IS NOT NULL) AS soil_cells,
       round(avg(soil_covered_share)::numeric, 3) AS mean_soil_cover
FROM agripv_cell_fact f JOIN spatial_unit su ON su.id = f.spatial_unit_id
WHERE su.pilot_region = :'pilot_region';
