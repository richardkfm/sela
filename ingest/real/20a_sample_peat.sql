-- Step 20a: sample the Land's peat map onto the region's cells, for
-- peat-climate-ipcc2013-v2 and the restore option peat_rewetting
-- (docs/domain/scoring-criteria.md §4.1, §4.7).
-- Invoke with: psql "$DATABASE_URL" -v pilot_region='sachsen-14'
--                -v peat_source='thuenen-kulisse-orgboeden' -f 20a_sample_peat.sql
--
-- Reads staging.peat_soil(code, geom), which 15_moorkarte.sh (Brandenburg) or
-- 15b_moorkulisse.sh (Sachsen) loaded, and writes staging.raw_sample rows.
-- Idempotent via ON CONFLICT.
--
--   peat_share                     every cell  share covered by a soil class with a peat body
--   peat_organic_unassessed_share  every cell  share covered by organic-rich or unclassified soil the method does not cover
--   peat_bog_share                 every cell  share on raised bog, only where the map tells it apart (Sachsen, S3)
--
-- Neither map has overlapping polygons (LBGR abstract: "überschneidungsfreie
-- Karte"; Thünen: checked for Sachsen, evidence/2026-12-22-sachsen-nature), so
-- intersected areas are summed without a union.

\set ON_ERROR_STOP on

CREATE TEMP TABLE cells AS
SELECT id, geom, ST_Area(geom) AS area
FROM spatial_unit
WHERE pilot_region = :'pilot_region' AND kind = 'hex_grid';
CREATE INDEX ON cells USING gist (geom);
ANALYZE cells;

-- lbgr-bb-moorbodenkarte: a peat body is KV1–3, HN1–3, or a covered class whose
-- lower layer is KV ("\" and "/" separate cover and lower layer in the LBGR
-- codes). Moorgley (GH), Anmoorgley (GM) and the publisher's "unknown" are
-- organic-rich or unclassified and not modelled. Gleye (GG) and mineral soils
-- (YK,GG) are neither. The map does not tell raised bog apart.
--
-- thuenen-kulisse-orgboeden (decision-memo-sachsen-nature.md S2, S3): fen (NH)
-- and covered fen (DK_*_NH) are peat bodies; raised bog (HH) is one too, but
-- nutrient-poor, so it is kept apart; Moorfolgeboden (MF: Moorgley, Anmoorgley)
-- is not assessed. The map holds organic soils only.
DROP TABLE IF EXISTS staging.peat_soil_sub;
CREATE TABLE staging.peat_soil_sub AS
SELECT kind, ST_Subdivide(geom, 128) AS geom
FROM (
  SELECT geom, code,
         CASE :'peat_source'
           WHEN 'lbgr-bb-moorbodenkarte' THEN
             CASE
               WHEN code ~ '^(KV[123]|HN[123])$' OR code ~ '[\\/]KV[123]$' THEN 'peat'
               WHEN code ~ '(^|[\\/])(GH|GM)$' OR code = 'unknown' THEN 'organic_unassessed'
               ELSE 'mineral'
             END
           WHEN 'thuenen-kulisse-orgboeden' THEN
             CASE
               WHEN code IN ('NH', 'DK_FL_NH', 'DK_MA_NH') THEN 'peat'
               WHEN code = 'HH' THEN 'bog'
               WHEN code = 'MF' THEN 'organic_unassessed'
             END
         END AS kind
  FROM staging.peat_soil
) classed;

-- A source or class the rules above do not name stops the run: read as mineral
-- soil it would tell the public there is no peat.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM staging.peat_soil_sub WHERE kind IS NULL) THEN
    RAISE EXCEPTION 'staging.peat_soil holds a class 20a_sample_peat.sql does not map for this source';
  END IF;
END $$;
ALTER TABLE staging.peat_soil_sub ALTER COLUMN kind SET NOT NULL;
CREATE INDEX ON staging.peat_soil_sub USING gist (geom);
ANALYZE staging.peat_soil_sub;

CREATE TEMP TABLE soil_share AS
SELECT c.id,
       coalesce(sum(ST_Area(ST_Intersection(c.geom, s.geom))) FILTER (WHERE s.kind = 'peat'), 0) / c.area AS peat,
       coalesce(sum(ST_Area(ST_Intersection(c.geom, s.geom))) FILTER (WHERE s.kind = 'organic_unassessed'), 0) / c.area AS organic,
       coalesce(sum(ST_Area(ST_Intersection(c.geom, s.geom))) FILTER (WHERE s.kind = 'bog'), 0) / c.area AS bog
FROM cells c
LEFT JOIN staging.peat_soil_sub s ON ST_Intersects(c.geom, s.geom) AND s.kind <> 'mineral'
GROUP BY c.id, c.area;

INSERT INTO staging.raw_sample (spatial_unit_id, criterion_id, source_id, raw_value, unit)
SELECT id, k.criterion, :'peat_source', least(k.share, 1), 'Flächenanteil'
FROM soil_share
CROSS JOIN LATERAL (VALUES ('peat_share', peat), ('peat_organic_unassessed_share', organic), ('peat_bog_share', bog)) AS k(criterion, share)
WHERE k.criterion <> 'peat_bog_share' OR :'peat_source' = 'thuenen-kulisse-orgboeden'
ON CONFLICT (spatial_unit_id, criterion_id) DO UPDATE
  SET raw_value = EXCLUDED.raw_value, unit = EXCLUDED.unit, source_id = EXCLUDED.source_id;
