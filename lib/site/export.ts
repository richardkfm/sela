// The restore findings and the cited outcomes of a site, as plain records for
// the export files (roadmap-agripv-restore.md Phase D; owner's choice of
// 2026-12-17: per option the status, and every scenario's outcomes with range,
// unit and method version). Pure, so the files read the same as the screens
// and can be tested without a database.

import type { RestoreOptionUnitRow } from "@/lib/db/queries/restore-options";
import { scenarioToTokenKey, scenarioTokens } from "@/lib/design/tokens";
import { CITED_OUTCOME_METHODS } from "@/lib/scoring/nature";
import { DIMENSION_LABEL_DE, comparisonColumns, restoreOptionsIn } from "@/lib/scoring/outcome-display";
import { RESTORE_OPTIONS, RESTORE_OPTION_BY_ID, RESTORE_STATUS_DE } from "@/lib/scoring/restore/options";
import type { CriterionValue, OutcomeRow, OutcomeStatus } from "@/lib/scoring/types";

export const OUTCOME_STATUS_DE: Readonly<Record<OutcomeStatus, string>> = {
  modelled: "modelliert",
  not_applicable: "trifft nicht zu",
  not_modelled: "noch nicht modelliert",
};

/**
 * One column per catalogue option, in catalogue order: the cell's finding in
 * words, or null where the cell has none (the fixture, or a region not yet
 * materialised with the catalogue). Never ranked; several may apply.
 */
export function restoreStatusColumns(findings: readonly RestoreOptionUnitRow[]): Record<string, string | null> {
  const byOption = new Map(findings.map((f) => [f.optionId, f.status]));
  return Object.fromEntries(
    RESTORE_OPTIONS.map((option) => {
      const status = byOption.get(option.id);
      return [`renaturierung_${option.id}`, status ? RESTORE_STATUS_DE[status] : null];
    }),
  );
}

/** One outcome of one cell under one scenario (and, under restore, one option). */
export interface OutcomeRecord {
  readonly szenario: string;
  readonly szenario_name: string;
  /** The restore option, under `restore` only. */
  readonly option: string | null;
  readonly option_name: string | null;
  readonly dimension: string;
  readonly kennzahl: string;
  readonly kennzahl_name: string;
  readonly status: string;
  /** The reason for *trifft nicht zu*, as the comparison screen gives it. */
  readonly grund: string | null;
  readonly wert: number | null;
  /** The range's ends, where the method gives one (ADR-0008 §2); null otherwise, never 0. */
  readonly von: number | null;
  readonly bis: number | null;
  readonly einheit: string | null;
  readonly konfidenz: string | null;
  readonly methode: string;
}

const CONFIDENCE_DE = { high: "hoch", medium: "mittel", low: "niedrig" } as const;

/**
 * Every cited outcome row of one cell, in the comparison screen's order:
 * method by method, metric by metric, then scenario by scenario with restore
 * expanded into its options in catalogue order. Rows not present are left out;
 * a stored *noch nicht modelliert* or *trifft nicht zu* is kept, so the file
 * says what is not known as the screen does.
 */
export function outcomeRecords(outcomes: readonly OutcomeRow[]): OutcomeRecord[] {
  const columns = comparisonColumns(restoreOptionsIn(outcomes));
  const records: OutcomeRecord[] = [];
  for (const { method } of CITED_OUTCOME_METHODS) {
    for (const info of method.metrics) {
      const rows = outcomes.filter((o) => o.methodVersion === method.methodVersion && o.metric === info.metric);
      for (const column of columns) {
        const row = rows.find((o) => o.scenario === column.scenario && o.restoreOption === column.restoreOption);
        if (!row) continue;
        const modelled = row.status === "modelled";
        records.push({
          szenario: row.scenario,
          szenario_name: scenarioTokens[scenarioToTokenKey[row.scenario]].labelDe,
          option: row.restoreOption,
          option_name: row.restoreOption ? (RESTORE_OPTION_BY_ID.get(row.restoreOption)?.nameDe ?? row.restoreOption) : null,
          dimension: DIMENSION_LABEL_DE[row.dimension],
          kennzahl: info.metric,
          kennzahl_name: info.labelDe,
          status: OUTCOME_STATUS_DE[row.status],
          grund:
            row.status === "not_applicable"
              ? (info.notApplicableByScenarioDe?.[row.scenario] ?? info.notApplicableDe ?? null)
              : null,
          wert: modelled ? row.value : null,
          von: modelled ? row.valueLow : null,
          bis: modelled ? row.valueHigh : null,
          einheit: modelled ? (row.unit ?? info.unit) : null,
          konfidenz: modelled && row.confidence ? CONFIDENCE_DE[row.confidence] : null,
          methode: row.methodVersion,
        });
      }
    }
  }
  return records;
}

const CRITERIA_BY_METHOD = new Map(CITED_OUTCOME_METHODS.map((c) => [c.method.methodVersion, c.criteria]));

/**
 * The sources an outcome of one cell is computed from: the sources of the
 * method's input criteria that the cell has a value for. A row of the long
 * results table cites these, not every source of the site — the same rule
 * (every row cites its sources) at the precision of the row.
 */
export function outcomeSourceIds(methodVersion: string, values: ReadonlyMap<string, CriterionValue>): string[] {
  const ids = new Set<string>();
  for (const criterionId of CRITERIA_BY_METHOD.get(methodVersion) ?? []) {
    const value = values.get(criterionId);
    if (value) ids.add(value.sourceId);
  }
  return [...ids];
}
