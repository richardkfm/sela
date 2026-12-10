import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AGRIPV_FARMLAND,
  agripvClassValues,
  agripvFlags,
  cropFacts,
  cropTypeForCode,
  farmlandCategory,
  soilQualityDe,
  type AgripvCellFact,
} from "../agripv-rules";
import {
  AGRIPV_CAPACITY_KAT1,
  AGRIPV_CAPACITY_KAT2,
  AGRIPV_YIELD_KAT1,
  AGRIPV_YIELD_KAT2,
  agripvYieldOutcomes,
  kat1YieldPerHa,
} from "../energy/agripv-yield";
import { AGRIPV_LAND_LOSS_MAX_KAT1, PV_FARMLAND_LOSS, agripvLandUseOutcomes } from "../land-use/agripv-din-spec";
import { illustrativeNormalize } from "../illustrative-weights";
import { computeSuitability } from "../suitability";
import type { CriterionDefinition, CriterionValue } from "../types";
import type { HabitatOverlap } from "../habitat";
import type { ProtectionOverlap } from "../protection-flags";

function value(criterionId: string, v: number, id: number): CriterionValue {
  return { id, criterionId, spatialUnitId: "u1", value: v, unit: null, confidence: "medium", sourceId: "s", methodVersion: "real-v0" };
}

function definition(id: string, appliesTo: string[], extra: Partial<CriterionDefinition> = {}): CriterionDefinition {
  return {
    id,
    nameEn: id,
    nameDe: id,
    sourceId: "s",
    direction: "non_monotonic",
    weight: 0,
    isHardConstraint: false,
    isCategory: false,
    appliesTo,
    unit: null,
    methodVersion: "real-pv-v1",
    ...extra,
  } as CriterionDefinition;
}

const DEFINITIONS = [
  definition("pv_land_cover", ["pv", "agripv"], { isCategory: true }),
  definition(AGRIPV_FARMLAND, ["agripv"], { isCategory: true }),
  definition("pv_protection_status", ["pv", "agripv"], { isHardConstraint: true, weight: 1, direction: "lower_better" }),
  definition("pv_irradiation_annual", ["pv", "agripv"], { direction: "higher_better" }),
];

function classify(values: CriterionValue[]) {
  return computeSuitability({
    spatialUnitId: "u1",
    technology: "agripv",
    values: agripvClassValues(values),
    definitions: DEFINITIONS,
    normalize: illustrativeNormalize,
    suitabilityThreshold: 0.5,
    methodVersion: "test",
  });
}

const fact = (over: Partial<AgripvCellFact> = {}): AgripvCellFact => ({
  spatialUnitId: "u1",
  farmlandShare: 1,
  grasslandShare: 0,
  fieldBlockSource: "mleuv-bb-dfbk",
  moorShare: 0,
  moorSource: "mluk-bb-gloez2-moor",
  soilQualityMean: 38,
  soilQualityMin: 30,
  soilQualityMax: 45,
  soilCoveredShare: 0.9,
  soilSource: "lgb-bb-alkis-bodenschaetzung",
  ...over,
});

describe("agripv-v1 classification", () => {
  it("classifies on the Feldblock category instead of the CLC5 tier where there is one", () => {
    // CLC 311 (forest) would make PV 'not considered'; the Feldblock says arable.
    const v = classify([value("pv_land_cover", 311, 1), value(AGRIPV_FARMLAND, 1, 2), value("pv_protection_status", 0, 3)]);
    assert.equal(v.verdict, "unrestricted");
  });

  it("does not consider Agri-PV where Feldblöcke cover less than half the cell (value 0)", () => {
    const v = classify([value("pv_land_cover", 211, 1), value(AGRIPV_FARMLAND, 0, 2), value("pv_protection_status", 0, 3)]);
    assert.equal(v.verdict, "not_considered");
  });

  it("keeps the PV class where the Land has no Feldblockkataster", () => {
    const values = [value("pv_land_cover", 311, 1), value("pv_protection_status", 0, 3)];
    assert.equal(agripvClassValues(values), values);
  });

  it("keeps the protection exclusion", () => {
    const v = classify([value(AGRIPV_FARMLAND, 2, 2), value("pv_protection_status", 0.8, 3)]);
    assert.equal(v.verdict, "excluded");
  });

  it("maps the codes to their categories", () => {
    assert.equal(farmlandCategory(1), "ackerland");
    assert.equal(farmlandCategory(2), "dauergruenland");
    assert.equal(farmlandCategory(3), "dauerkultur");
    assert.equal(farmlandCategory(0), "kein_feldblock");
  });
});

