// agripv-landuse-v1 — the first land-use outcome (docs/domain/decision-memo-agripv.md G8,
// decided by the project owner on 2026-12-10).
//
// What Agri-PV must leave to agriculture, as the definition REQUIRES it — not
// a forecast: DIN SPEC 91434:2021-05 allows at most 10 % (Kategorie I) or 15 %
// (Kategorie II) of the project area to be lost to farming and requires the
// crop yield to reach at least 66 % of the reference yield; for vertical
// systems the Fraunhofer ISE guide reports farming on at least 90 % of the
// area. Every metric is worded "darf höchstens / muss mindestens" on screen.
//
// Ground-mounted PV's loss of farmland is *noch nicht modelliert* — no source
// read yet, and it is not assumed to be 100 % (G8).
//
// Citation status: DIN SPEC 91434 was read in a copy re-hosted by LAVES
// Niedersachsen; sela's own copy from DIN Media is pending (G9) — the method's
// citation says so until it is replaced.

import { FRAUNHOFER_AGRIPV_GUIDE, agripvConsidered } from "../energy/agripv-yield";
import { AGRIPV_FARMLAND } from "../agripv-rules";
import type { CitedFactor, OutcomeMethod } from "../nature/method";
import type { MetricOutcome } from "../nature/peat-climate";
import type { OutcomeResult } from "../outcomes";
import type { CriterionValue, Scenario } from "../types";

export const AGRIPV_LANDUSE_METHOD_VERSION = "agripv-landuse-v1";

const DIN_SPEC =
  "DIN SPEC 91434:2021-05 Agri-Photovoltaik-Anlagen – Anforderungen an die landwirtschaftliche Hauptnutzung " +
  "(gelesen in einer von LAVES Niedersachsen bereitgestellten Kopie; eigene Kopie von DIN Media ausstehend)";

export const AGRIPV_LANDUSE_REQUIREMENTS = {
  landLossMaxKat1: {
    value: 10,
    unit: "% der Projektfläche",
    citation: `${DIN_SPEC}, §5.2.3, S. 15: „höchstens 10 % der Gesamtprojektfläche bei Kategorie I“`,
  },
  landLossMaxKat2: {
    value: 15,
    unit: "% der Projektfläche",
    citation: `${DIN_SPEC}, §5.2.3, S. 15: „höchstens 15 % bei Kategorie II“`,
  },
  cropYieldMin: {
    value: 66,
    unit: "% des Referenzertrags",
    citation: `${DIN_SPEC}, §5.2.10, S. 16: „mindestens 66 % des Referenzertrages“`,
  },
  verticalFarmableMin: {
    value: 90,
    unit: "% der Fläche",
    citation:
      `${FRAUNHOFER_AGRIPV_GUIDE}, S. 42: vertikale Agri-PV-Systeme lassen die Bewirtschaftung „auf mindestens ` +
      "90 Prozent der Fläche weiterhin“ zu — a description of the system type, not a requirement",
  },
} as const satisfies Record<string, CitedFactor>;

export const AGRIPV_LAND_LOSS_MAX_KAT1 = "agripv_land_loss_max_kat1";
export const AGRIPV_LAND_LOSS_MAX_KAT2 = "agripv_land_loss_max_kat2";
export const AGRIPV_CROP_YIELD_MIN = "agripv_crop_yield_min";
export const AGRIPV_VERTICAL_FARMABLE_MIN = "agripv_vertical_farmable_min";
export const PV_FARMLAND_LOSS = "pv_farmland_loss";

export const AGRIPV_LANDUSE_CRITERIA = ["pv_protection_status", AGRIPV_FARMLAND] as const;

function requirement(factor: CitedFactor): OutcomeResult {
  // Medium: the number is the definition's own, but whether a given plant meets it is not known.
  return { value: factor.value, unit: factor.unit, confidence: "medium" };
}

const AGRIPV_METRICS = [
  [AGRIPV_LAND_LOSS_MAX_KAT1, AGRIPV_LANDUSE_REQUIREMENTS.landLossMaxKat1],
  [AGRIPV_LAND_LOSS_MAX_KAT2, AGRIPV_LANDUSE_REQUIREMENTS.landLossMaxKat2],
  [AGRIPV_CROP_YIELD_MIN, AGRIPV_LANDUSE_REQUIREMENTS.cropYieldMin],
  [AGRIPV_VERTICAL_FARMABLE_MIN, AGRIPV_LANDUSE_REQUIREMENTS.verticalFarmableMin],
] as const;

export function agripvLandUseOutcomes(scenario: Scenario, values: readonly CriterionValue[]): MetricOutcome[] {
  // Ground-mounted PV: no source read for its farmland loss (G8).
  const pv: MetricOutcome = {
    metric: PV_FARMLAND_LOSS,
    result: scenario === "develop_pv" ? null : "not_applicable",
    inputs: [],
  };
  if (scenario !== "develop_agripv") {
    return [...AGRIPV_METRICS.map(([metric]) => ({ metric, result: "not_applicable" as const, inputs: [] })), pv];
  }
  const decided = agripvConsidered(values);
  if (decided === null) return [...AGRIPV_METRICS.map(([metric]) => ({ metric, result: null, inputs: [] })), pv];
  if (!decided.considered) {
    return [...AGRIPV_METRICS.map(([metric]) => ({ metric, result: "not_applicable" as const, inputs: decided.deciding })), pv];
  }
  return [
    ...AGRIPV_METRICS.map(([metric, factor]) => ({ metric, result: requirement(factor), inputs: decided.deciding })),
    pv,
  ];
}

