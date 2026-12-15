-- Step 20e (Phase C4, docs/domain/decision-memo-restore.md R1–R3, built on the
-- owner's instruction of 2026-12-14): the restore options' facts and the forest
-- share Waldumbau reads, onto the region's cells. Staged by
-- 18d_restore_context_sources.sh; a source that was not staged is skipped, and
-- what it would have written stays NULL, never zero.
-- Invoke with: psql "$DATABASE_URL" -v pilot_region='uckermark-12073' -f 20e_sample_restore_context.sql
--
-- Writes staging.raw_sample rows; 21_write_values.sql turns them into
-- criterion_value rows with their confidence.
--
--   moor_bfap_naturalness   cells with a valid INAT polygon  the class (1–5) covering the most
--                           of the cell; ties go to the lower class (as 20d). -999 is no class.
--   moor_bfap_carbon_class  idem for ICPL (1–5)
--   erosion_water_class     cells where valid samples of the 10 m grid cover at least half the
--   erosion_wind_class      cell: the most frequent level (water 0–6, wind 0–5); ties go to the
--                           lower level. NoData (-9999, outside farmland) and the wind value 15,
--                           which no legend explains, are not levels.
--   forest_lfb_share        every cell  share inside any LFB forest area

\set ON_ERROR_STOP on
SET client_min_messages = warning;

SELECT to_regclass('staging.moor_bfap') IS NOT NULL AS has_bfap,
       to_regclass('staging.lfb_wald') IS NOT NULL AS has_lfb,
       to_regclass('staging.erosion_water') IS NOT NULL AS has_water,
       to_regclass('staging.erosion_wind') IS NOT NULL AS has_wind
\gset

CREATE TEMP TABLE cells AS
SELECT id, geom, ST_Area(geom) AS area, ST_Transform(geom, 25833) AS geom33
FROM spatial_unit
WHERE pilot_region = :'pilot_region' AND kind = 'hex_grid';
CREATE INDEX ON cells USING gist (geom);
CREATE INDEX ON cells USING gist (geom33);
ANALYZE cells;

\if :has_bfap
CREATE TEMP TABLE bfap_parts AS
SELECT inat, icpl, ST_Subdivide(geom, 128) AS geom FROM staging.moor_bfap WHERE geom IS NOT NULL;
CREATE INDEX ON bfap_parts USING gist (geom);
ANALYZE bfap_parts;

-- Moor_bfap_fl is free of overlaps (archive documentation: "Überlappungen sind
-- nicht zulässig"; checked for the Uckermark on 2026-12-14: summed = unioned area).
INSERT INTO staging.raw_sample (spatial_unit_id, criterion_id, source_id, raw_value, unit)
SELECT DISTINCT ON (id, criterion_id) id, criterion_id, 'lfu-bb-moor-bfap', class, unit
FROM (
  SELECT c.id, k.criterion_id, k.unit, k.class, sum(ST_Area(ST_Intersection(c.geom, p.geom))) AS a
  FROM cells c
  JOIN bfap_parts p ON ST_Intersects(c.geom, p.geom)
  CROSS JOIN LATERAL (VALUES ('moor_bfap_naturalness', 'LfU-Klasse INAT', p.inat),
                             ('moor_bfap_carbon_class', 'LfU-Klasse ICPL', p.icpl)) AS k (criterion_id, unit, class)
  WHERE k.class BETWEEN 1 AND 5
  GROUP BY c.id, k.criterion_id, k.unit, k.class
) s
WHERE a > 0
ORDER BY id, criterion_id, a DESC, class
ON CONFLICT (spatial_unit_id, criterion_id) DO UPDATE
  SET raw_value = EXCLUDED.raw_value, unit = EXCLUDED.unit, source_id = EXCLUDED.source_id;
\endif

\if :has_lfb
CREATE TEMP TABLE lfb_parts AS
SELECT ST_Subdivide(geom, 128) AS geom FROM staging.lfb_wald WHERE geom IS NOT NULL;
CREATE INDEX ON lfb_parts USING gist (geom);
ANALYZE lfb_parts;

INSERT INTO staging.raw_sample (spatial_unit_id, criterion_id, source_id, raw_value, unit)
SELECT c.id, 'forest_lfb_share', 'lfb-bb-waldflaechen',
       least(coalesce(ST_Area(ST_Intersection(c.geom, ST_Union(p.geom))) / c.area, 0), 1), 'Flächenanteil'
FROM cells c
LEFT JOIN lfb_parts p ON ST_Intersects(c.geom, p.geom)
GROUP BY c.id, c.geom, c.area
ON CONFLICT (spatial_unit_id, criterion_id) DO UPDATE
  SET raw_value = EXCLUDED.raw_value, unit = EXCLUDED.unit, source_id = EXCLUDED.source_id;
\endif

-- One erosion level per cell: the pixel counts of the clipped 10 m samples. A
-- cell's samples come to about area / 100; at least half must be a valid level.
\if :has_water
INSERT INTO staging.raw_sample (spatial_unit_id, criterion_id, source_id, raw_value, unit)
SELECT DISTINCT ON (id) id, 'erosion_water_class', 'lbgr-bb-erosion', level, 'LBGR-Stufe Wasser'
FROM (
  SELECT c.id, c.area, (vc).value AS level, sum((vc).count) AS n,
         sum(sum((vc).count)) OVER (PARTITION BY c.id) AS valid
  FROM cells c
  JOIN staging.erosion_water r ON ST_ConvexHull(r.rast) && c.geom33
  CROSS JOIN LATERAL ST_ValueCount(ST_Clip(r.rast, c.geom33), 1, true) AS vc
  WHERE (vc).value BETWEEN 0 AND 6
  GROUP BY c.id, c.area, (vc).value
) s
WHERE valid >= 0.5 * area / 100
ORDER BY id, n DESC, level
ON CONFLICT (spatial_unit_id, criterion_id) DO UPDATE
  SET raw_value = EXCLUDED.raw_value, unit = EXCLUDED.unit, source_id = EXCLUDED.source_id;
\endif

\if :has_wind
INSERT INTO staging.raw_sample (spatial_unit_id, criterion_id, source_id, raw_value, unit)
SELECT DISTINCT ON (id) id, 'erosion_wind_class', 'lbgr-bb-erosion', level, 'LBGR-Stufe Wind'
FROM (
  SELECT c.id, c.area, (vc).value AS level, sum((vc).count) AS n,
         sum(sum((vc).count)) OVER (PARTITION BY c.id) AS valid
  FROM cells c
  JOIN staging.erosion_wind r ON ST_ConvexHull(r.rast) && c.geom33
  CROSS JOIN LATERAL ST_ValueCount(ST_Clip(r.rast, c.geom33), 1, true) AS vc
  WHERE (vc).value BETWEEN 0 AND 5
  GROUP BY c.id, c.area, (vc).value
) s
WHERE valid >= 0.5 * area / 100
ORDER BY id, n DESC, level
ON CONFLICT (spatial_unit_id, criterion_id) DO UPDATE
  SET raw_value = EXCLUDED.raw_value, unit = EXCLUDED.unit, source_id = EXCLUDED.source_id;
\endif
