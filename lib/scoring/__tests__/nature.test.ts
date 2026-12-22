import assert from "node:assert/strict";
import { test } from "node:test";

import { methodOutcomeRows, CITED_OUTCOME_METHODS } from "../nature";
import {
  GWP100_CH4,
  GWP100_N2O,
  PEAT_CLIMATE_METHOD,
  PEAT_CLIMATE_METHOD_VERSION,
  drainedBalance,
  grasslandBalance,
  peatClimateOutcomes,
  rewettedBalance,
} from "../nature/peat-climate";
import { waterOutcomes } from "../nature/water";
import type { CriterionValue, Scenario } from "../types";

const UNIT = "00000000-0000-0000-0000-000000000001";
let nextId = 1;
function cv(criterionId: string, value: number): CriterionValue {
  return {
    id: nextId++,
    criterionId,
    spatialUnitId: UNIT,
    value,
    unit: null,
    confidence: "medium",
    sourceId: "test",
    methodVersion: "test",
  };
}

const close = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `expected ${expected}, got ${actual}`);

/** The option the materialiser passes: peat_rewetting under restore, none elsewhere. */
function optionFor(scenario: Scenario): "peat_rewetting" | null {
  return scenario === "restore" ? "peat_rewetting" : null;
}

test("GWP100 values are the AR5 values the German inventory uses", () => {
  assert.equal(GWP100_CH4, 28);
  assert.equal(GWP100_N2O, 265);
});

test("drained cropland balance adds CO2, DOC, CH4 (Eq. 2.6) and N2O, with bounds added", () => {
  const c = 44 / 12;
  const ch4 = (landEf: number, ditchEf: number) => (0.95 * landEf + 0.05 * ditchEf) * 28 / 1000;
  const n2o = (ef: number) => ef * (44 / 28) * 265 / 1000;
  const b = drainedBalance("cropland");
  close(b.value, 7.9 * c + 0.31 * c + ch4(0, 1165) + n2o(13));
  close(b.low, 6.5 * c + 0.19 * c + ch4(-2.8, 335) + n2o(8.2));
  close(b.high, 9.4 * c + 0.46 * c + ch4(2.8, 1995) + n2o(18));
});

test("grassland spans shallow- to deep-drained central values, midpoint stored", () => {
  const shallow = drainedBalance("grassland_shallow").value;
  const deep = drainedBalance("grassland_deep").value;
  const g = grasslandBalance();
  close(g.low, shallow);
  close(g.high, deep);
  close(g.value, (shallow + deep) / 2);
});

test("rewetted balance: CO2 and DOC as CO2-C, CH4 as CH4-C, no ditch term, no N2O", () => {
  const c = 44 / 12;
  const r = rewettedBalance();
  close(r.value, 0.5 * c + 0.24 * c + 216 * (16 / 12) * 28 / 1000);
  close(r.low, -0.71 * c + 0.14 * c + 0);
  close(r.high, 1.71 * c + 0.36 * c + 856 * (16 / 12) * 28 / 1000);
});

function metric(outcomes: ReturnType<typeof peatClimateOutcomes>, name: string) {
  const found = outcomes.find((o) => o.metric === name);
  assert.ok(found, `metric ${name} missing`);
  return found;
}

test("a cell the peat map checked and found empty is not_applicable, not not_modelled", () => {
  const values = [cv("peat_share", 0), cv("peat_organic_unassessed_share", 0)];
  for (const scenario of ["status_quo", "preserve", "restore"] as Scenario[]) {
    const out = peatClimateOutcomes(scenario, values, optionFor(scenario));
    assert.equal(metric(out, "peat_carbon_stock").result, "not_applicable");
    assert.equal(metric(out, "peat_ghg_balance").result, "not_applicable");
  }
});