describe("Agri-PV Prüfhinweise", () => {
  const ffh: ProtectionOverlap = { spatialUnitId: "u1", category: "ffh", areaCode: "DE1", name: "Feuchtwiesen", share: 0.4, sourceId: "lfu" };
  const lrt: HabitatOverlap = {
    spatialUnitId: "u1", biotopeId: "b", geometryKind: "area", biotopeCode: "", biotopeName: "", protectionCode: null,
    protectionText: null, lrtCode: "6510", lrtName: "Magere Flachland-Mähwiesen", lrtGrade: null, mappingMethod: null,
    mappedFirst: null, mappedLast: null, share: 0.3, lengthM: null, sourceId: "lfu-bb-biotopkataster",
  };

  it("gives none for arable land outside the Moorkulisse", () => {
    assert.deepEqual(agripvFlags(fact(), [ffh], [lrt]), []);
  });

  it("names the GLÖZ-2 Moorkulisse with the EEG provisions and says sela decides nothing", () => {
    const [flag] = agripvFlags(fact({ moorShare: 0.3 }), [], []);
    assert.equal(flag?.kind, "agripv_moor");
    assert.match(flag!.textDe, /§ 3 Nr\. 34a EEG/);
    assert.match(flag!.textDe, /sela entscheidet das nicht/);
  });

  it("flags grassland with Natura 2000 and with a habitat type, as co-occurring in the cell", () => {
    const kinds = agripvFlags(fact({ grasslandShare: 0.6 }), [ffh], [lrt]).map((f) => f.kind);
    assert.deepEqual(kinds, ["agripv_grassland_natura2000", "agripv_grassland_lrt"]);
  });

  it("ignores overlaps below the 1 % line", () => {
    assert.deepEqual(agripvFlags(fact({ grasslandShare: 0.6, moorShare: 0.005 }), [{ ...ffh, share: 0.005 }], []), []);
  });

  it("gives nothing where the facts were not read", () => {
    assert.deepEqual(agripvFlags(null, [ffh], [lrt]), []);
  });
});

describe("Agri-PV facts", () => {
  it("assigns crops to the Laub et al. types only where the type names them", () => {
    assert.equal(cropTypeForCode("121"), "c3_cereals"); // Winterroggen
    assert.equal(cropTypeForCode("411"), "maize"); // Silomais
    assert.equal(cropTypeForCode("452"), "forages"); // Mähweiden
    assert.equal(cropTypeForCode("311"), null); // Winterraps — not among the nine types
  });

  it("words a crop with its year-free shade response, or as not classified", () => {
    const [rye, rape] = cropFacts([
      { spatialUnitId: "u1", cropCode: "121", cropName: "Winterroggen", applicationYear: 2026, share: 0.7, sourceId: "a" },
      { spatialUnitId: "u1", cropCode: "311", cropName: "Winterraps ", applicationYear: 2026, share: 0.3, sourceId: "a" },
    ]);
    assert.match(rye!.textDe, /^Winterroggen \(70 %\) – schattentolerant/);
    assert.match(rape!.textDe, /nicht klassifiziert$/);
  });

  it("states the soil figure with its range and coverage, and nothing where it was not read", () => {
    assert.equal(soilQualityDe(fact()), "Acker-/Grünlandzahl 38 (30–45), Bodenschätzung deckt 90 % der Zelle");
    assert.equal(soilQualityDe(fact({ soilQualityMean: null, soilSource: null })), null);
  });
});

describe("agripv-yield-v1 and agripv-landuse-v1", () => {
  const considered = [value("pv_irradiation_annual", 1120, 1), value(AGRIPV_FARMLAND, 1, 2), value("pv_protection_status", 0, 3)];

  it("computes Kategorie I yield from PV's specific yield and the guide's capacity range", () => {
    const span = kat1YieldPerHa(1120);
    assert.ok(Math.abs(span.value - 1120 * 1.15 * 0.85 * 0.65) < 1e-6);
    assert.ok(Math.abs(span.low - 1120 * 1.137 * 0.8 * 0.5) < 1e-6);
    assert.ok(Math.abs(span.high - 1120 * 1.157 * 0.9 * 0.8) < 1e-6);
  });

  it("models capacity for both categories and yield for Kategorie I only", () => {
    const byMetric = new Map(agripvYieldOutcomes("develop_agripv", considered).map((o) => [o.metric, o.result]));
    for (const metric of [AGRIPV_CAPACITY_KAT1, AGRIPV_CAPACITY_KAT2, AGRIPV_YIELD_KAT1]) {
      const r = byMetric.get(metric);
      assert.ok(r && r !== "not_applicable" && r.low !== undefined && r.high !== undefined, metric);
    }
    assert.equal(byMetric.get(AGRIPV_YIELD_KAT2), null);
  });

  it("is not applicable off farmland and in other scenarios, and not run without the Feldblockkataster", () => {
    const off = [value(AGRIPV_FARMLAND, 0, 2), value("pv_protection_status", 0, 3)];
    assert.ok(agripvYieldOutcomes("develop_agripv", off).every((o) => o.result === "not_applicable"));
    assert.ok(agripvYieldOutcomes("develop_pv", considered).every((o) => o.result === "not_applicable"));
    assert.ok(agripvYieldOutcomes("develop_agripv", [value("pv_protection_status", 0, 3)]).every((o) => o.result === null));
  });

  it("states the DIN SPEC requirements without a range, and leaves PV's farmland loss not modelled", () => {
    const byMetric = new Map(agripvLandUseOutcomes("develop_agripv", considered).map((o) => [o.metric, o.result]));
    const loss = byMetric.get(AGRIPV_LAND_LOSS_MAX_KAT1);
    assert.ok(loss && loss !== "not_applicable" && loss.value === 10 && loss.low === undefined);
    const pv = new Map(agripvLandUseOutcomes("develop_pv", considered).map((o) => [o.metric, o.result]));
    assert.equal(pv.get(PV_FARMLAND_LOSS), null);
  });
});
