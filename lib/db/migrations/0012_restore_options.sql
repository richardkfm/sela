-- ADR-0013: several restoration options per cell (decision-memo-restore.md R0 b,
-- decided 2026-12-10; details 2026-12-14). `restore` stays one scenario; an
-- option key on its outcome rows says which option a row belongs to, and two
-- tables say, per cell, which options the land type allows and from which
-- criterion values that finding was read.

-- 1. The catalogue, written by the materialiser from lib/scoring/restore/options.ts
--    (like outcome_method). position is the fixed display order — never a ranking.
CREATE TABLE restore_option (
  option_id          text PRIMARY KEY CHECK (option_id ~ '^[a-z][a-z_]*$'),
  catalogue_version  text NOT NULL,
  position           smallint NOT NULL,
  name_de            text NOT NULL,
  name_en            text NOT NULL,
  description_de     text NOT NULL,
  applies_where_de   text NOT NULL CHECK (btrim(applies_where_de) <> ''),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE restore_option IS
  'The restoration options sela lists under restore (ADR-0013), in catalogue order. Whether an option '
  'applies is a physical land-type rule, not a statement that it is permitted, funded or advisable.';

-- 2. The option key on outcome. Only a restore row may carry one; a cited
--    method's restore row must (enforced in lib/db/queries/outcomes.ts, as
--    ADR-0008 enforces provenance) — a restore row without one is the
--    illustrative fixture's undifferentiated restore. No foreign key, for the
--    reason ADR-0008 gives for method_version.
ALTER TABLE outcome ADD COLUMN restore_option text;
ALTER TABLE outcome ADD CONSTRAINT outcome_restore_option_only_on_restore
  CHECK (restore_option IS NULL OR scenario = 'restore');

ALTER TABLE outcome DROP CONSTRAINT outcome_unit_scenario_dimension_metric_method_key;
ALTER TABLE outcome
  ADD CONSTRAINT outcome_unit_scenario_option_dimension_metric_method_key
  UNIQUE NULLS NOT DISTINCT (spatial_unit_id, scenario, restore_option, dimension, metric, method_version);

-- 3. Per cell and catalogue option, one finding: the option applies, does not
--    apply (checked), or could not be checked (an input has no value here).
CREATE TABLE restore_option_unit (
  spatial_unit_id    uuid NOT NULL REFERENCES spatial_unit (id) ON DELETE CASCADE,
  option_id          text NOT NULL REFERENCES restore_option (option_id) ON DELETE CASCADE,
  status             text NOT NULL CHECK (status IN ('applies', 'not_applicable', 'not_checked')),
  catalogue_version  text NOT NULL,
  PRIMARY KEY (spatial_unit_id, option_id)
);

COMMENT ON TABLE restore_option_unit IS
  'Which restoration options a cell''s land type allows (ADR-0013 §3): one row per cell and catalogue '
  'option, so no option is silently missing. Outcome rows under restore exist only where status = applies.';

CREATE TABLE restore_option_input (
  spatial_unit_id     uuid NOT NULL,
  option_id           text NOT NULL,
  criterion_value_id  bigint NOT NULL REFERENCES criterion_value (id) ON DELETE CASCADE,
  PRIMARY KEY (spatial_unit_id, option_id, criterion_value_id),
  FOREIGN KEY (spatial_unit_id, option_id) REFERENCES restore_option_unit (spatial_unit_id, option_id) ON DELETE CASCADE
);

CREATE INDEX restore_option_input_criterion_value_idx ON restore_option_input (criterion_value_id);

COMMENT ON TABLE restore_option_input IS
  'The criterion values a restore_option_unit finding was read from (ADR-0013 §3); with '
  'criterion_value.source_id NOT NULL, every finding reaches a source and licence in two joins.';
