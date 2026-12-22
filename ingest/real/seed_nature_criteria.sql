-- Criterion definitions for the outcome methods of docs/domain/scoring-criteria.md §4
-- (peat-climate-ipcc2013-v2, water-arcegmo-v2), decided by the project owner on
-- 2026-09-24. The peat shares come from one map per Land; each criterion_value
-- names its own source, the definition the first one (as for protection).
--
-- These are INPUTS TO OUTCOMES, not suitability criteria. They carry no weight:
-- weight is 0 and applies_to names scenarios, never a technology, so
-- lib/scoring/suitability.ts never reads them (it selects by technology) and the
-- method page's weighted table leaves them out. How each one enters an outcome
-- is stated by its method in lib/scoring/nature/, not by a weight.
--
-- direction is required by the schema. All are non_monotonic: none of these
-- numbers is "better" when higher on its own — more stored carbon is more at
-- stake, not a better site, and neither more percolation nor more root-zone
-- moisture is better in general (§4.2).

INSERT INTO criterion_definition (id, name_en, name_de, source_id, direction, weight, is_hard_constraint, applies_to, unit, method_version)
VALUES
  ('peat_share', 'Share of the cell on peat soil (Brandenburg: LBGR 2021; Sachsen: fen only, Thünen-Institut 2023)',
   'Flächenanteil Moorboden (Brandenburg: LBGR 2021; Sachsen: nur Niedermoor, Thünen-Institut 2023)',
   'lbgr-bb-moorbodenkarte', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'Flächenanteil', 'nature-v1'),
  ('peat_organic_unassessed_share', 'Share on Moorgley, Anmoorgley or unclassified soil (not modelled)',
   'Flächenanteil Moor-/Anmoorgley oder unklassifiziert (nicht modelliert)',
   'lbgr-bb-moorbodenkarte', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'Flächenanteil', 'nature-v1'),
  -- decision-memo-sachsen-nature.md S3: raised bog is peat, but the method's
  -- factors are for nutrient-rich peat. Written only where the map tells it apart.
  ('peat_bog_share', 'Share of the cell on raised bog (not modelled; Sachsen, Thünen-Institut 2023)',
   'Flächenanteil Hochmoor (nicht modelliert; Sachsen, Thünen-Institut 2023)',
   'thuenen-kulisse-orgboeden', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'Flächenanteil', 'nature-v2'),
  ('peat_carbon_stock', 'Organic carbon stock in peat soil, 2021 potential (LBGR)', 'Kohlenstoffvorrat im Moorboden, potentiell 2021 (LBGR)',
   'lbgr-bb-moorbodenkarte', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 't C/ha', 'nature-v1'),
  ('water_percolation', 'Percolation, 1991–2020 mean (ArcEGMO)', 'Versickerung, Mittel 1991–2020 (ArcEGMO)',
   'lfu-bb-wasserhaushalt', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'mm/a', 'nature-v1'),
  ('water_root_zone_moisture', 'Root-zone soil moisture to 150 cm, 1991–2020 mean (ArcEGMO)',
   'Bodenfeuchte in der Wurzelzone bis 150 cm, Mittel 1991–2020 (ArcEGMO)',
   'lfu-bb-wasserhaushalt', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], '%nFK', 'nature-v1'),
  -- Phase C2 (decision-memo-restore-options.md K5–K7, W5, decided 2026-12-14):
  -- the floodplain inputs of the restore option `floodplain`. Two shares decide
  -- whether it applies; two classes are shown as facts of the finding.
  ('floodplain_uesg_share', 'Share of the cell in a designated flood area (Überschwemmungsgebiet, LfU)',
   'Flächenanteil festgesetztes Überschwemmungsgebiet (LfU)',
   'lfu-bb-uesg', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'Flächenanteil', 'restore-options-v2'),
  ('floodplain_soil_share', 'Share of the cell in the LfU floodplain soils (Böden in der Aue, flood-risk areas 2019)',
   'Flächenanteil Böden in der Aue (LfU, Kulisse Hochwasserrisikogebiete 2019)',
   'lfu-bb-auenboeden', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'Flächenanteil', 'restore-options-v2'),
  ('floodplain_soil_carbon_class', 'Floodplain soil carbon-stock class, dominant in the cell (LfU CPL 1–5)',
   'Kohlenstoffspeicher des Auenbodens, vorherrschende Klasse (LfU, CPL 1–5)',
   'lfu-bb-auenboeden', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'LfU-Klasse CPL', 'restore-options-v2'),
  ('floodplain_soil_naturalness', 'Floodplain soil naturalness, dominant in the cell (LfU NAT 1–5)',
   'Standorttypische Ausprägung (Naturnähe) des Auenbodens, vorherrschende Klasse (LfU, NAT 1–5)',
   'lfu-bb-auenboeden', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'LfU-Klasse NAT', 'restore-options-v2'),
  -- Phase C4 (decision-memo-restore.md R1–R3, built 2026-12-14): facts shown with
  -- the restore options, and the forest share Waldumbau now reads.
  ('moor_bfap_naturalness', 'Peat soil naturalness, dominant in the cell (LfU INAT 1–5)',
   'Naturnähe des Moorbodens, vorherrschende Klasse (LfU, INAT 1–5)',
   'lfu-bb-moor-bfap', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'LfU-Klasse INAT', 'restore-options-v3'),
  ('moor_bfap_carbon_class', 'Peat soil carbon-stock class, dominant in the cell (LfU ICPL 1–5)',
   'Kohlenstoffspeicher des Moorbodens, vorherrschende Klasse (LfU, ICPL 1–5)',
   'lfu-bb-moor-bfap', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'LfU-Klasse ICPL', 'restore-options-v3'),
  ('erosion_water_class', 'Potential water erosion hazard, dominant level in the cell (LBGR, RxKxSxL, 0–6)',
   'Mögliche Wassererosionsgefährdung ohne Bodenbedeckung, vorherrschende Stufe (LBGR, 0–6)',
   'lbgr-bb-erosion', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'LBGR-Stufe Wasser', 'restore-options-v3'),
  ('erosion_wind_class', 'Potential wind erosion hazard, dominant level in the cell (LBGR, 0–5)',
   'Mögliche Winderosionsgefährdung ohne Bodenbedeckung, vorherrschende Stufe (LBGR, 0–5)',
   'lbgr-bb-erosion', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'LBGR-Stufe Wind', 'restore-options-v3'),
  ('forest_lfb_share', 'Share of the cell in the LFB forest areas (Waldflächen and other forestry areas)',
   'Flächenanteil Forstfläche des LFB (Wald nach § 2 LWaldG oder sonstige Betriebsfläche)',
   'lfb-bb-waldflaechen', 'non_monotonic', 0, false, ARRAY['status_quo', 'preserve', 'restore'], 'Flächenanteil', 'restore-options-v3')
