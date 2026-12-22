import assert from "node:assert/strict";
import { test } from "node:test";
import { computeOutcomeRow } from "../outcomes";
import {
  RESTORE_OPTIONS,
  RESTORE_OPTION_CRITERIA,
  findRestoreOptions,
  inCatalogueOrder,
  restoreContextOf,
  type RestoreContext,
} from "../restore/options";
import type { CriterionValue, RestoreOptionId } from "../types";

const UNIT = "unit-1";
let nextId = 1;
function cv(criterionId: string, value: number): CriterionValue {
  return { id: nextId++, criterionId, spatialUnitId: UNIT, value, unit: null, confidence: "medium", sourceId: "test", methodVersion: "test" };
}
const BB: RestoreContext = { landAgs: "12" };
const SN: RestoreContext = { landAgs: "14" };
const finding = (id: RestoreOptionId, values: CriterionValue[], context: RestoreContext = BB) =>
  findRestoreOptions(values, context).find((f) => f.option.id === id)!.finding;
const rewetting = (values: CriterionValue[]) => finding("peat_rewetting", values);

test("the catalogue: unique ids, a stated rule, every criterion read declared", () => {
  assert.equal(new Set(RESTORE_OPTIONS.map((o) => o.id)).size, RESTORE_OPTIONS.length);
  for (const o of RESTORE_OPTIONS) {
    assert.ok(o.appliesWhereDe.trim().length > 0);
    for (const c of o.criteria) assert.ok(RESTORE_OPTION_CRITERIA.includes(c));
  }
});

test("one finding per catalogue option, in catalogue order", () => {
  assert.deepEqual(
    findRestoreOptions([], BB).map((f) => f.option.id),
    RESTORE_OPTIONS.map((o) => o.id),
  );
  assert.deepEqual(inCatalogueOrder(["floodplain", "peat_rewetting", "afforestation"]), ["peat_rewetting", "afforestation", "floodplain"]);
  assert.deepEqual(
    RESTORE_OPTIONS.map((o) => o.id),
    ["peat_rewetting", "cropland_to_grassland", "afforestation", "forest_conversion", "floodplain"],
  );
});

test("peat rewetting applies where the map shows peat, and cites the peat share", () => {
  const peat = cv("peat_share", 0.3);
  const f = rewetting([peat, cv("peat_organic_unassessed_share", 0.1)]);
  assert.equal(f.status, "applies");
  assert.deepEqual(f.inputs, [peat]);
  assert.equal(f.reasonDe, null);
});

test("peat rewetting does not apply where the map shows neither peat nor organic-rich soil", () => {
  const f = rewetting([cv("peat_share", 0), cv("peat_organic_unassessed_share", 0)]);
  assert.equal(f.status, "not_applicable");
  assert.equal(f.inputs.length, 2);
  assert.ok(f.reasonDe);
});

test("peat rewetting is not checked — never 'does not apply' — on soils the map does not classify, or without a map", () => {
  assert.equal(rewetting([cv("peat_share", 0), cv("peat_organic_unassessed_share", 0.2)]).status, "not_checked");
  assert.equal(rewetting([cv("peat_share", 0)]).status, "not_checked");
  const noMap = rewetting([]);
  assert.equal(noMap.status, "not_checked");
  assert.match(noMap.reasonDe!, /keine Moorbodenkarte/);
});

test("raised bog alone is not checked, with Hochmoor as the reason; fen beside it applies (S3, S5)", () => {
  const bogOnly = rewetting([cv("peat_share", 0), cv("peat_organic_unassessed_share", 0), cv("peat_bog_share", 0.7)]);
  assert.equal(bogOnly.status, "not_checked");
  assert.match(bogOnly.reasonDe!, /Hochmoor/);
  assert.ok(bogOnly.inputs.some((v) => v.criterionId === "peat_bog_share"));
  assert.equal(rewetting([cv("peat_share", 0.1), cv("peat_organic_unassessed_share", 0), cv("peat_bog_share", 0.7)]).status, "applies");
  assert.equal(rewetting([cv("peat_share", 0), cv("peat_organic_unassessed_share", 0), cv("peat_bog_share", 0)]).status, "not_applicable");
});

