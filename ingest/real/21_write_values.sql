-- Step 21: write the real criterion_value rows, with confidence per criterion.
-- Invoke with: psql "$DATABASE_URL" -v pilot_region='uckermark-12073' -v method_version='real-v0' -f 21_write_values.sql
--
-- Confidence is a statement about the input's resolution and method against a
-- 100 m cell, stated here once rather than per screen (design-language.md §8):
--   pv_irradiation_annual  medium — 1 km grid; DWD's own ±6 % method uncertainty (sources.md §5.2)
--   pv_slope               low    — 200 m grid: one value spans several cells
--   pv_land_cover          medium where the dominant class covers ≥ half the cell, low otherwise;
--                                   CLC5 has a 5 ha minimum mapping unit
--   agripv_farmland        medium where the deciding category (or, for 0, the land outside
--                                   Feldblöcke) covers ≥ half the cell, low otherwise; the DFBK is
--                                   digitised at 2.4 m resolution
--   *_protection_status    medium — digitised at 1:10 000, "nicht rechtsverbindlich" per LfU
--   peat_*                 medium — LBGR's modelled 2021 state from a 10 m grid; the depth basis of the
--                                   carbon stock is not documented (scoring-criteria.md §4.1, V4)
--                          low    — where the source is the Thünen Kulisse (Sachsen): 1:10 000 to
--                                   1:50 000, a quarter of the fen without a known peat thickness (S2)
--   water_percolation,     medium — model output (ArcEGMO), Einsatzmaßstab ≤ 1:10 000
--   water_root_zone_moisture
--   floodplain_*_share     medium — LfU vector data (Überschwemmungsgebiete 1:2 500; Böden in der Aue
--                                   from a 50 m grid)
--   floodplain_soil_*_class low   — an LfU assessment from Bodenschätzung 1936–1954 and other maps,
--                                   "immer zusätzlich vor Ort zu überprüfen" (decision-memo-restore-options.md §5)
--   moor_bfap_*            low   — an LfU assessment, mostly from profiles of 1936–1990, "nur eine
--                                   Momentaufnahme … immer vor Ort zu überprüfen" (archive documentation)
--   erosion_*_class        low   — a potential hazard without cover or tillage, sampled at 10 m from
--                                   a 2 m (wind) or 5 m (water) grid
--   forest_lfb_share       medium (default) — LFB vector data, 1:5 000

\set ON_ERROR_STOP on

INSERT INTO criterion_value (spatial_unit_id, criterion_id, source_id, value, unit, confidence, method_version)
SELECT rs.spatial_unit_id, rs.criterion_id, rs.source_id, rs.raw_value, rs.unit,
       CASE
         WHEN rs.criterion_id = 'pv_slope' THEN 'low'
         WHEN rs.source_id = 'thuenen-kulisse-orgboeden' THEN 'low'
         WHEN rs.criterion_id = 'pv_land_cover' THEN CASE WHEN lc.share >= 0.5 THEN 'medium' ELSE 'low' END
         WHEN rs.criterion_id = 'agripv_farmland' THEN CASE WHEN fd.share >= 0.5 THEN 'medium' ELSE 'low' END
         WHEN rs.criterion_id IN ('floodplain_soil_carbon_class', 'floodplain_soil_naturalness',
                                  'moor_bfap_naturalness', 'moor_bfap_carbon_class',
                                  'erosion_water_class', 'erosion_wind_class') THEN 'low'
         ELSE 'medium'
       END,
       :'method_version'
FROM staging.raw_sample rs
JOIN spatial_unit su ON su.id = rs.spatial_unit_id AND su.pilot_region = :'pilot_region'
LEFT JOIN staging.land_cover_dominant lc ON lc.spatial_unit_id = rs.spatial_unit_id
LEFT JOIN staging.agripv_farmland_dominant fd ON fd.spatial_unit_id = rs.spatial_unit_id
ON CONFLICT (spatial_unit_id, criterion_id, method_version) DO UPDATE
  SET value = EXCLUDED.value, unit = EXCLUDED.unit, confidence = EXCLUDED.confidence,
      source_id = EXCLUDED.source_id, computed_at = now();
