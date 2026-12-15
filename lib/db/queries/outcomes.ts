// Reads of `outcome` (lib/db/migrations/0002_domain_schema.sql), plus deltas
// against the status_quo baseline computed at read time via the existing
// pure lib/scoring/outcomes.ts#computeOutcomeDelta — deltas are never
// stored (see that function's own doc comment).

import { computeOutcomeDelta } from "@/lib/scoring/outcomes";
import type { OutcomeMethod } from "@/lib/scoring/nature/method";
import type { Confidence, OutcomeDelta, OutcomeDimension, OutcomeRow, RestoreOptionId, Scenario } from "@/lib/scoring/types";
import { getPool, query } from "../client";

export interface OutcomeSqlRow {
  spatial_unit_id: string;
  scenario: Scenario;
  restore_option: RestoreOptionId | null;
  dimension: OutcomeDimension;
  metric: string;
  value: string | null;
  value_low: string | null;
  value_high: string | null;
  unit: string | null;
  confidence: OutcomeRow["confidence"];
  status: OutcomeRow["status"];
  method_version: string;
}

/** The columns every outcome read selects, in OutcomeSqlRow's shape. */
export const OUTCOME_COLUMNS =
  "spatial_unit_id, scenario, restore_option, dimension, metric, value, value_low, value_high, unit, confidence, status, method_version";

export function toOutcomeRow(row: OutcomeSqlRow): OutcomeRow {
  return {
    spatialUnitId: row.spatial_unit_id,
    scenario: row.scenario,
    restoreOption: row.restore_option,
    dimension: row.dimension,
    metric: row.metric,
    value: row.value === null ? null : Number(row.value),
    valueLow: row.value_low === null ? null : Number(row.value_low),
    valueHigh: row.value_high === null ? null : Number(row.value_high),
    unit: row.unit,
    confidence: row.confidence,
    status: row.status,
    methodVersion: row.method_version,
  };
}

export interface OutcomeComparisonRow {
  readonly dimension: OutcomeDimension;
  readonly scenario: Scenario;
  readonly outcome: OutcomeRow;
  /** The status_quo row of the same method, dimension and metric, if there is one. */
  readonly baseline: OutcomeRow | null;
  /** null when either this row or the status_quo baseline is not modelled or does not apply. */
  readonly delta: OutcomeDelta | null;
}

/**
 * Every scenario × dimension × metric outcome for one unit under the given
 * methods — under restore, one per applicable option (ADR-0013) — each paired
 * with its delta against status_quo of the same method —
 * the data the scenario comparison screen (roadmap §5.1, the centerpiece)
 * renders directly.
 */
export async function listOutcomesForUnit(
  spatialUnitId: string,
  methodVersions: readonly string[],
): Promise<OutcomeComparisonRow[]> {
  const rows = await query<OutcomeSqlRow>(
    `SELECT ${OUTCOME_COLUMNS}
     FROM outcome
     WHERE spatial_unit_id = $1 AND method_version = ANY($2::text[])`,
    [spatialUnitId, methodVersions],
  );
  const outcomes = rows.map(toOutcomeRow);
  const key = (o: OutcomeRow) => `${o.methodVersion}/${o.dimension}/${o.metric}`;
  const baselineByMetric = new Map(outcomes.filter((o) => o.scenario === "status_quo").map((o) => [key(o), o]));

  return outcomes.map((outcome) => {
    const baseline = baselineByMetric.get(key(outcome)) ?? null;
    const delta =
      outcome.scenario === "status_quo" || !baseline ? null : computeOutcomeDelta(outcome, baseline);
    return { dimension: outcome.dimension, scenario: outcome.scenario, outcome, baseline, delta };
  });
}

/** A criterion value an outcome was computed from (ADR-0008 §4), for the "where does this come from" view. */
export interface OutcomeInputRow {
  readonly methodVersion: string;
  readonly dimension: OutcomeDimension;
  readonly metric: string;
  readonly scenario: Scenario;
  readonly restoreOption: RestoreOptionId | null;
  readonly criterionValueId: number;
  readonly criterionId: string;
  readonly value: number;
  readonly unit: string | null;
  readonly confidence: Confidence;
  readonly sourceId: string;
}

