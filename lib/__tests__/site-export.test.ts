// Phase D (roadmap-agripv-restore.md): the restore findings and the cited
// outcomes of a site as the export files carry them.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { RestoreOptionUnitRow } from "../db/queries/restore-options";
import {
  AFFORESTATION_CARBON_METHOD_VERSION,
  FOREST_DEAD_WOOD_CARBON_CHANGE,
  FOREST_MINERAL_SOIL_CARBON_CHANGE,
} from "../scoring/restore/outcomes";
import type { CriterionValue, OutcomeRow } from "../scoring/types";
import { outcomeRecords, outcomeSourceIds, restoreStatusColumns } from "../site/export";

const finding = (optionId: RestoreOptionUnitRow["optionId"], status: RestoreOptionUnitRow["status"]): RestoreOptionUnitRow => ({
  spatialUnitId: "u",
  optionId,
  status,
  catalogueVersion: "restore-options-v4",
  inputs: [],
});

test("one status column per catalogue option, in catalogue order, null where the cell has no finding", () => {
  const columns = restoreStatusColumns([finding("afforestation", "applies"), finding("peat_rewetting", "not_checked")]);
  assert.deepEqual(Object.keys(columns), [
    "renaturierung_peat_rewetting",
    "renaturierung_cropland_to_grassland",
    "renaturierung_afforestation",
    "renaturierung_forest_conversion",
    "renaturierung_floodplain",
  ]);
  assert.equal(columns.renaturierung_afforestation, "Voraussetzung liegt vor");
  assert.equal(columns.renaturierung_peat_rewetting, "nicht geprüft");
  assert.equal(columns.renaturierung_floodplain, null);
});

const row = (partial: Partial<OutcomeRow> & Pick<OutcomeRow, "scenario" | "metric" | "status">): OutcomeRow => ({
  spatialUnitId: "u",
  restoreOption: null,
  dimension: "climate",
  value: null,
  valueLow: null,
  valueHigh: null,
  unit: null,
  confidence: null,
  methodVersion: AFFORESTATION_CARBON_METHOD_VERSION,
  ...partial,
});

test("outcome records follow the comparison's order and keep what is not known", () => {
  const unit = "t CO₂-Äq./ha·a";
  const records = outcomeRecords([
    row({ scenario: "restore", restoreOption: "afforestation", metric: FOREST_DEAD_WOOD_CARBON_CHANGE, status: "modelled", value: -0.414, valueLow: -0.903, valueHigh: 0.074, unit, confidence: "low" }),
    row({ scenario: "status_quo", metric: FOREST_DEAD_WOOD_CARBON_CHANGE, status: "modelled", value: 0, unit, confidence: "low" }),
    row({ scenario: "restore", restoreOption: "cropland_to_grassland", metric: FOREST_DEAD_WOOD_CARBON_CHANGE, status: "not_modelled" }),
    row({ scenario: "develop_pv", metric: FOREST_DEAD_WOOD_CARBON_CHANGE, status: "not_applicable" }),
    row({ scenario: "restore", restoreOption: "afforestation", metric: FOREST_MINERAL_SOIL_CARBON_CHANGE, status: "modelled", value: -4.257, unit, confidence: "low" }),
  ]);
  // Method order: mineral soil before dead wood; then scenario order, restore options in catalogue order.
  assert.deepEqual(
    records.map((r) => `${r.kennzahl}/${r.szenario}/${r.option ?? "-"}`),
    [
      `${FOREST_MINERAL_SOIL_CARBON_CHANGE}/restore/afforestation`,
      `${FOREST_DEAD_WOOD_CARBON_CHANGE}/status_quo/-`,
      `${FOREST_DEAD_WOOD_CARBON_CHANGE}/develop_pv/-`,
      `${FOREST_DEAD_WOOD_CARBON_CHANGE}/restore/cropland_to_grassland`,
      `${FOREST_DEAD_WOOD_CARBON_CHANGE}/restore/afforestation`,
    ],
  );
  const soil = records[0]!;
  assert.equal(soil.von, null, "no range is never written as 0");
  assert.equal(soil.bis, null);
  assert.equal(soil.option_name, "Erstaufforstung");
  const deadWood = records[4]!;
  assert.deepEqual([deadWood.wert, deadWood.von, deadWood.bis, deadWood.einheit, deadWood.konfidenz], [-0.414, -0.903, 0.074, unit, "niedrig"]);
  assert.equal(deadWood.status, "modelliert");
  assert.equal(deadWood.szenario_name, "Renaturierung");
  const notApplicable = records[2]!;
  assert.equal(notApplicable.status, "trifft nicht zu");
  assert.equal(notApplicable.wert, null);
  assert.equal(records[3]!.status, "noch nicht modelliert");
  for (const r of records) assert.equal(r.methode, AFFORESTATION_CARBON_METHOD_VERSION);
});

test("a results row cites the sources of its method's inputs on the cell, nothing else", () => {
  const value = (criterionId: string, sourceId: string): [string, CriterionValue] => [
    criterionId,
    { spatialUnitId: "u", criterionId, value: 1, unit: null, sourceId, confidence: "medium", methodVersion: "real-v0" },
  ];
  const values = new Map([
    value("agripv_farmland", "mleuv-bb-dfbk"),
    value("peat_share", "lbgr-bb-moorbodenkarte"),
    value("pv_irradiation_annual", "dwd-cdc-radiation"),
  ]);
  const ids = outcomeSourceIds(AFFORESTATION_CARBON_METHOD_VERSION, values);
  assert.ok(ids.includes("mleuv-bb-dfbk"));
  assert.ok(ids.includes("lbgr-bb-moorbodenkarte"));
  assert.ok(!ids.includes("dwd-cdc-radiation"));
  assert.deepEqual(outcomeSourceIds("no-such-method", values), []);
});