test("an outcome row carries a restoration option only under restore", () => {
  const base = { spatialUnitId: UNIT, dimension: "climate", metric: "m", aggregated: null, methodVersion: "v" } as const;
  assert.equal(computeOutcomeRow({ ...base, scenario: "restore", restoreOption: "peat_rewetting" }).restoreOption, "peat_rewetting");
  assert.equal(computeOutcomeRow({ ...base, scenario: "preserve" }).restoreOption, null);
  assert.throws(() => computeOutcomeRow({ ...base, scenario: "preserve", restoreOption: "peat_rewetting" }));
});

// Phase C2 (decision-memo-restore-options.md, decided 2026-12-14).

const arable = () => cv("agripv_farmland", 1);
const mineral = () => [cv("peat_share", 0), cv("peat_organic_unassessed_share", 0)];

for (const id of ["cropland_to_grassland", "afforestation"] as const) {
  test(`${id} applies on DFBK arable land on mineral soil (K1–K3), citing all three inputs`, () => {
    const f = finding(id, [arable(), ...mineral()]);
    assert.equal(f.status, "applies");
    assert.deepEqual(f.inputs.map((v) => v.criterionId), ["agripv_farmland", "peat_share", "peat_organic_unassessed_share"]);
  });

  test(`${id}: on peat the rewetting is the option; on organic soil not checked; off arable land does not apply`, () => {
    const onPeat = finding(id, [arable(), cv("peat_share", 0.2), cv("peat_organic_unassessed_share", 0)]);
    assert.equal(onPeat.status, "not_applicable");
    assert.match(onPeat.reasonDe!, /Moorwiedervernässung/);
    assert.equal(finding(id, [arable(), cv("peat_share", 0), cv("peat_organic_unassessed_share", 0.3)]).status, "not_checked");
    const grassland = finding(id, [cv("agripv_farmland", 2), ...mineral()]);
    assert.equal(grassland.status, "not_applicable");
    assert.deepEqual(grassland.inputs.map((v) => v.criterionId), ["agripv_farmland"]);
    assert.equal(finding(id, mineral()).status, "not_checked");
  });

  test(`${id} is not checked outside Brandenburg (K8), whatever the inputs`, () => {
    const f = finding(id, [arable(), ...mineral()], SN);
    assert.equal(f.status, "not_checked");
    assert.match(f.reasonDe!, /nur für Brandenburg/);
  });
}

const lfb = (share: number) => cv("forest_lfb_share", share);

test("forest conversion applies on CORINE 312 confirmed by the LFB forest areas on half the cell (K4, C4)", () => {
  assert.equal(finding("forest_conversion", [cv("pv_land_cover", 312), lfb(0.5)]).status, "applies");
  assert.deepEqual(
    finding("forest_conversion", [cv("pv_land_cover", 312), lfb(0.9)]).inputs.map((v) => v.criterionId),
    ["pv_land_cover", "forest_lfb_share"],
  );
  const notForest = finding("forest_conversion", [cv("pv_land_cover", 312), lfb(0.49)]);
  assert.equal(notForest.status, "not_applicable");
  assert.match(notForest.reasonDe!, /Forstgrunddaten/);
  assert.equal(finding("forest_conversion", [cv("pv_land_cover", 312)]).status, "not_checked");
  assert.equal(finding("forest_conversion", [cv("pv_land_cover", 313), lfb(1)]).status, "not_applicable");
  assert.equal(finding("forest_conversion", []).status, "not_checked");
  assert.equal(finding("forest_conversion", [cv("pv_land_cover", 312), lfb(1)], SN).status, "not_checked");
});

test("conifers on peat: rewetting and forest conversion both apply (K4b), unranked", () => {
  const values = [cv("pv_land_cover", 312), lfb(1), cv("peat_share", 0.4), cv("peat_organic_unassessed_share", 0)];
  const applying = findRestoreOptions(values, BB).filter((f) => f.finding.status === "applies").map((f) => f.option.id);
  assert.deepEqual(applying, ["peat_rewetting", "forest_conversion"]);
});

