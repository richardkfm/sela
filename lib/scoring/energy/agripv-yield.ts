// agripv-yield-v1 — what is gained under develop_agripv (docs/domain/decision-memo-agripv.md
// G7, decided by the project owner on 2026-12-10; scoring-criteria.md §4.4).
//
// Agri-PV in its two DIN SPEC 91434 categories (G1): Kategorie I, elevated
// (clearance ≥ 2.10 m, farming under the modules), and Kategorie II,
// ground-level incl. vertical (farming between the rows). Capacity per hectare
// for both from the Fraunhofer ISE guide, always as its range. Annual yield
// only for Kategorie I: pv-yield-v1's specific yield (kWh/kWp) times that
// capacity — which ASSUMES elevated systems face south at 20°–25° like the
// plants the transposition factor describes; the method says so. Kategorie II
// yield stays *noch nicht modelliert*: no citable specific yield for vertical
// east–west systems was found (evidence 2026-12-06, agripv.md §3).
//
// Applies only where Agri-PV is considered by its class (agripv-v1): on
// farmland of the Feldblockkataster and outside the protection exclusion.
// Where the Land has no Feldblockkataster the method is not run (null).

import type { CitedFactor, OutcomeMethod } from "../nature/method";
import { factorSpan, type Span } from "../nature/method";
import type { MetricOutcome } from "../nature/peat-climate";
import type { OutcomeResult } from "../outcomes";
import { AGRIPV_FARMLAND, farmlandIsAgripvLand } from "../agripv-rules";
import { PROTECTION_EXCLUSION_SHARE } from "../pv-rules";
import type { CriterionValue, Scenario } from "../types";
import { PV_YIELD_FACTORS } from "./pv-yield";

export const AGRIPV_YIELD_METHOD_VERSION = "agripv-yield-v1";

export const FRAUNHOFER_AGRIPV_GUIDE =
  "Fraunhofer ISE: Agri-Photovoltaik: Chance für Landwirtschaft und Energiewende. Ein Leitfaden für Deutschland, " +
  "4. Auflage, Juni 2025";

/** Installed capacity per hectare, read at source 2026-12-06 (guide p. 56, §5.6). */
export const AGRIPV_CAPACITY = {
  kat1: {
    value: 0.65,
    low: 0.5,
    high: 0.8,
    unit: "MWp/ha",
    citation:
      `${FRAUNHOFER_AGRIPV_GUIDE}, S. 56: „Hoch aufgeständerte Agri-PV-Systeme erreichen somit eine Leistung von 500 bis ` +
      "800 kWp pro Hektar“; der Wert ist die Mitte der Spanne",
  },
  kat2: {
    value: 0.34,
    low: 0.25,
    high: 0.43,
    unit: "MWp/ha",
    citation:
      `${FRAUNHOFER_AGRIPV_GUIDE}, S. 56: „Bodennahe Agri-PV-Systeme erreichen hingegen nur etwa 250 bis 430 kWp pro ` +
      "Hektar“; der Wert ist die Mitte der Spanne",
  },
} as const satisfies Record<string, CitedFactor>;

export const AGRIPV_CAPACITY_KAT1 = "agripv_capacity_kat1";
export const AGRIPV_CAPACITY_KAT2 = "agripv_capacity_kat2";
export const AGRIPV_YIELD_KAT1 = "agripv_annual_yield_kat1";
export const AGRIPV_YIELD_KAT2 = "agripv_annual_yield_kat2";
const CAPACITY_UNIT = "MWp/ha";
const YIELD_UNIT = "MWh/ha·a";

export const AGRIPV_YIELD_CRITERIA = ["pv_irradiation_annual", "pv_protection_status", AGRIPV_FARMLAND] as const;

/** Specific yield, MWh/MWp·a (= kWh/kWp·a), from GHI in kWh/m²·a — pv-yield-v1's transposition and PR. */
export function specificYield(ghiKwhPerM2: number): Span {
  const t = factorSpan(PV_YIELD_FACTORS.transposition);
  const pr = factorSpan(PV_YIELD_FACTORS.performanceRatio);
  return { value: ghiKwhPerM2 * t.value * pr.value, low: ghiKwhPerM2 * t.low * pr.low, high: ghiKwhPerM2 * t.high * pr.high };
}

