-- Step 20d (Phase C2, docs/domain/decision-memo-restore-options.md K5–K7, W5,
-- decided 2026-12-14): the LfU floodplain datasets onto the region's cells.
-- Staged by 18c_floodplain_sources.sh; a source that was not staged is skipped,
-- and what it would have written stays NULL ("nicht geprüft"), never zero.
-- Invoke with: psql "$DATABASE_URL" -v pilot_region='uckermark-12073' -f 20d_sample_floodplain.sql
--
-- Writes staging.raw_sample rows; 21_write_values.sql turns them into
-- criterion_value rows with their confidence.
--
--   floodplain_uesg_share         every cell  share inside any festgesetztes Überschwemmungsgebiet;
--                                             the polygons of different rivers and the Polder
--                                             overlap, so they are unioned per cell (K7: Vorland,
--                                             HQ100 area and Flutungspolder alike)
--   floodplain_soil_share         every cell  share inside the NAT theme of the Böden in der Aue,
--                                             which stands for the soil map's Kulisse (K5); an
--                                             Ausfallwert (-999) polygon still lies in the Kulisse
--   floodplain_soil_carbon_class  cells with a valid CPL polygon  the class (1–5) covering the
--                                             most of the cell (W5); ties go to the lower class
--   floodplain_soil_naturalness   cells with a valid NAT polygon  idem for NAT (1–5)

\set ON_ERROR_STOP on
SET client_min_messages = warning;

SELECT to_regclass('staging.uesg') IS NOT NULL AS has_uesg,
       to_regclass('staging.auenboeden') IS NOT NULL AS has_auen
\gset

CREATE TEMP TABLE cells AS
SELECT id, geom, ST_Area(geom) AS area
FROM spatial_unit
WHERE pilot_region = :'pilot_region' AND kind = 'hex_grid';
CREATE INDEX ON cells USING gist (geom);
ANALYZE cells;

\if :has_uesg
CREATE TEMP TABLE uesg_parts AS
SELECT ST_Subdivide(geom, 128) AS geom FROM staging.uesg WHERE geom IS NOT NULL;
CREATE INDEX ON uesg_parts USING gist (geom);
ANALYZE uesg_parts;

INSERT INTO staging.raw_sample (spatial_unit_id, criterion_id, source_id, raw_value, unit)
SELECT c.id, 'floodplain_uesg_share', 'lfu-bb-uesg',
       least(coalesce(ST_Area(ST_Intersection(c.geom, ST_Union(p.geom))) / c.area, 0), 1), 'Flächenanteil'
FROM cells c
LEFT JOIN uesg_parts p ON ST_Intersects(c.geom, p.geom)
GROUP BY c.id, c.geom, c.area
ON CONFLICT (spatial_unit_id, criterion_id) DO UPDATE
  SET raw_value = EXCLUDED.raw_value, unit = EXCLUDED.unit, source_id = EXCLUDED.source_id;
\endif

\if :has_auen
CREATE TEMP TABLE auen_parts AS
SELECT quelle, CASE WHEN quelle = 'nat' THEN nat ELSE cpl END AS class, ST_Subdivide(geom, 128) AS geom
FROM staging.auenboeden WHERE geom IS NOT NULL AND quelle IN ('nat', 'cpl');
CREATE INDEX ON auen_parts USING gist (geom);
ANALYZE auen_parts;

INSERT INTO staging.raw_sample (spatial_unit_id, criterion_id, source_id, raw_value, unit)
SELECT c.id, 'floodplain_soil_share', 'lfu-bb-auenboeden',
       least(coalesce(ST_Area(ST_Intersection(c.geom, ST_Union(p.geom))) / c.area, 0), 1), 'Flächenanteil'
FROM cells c
LEFT JOIN auen_parts p ON ST_Intersects(c.geom, p.geom) AND p.quelle = 'nat'
GROUP BY c.id, c.geom, c.area
ON CONFLICT (spatial_unit_id, criterion_id) DO UPDATE
  SET raw_value = EXCLUDED.raw_value, unit = EXCLUDED.unit, source_id = EXCLUDED.source_id;

-- The dominant valid class per theme. Each theme is free of overlaps (checked
-- for the Uckermark on 2026-12-14: summed area = unioned area), so areas are summed.
INSERT INTO staging.raw_sample (spatial_unit_id, criterion_id, source_id, raw_value, unit)
SELECT DISTINCT ON (id, quelle) id,
       CASE quelle WHEN 'cpl' THEN 'floodplain_soil_carbon_class' ELSE 'floodplain_soil_naturalness' END,
       'lfu-bb-auenboeden', class,
       CASE quelle WHEN 'cpl' THEN 'LfU-Klasse CPL' ELSE 'LfU-Klasse NAT' END
FROM (
  SELECT c.id, p.quelle, p.class, sum(ST_Area(ST_Intersection(c.geom, p.geom))) AS a
  FROM cells c JOIN auen_parts p ON ST_Intersects(c.geom, p.geom)
  WHERE p.class BETWEEN 1 AND 5
  GROUP BY c.id, p.quelle, p.class
) s
WHERE a > 0
ORDER BY id, quelle, a DESC, class
ON CONFLICT (spatial_unit_id, criterion_id) DO UPDATE
  SET raw_value = EXCLUDED.raw_value, unit = EXCLUDED.unit, source_id = EXCLUDED.source_id;
\endif
