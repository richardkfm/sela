// How an outcome reads on the comparison screen: which rows appear, in which
// order, and what each cell says. Pure, so the three states (ADR-0008 §3), the
// range rule (§2) and the rounding (design-language.md §8, "no false
// precision") are tested once rather than trusted in a page.
//
// Rules this module enforces:
//  - Every dimension appears, every scenario appears; a missing row is
//    "noch nicht modelliert", never an empty cell and never zero.
//  - A cited method's rows replace the illustrative placeholder of the same
//    dimension: the placeholder was only ever standing in for them.
//  - A value with a range shows the range; the central value is secondary.
//  - A delta between values that carry ranges is the delta of their central
//    values, and says so ("Δ der Mittelwerte") — the owner's decision of
//    2026-09-25, recorded in design-language.md §8.

import { CITED_OUTCOME_METHODS } from "./nature";
import type { OutcomeMetricInfo } from "./nature/method";
import { computeOutcomeDelta } from "./outcomes";
import { inCatalogueOrder } from "./restore/options";
import { OUTCOME_DIMENSIONS, SCENARIOS } from "./types";
import type { Confidence, OutcomeDimension, OutcomeRow, RestoreOptionId, Scenario } from "./types";

export const DIMENSION_LABEL_DE: Record<OutcomeDimension, string> = {
  energy: "Energie",
  climate: "Klima",
  nature_capital: "Naturkapital",
  soil_water: "Boden & Wasser",
  land_use: "Flächennutzung",
  local_benefit: "Regionaler Nutzen",
};

const CITED_BY_VERSION = new Map(CITED_OUTCOME_METHODS.map((c) => [c.method.methodVersion, c.method]));

/** Every method version the comparison screen reads: the illustrative placeholder and each cited method. */
export function comparisonMethodVersions(illustrativeVersion: string): string[] {
  return [illustrativeVersion, ...CITED_BY_VERSION.keys()];
}

// Units whose source resolves no better than whole units (format-value.ts).
const WHOLE_UNITS = new Set(["t C/ha", "t C", "mm/a", "%nFK"]);
// Tier 1 default factors, and typical plant factors for energy: two
// significant figures are already generous.
const TWO_SIGNIFICANT_UNITS = new Set(["t CO₂-Äq./ha·a", "t CO₂-Äq./a", "MWh/ha·a", "MWh/a", "MWp/ha", "MWp"]);

const INTEGER = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
const TWO_SIGNIFICANT = new Intl.NumberFormat("de-DE", { maximumSignificantDigits: 2 });
const UP_TO_ONE_DECIMAL = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });

/** A number as the screen writes it for this unit, with a typographic minus and no "−0". */
export function formatOutcomeNumber(value: number, unit: string | null): string {
  const format = unit && WHOLE_UNITS.has(unit) ? INTEGER : unit && TWO_SIGNIFICANT_UNITS.has(unit) ? TWO_SIGNIFICANT : UP_TO_ONE_DECIMAL;
  const text = format.format(value).replace("-", "−");
  return /^−0([,.]0*)?$/.test(text) ? text.slice(1) : text;
}

/**
 * A range "low bis high", or null where both ends read the same. A range that
 * crosses zero (dead wood under afforestation: −0.90 to +0.07) gets one number of
 * decimals for both ends, two significant digits on the larger end, and a "+" on
 * the upper end, so neither end reads more precise than the other and the sign
 * change is visible.
 */