test("floodplain applies on any share of either LfU dataset (K5, K6) and carries the soil classes as facts (W5)", () => {
  const facts = [cv("floodplain_soil_carbon_class", 2), cv("floodplain_soil_naturalness", 1)];
  const onlyUesg = finding("floodplain", [cv("floodplain_uesg_share", 0.05), cv("floodplain_soil_share", 0), ...facts]);
  assert.equal(onlyUesg.status, "applies");
  assert.deepEqual(onlyUesg.inputs.map((v) => v.criterionId), [
    "floodplain_uesg_share",
    "floodplain_soil_carbon_class",
    "floodplain_soil_naturalness",
  ]);
  assert.equal(finding("floodplain", [cv("floodplain_uesg_share", 0), cv("floodplain_soil_share", 0.8)]).status, "applies");
  const outside = finding("floodplain", [cv("floodplain_uesg_share", 0), cv("floodplain_soil_share", 0)]);
  assert.equal(outside.status, "not_applicable");
  assert.equal(finding("floodplain", [cv("floodplain_uesg_share", 0)]).status, "not_checked");
  assert.equal(finding("floodplain", [cv("floodplain_uesg_share", 0.5)], SN).status, "not_checked");
});

test("facts join an applying finding and never change its status (C4)", () => {
  const peatFacts = [cv("moor_bfap_naturalness", 3), cv("moor_bfap_carbon_class", 2)];
  const peat = rewetting([cv("peat_share", 0.6), ...peatFacts]);
  assert.equal(peat.status, "applies");
  assert.deepEqual(peat.inputs.map((v) => v.criterionId), ["peat_share", "moor_bfap_naturalness", "moor_bfap_carbon_class"]);
  assert.equal(rewetting([cv("peat_share", 0), cv("peat_organic_unassessed_share", 0), ...peatFacts]).inputs.length, 2);
  const erosion = [cv("erosion_water_class", 4), cv("erosion_wind_class", 2)];
  for (const id of ["cropland_to_grassland", "afforestation"] as const) {
    const f = finding(id, [arable(), ...mineral(), ...erosion]);
    assert.equal(f.status, "applies");
    assert.deepEqual(f.inputs.slice(-2).map((v) => v.criterionId), ["erosion_water_class", "erosion_wind_class"]);
    assert.equal(finding(id, [cv("agripv_farmland", 2), ...erosion]).inputs.length, 1);
  }
});

test("every finding re-derives from its own inputs — the unit page prints the reason that way", () => {
  const cells: CriterionValue[][] = [
    [arable(), ...mineral(), cv("pv_land_cover", 211), cv("floodplain_uesg_share", 0), cv("floodplain_soil_share", 0)],
    [arable(), cv("peat_share", 0.3), cv("peat_organic_unassessed_share", 0), cv("pv_land_cover", 312), lfb(0.8),
     cv("moor_bfap_naturalness", 4)],
    [arable(), ...mineral(), cv("erosion_water_class", 6), cv("erosion_wind_class", 0), cv("pv_land_cover", 312), lfb(0.1)],
    [arable(), cv("peat_share", 0), cv("peat_organic_unassessed_share", 0.1), cv("floodplain_soil_share", 0.2)],
    [cv("agripv_farmland", 0), ...mineral(), cv("pv_land_cover", 231), cv("floodplain_uesg_share", 0.4), cv("floodplain_soil_share", 0)],
    [],
  ];
  for (const context of [BB, SN]) {
    for (const values of cells) {
      for (const { option, finding: f } of findRestoreOptions(values, context)) {
        const again = option.find(f.inputs, context);
        assert.equal(again.status, f.status, `${option.id} status`);
        assert.equal(again.reasonDe, f.reasonDe, `${option.id} reason`);
      }
    }
  }
});

test("the context of a region is its Land (ADR-0012)", () => {
  assert.deepEqual(restoreContextOf("uckermark-12073"), { landAgs: "12" });
  assert.deepEqual(restoreContextOf("sachsen-14"), { landAgs: "14" });
  assert.deepEqual(restoreContextOf("fixture-region"), { landAgs: null });
});

test("every option cites its target, and every band and context line names a source", () => {
  for (const o of RESTORE_OPTIONS) {
    assert.ok(o.target.textDe && o.target.sourceDe);
    for (const t of [...o.timeBands, ...o.context]) assert.ok(t.textDe.trim() && t.sourceDe.trim(), o.id);
    for (const n of o.notModelled) assert.ok(n.reasonDe.trim(), o.id);
  }
});
