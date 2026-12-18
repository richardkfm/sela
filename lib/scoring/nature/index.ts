// The cited outcome methods (ADR-0008, docs/domain/scoring-criteria.md §4),
// and the one place that turns a method's per-unit results into outcome rows
// with their inputs. Pure: the materialiser does the I/O.

import { computeOutcomeRow } from "../outcomes";
import { SCENARIOS } from "../types";
import { PV_YIELD_CRITERIA, PV_YIELD_METHOD, pvYieldOutcomes } from "../energy/pv-yield";
import { AGRIPV_YIELD_CRITERIA, AGRIPV_YIELD_METHOD, agripvYieldOutcomes } from "../energy/agripv-yield";
import { AGRIPV_LANDUSE_CRITERIA, AGRIPV_LANDUSE_METHOD, agripvLandUseOutcomes } from "../land-use/agripv-din-spec";
import type { CriterionValue, OutcomeRow, RestoreOptionId, Scenario } from "../types";
import type { OutcomeMethod } from "./method";
import type { MetricOutcome } from "./peat-climate";
import { PEAT_CLIMATE_CRITERIA, PEAT_CLIMATE_METHOD, peatClimateOutcomes } from "./peat-climate";
import { WATER_CRITERIA, WATER_METHOD, waterOutcomes } from "./water";
import {
  AFFORESTATION_CARBON_CRITERIA,
  AFFORESTATION_CARBON_METHOD,
  MINERAL_SOIL_CARBON_CRITERIA,
  MINERAL_SOIL_CARBON_METHOD,
  RESTORE_LANDUSE_CRITERIA,
  RESTORE_LANDUSE_METHOD,
  afforestationCarbonOutcomes,
  mineralSoilCarbonOutcomes,
  restoreLandUseOutcomes,
} from "../restore/outcomes";

export interface CitedOutcomeMethod {
  readonly method: OutcomeMethod;
  /** Every criterion id the method reads. */
  readonly criteria: readonly string[];
  /**
   * The method's metrics for one unit and scenario. Under `restore` it is
   * called once per option that applies on the unit, never without one
   * (ADR-0013 §4); under every other scenario `restoreOption` is null.
   */
  readonly compute: (scenario: Scenario, values: readonly CriterionValue[], restoreOption: RestoreOptionId | null) => MetricOutcome[];
}

export const CITED_OUTCOME_METHODS: readonly CitedOutcomeMethod[] = [
  { method: PV_YIELD_METHOD, criteria: PV_YIELD_CRITERIA, compute: pvYieldOutcomes },
  { method: AGRIPV_YIELD_METHOD, criteria: AGRIPV_YIELD_CRITERIA, compute: agripvYieldOutcomes },
  { method: AGRIPV_LANDUSE_METHOD, criteria: AGRIPV_LANDUSE_CRITERIA, compute: agripvLandUseOutcomes },
  { method: PEAT_CLIMATE_METHOD, criteria: PEAT_CLIMATE_CRITERIA, compute: peatClimateOutcomes },
  { method: WATER_METHOD, criteria: WATER_CRITERIA, compute: waterOutcomes },
  // Phase C3 (decision-memo-restore-options.md W1–W3, 2026-12-14).
  { method: MINERAL_SOIL_CARBON_METHOD, criteria: MINERAL_SOIL_CARBON_CRITERIA, compute: mineralSoilCarbonOutcomes },
  { method: AFFORESTATION_CARBON_METHOD, criteria: AFFORESTATION_CARBON_CRITERIA, compute: afforestationCarbonOutcomes },
  { method: RESTORE_LANDUSE_METHOD, criteria: RESTORE_LANDUSE_CRITERIA, compute: restoreLandUseOutcomes },
];

export interface OutcomeRowWithInputs {
  readonly row: OutcomeRow;
  readonly criterionValueIds: readonly number[];
}

/**
 * Every scenario × metric row of one method for the given units — a row for
 * each, so no scenario is ever silently missing (mvp.md §8.3) — and under
 * `restore` one set per option that applies on the unit (ADR-0013 §3): a unit
 * with no applicable option has no restore rows, and the screen says so from
 * its restore_option_unit findings. Inputs must carry their database ids; a
 * modelled outcome whose inputs have none is an error, because its provenance
 * could not be written.
 */
export function* methodOutcomeRows(
  cited: CitedOutcomeMethod,
  unitIds: Iterable<string>,
  valuesByUnit: ReadonlyMap<string, readonly CriterionValue[]>,
  restoreOptionsByUnit: ReadonlyMap<string, readonly RestoreOptionId[]>,
): Generator<OutcomeRowWithInputs> {
  const { method } = cited;
  for (const spatialUnitId of unitIds) {
    const values = valuesByUnit.get(spatialUnitId) ?? [];
    for (const scenario of SCENARIOS) {
      const options: readonly (RestoreOptionId | null)[] =
        scenario === "restore" ? (restoreOptionsByUnit.get(spatialUnitId) ?? []) : [null];
      for (const restoreOption of options) {
        for (const { metric, result, inputs } of cited.compute(scenario, values, restoreOption)) {
          const row = computeOutcomeRow({
            spatialUnitId,
            scenario,
            restoreOption,
            dimension: method.dimension,
            metric,
            aggregated: result,
            methodVersion: method.methodVersion,
          });
          const criterionValueIds = inputs.map((v) => {
            if (v.id === undefined) {
              throw new Error(`criterion value ${v.criterionId} for ${spatialUnitId} has no id; outcome_input needs it`);
            }
            return v.id;
          });
          yield { row, criterionValueIds };
        }
      }
    }
  }
}