/** Kategorie I yield per hectare: specific yield × capacity, bounds combined in the direction that widens the range. */
export function kat1YieldPerHa(ghiKwhPerM2: number): Span {
  const s = specificYield(ghiKwhPerM2);
  const c = factorSpan(AGRIPV_CAPACITY.kat1);
  return { value: s.value * c.value, low: s.low * c.low, high: s.high * c.high };
}

function spanResult(span: Span, unit: string): OutcomeResult {
  return { value: span.value, low: span.low, high: span.high, unit, confidence: "low" };
}

/**
 * Whether Agri-PV is considered on the cell under agripv-v1, from the values
 * that decide it; `null` when they are missing (the Land has no Feldblockkataster).
 */
export function agripvConsidered(values: readonly CriterionValue[]): { considered: boolean; deciding: CriterionValue[] } | null {
  const farmland = values.find((v) => v.criterionId === AGRIPV_FARMLAND);
  const protection = values.find((v) => v.criterionId === "pv_protection_status");
  if (farmland === undefined || protection === undefined) return null;
  return {
    considered: protection.value < PROTECTION_EXCLUSION_SHARE && farmlandIsAgripvLand(farmland.value),
    deciding: [protection, farmland],
  };
}

export function agripvYieldOutcomes(scenario: Scenario, values: readonly CriterionValue[]): MetricOutcome[] {
  const all = (result: OutcomeResult, inputs: CriterionValue[]): MetricOutcome[] =>
    [AGRIPV_CAPACITY_KAT1, AGRIPV_CAPACITY_KAT2, AGRIPV_YIELD_KAT1, AGRIPV_YIELD_KAT2].map((metric) => ({
      metric,
      result,
      inputs,
    }));

  if (scenario !== "develop_agripv") return all("not_applicable", []);
  const decided = agripvConsidered(values);
  if (decided === null) return all(null, []);
  if (!decided.considered) return all("not_applicable", decided.deciding);

  const ghi = values.find((v) => v.criterionId === "pv_irradiation_annual");
  const capacity1 = spanResult(factorSpan(AGRIPV_CAPACITY.kat1), CAPACITY_UNIT);
  const capacity2 = spanResult(factorSpan(AGRIPV_CAPACITY.kat2), CAPACITY_UNIT);
  return [
    { metric: AGRIPV_CAPACITY_KAT1, result: capacity1, inputs: decided.deciding },
    { metric: AGRIPV_CAPACITY_KAT2, result: capacity2, inputs: decided.deciding },
    {
      metric: AGRIPV_YIELD_KAT1,
      result: ghi === undefined ? null : spanResult(kat1YieldPerHa(ghi.value), YIELD_UNIT),
      inputs: ghi === undefined ? [] : [ghi, ...decided.deciding],
    },
    // No citable specific yield for ground-level / vertical systems (G7).
    { metric: AGRIPV_YIELD_KAT2, result: null, inputs: [] },
  ];
}

const NOT_APPLICABLE_DE = {
  status_quo: "keine neue Anlage in diesem Szenario",
  preserve: "keine neue Anlage in diesem Szenario",
  restore: "keine neue Anlage in diesem Szenario",
  develop_pv: "in diesem Szenario wird keine Agri-PV gebaut",
  develop_wind: "in diesem Szenario wird keine Agri-PV gebaut",
  develop_agripv: "Agri-PV hier ausgeschlossen oder nicht vorgesehen (kein landwirtschaftlicher Feldblock; siehe Einordnung)",
} as const;