/** Every outcome_input of one unit under the given methods, joined to its criterion value. */
export async function listOutcomeInputsForUnit(
  spatialUnitId: string,
  methodVersions: readonly string[],
): Promise<OutcomeInputRow[]> {
  const rows = await query<{
    method_version: string;
    dimension: OutcomeDimension;
    metric: string;
    scenario: Scenario;
    restore_option: RestoreOptionId | null;
    criterion_value_id: string;
    criterion_id: string;
    value: string;
    unit: string | null;
    confidence: Confidence;
    source_id: string;
  }>(
    `SELECT o.method_version, o.dimension, o.metric, o.scenario, o.restore_option, cv.id AS criterion_value_id, cv.criterion_id,
            cv.value, cv.unit, cv.confidence, cv.source_id
     FROM outcome o
     JOIN outcome_input oi ON oi.outcome_id = o.id
     JOIN criterion_value cv ON cv.id = oi.criterion_value_id
     WHERE o.spatial_unit_id = $1 AND o.method_version = ANY($2::text[])
     ORDER BY o.method_version, o.dimension, o.metric, cv.criterion_id`,
    [spatialUnitId, methodVersions],
  );
  return rows.map((r) => ({
    methodVersion: r.method_version,
    dimension: r.dimension,
    metric: r.metric,
    scenario: r.scenario,
    restoreOption: r.restore_option,
    criterionValueId: Number(r.criterion_value_id),
    criterionId: r.criterion_id,
    value: Number(r.value),
    unit: r.unit,
    confidence: r.confidence,
    sourceId: r.source_id,
  }));
}

/** An `outcome_method` row as the method page prints it (ADR-0008 §4). */
export interface OutcomeMethodRow {
  readonly methodVersion: string;
  readonly dimension: OutcomeDimension;
  readonly nameDe: string;
  readonly citation: string;
  readonly descriptionDe: string;
  readonly parameters: Readonly<Record<string, unknown>>;
}

/** The stored method rows for the given versions — what produced the numbers in this database. */
export async function listOutcomeMethods(methodVersions: readonly string[]): Promise<OutcomeMethodRow[]> {
  const rows = await query<{
    method_version: string;
    dimension: OutcomeDimension;
    name_de: string;
    citation: string;
    description_de: string;
    parameters: Record<string, unknown>;
  }>(
    `SELECT method_version, dimension, name_de, citation, description_de, parameters
     FROM outcome_method WHERE method_version = ANY($1::text[])`,
    [methodVersions],
  );
  return rows.map((r) => ({
    methodVersion: r.method_version,
    dimension: r.dimension,
    nameDe: r.name_de,
    citation: r.citation,
    descriptionDe: r.description_de,
    parameters: r.parameters,
  }));
}

/**
 * Upserts one outcome row on the (spatial_unit_id, scenario, restore_option,
 * dimension, metric, method_version) unique constraint (ADR-0013). Used by
 * ingest/07_materialize_scores.ts — this module never aggregates an
 * outcome itself, only persists one `computeOutcomeRow` already produced.
 */
export async function upsertOutcomeRow(row: OutcomeRow): Promise<void> {
  await getPool().query(
    `INSERT INTO outcome
       (spatial_unit_id, scenario, dimension, metric, value, value_low, value_high, unit, confidence, status, method_version,
        restore_option)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     ON CONFLICT ON CONSTRAINT outcome_unit_scenario_option_dimension_metric_method_key DO UPDATE
       SET value = EXCLUDED.value,
           value_low = EXCLUDED.value_low,
           value_high = EXCLUDED.value_high,
           unit = EXCLUDED.unit,
           confidence = EXCLUDED.confidence,
           status = EXCLUDED.status,
           computed_at = now()`,
    [
      row.spatialUnitId,
      row.scenario,
      row.dimension,
      row.metric,
      row.value,
      row.valueLow,
      row.valueHigh,
      row.unit,
      row.confidence,
      row.status,
      row.methodVersion,
      row.restoreOption,
    ],
  );
}

/** Writes or refreshes one `outcome_method` row (ADR-0008 §4) from its definition in lib/scoring/nature/. */
export async function upsertOutcomeMethod(method: OutcomeMethod): Promise<void> {
  await getPool().query(
    `INSERT INTO outcome_method (method_version, dimension, name_de, name_en, citation, parameters, description_de)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (method_version) DO UPDATE
       SET dimension = EXCLUDED.dimension, name_de = EXCLUDED.name_de, name_en = EXCLUDED.name_en,
           citation = EXCLUDED.citation, parameters = EXCLUDED.parameters,
           description_de = EXCLUDED.description_de, updated_at = now()`,
    [
      method.methodVersion,
      method.dimension,
      method.nameDe,
      method.nameEn,
      method.citation,
      JSON.stringify(method.parameters),
      method.descriptionDe,
    ],
  );
}

/** One outcome row and the criterion values it was computed from. */
export interface OutcomeWithInputs {
  readonly row: OutcomeRow;
  readonly criterionValueIds: readonly number[];
}

