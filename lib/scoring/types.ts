// Shared types for lib/scoring/. Mirrors the shape of
// lib/db/migrations/0002_domain_schema.sql exactly, so a row read from the
// database and a row this module produces are interchangeable — see
// docs/architecture/adr-0002-geodata-stack.md: this module is pure
// arithmetic and comparison over already-computed values, never geometry
// or raster math, and never I/O.

export type Scenario =
  | "status_quo"
  | "develop_pv"
  | "develop_agripv"
  | "develop_wind"
  | "preserve"
  | "restore";

/** Canonical enumeration order, matching the `outcome.scenario` CHECK constraint. */
export const SCENARIOS: readonly Scenario[] = [
  "status_quo",
  "develop_pv",
  "develop_agripv",
  "develop_wind",
  "preserve",
  "restore",
];

/**
 * A restoration option of the catalogue (ADR-0013, lib/scoring/restore/options.ts).
 * `restore` is one scenario; an option key on its outcome rows says which
 * option a row belongs to. Phase C2 added cropland_to_grassland, afforestation,
 * forest_conversion and floodplain (decision-memo-restore-options.md, 2026-12-14).
 */
export type RestoreOptionId =
  | "peat_rewetting"
  | "cropland_to_grassland"
  | "afforestation"
  | "forest_conversion"
  | "floodplain";

export type Technology = "pv" | "agripv" | "wind";

/** Canonical enumeration order, matching the `suitability_verdict.technology` CHECK constraint. */
export const TECHNOLOGIES: readonly Technology[] = ["pv", "agripv", "wind"];

export type OutcomeDimension =
  | "energy"
  | "climate"
  | "nature_capital"
  | "soil_water"
  | "land_use"
  | "local_benefit";

/** Canonical enumeration order, matching the `outcome.dimension` CHECK constraint. */
export const OUTCOME_DIMENSIONS: readonly OutcomeDimension[] = [
  "energy",
  "climate",
  "nature_capital",
  "soil_water",
  "land_use",
  "local_benefit",
];

export type Direction = "higher_better" | "lower_better" | "non_monotonic";

export type Confidence = "high" | "medium" | "low";

/**
 * `not_modelled`: the method does not cover this unit (yet). `not_applicable`:
 * the method covers it and finds nothing to measure — e.g. no peat soil for a
 * peat-emission metric (ADR-0008). Neither is ever rendered as zero.
 */
export type OutcomeStatus = "modelled" | "not_modelled" | "not_applicable";

/**
 * `suitable`/`unsuitable`: a weighted score against a threshold — used only by
 * the illustrative fixture. The classified states carry no score (ADR-0009):
 * `excluded` cites a statute; `not_considered` ("nicht vorgesehen"),
 * `restricted` ("eingeschränkt") and `unrestricted` ("ohne Einschränkung")
 * cite the tier a category criterion placed the unit in — sela's own
 * classification, never a planning or permission statement.
 */
export type SuitabilityVerdictLabel =
  | "suitable"
  | "unsuitable"
  | "excluded"
  | "not_considered"
  | "restricted"
  | "unrestricted";

/** The classes a category criterion can place a unit in (ADR-0009). */
export type CategoryClass = "not_considered" | "restricted" | "unrestricted";

/**
 * A `criterion_definition` row. Real rows (with a confirmed weight) are
 * scoring-gate work — see docs/domain/scoring-criteria.md. This module
 * accepts them as plain data; it does not know or assume any particular
 * weight is "real".
 */
export interface CriterionDefinition {
  readonly id: string;
  readonly sourceId: string;
  readonly direction: Direction;
  readonly weight: number;
  readonly isHardConstraint: boolean;
  /**
   * A category criterion sorts units into named classes and never enters the
   * weighted score; it can make a unit `not_considered` (ADR-0009). Absent
   * means false.
   */
  readonly isCategory?: boolean;
  readonly appliesTo: readonly string[];
  readonly methodVersion: string;
}

/** A `criterion_value` row: one measured value for one spatial unit. */
export interface CriterionValue {
  /** The row id, when read from the database — what `outcome_input` points to (ADR-0008). */
  readonly id?: number;
  readonly criterionId: string;
  readonly spatialUnitId: string;
  readonly value: number;
  readonly unit: string | null;
  readonly confidence: Confidence;
  readonly sourceId: string;
  readonly methodVersion: string;
}

/** A `suitability_verdict` row — flow F2. */
export interface SuitabilityVerdict {
  readonly spatialUnitId: string;
  readonly technology: Technology;
  readonly verdict: SuitabilityVerdictLabel;
  readonly score: number | null;
  /** Null when excluded or not considered, and when no criterion falls clearly below the region's best (Q5). */
  readonly limitingCriterionId: string | null;
  /** The criterion that decided a classified verdict (every state but suitable/unsuitable). */
  readonly excludedByCriterionId: string | null;
  readonly methodVersion: string;
  /**
   * Prüfhinweise on this unit for this technology (lib/scoring/protection-flags.ts),
   * counted at materialisation; absent where the rule does not apply.
   */
  readonly protectionFlagCount?: number | null;
}

/**
 * An `outcome` row. status = 'not_modelled' is a first-class state (mvp.md §8.3).
 * `metric` is one measure within the dimension, with one unit in every
 * scenario; rows written before ADR-0008 carry `metric = dimension`.
 * `valueLow`/`valueHigh`, when set, are the range the interface shows instead
 * of `value` alone.
 */
export interface OutcomeRow {
  readonly spatialUnitId: string;
  readonly scenario: Scenario;
  /**
   * The restoration option (ADR-0013): set only under `restore`, and always
   * there for a cited method; null under `restore` only for the illustrative
   * fixture's undifferentiated restore.
   */
  readonly restoreOption: RestoreOptionId | null;
  readonly dimension: OutcomeDimension;
  readonly metric: string;
  readonly value: number | null;
  readonly valueLow: number | null;
  readonly valueHigh: number | null;
  readonly unit: string | null;
  readonly confidence: Confidence | null;
  readonly status: OutcomeStatus;
  readonly methodVersion: string;
}

/**
 * The delta between a scenario's outcome and the status_quo baseline for
 * the same dimension. Not a stored table — computed on demand from two
 * `OutcomeRow`s, since deltas are always relative to whichever baseline row
 * is current for a given method_version.
 */
export interface OutcomeDelta {
  readonly spatialUnitId: string;
  readonly scenario: Scenario;
  readonly restoreOption: RestoreOptionId | null;
  readonly dimension: OutcomeDimension;
  readonly metric: string;
  readonly baselineValue: number;
  readonly scenarioValue: number;
  readonly delta: number;
  readonly unit: string | null;
}

/** Raised when a scoring function is called without enough data to produce a result. */
export class SelaScoringError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SelaScoringError";
  }
}