export const AGRIPV_YIELD_METHOD: OutcomeMethod = {
  methodVersion: AGRIPV_YIELD_METHOD_VERSION,
  dimension: "energy",
  nameDe: "Agri-PV: Leistung je Kategorie, Jahresertrag hoch aufgeständerter Anlagen",
  nameEn: "Agri-PV: capacity per category, annual yield of elevated systems",
  citation:
    `${FRAUNHOFER_AGRIPV_GUIDE}, S. 56; Kategorien nach DIN SPEC 91434:2021-05, §4; spezifischer Ertrag wie ` +
    "pv-yield-v1 (Fraunhofer ISE: Aktuelle Fakten zur Photovoltaik in Deutschland, S. 37 und 39); Globalstrahlung: DWD, Mittel 2016–2025.",
  descriptionDe:
    "Was eine Agri-PV-Anlage auf der Zelle installieren und erzeugen würde, je Hektar, in den zwei Kategorien der " +
    "DIN SPEC 91434: Kategorie I – hoch aufgeständert (lichte Höhe mindestens 2,10 m), Bewirtschaftung unter den " +
    "Modulen; Kategorie II – bodennah, auch senkrecht, Bewirtschaftung zwischen den Modulreihen. Die Leistung je " +
    "Hektar ist für beide Kategorien die Spanne des Fraunhofer-Leitfadens. Den Jahresertrag gibt sela nur für " +
    "Kategorie I an: spezifischer Ertrag wie bei Freiflächen-PV (Globalstrahlung × Umrechnung auf die Modulebene × " +
    "Performance Ratio) × Leistung je Hektar – unter der Annahme, dass die Module wie bei Freiflächenanlagen nach " +
    "Süden mit 20°–25° Neigung stehen. Für bodennahe und senkrechte Anlagen ist kein belastbarer spezifischer Ertrag " +
    "gefunden; ihr Ertrag ist noch nicht modelliert. Gezeigt wird nur auf landwirtschaftlichen Feldblöcken außerhalb " +
    "des Schutzgebietsausschlusses, immer als Spanne. Keine Aussage über Förderfähigkeit, Netzanschluss, " +
    "Wirtschaftlichkeit oder Genehmigung.",
  parameters: {
    formula:
      "capacity [MWp/ha] = Fraunhofer ISE range per category; yield Kat. I [MWh/ha·a] = GHI [kWh/m²·a] × transposition × PR × capacity Kat. I",
    range: "capacity: the guide's range; yield: the bounds of transposition, PR and capacity combined in the direction that widens it",
    capacityKat1: AGRIPV_CAPACITY.kat1,
    capacityKat2: AGRIPV_CAPACITY.kat2,
    transposition: PV_YIELD_FACTORS.transposition,
    performanceRatio: PV_YIELD_FACTORS.performanceRatio,
    assumption: "Kategorie I modules are oriented like conventional ground-mounted plants (south, 20°–25° tilt) — not stated by a source",
    appliesWhere:
      `develop_agripv only; not applicable where the cell is excluded (≥ ${PROTECTION_EXCLUSION_SHARE * 100} % ` +
      "Naturschutzgebiet/Nationalpark) or is not farmland of the Feldblockkataster (agripv-v1); not run where the Land has no Feldblockkataster",
    notModelled: "Kategorie II yield (incl. vertical bifacial east–west): no citable specific yield",
    notIncluded: "curtailment, grid connection, bifacial gain, trackers, the crop under the modules",
  },
  metrics: [
    {
      metric: AGRIPV_CAPACITY_KAT1,
      labelDe: "Installierte Leistung – Kategorie I (hoch aufgeständert)",
      unit: CAPACITY_UNIT,
      notApplicableByScenarioDe: NOT_APPLICABLE_DE,
      rangeDe: "500 bis 800 kWp je Hektar (Fraunhofer ISE 2025, S. 56); der Wert ist die Mitte der Spanne.",
      siteAggregation: "sum_per_ha",
    },
    {
      metric: AGRIPV_CAPACITY_KAT2,
      labelDe: "Installierte Leistung – Kategorie II (bodennah, auch senkrecht)",
      unit: CAPACITY_UNIT,
      notApplicableByScenarioDe: NOT_APPLICABLE_DE,
      rangeDe: "250 bis 430 kWp je Hektar (Fraunhofer ISE 2025, S. 56); der Wert ist die Mitte der Spanne.",
      siteAggregation: "sum_per_ha",
    },
    {
      metric: AGRIPV_YIELD_KAT1,
      labelDe: "Jahresertrag – Kategorie I (hoch aufgeständert)",
      unit: YIELD_UNIT,
      notApplicableByScenarioDe: NOT_APPLICABLE_DE,
      rangeDe:
        "Die Grenzen von Umrechnung auf die Modulebene, Performance Ratio (80–90 %) und Leistung je Hektar (500–800 kWp) " +
        "in die Richtung kombiniert, die die Spanne verbreitert. Annahme: Ausrichtung wie Freiflächenanlagen (Süd, 20°–25°). " +
        "Technischer Ertrag vor Abregelung.",
      siteAggregation: "sum_per_ha",
    },
    {
      metric: AGRIPV_YIELD_KAT2,
      labelDe: "Jahresertrag – Kategorie II (bodennah, auch senkrecht)",
      unit: YIELD_UNIT,
      notApplicableByScenarioDe: NOT_APPLICABLE_DE,
      siteAggregation: "sum_per_ha",
    },
  ],
};