test("organic-rich soil the method does not cover is not_modelled, never not_applicable", () => {
  const out = peatClimateOutcomes("status_quo", [cv("peat_share", 0), cv("peat_organic_unassessed_share", 0.4)]);
  assert.equal(metric(out, "peat_ghg_balance").result, null);
  assert.equal(metric(out, "peat_carbon_stock").result, null);
});

test("a missing peat share is not checked: not_modelled", () => {
  const out = peatClimateOutcomes("status_quo", []);
  assert.equal(metric(out, "peat_ghg_balance").result, null);
});

test("half-peat cropland cell: drained balance scaled by share; preserve equals status quo; restore rewetted", () => {
  const values = [cv("peat_share", 0.5), cv("peat_organic_unassessed_share", 0), cv("peat_carbon_stock", 300), cv("pv_land_cover", 211)];
  const sq = metric(peatClimateOutcomes("status_quo", values), "peat_ghg_balance").result;
  const pr = metric(peatClimateOutcomes("preserve", values), "peat_ghg_balance").result;
  const re = metric(peatClimateOutcomes("restore", values, "peat_rewetting"), "peat_ghg_balance").result;
  assert.ok(sq && typeof sq === "object" && pr && typeof pr === "object" && re && typeof re === "object");
  close(sq.value, drainedBalance("cropland").value * 0.5);
  assert.deepEqual(pr, sq);
  close(re.value, rewettedBalance().value * 0.5);
  assert.equal(sq.confidence, "low");
  assert.equal(sq.unit, "t CO₂-Äq./ha·a");
});

test("the carbon stock is the same in status quo, preserve and restore, and not modelled under develop", () => {
  const values = [cv("peat_share", 1), cv("peat_organic_unassessed_share", 0), cv("peat_carbon_stock", 420), cv("pv_land_cover", 231)];
  for (const scenario of ["status_quo", "preserve", "restore"] as Scenario[]) {
    assert.deepEqual(metric(peatClimateOutcomes(scenario, values, optionFor(scenario)), "peat_carbon_stock").result, {
      value: 420,
      unit: "t C/ha",
      confidence: "medium",
    });
  }
  for (const o of peatClimateOutcomes("develop_pv", values)) assert.equal(o.result, null);
});

test("peat under a land cover without a Tier 1 row here (forest) is not modelled", () => {
  const out = peatClimateOutcomes("status_quo", [cv("peat_share", 1), cv("peat_organic_unassessed_share", 0), cv("pv_land_cover", 311)]);
  assert.equal(metric(out, "peat_ghg_balance").result, null);
});

test("water: preserve keeps today's values; restore is not modelled, not 'does not apply'", () => {
  const values = [cv("water_percolation", 60), cv("water_root_zone_moisture", 70), cv("peat_share", 0.25), cv("pv_land_cover", 231)];
  const sq = waterOutcomes("status_quo", values);
  assert.deepEqual(waterOutcomes("preserve", values), sq);
  const perc = sq.find((o) => o.metric === "percolation")!;
  assert.deepEqual(perc.result, { value: 60, unit: "mm/a", confidence: "medium" });
  for (const scenario of ["restore", "develop_pv", "develop_agripv", "develop_wind"] as Scenario[]) {
    for (const o of waterOutcomes(scenario, values)) assert.equal(o.result, null);
  }
});

test("water without a model value is not modelled", () => {
  for (const o of waterOutcomes("status_quo", [cv("peat_share", 0)])) assert.equal(o.result, null);
});

test("every method names each metric it writes, and each not_applicable metric has a reason", () => {
  for (const cited of CITED_OUTCOME_METHODS) {
    const written = new Set(cited.compute("status_quo", [], null).map((o) => o.metric));
    assert.deepEqual(new Set(cited.method.metrics.map((m) => m.metric)), written);
  }
  const values = [cv("peat_share", 0), cv("peat_organic_unassessed_share", 0)];
  const peat = CITED_OUTCOME_METHODS.find((m) => m.method.methodVersion === PEAT_CLIMATE_METHOD_VERSION)!;
  for (const o of peat.compute("status_quo", values, null)) {
    if (o.result === "not_applicable") {
      assert.ok(peat.method.metrics.find((m) => m.metric === o.metric)?.notApplicableDe);
    }
  }
});

