import assert from "node:assert/strict";
import { test } from "node:test";
import { computeOutcomeRow } from "../outcomes";
import {
  RESTORE_OPTIONS,
  RESTORE_OPTION_CRITERIA,
  findRestoreOptions,
  inCatalogueOrder,
} from "../restore/options";
import type { CriterionValue } from "../types";

const UNIT = "unit-1";
let nextId = 1;
function cv(criterionId: string, value: number): CriterionValue {
  return { id: nextId++, criterionId, spatialUnitId: UNIT, value, unit: null, confidence: "medium", sourceId: "test", methodVersion: "test" };
}
const rewetting = (values: CriterionValue[]) => findRestoreOptions(values).find((f) => f.option.id === "peat_rewetting")!.finding;

test("the catalogue: unique ids, a stated rule, every criterion read declared", () => {
  assert.equal(new Set(RESTORE_OPTIONS.map((o) => o.id)).size, RESTORE_OPTIONS.length);
  for (const o of RESTORE_OPTIONS) {
    assert.ok(o.appliesWhereDe.trim().length > 0);
    for (const c of o.criteria) assert.ok(RESTORE_OPTION_CRITERIA.includes(c));
  }
});

test("one finding per catalogue option, in catalogue order", () => {
  assert.deepEqual(
    findRestoreOptions([]).map((f) => f.option.id),
    RESTORE_OPTIONS.map((o) => o.id),
  );
  assert.deepEqual(inCatalogueOrder(["peat_rewetting"]), ["peat_rewetting"]);
});

test("peat rewetting applies where the map shows peat, and cites the peat share", () => {
  const peat = cv("peat_share", 0.3);
  const finding = rewetting([peat, cv("peat_organic_unassessed_share", 0.1)]);
  assert.equal(finding.status, "applies");
  assert.deepEqual(finding.inputs, [peat]);
  assert.equal(finding.reasonDe, null);
});

test("peat rewetting does not apply where the map shows neither peat nor organic-rich soil", () => {
  const finding = rewetting([cv("peat_share", 0), cv("peat_organic_unassessed_share", 0)]);
  assert.equal(finding.status, "not_applicable");
  assert.equal(finding.inputs.length, 2);
  assert.ok(finding.reasonDe);
});

test("peat rewetting is not checked — never 'does not apply' — on soils the map does not classify, or without a map", () => {
  assert.equal(rewetting([cv("peat_share", 0), cv("peat_organic_unassessed_share", 0.2)]).status, "not_checked");
  assert.equal(rewetting([cv("peat_share", 0)]).status, "not_checked");
  const noMap = rewetting([]);
  assert.equal(noMap.status, "not_checked");
  assert.match(noMap.reasonDe!, /keine Moorbodenkarte/);
});

test("an outcome row carries a restoration option only under restore", () => {
  const base = { spatialUnitId: UNIT, dimension: "climate", metric: "m", aggregated: null, methodVersion: "v" } as const;
  assert.equal(computeOutcomeRow({ ...base, scenario: "restore", restoreOption: "peat_rewetting" }).restoreOption, "peat_rewetting");
  assert.equal(computeOutcomeRow({ ...base, scenario: "preserve" }).restoreOption, null);
  assert.throws(() => computeOutcomeRow({ ...base, scenario: "preserve", restoreOption: "peat_rewetting" }));
});
