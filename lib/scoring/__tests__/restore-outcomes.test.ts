import assert from "node:assert/strict";
import { test } from "node:test";
import { methodOutcomeRows, CITED_OUTCOME_METHODS } from "../nature";
import {
  AFFORESTATION_BIOMASS_SPAN,
  AFFORESTATION_DEAD_WOOD_SPAN,
  AFFORESTATION_MINERAL_SOIL_VALUE,
  ARABLE_AREA_RELEASED,
  FOREST_BIOMASS_CARBON_CHANGE,
  FOREST_DEAD_WOOD_CARBON_CHANGE,
  FOREST_MINERAL_SOIL_CARBON_CHANGE,
  GRASSLAND_SOIL_CARBON_SPAN,
  MINERAL_SOIL_CARBON_CHANGE,
  afforestationCarbonOutcomes,
  mineralSoilCarbonOutcomes,
  restoreLandUseOutcomes,
} from "../restore/outcomes";
import type { CriterionValue } from "../types";

let nextId = 1;
function cv(criterionId: string, value: number): CriterionValue {
  return { id: nextId++, criterionId, spatialUnitId: "u", value, unit: null, confidence: "medium", sourceId: "test", methodVersion: "test" };
}
const arableMineral = () => [cv("agripv_farmland", 1), cv("peat_share", 0), cv("peat_organic_unassessed_share", 0)];
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.005, `${a} ≈ ${b}`);

test("the inventory factors in t CO₂: grassland −2.94 (−3.49 to −2.38), afforestation biomass −11.81 ±46 %", () => {
  close(GRASSLAND_SOIL_CARBON_SPAN.value, -2.937);
  close(GRASSLAND_SOIL_CARBON_SPAN.low, -3.4915);
  close(GRASSLAND_SOIL_CARBON_SPAN.high, -2.3825);
  close(AFFORESTATION_BIOMASS_SPAN.value, -11.807);
  close(AFFORESTATION_BIOMASS_SPAN.low, -17.238);
  close(AFFORESTATION_BIOMASS_SPAN.high, -6.375);
});

test("soil carbon: valued only under its own option; 0 for status quo and preserve (W1); not modelled under develop", () => {
  const v = arableMineral();
  const own = mineralSoilCarbonOutcomes("restore", v, "cropland_to_grassland")[0]!;
  assert.equal(own.metric, MINERAL_SOIL_CARBON_CHANGE);
  assert.ok(own.result && typeof own.result === "object");
  close(own.result.value, GRASSLAND_SOIL_CARBON_SPAN.value);
  assert.equal(own.inputs.length, 3);
  assert.equal(mineralSoilCarbonOutcomes("restore", v, "afforestation")[0]!.result, null);
  const sq = mineralSoilCarbonOutcomes("status_quo", v, null)[0]!.result;
  assert.ok(sq && typeof sq === "object" && sq.value === 0);
  assert.equal(mineralSoilCarbonOutcomes("develop_pv", v, null)[0]!.result, null);
});

test("afforestation: mineral soil −4.26 without a range, dead wood −0.41 (−0.90 to +0.07) — the band may cross zero", () => {
  close(AFFORESTATION_MINERAL_SOIL_VALUE, -4.257);
  close(AFFORESTATION_DEAD_WOOD_SPAN.value, -0.4143);
  close(AFFORESTATION_DEAD_WOOD_SPAN.low, -0.9026);
  close(AFFORESTATION_DEAD_WOOD_SPAN.high, 0.0739);
});

test("afforestation: three pools as three metrics, valued under afforestation only, never summed", () => {
  const v = arableMineral();
  const own = afforestationCarbonOutcomes("restore", v, "afforestation");
  assert.deepEqual(own.map((o) => o.metric), [FOREST_BIOMASS_CARBON_CHANGE, FOREST_MINERAL_SOIL_CARBON_CHANGE, FOREST_DEAD_WOOD_CARBON_CHANGE]);
  const [biomass, soil, deadWood] = own.map((o) => o.result);
  assert.ok(biomass && typeof biomass === "object" && soil && typeof soil === "object" && deadWood && typeof deadWood === "object");
  close(biomass.value, AFFORESTATION_BIOMASS_SPAN.value);
  close(soil.value, AFFORESTATION_MINERAL_SOIL_VALUE);
  assert.equal(soil.low, undefined);
  assert.equal(soil.high, undefined);
  close(deadWood.value, AFFORESTATION_DEAD_WOOD_SPAN.value);
  for (const o of afforestationCarbonOutcomes("restore", v, "cropland_to_grassland")) assert.equal(o.result, null);
  for (const o of afforestationCarbonOutcomes("preserve", v, null)) {
    assert.ok(o.result && typeof o.result === "object" && o.result.value === 0);
  }
  for (const o of afforestationCarbonOutcomes("status_quo", [cv("agripv_farmland", 2)], null)) assert.equal(o.result, "not_applicable");
});

test("released arable area: 1 ha per ha under both arable options, 0 otherwise, not applicable off arable mineral land", () => {
  const v = arableMineral();
  for (const option of ["cropland_to_grassland", "afforestation"] as const) {
    const r = restoreLandUseOutcomes("restore", v, option)[0]!;
    assert.equal(r.metric, ARABLE_AREA_RELEASED);
    assert.ok(r.result && typeof r.result === "object" && r.result.value === 1 && r.result.unit === "ha/ha");
  }
  assert.equal(restoreLandUseOutcomes("restore", v, "floodplain")[0]!.result, null);
  const onPeat = [cv("agripv_farmland", 1), cv("peat_share", 0.5), cv("peat_organic_unassessed_share", 0)];
  assert.equal(restoreLandUseOutcomes("preserve", onPeat, null)[0]!.result, "not_applicable");
  assert.equal(restoreLandUseOutcomes("preserve", [], null)[0]!.result, null);
});

test("restore rows are written only per applying option, and carry it", () => {
  const cited = CITED_OUTCOME_METHODS.find((m) => m.method.methodVersion === "mineral-soil-carbon-nir2026-v1")!;
  const rows = [
    ...methodOutcomeRows(cited, ["u"], new Map([["u", arableMineral()]]), new Map([["u", ["cropland_to_grassland", "afforestation"] as const]])),
  ];
  const restore = rows.filter((r) => r.row.scenario === "restore");
  assert.deepEqual(restore.map((r) => r.row.restoreOption), ["cropland_to_grassland", "afforestation"]);
  assert.equal(restore[0]!.row.status, "modelled");
  assert.equal(restore[1]!.row.status, "not_modelled");
});