test("methodOutcomeRows writes every scenario × metric, with inputs for each modelled row", () => {
  const values = [cv("peat_share", 1), cv("peat_organic_unassessed_share", 0), cv("peat_carbon_stock", 400), cv("pv_land_cover", 211)];
  const peat = CITED_OUTCOME_METHODS.find((m) => m.method.methodVersion === PEAT_CLIMATE_METHOD_VERSION)!;
  const rows = [...methodOutcomeRows(peat, [UNIT], new Map([[UNIT, values]]), new Map([[UNIT, ["peat_rewetting"] as const]]))];
  assert.equal(rows.length, 6 * 2);
  const restore = rows.filter((r) => r.row.scenario === "restore");
  assert.ok(restore.every((r) => r.row.restoreOption === "peat_rewetting"));
  assert.ok(rows.filter((r) => r.row.scenario !== "restore").every((r) => r.row.restoreOption === null));
  for (const { row, criterionValueIds } of rows) {
    assert.equal(row.dimension, "climate");
    if (row.status === "modelled") assert.ok(criterionValueIds.length > 0);
  }
  const develop = rows.filter((r) => r.row.scenario.startsWith("develop_"));
  assert.ok(develop.every((r) => r.row.status === "not_modelled"));
});

test("methodOutcomeRows refuses inputs without a database id", () => {
  const values: CriterionValue[] = [{ ...cv("peat_carbon_stock", 1), id: undefined }];
  const peat = CITED_OUTCOME_METHODS.find((m) => m.method.methodVersion === PEAT_CLIMATE_METHOD_VERSION)!;
  assert.throws(() => [...methodOutcomeRows(peat, [UNIT], new Map([[UNIT, values]]), new Map())]);
});

test("methodOutcomeRows writes no restore rows for a unit without an applicable option (ADR-0013 §3)", () => {
  const values = [cv("peat_share", 0), cv("peat_organic_unassessed_share", 0)];
  const peat = CITED_OUTCOME_METHODS.find((m) => m.method.methodVersion === PEAT_CLIMATE_METHOD_VERSION)!;
  const rows = [...methodOutcomeRows(peat, [UNIT], new Map([[UNIT, values]]), new Map())];
  assert.equal(rows.length, 5 * 2);
  assert.ok(rows.every((r) => r.row.scenario !== "restore"));
});

test("peat climate: the rewetted balance belongs to peat_rewetting only", () => {
  const values = [cv("peat_share", 1), cv("peat_organic_unassessed_share", 0), cv("pv_land_cover", 211)];
  const rewetted = metric(peatClimateOutcomes("restore", values, "peat_rewetting"), "peat_ghg_balance").result;
  assert.ok(rewetted !== null && rewetted !== "not_applicable");
  // Without an option (never called so by the materialiser) there is no rewetting to assume.
  assert.equal(metric(peatClimateOutcomes("restore", values, null), "peat_ghg_balance").result, null);
});

// peat-climate-ipcc2013-v2 (decision-memo-sachsen-nature.md, decided 2026-12-22).