export function formatOutcomeRange(low: number, high: number, unit: string | null): string | null {
  let lowText = formatOutcomeNumber(low, unit);
  let highText = formatOutcomeNumber(high, unit);
  if (low < 0 && high > 0) {
    if (!(unit && WHOLE_UNITS.has(unit))) {
      const decimals = Math.max(0, 1 - Math.floor(Math.log10(Math.max(-low, high))));
      const fixed = new Intl.NumberFormat("de-DE", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
      lowText = fixed.format(low).replace("-", "−");
      highText = fixed.format(high);
    }
    highText = `+${highText}`;
  }
  return lowText === highText ? null : `${lowText} bis ${highText}`;
}

export function formatOutcomeUnit(unit: string | null): string {
  if (unit === null) return "";
  return unit === "%nFK" ? "% nFK" : unit;
}

function withUnit(number: string, unit: string | null): string {
  const u = formatOutcomeUnit(unit);
  return u ? `${number} ${u}` : number;
}

function signed(value: number, unit: string | null): string {
  const text = formatOutcomeNumber(value, unit);
  if (text === "0") return "±0";
  return text.startsWith("−") ? text : `+${text}`;
}

export type OutcomeCell =
  | { readonly kind: "not_modelled" }
  | { readonly kind: "not_applicable"; readonly reasonDe: string | null }
  | {
      readonly kind: "value";
      /** The range with its unit when there is one, otherwise the value with its unit. */
      readonly valueText: string;
      /** "Mittel …" when the value carries a range; null otherwise. */
      readonly centralText: string | null;
      readonly confidence: Confidence;
      /** The change against the status quo, or null for the status quo itself and when there is none. */
      readonly deltaText: string | null;
    };

/** One cell of the comparison table. */
export function describeOutcomeCell(
  outcome: OutcomeRow | undefined,
  baseline: OutcomeRow | undefined,
  metricInfo?: OutcomeMetricInfo,
): OutcomeCell {
  if (!outcome || outcome.status === "not_modelled") return { kind: "not_modelled" };
  if (outcome.status === "not_applicable") {
    return {
      kind: "not_applicable",
      reasonDe: metricInfo?.notApplicableByScenarioDe?.[outcome.scenario] ?? metricInfo?.notApplicableDe ?? null,
    };
  }

  const value = outcome.value!;
  const { unit } = outcome;
  const hasRange = outcome.valueLow !== null && outcome.valueHigh !== null;
  const rangeText = hasRange ? formatOutcomeRange(outcome.valueLow!, outcome.valueHigh!, unit) : null;
  const showRange = rangeText !== null;

  let deltaText: string | null = null;
  if (baseline && outcome.scenario !== "status_quo") {
    const delta = computeOutcomeDelta(outcome, baseline);
    if (delta) {
      const baselineHasRange = baseline.valueLow !== null && baseline.valueHigh !== null;
      const label = hasRange || baselineHasRange ? "Δ der Mittelwerte" : "Δ";
      deltaText = `${label} ${signed(delta.delta, unit)}`;
    }
  }

  return {
    kind: "value",
    valueText: rangeText !== null ? withUnit(rangeText, unit) : withUnit(formatOutcomeNumber(value, unit), unit),
    centralText: showRange ? `Mittel ${formatOutcomeNumber(value, unit)}` : null,
    // A modelled row always has one (0002_domain_schema.sql, outcome CHECK).
    confidence: outcome.confidence!,
    deltaText,
  };
}

/**
 * One column of the comparison (ADR-0013 §5): a scenario, and under restore
 * one column per restoration option, in catalogue order — never by gain. A
 * restore column without an option is restore as one scenario: the fixture's,
 * or a cell where no option applies (the page then says why).
 */
export interface ComparisonColumn {
  readonly key: string;
  readonly scenario: Scenario;
  readonly restoreOption: RestoreOptionId | null;
}

export function columnKey(scenario: Scenario, restoreOption: RestoreOptionId | null): string {
  return restoreOption === null ? scenario : `${scenario}:${restoreOption}`;
}

/** Every scenario, restore expanded into the given options (or one column if there are none). */
export function comparisonColumns(restoreOptions: Iterable<RestoreOptionId>): ComparisonColumn[] {
  const options = inCatalogueOrder(restoreOptions);
  return SCENARIOS.flatMap((scenario): ComparisonColumn[] => {
    if (scenario !== "restore" || options.length === 0) {
      return [{ key: columnKey(scenario, null), scenario, restoreOption: null }];
    }
    return options.map((restoreOption) => ({ key: columnKey(scenario, restoreOption), scenario, restoreOption }));
  });
}

/** The restoration options the given rows carry. */
export function restoreOptionsIn(outcomes: readonly OutcomeRow[]): RestoreOptionId[] {
  return inCatalogueOrder(outcomes.flatMap((o) => (o.restoreOption === null ? [] : [o.restoreOption])));
}

export interface ComparisonLine {
  readonly dimension: OutcomeDimension;
  readonly metric: string;
  /** The metric's name under a cited method; null for an illustrative or empty dimension. */
  readonly metricLabelDe: string | null;
  /** The cited method this line comes from, or null. */
  readonly methodVersion: string | null;
  /** One cell per column, keyed by ComparisonColumn.key. */
  readonly cells: Readonly<Record<string, OutcomeCell>>;
}

/**
 * The comparison table's rows, dimension by dimension in the product's
 * order, metric by metric in each method's own order; one cell per column.
 * The columns default to every scenario with restore expanded into the
 * options the rows carry.
 */
export function buildComparisonLines(
  outcomes: readonly OutcomeRow[],
  columns: readonly ComparisonColumn[] = comparisonColumns(restoreOptionsIn(outcomes)),
): ComparisonLine[] {
  const lines: ComparisonLine[] = [];
  const cellsFor = (rows: readonly OutcomeRow[], info?: OutcomeMetricInfo) => {
    const byColumn = new Map(rows.map((r) => [columnKey(r.scenario, r.restoreOption), r]));
    const baseline = byColumn.get("status_quo");
    return Object.fromEntries(
      columns.map((c) => [c.key, describeOutcomeCell(byColumn.get(c.key), baseline, info)]),
    ) as Record<string, OutcomeCell>;
  };

  for (const dimension of OUTCOME_DIMENSIONS) {
    const inDimension = outcomes.filter((o) => o.dimension === dimension);
    const cited = inDimension.filter((o) => CITED_BY_VERSION.has(o.methodVersion));

    if (cited.length > 0) {
      for (const methodVersion of new Set(cited.map((o) => o.methodVersion))) {
        const method = CITED_BY_VERSION.get(methodVersion)!;
        for (const info of method.metrics) {
          const rows = cited.filter((o) => o.methodVersion === methodVersion && o.metric === info.metric);
          if (rows.length === 0) continue;
          lines.push({ dimension, metric: info.metric, metricLabelDe: info.labelDe, methodVersion, cells: cellsFor(rows, info) });
        }
      }
      continue;
    }

    // Illustrative placeholder (metric = dimension) or nothing at all: one line.
    lines.push({ dimension, metric: dimension, metricLabelDe: null, methodVersion: null, cells: cellsFor(inDimension) });
  }
  return lines;
}
