-- Phase B of docs/product/roadmap-agripv-restore.md (decision memo
-- docs/domain/decision-memo-agripv.md, decided 2026-12-10): the agricultural
-- facts Agri-PV is read against, per cell. Three tables, all region data
-- written by the ingest, not method output — no method_version, like
-- protection_overlap (ADR-0009) and habitat_overlap (0009).
--
--   field_block_overlap  every Feldblock of the Digitales Feldblockkataster
--                        (DFBK, mleuv-bb-dfbk) a cell overlaps: its category
--                        and size and the share of the cell it covers (G3, G6).
--   crop_overlap         the crops the 2026 Agrarantrag reports on the cell
--                        (mleuv-bb-antragsdaten), one row per use code, with
--                        the share of the cell (G4). Reported (gemeldet) data,
--                        not verified; one year only.
--   agripv_cell_fact     one row per cell: farmland and grassland share of the
--                        Feldblöcke, the GLÖZ-2 Moorkulisse share
--                        (mluk-bb-gloez2-moor) and the Acker-/Grünlandzahl of
--                        the ALKIS Bodenschätzung (lgb-bb-alkis-bodenschaetzung):
--                        mean, min, max and the share of the cell it covers.
--
-- Which rows a screen shows, and what they mean, is code
-- (lib/scoring/agripv-rules.ts), so a display rule changes without a re-ingest.

CREATE TABLE field_block_overlap (
  spatial_unit_id  uuid NOT NULL REFERENCES spatial_unit (id) ON DELETE CASCADE,
  -- FB_ID: the Feldblock identifier (FLIK), e.g. DEBBLI0123456789.
  field_block_id   text NOT NULL,
  -- HBN_KAT as published: AL, GL, DK and their -AF / -APV / -ELP / -MO
  -- variants, HE (Heide), 34A / 34G (former farmland, non-agricultural).
  category         text NOT NULL,
  -- FL_BRUTTO: the whole Feldblock's area in hectares, incl. assigned landscape elements.
  field_block_ha   double precision NOT NULL CHECK (field_block_ha >= 0),
  validity_year    smallint NOT NULL,
  share            double precision NOT NULL CHECK (share > 0 AND share <= 1),
  source_id        text NOT NULL REFERENCES source (id),
  PRIMARY KEY (spatial_unit_id, field_block_id)
);

COMMENT ON TABLE field_block_overlap IS
  'Agri-PV (decision-memo-agripv.md G3, G6): Feldblöcke of the Brandenburg DFBK per cell — facts, '
  'read by lib/scoring/agripv-rules.ts.';

CREATE TABLE crop_overlap (
  spatial_unit_id  uuid NOT NULL REFERENCES spatial_unit (id) ON DELETE CASCADE,
  -- The Nutzcode (NC) of the Agrarantrag, e.g. '121' Winterroggen.
  crop_code        text NOT NULL,
  crop_name        text NOT NULL,
  application_year smallint NOT NULL,
  -- Share of the cell under this crop, against the union of every
  -- Teilfläche with this code (cooperatives report the same land twice;
  -- the union counts it once).
  share            double precision NOT NULL CHECK (share > 0 AND share <= 1),
  source_id        text NOT NULL REFERENCES source (id),
  PRIMARY KEY (spatial_unit_id, crop_code, application_year)
);

-- One row per cell of a region whose Land has the Agri-PV sources: the shares
-- and the soil figures the Agri-PV Prüfhinweise and the land-use outcome read.
-- NULL means the source was not read for this region, never zero.
CREATE TABLE agripv_cell_fact (
  spatial_unit_id     uuid PRIMARY KEY REFERENCES spatial_unit (id) ON DELETE CASCADE,
  -- Share of the cell in Feldblöcke of category AL, GL or DK (any variant), and in GL alone.
  farmland_share      double precision CHECK (farmland_share BETWEEN 0 AND 1),
  grassland_share     double precision CHECK (grassland_share BETWEEN 0 AND 1),
  field_block_source  text REFERENCES source (id),
  -- Share of the cell in the GLÖZ-2 Moorkulisse, the basis of EEG § 3 Nr. 34a "Moorboden" (G2).
  moor_share          double precision CHECK (moor_share BETWEEN 0 AND 1),
  moor_source         text REFERENCES source (id),
  -- ALKIS Bodenschätzung (G5): Acker- or Grünlandzahl, area-weighted over the
  -- part of the cell the Bodenschätzung covers, with its smallest and largest
  -- value there and the share covered.
  soil_quality_mean   double precision,
  soil_quality_min    smallint,
  soil_quality_max    smallint,
  soil_covered_share  double precision CHECK (soil_covered_share BETWEEN 0 AND 1),
  soil_source         text REFERENCES source (id),
  CHECK ((soil_quality_mean IS NULL) = (soil_source IS NULL))
);

COMMENT ON TABLE agripv_cell_fact IS
  'Agri-PV (decision-memo-agripv.md G2, G5, G8): per-cell shares and Bodenschätzung figures — facts, '
  'never a score; read by lib/scoring/agripv-rules.ts.';

COMMENT ON TABLE crop_overlap IS
  'Agri-PV (decision-memo-agripv.md G4): crops reported in the Brandenburg Agrarantrag per cell — '
  'reported (gemeldet), not verified; a fact of one year, never a site property.';