/**
 * Replaces every outcome of one method in one pilot region, with its
 * `outcome_input` rows, in one transaction (ADR-0008 §4). Streams the rows in
 * batches: a real region is ~117 000 cells × 6 scenarios × each metric, too
 * many to hold at once.
 *
 * Refuses a `modelled` row without inputs — the rule ADR-0008 states is
 * enforced here rather than by a trigger — and a restore row without its
 * restoration option (ADR-0013 §1): every caller writes a cited method.
 */
export async function replaceOutcomesForPilotRegion(
  pilotRegion: string,
  methodVersion: string,
  outcomes: Iterable<OutcomeWithInputs> | AsyncIterable<OutcomeWithInputs>,
  batchSize = 5000,
): Promise<number> {
  const client = await getPool().connect();
  let written = 0;

  const flush = async (batch: readonly OutcomeWithInputs[]) => {
    const rows = batch.map((o) => o.row);
    // The new ids come back with their key, so the links below need no join
    // back to outcome: inside this transaction the planner's statistics still
    // count the table before the run, and a join planned on them is a nested
    // loop over every row inserted so far (found on a fresh database,
    // 2026-12-10).
    const inserted = await client.query<{
      id: string;
      spatial_unit_id: string;
      scenario: string;
      restore_option: string | null;
      dimension: string;
      metric: string;
    }>(
      `INSERT INTO outcome
         (spatial_unit_id, scenario, dimension, metric, value, value_low, value_high, unit, confidence, status,
          method_version, restore_option)
       SELECT * FROM unnest($1::uuid[], $2::text[], $3::text[], $4::text[], $5::float8[], $6::float8[],
                            $7::float8[], $8::text[], $9::text[], $10::text[], $11::text[], $12::text[])
       RETURNING id, spatial_unit_id, scenario, restore_option, dimension, metric`,
      [
        rows.map((r) => r.spatialUnitId),
        rows.map((r) => r.scenario),
        rows.map((r) => r.dimension),
        rows.map((r) => r.metric),
        rows.map((r) => r.value),
        rows.map((r) => r.valueLow),
        rows.map((r) => r.valueHigh),
        rows.map((r) => r.unit),
        rows.map((r) => r.confidence),
        rows.map((r) => r.status),
        rows.map((r) => r.methodVersion),
        rows.map((r) => r.restoreOption),
      ],
    );

    const key = (unit: string, scenario: string, option: string | null, dimension: string, metric: string) =>
      `${unit}|${scenario}|${option ?? ""}|${dimension}|${metric}`;
    const idByKey = new Map(
      inserted.rows.map((r) => [key(r.spatial_unit_id, r.scenario, r.restore_option, r.dimension, r.metric), r.id]),
    );
    const links = batch.flatMap(({ row, criterionValueIds }) => {
      const outcomeId = idByKey.get(key(row.spatialUnitId, row.scenario, row.restoreOption, row.dimension, row.metric));
      return outcomeId === undefined ? [] : criterionValueIds.map((id) => ({ outcomeId, id }));
    });
    if (links.length > 0) {
      await client.query(
        `INSERT INTO outcome_input (outcome_id, criterion_value_id)
         SELECT * FROM unnest($1::bigint[], $2::bigint[])
         ON CONFLICT DO NOTHING`,
        [links.map((l) => l.outcomeId), links.map((l) => l.id)],
      );
    }
    written += batch.length;
  };

  try {
    await client.query("BEGIN");
    await client.query(
      `DELETE FROM outcome o USING spatial_unit su
       WHERE su.id = o.spatial_unit_id AND su.pilot_region = $1 AND o.method_version = $2`,
      [pilotRegion, methodVersion],
    );
    let batch: OutcomeWithInputs[] = [];
    for await (const outcome of outcomes) {
      const { row, criterionValueIds } = outcome;
      if (row.methodVersion !== methodVersion) {
        throw new Error(`outcome for ${row.spatialUnitId} has method ${row.methodVersion}, expected ${methodVersion}`);
      }
      if (row.scenario === "restore" && row.restoreOption === null) {
        throw new Error(
          `restore outcome ${row.dimension}/${row.metric} for ${row.spatialUnitId} has no restoration option (ADR-0013)`,
        );
      }
      if (row.status === "modelled" && criterionValueIds.length === 0) {
        throw new Error(
          `modelled outcome ${row.dimension}/${row.metric} for ${row.spatialUnitId} has no criterion inputs (ADR-0008)`,
        );
      }
      batch.push(outcome);
      if (batch.length >= batchSize) {
        await flush(batch);
        batch = [];
      }
    }
    if (batch.length > 0) await flush(batch);
    await client.query("COMMIT");
    return written;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