ON CONFLICT (id) DO UPDATE SET
  name_en = EXCLUDED.name_en, name_de = EXCLUDED.name_de, source_id = EXCLUDED.source_id,
  direction = EXCLUDED.direction, weight = EXCLUDED.weight, is_hard_constraint = EXCLUDED.is_hard_constraint,
  applies_to = EXCLUDED.applies_to, unit = EXCLUDED.unit, method_version = EXCLUDED.method_version;

-- The two LfU classes are categories (1 = most carbon / most natural), not
-- quantities: they are named, never averaged or compared as numbers.
UPDATE criterion_definition SET is_category = true
WHERE id IN ('floodplain_soil_carbon_class', 'floodplain_soil_naturalness',
             'moor_bfap_naturalness', 'moor_bfap_carbon_class', 'erosion_water_class', 'erosion_wind_class');

-- Retired with water-arcegmo-v1 (2026-09-25): the restore approximation and the
-- regional wet-peatland reference it read. The owner decided water under
-- restore stays not modelled (scoring-criteria.md §4.2). Removed here so a
-- database ingested under v1 does not keep showing the reference values as
-- measurements of a cell; outcome_input links go with them (ON DELETE CASCADE).
DELETE FROM outcome WHERE method_version = 'water-arcegmo-v1';
DELETE FROM outcome_method WHERE method_version = 'water-arcegmo-v1';
DELETE FROM criterion_value WHERE criterion_id LIKE 'water\_wet\_ref%';
DELETE FROM staging.raw_sample WHERE criterion_id LIKE 'water\_wet\_ref%';
DELETE FROM criterion_definition WHERE id LIKE 'water\_wet\_ref%';

-- Retired with afforestation-carbon-nir2026-v1 (2026-12-14): v2 adds mineral soil
-- and dead wood as their own metrics, after the column question of NIR 2026
-- Tables 373/375 was settled in the German edition (scoring-criteria.md §4.7).
DELETE FROM outcome WHERE method_version = 'afforestation-carbon-nir2026-v1';
DELETE FROM outcome_method WHERE method_version = 'afforestation-carbon-nir2026-v1';

-- Retired with peat-climate-ipcc2013-v1 (2026-12-22): v2 reads Sachsen's peat map
-- too and leaves raised bog open (scoring-criteria.md §4.1). Brandenburg's values
-- are the same under v2; a Land ingested under v1 shows them again after
-- `pnpm db:materialize -- --region=<id> --steps=outcomes`.
DELETE FROM outcome WHERE method_version = 'peat-climate-ipcc2013-v1';
DELETE FROM outcome_method WHERE method_version = 'peat-climate-ipcc2013-v1';