const NO_AGRIPV_DE = {
  status_quo: "keine neue Anlage in diesem Szenario",
  preserve: "keine neue Anlage in diesem Szenario",
  restore: "keine neue Anlage in diesem Szenario",
  develop_pv: "in diesem Szenario wird keine Agri-PV gebaut",
  develop_wind: "in diesem Szenario wird keine Agri-PV gebaut",
  develop_agripv: "Agri-PV hier ausgeschlossen oder nicht vorgesehen (kein landwirtschaftlicher Feldblock; siehe Einordnung)",
} as const;

export const AGRIPV_LANDUSE_METHOD: OutcomeMethod = {
  methodVersion: AGRIPV_LANDUSE_METHOD_VERSION,
  dimension: "land_use",
  nameDe: "Landwirtschaft unter Agri-PV: was die Definition verlangt",
  nameEn: "Farming under agrivoltaics: what the definition requires",
  citation: `${DIN_SPEC}, §5.2.3 und §5.2.10; ${FRAUNHOFER_AGRIPV_GUIDE}, S. 42.`,
  descriptionDe:
    "Was eine Agri-PV-Anlage der Landwirtschaft lassen muss, um nach DIN SPEC 91434 als Agri-PV zu gelten – eine " +
    "Anforderung, keine Vorhersage: Durch Aufbauten und Unterkonstruktionen dürfen höchstens 10 % (Kategorie I) " +
    "bzw. 15 % (Kategorie II) der Projektfläche für die Landwirtschaft verloren gehen, und der Ertrag der Kultur " +
    "muss mindestens 66 % des Referenzertrags erreichen. Für senkrechte Anlagen nennt der Fraunhofer-Leitfaden eine " +
    "Bewirtschaftung auf mindestens 90 % der Fläche. Ob eine Anlage das einhält, weist ihr Betreiber nach; sela " +
    "kann es nicht sehen. Wie viel Ackerland eine Freiflächen-PV-Anlage der Landwirtschaft entzieht, ist noch nicht " +
    "modelliert. Die Ackerzahl der Zelle steht daneben als Hinweis, wie ertragreich der Boden ist – sela bewertet " +
    "sie nicht.",
  parameters: {
    ...AGRIPV_LANDUSE_REQUIREMENTS,
    reading: "requirements of the definition (darf höchstens / muss mindestens), not predicted values",
    appliesWhere: "develop_agripv where Agri-PV is considered (agripv-v1); ground-mounted PV: not modelled",
    edition: "DIN SPEC 91434:2021-05 — being converted into a DIN standard; draft expected Q4 2027 (Niedersächsischer Landtag Drs. 19/11109)",
  },
  metrics: [
    {
      metric: AGRIPV_LAND_LOSS_MAX_KAT1,
      labelDe: "Flächenverlust für die Landwirtschaft – Kategorie I, höchstens",
      unit: AGRIPV_LANDUSE_REQUIREMENTS.landLossMaxKat1.unit,
      notApplicableByScenarioDe: NO_AGRIPV_DE,
      siteAggregation: "area_mean",
    },
    {
      metric: AGRIPV_LAND_LOSS_MAX_KAT2,
      labelDe: "Flächenverlust für die Landwirtschaft – Kategorie II, höchstens",
      unit: AGRIPV_LANDUSE_REQUIREMENTS.landLossMaxKat2.unit,
      notApplicableByScenarioDe: NO_AGRIPV_DE,
      siteAggregation: "area_mean",
    },
    {
      metric: AGRIPV_CROP_YIELD_MIN,
      labelDe: "Ertrag der Kultur unter der Anlage, mindestens",
      unit: AGRIPV_LANDUSE_REQUIREMENTS.cropYieldMin.unit,
      notApplicableByScenarioDe: NO_AGRIPV_DE,
      siteAggregation: "area_mean",
    },
    {
      metric: AGRIPV_VERTICAL_FARMABLE_MIN,
      labelDe: "Bewirtschaftbare Fläche bei senkrechten Anlagen, mindestens (Fraunhofer ISE)",
      unit: AGRIPV_LANDUSE_REQUIREMENTS.verticalFarmableMin.unit,
      notApplicableByScenarioDe: NO_AGRIPV_DE,
      siteAggregation: "area_mean",
    },
    {
      metric: PV_FARMLAND_LOSS,
      labelDe: "Freiflächen-PV: der Landwirtschaft entzogene Fläche",
      unit: "% der Projektfläche",
      notApplicableByScenarioDe: {
        status_quo: "keine neue Anlage in diesem Szenario",
        preserve: "keine neue Anlage in diesem Szenario",
        restore: "keine neue Anlage in diesem Szenario",
        develop_agripv: "für Agri-PV siehe die Anforderungen oben",
        develop_wind: "in diesem Szenario wird keine Freiflächen-PV gebaut",
      },
      siteAggregation: "area_mean",
    },
  ],
};
