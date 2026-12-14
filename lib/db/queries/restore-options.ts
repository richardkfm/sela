// Reads and writes of the restoration-option tables (ADR-0013,
// lib/db/migrations/0012_restore_options.sql). What an option's rule is lives
// in lib/scoring/restore/options.ts; this module only stores and reads its findings.

import type { RestoreOption, RestoreOptionStatus } from "@/lib/scoring/restore/options";
import type { Confidence, RestoreOptionId } from "@/lib/scoring/types";
import { getPool, query } from "../client";

/** Writes or refreshes the catalogue from its definition in code, with its display position. */
export async function upsertRestoreOptions(options: readonly RestoreOption[], catalogueVersion: string): Promise<void> {
  for (const [position, option] of options.entries()) {
    await getPool().query(
      `INSERT INTO restore_option (option_id, catalogue_version, position, name_de, name_en, description_de, applies_where_de)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (option_id) DO UPDATE
         SET catalogue_version = EXCLUDED.catalogue_version, position = EXCLUDED.position,
             name_de = EXCLUDED.name_de, name_en = EXCLUDED.name_en, description_de = EXCLUDED.description_de,
             applies_where_de = EXCLUDED.applies_where_de, updated_at = now()`,
      [option.id, catalogueVersion, position, option.nameDe, option.nameEn, option.descriptionDe, option.appliesWhereDe],
    );
  }
}

export interface RestoreOptionUnitWrite {
  readonly spatialUnitId: string;
  readonly optionId: RestoreOptionId;
  readonly status: RestoreOptionStatus;
  readonly criterionValueIds: readonly number[];
}

/**
 * Replaces every finding of one region, with its inputs, in one transaction —
 * streamed in batches, like the outcomes (a Land is a million cells).
 */
export async function replaceRestoreOptionUnitsForPilotRegion(
  pilotRegion: string,
  catalogueVersion: string,
  findings: Iterable<RestoreOptionUnitWrite> | AsyncIterable<RestoreOptionUnitWrite>,
  batchSize = 10_000,
): Promise<number> {
  const client = await getPool().connect();
  let written = 0;
  const flush = async (batch: readonly RestoreOptionUnitWrite[]) => {
    await client.query(
      `INSERT INTO restore_option_unit (spatial_unit_id, option_id, status, catalogue_version)
       SELECT u, o, s, $4 FROM unnest($1::uuid[], $2::text[], $3::text[]) AS t(u, o, s)`,
      [batch.map((f) => f.spatialUnitId), batch.map((f) => f.optionId), batch.map((f) => f.status), catalogueVersion],
    );
    const links = batch.flatMap((f) => f.criterionValueIds.map((id) => ({ unit: f.spatialUnitId, option: f.optionId, id })));
    if (links.length > 0) {
      await client.query(
        `INSERT INTO restore_option_input (spatial_unit_id, option_id, criterion_value_id)
         SELECT * FROM unnest($1::uuid[], $2::text[], $3::bigint[])
         ON CONFLICT DO NOTHING`,
        [links.map((l) => l.unit), links.map((l) => l.option), links.map((l) => l.id)],
      );
    }
    written += batch.length;
  };

  try {
    await client.query("BEGIN");
    await client.query(
      `DELETE FROM restore_option_unit r USING spatial_unit su
       WHERE su.id = r.spatial_unit_id AND su.pilot_region = $1`,
      [pilotRegion],
    );
    let batch: RestoreOptionUnitWrite[] = [];
    for await (const finding of findings) {
      batch.push(finding);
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

/** A criterion value a finding was read from, joined to its source. */
export interface RestoreOptionInputRow {
  readonly criterionValueId: number;
  readonly criterionId: string;
  readonly value: number;
  readonly unit: string | null;
  readonly confidence: Confidence;
  readonly sourceId: string;
}

export interface RestoreOptionUnitRow {
  readonly spatialUnitId: string;
  readonly optionId: RestoreOptionId;
  readonly status: RestoreOptionStatus;
  readonly catalogueVersion: string;
  readonly inputs: readonly RestoreOptionInputRow[];
}

/**
 * Every stored finding of the given units, each with its inputs. Empty for a
 * unit that has none — the fixture, or an install that has migrated to 0012
 * but not re-materialised; callers then fall back to restore as one scenario.
 */
export async function listRestoreOptionsForUnits(ids: readonly string[]): Promise<RestoreOptionUnitRow[]> {
  if (ids.length === 0) return [];
  const rows = await query<{
    spatial_unit_id: string;
    option_id: RestoreOptionId;
    status: RestoreOptionStatus;
    catalogue_version: string;
    criterion_value_id: string | null;
    criterion_id: string | null;
    value: string | null;
    unit: string | null;
    confidence: Confidence | null;
    source_id: string | null;
  }>(
    `SELECT r.spatial_unit_id, r.option_id, r.status, r.catalogue_version,
            cv.id AS criterion_value_id, cv.criterion_id, cv.value, cv.unit, cv.confidence, cv.source_id
     FROM restore_option_unit r
     LEFT JOIN restore_option_input i ON i.spatial_unit_id = r.spatial_unit_id AND i.option_id = r.option_id
     LEFT JOIN criterion_value cv ON cv.id = i.criterion_value_id
     WHERE r.spatial_unit_id = ANY($1::uuid[])
     ORDER BY r.spatial_unit_id, r.option_id, cv.criterion_id`,
    [ids],
  );
  const byKey = new Map<string, { row: Omit<RestoreOptionUnitRow, "inputs">; inputs: RestoreOptionInputRow[] }>();
  for (const r of rows) {
    const key = `${r.spatial_unit_id}|${r.option_id}`;
    let entry = byKey.get(key);
    if (!entry) {
      entry = {
        row: { spatialUnitId: r.spatial_unit_id, optionId: r.option_id, status: r.status, catalogueVersion: r.catalogue_version },
        inputs: [],
      };
      byKey.set(key, entry);
    }
    if (r.criterion_value_id !== null) {
      entry.inputs.push({
        criterionValueId: Number(r.criterion_value_id),
        criterionId: r.criterion_id!,
        value: Number(r.value),
        unit: r.unit,
        confidence: r.confidence!,
        sourceId: r.source_id!,
      });
    }
  }
  return [...byKey.values()].map(({ row, inputs }) => ({ ...row, inputs }));
}
