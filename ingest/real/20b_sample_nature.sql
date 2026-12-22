-- Step 20b (Brandenburg): sample the peat carbon stock and the water balance onto
-- the pilot region's cells, for the outcome methods in
-- docs/domain/scoring-criteria.md §4. The peat shares are step 20a, for every Land.
-- Invoke with: psql "$DATABASE_URL" -v pilot_region='uckermark-12073' -f 20b_sample_nature.sql
--
-- Writes staging.raw_sample rows; 21_write_values.sql turns them into
-- criterion_value rows with their confidence. Idempotent via ON CONFLICT.
--
--   peat_carbon_stock         cells with a carbon polygon  area-weighted t C/ha over the whole cell
--   water_percolation         cells the water balance covers  area-weighted mm/a
--   water_root_zone_moisture  idem, %nFK
--
-- The LBGR layer and the Elementarflächen are free of overlaps (the LBGR
-- abstract: "überschneidungsfreie Karte"), so intersected areas are summed
-- without a union.

\set ON_ERROR_STOP on

CREATE TEMP TABLE cells AS
SELECT id, geom, ST_Area(geom) AS area
FROM spatial_unit
WHERE pilot_region = :'pilot_region' AND kind = 'hex_grid';
CREATE INDEX ON cells USING gist (geom);
ANALYZE cells;

-- Carbon stock: kg C/m² × 10 = t C/ha, area-weighted over the whole cell, so a
-- half-peat cell carries half the stock of its peat part.
DROP TABLE IF EXISTS staging.peat_carbon_sub;
CREATE TABLE staging.peat_carbon_sub AS
SELECT kg_c_per_m2, ST_Subdivide(geom, 128) AS geom FROM staging.peat_carbon;
CREATE INDEX ON staging.peat_carbon_sub USING gist (geom);
ANALYZE staging.peat_carbon_sub;

INSERT INTO staging.raw_sample (spatial_unit_id, criterion_id, source_id, raw_value, unit)
SELECT c.id, 'peat_carbon_stock', 'lbgr-bb-moorbodenkarte',
       sum(ST_Area(ST_Intersection(c.geom, p.geom)) * p.kg_c_per_m2) / c.area * 10, 't C/ha'
FROM cells c
JOIN staging.peat_carbon_sub p ON ST_Intersects(c.geom, p.geom)
GROUP BY c.id, c.area
HAVING sum(ST_Area(ST_Intersection(c.geom, p.geom))) > 0
ON CONFLICT (spatial_unit_id, criterion_id) DO UPDATE
  SET raw_value = EXCLUDED.raw_value, unit = EXCLUDED.unit, source_id = EXCLUDED.source_id;

-- Water balance: area-weighted over the part of the cell the model covers.
DROP TABLE IF EXISTS staging.water_balance_sub;
CREATE TABLE staging.water_balance_sub AS
SELECT land_use, hydrotope, percolation_mm, soil_moisture_nfk, ST_Subdivide(geom, 128) AS geom
FROM staging.water_balance;
CREATE INDEX ON staging.water_balance_sub USING gist (geom);
ANALYZE staging.water_balance_sub;

CREATE TEMP TABLE water_parts AS
SELECT c.id, w.hydrotope, w.percolation_mm, w.soil_moisture_nfk, ST_Area(ST_Intersection(c.geom, w.geom)) AS covered
FROM cells c
JOIN staging.water_balance_sub w ON ST_Intersects(c.geom, w.geom);

INSERT INTO staging.raw_sample (spatial_unit_id, criterion_id, source_id, raw_value, unit)
SELECT id, k.criterion, 'lfu-bb-wasserhaushalt', k.value, k.unit
FROM (
  SELECT id,
         sum(percolation_mm * covered) / sum(covered) AS percolation,
         sum(soil_moisture_nfk * covered) / sum(covered) AS moisture
  FROM water_parts
  WHERE percolation_mm IS NOT NULL AND soil_moisture_nfk IS NOT NULL
  GROUP BY id
  HAVING sum(covered) > 0
) w
CROSS JOIN LATERAL (VALUES ('water_percolation', percolation, 'mm/a'), ('water_root_zone_moisture', moisture, '%nFK'))
  AS k(criterion, value, unit)
ON CONFLICT (spatial_unit_id, criterion_id) DO UPDATE
  SET raw_value = EXCLUDED.raw_value, unit = EXCLUDED.unit, source_id = EXCLUDED.source_id;

-- No restore values are sampled: water under restore is not modelled
-- (scoring-criteria.md §4.2, water-arcegmo-v2). The regional wet-peatland
-- reference that v1 used is gone with it.