test("Brandenburg's values under v2 are v1's, to the last digit", () => {
  // Printed by the v1 code on 2026-12-22 for a full-peat cell — literals on purpose, not recomputed.
  const V1 = {
    211: { today: [37.14790476190476, 28.339234285714284, 46.51652761904762], rewetted: [10.777333333333333, -2.09, 39.54733333333333] },
    231: { today: [22.876399999999997, 16.778152380952378, 28.974647619047616], rewetted: [10.777333333333333, -2.09, 39.54733333333333] },
  } as const;
  for (const clc of [211, 231] as const) {
    const values = [cv("peat_share", 1), cv("peat_organic_unassessed_share", 0), cv("peat_carbon_stock", 420), cv("pv_land_cover", clc)];
    for (const scenario of ["status_quo", "preserve", "restore"] as Scenario[]) {
      const out = peatClimateOutcomes(scenario, values, optionFor(scenario));
      const [value, low, high] = scenario === "restore" ? V1[clc].rewetted : V1[clc].today;
      assert.deepEqual(metric(out, "peat_ghg_balance").result, { value, low, high, unit: "t CO₂-Äq./ha·a", confidence: "low" });
      assert.deepEqual(metric(out, "peat_carbon_stock").result, { value: 420, unit: "t C/ha", confidence: "medium" });
    }
  }
});

const note = (name: string, values: CriterionValue[]) => {
  const outcome = metric(peatClimateOutcomes("status_quo", values), name);
  const modelled = outcome.result !== null && outcome.result !== "not_applicable";
  return PEAT_CLIMATE_METHOD.metrics.find((m) => m.metric === name)!.cellNoteDe!(outcome.inputs, modelled);
};
const saxon = (peat: number, organic: number, bog: number, clc: number) => [
  cv("peat_share", peat), cv("peat_organic_unassessed_share", organic), cv("peat_bog_share", bog), cv("pv_land_cover", clc),
];

test("raised bog alone: the balance stays open, never 'no peat here', and the screen says Hochmoor (S3)", () => {
  for (const clc of [211, 231, 312]) {
    const values = saxon(0, 0, 0.6, clc);
    for (const scenario of ["status_quo", "preserve"] as Scenario[]) {
      const out = peatClimateOutcomes(scenario, values);
      assert.equal(metric(out, "peat_ghg_balance").result, null);
      assert.equal(metric(out, "peat_carbon_stock").result, null);
    }
    assert.match(note("peat_ghg_balance", values)!, /Hier liegt Hochmoor/);
  }
});

test("fen beside raised bog: the fen share is modelled, the bog is named as left out", () => {
  const values = saxon(0.5, 0, 0.2, 231);
  const { result, inputs } = metric(peatClimateOutcomes("status_quo", values), "peat_ghg_balance");
  assert.ok(result !== null && typeof result === "object");
  close(result.value, grasslandBalance().value * 0.5);
  assert.ok(inputs.some((v) => v.criterionId === "peat_bog_share"));
  assert.match(note("peat_ghg_balance", values)!, /Hochmoor.*nicht enthalten/);
});

test("Saxon fen: a balance on farmland, none under forest, and no carbon stock either way (S4)", () => {
  const field = peatClimateOutcomes("status_quo", saxon(1, 0, 0, 211));
  assert.ok(typeof metric(field, "peat_ghg_balance").result === "object" && metric(field, "peat_ghg_balance").result !== null);
  assert.equal(metric(field, "peat_carbon_stock").result, null);
  assert.match(note("peat_carbon_stock", saxon(1, 0, 0, 211))!, /keinen Kohlenstoffvorrat/);
  assert.equal(note("peat_ghg_balance", saxon(1, 0, 0, 211)), null);
  assert.equal(metric(peatClimateOutcomes("status_quo", saxon(1, 0, 0, 312)), "peat_ghg_balance").result, null);
  assert.match(note("peat_ghg_balance", saxon(1, 0, 0, 312))!, /Wald/);
});

test("a Saxon cell without any organic soil is not_applicable; Moorfolgeboden alone is open, with its reason", () => {
  for (const o of peatClimateOutcomes("status_quo", saxon(0, 0, 0, 211))) assert.equal(o.result, "not_applicable");
  assert.equal(metric(peatClimateOutcomes("status_quo", saxon(0, 0.4, 0, 211)), "peat_ghg_balance").result, null);
  assert.match(note("peat_ghg_balance", saxon(0, 0.4, 0, 211))!, /Moorgley/);
});
