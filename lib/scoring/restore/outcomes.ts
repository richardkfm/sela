// The outcomes of the restoration options decided in Phase C2/C3
// (docs/domain/decision-memo-restore.md R2, R3; decision-memo-restore-options.md
// W1–W3, decided 2026-12-14). Three cited methods, each one metric:
//
//   mineral-soil-carbon-nir2026-v1   cropland → extensive grassland, soil carbon (R2)
//   afforestation-carbon-nir2026-v1  afforestation, biomass carbon only (R3, W3)
//   restore-landuse-v1               arable land leaving crop production (R2, W2)
//
// All three are differences to continued arable use, as the inventory factors
// are: status quo and preserve are 0 by construction (W1), not a measurement.
// They exist only on DFBK arable land on mineral soil (K1–K3); elsewhere every
// row is not_applicable. Under develop they are not modelled. Under restore,
// only the option a method belongs to carries a value; the other options on
// the same land are not modelled by it (null).
//
// Sign as the peat balance: negative = removal from the atmosphere.

import type { CitedFactor, OutcomeMethod, Span } from "../nature/method";
import type { MetricOutcome } from "../nature/peat-climate";
import type { OutcomeResult } from "../outcomes";
import type { CriterionValue, RestoreOptionId, Scenario } from "../types";
import { arableOnMineralSoilLand } from "./options";

const NIR_2026 = "Umweltbundesamt, Nationaler Inventarbericht 2026 (Climate Change 31/2026)";

/** t C → t CO₂ (molar masses 44/12). */
const C_TO_CO2 = 44 / 12;
const BALANCE_UNIT = "t CO₂-Äq./ha·a";
const NOT_ARABLE_MINERAL_DE = "kein Ackerland auf Mineralboden (Feldblockkataster, Moorbodenkarte)";

export const RESTORE_OUTCOME_FACTORS = {
  grasslandSoilCarbon: {
    value: 0.801,
    unit: "t C/ha·a",
    citation: `${NIR_2026}, Tabelle 395, S. 740–741: Acker → Grünland, Mineralböden, 0,801 t C/ha·a, Unsicherheit ±18,88 %, über 20 Jahre`,
  },
  grasslandSoilCarbonUncertaintyPct: {
    value: 18.88,
    unit: "%",
    citation: `${NIR_2026}, Tabelle 395, S. 740–741`,
  },
  afforestationBiomass: {
    value: 3.22,
    unit: "t C/ha·a",
    citation:
      `${NIR_2026}, Tabelle 351, S. 666: Biomasse 2,67 oberirdisch + 0,55 unterirdisch t C/ha·a, Mittel 2013–2024, ` +
      "alle Baumarten, Übergangszeit 20 Jahre",
  },
  afforestationBiomassUncertaintyPct: {
    value: 46,
    unit: "%",
    citation: `${NIR_2026}, Tabelle 369: RMSE der Emissionsfaktoren 23–46 %; das obere Ende als Band (W3)`,
  },
} as const satisfies Record<string, CitedFactor>;

function removal(tC: number, uncertaintyPct: number): Span {
  const central = -tC * C_TO_CO2;
  const spread = (uncertaintyPct / 100) * Math.abs(central);
  return { value: central, low: central - spread, high: central + spread };
}

export const GRASSLAND_SOIL_CARBON_SPAN = removal(
  RESTORE_OUTCOME_FACTORS.grasslandSoilCarbon.value,
  RESTORE_OUTCOME_FACTORS.grasslandSoilCarbonUncertaintyPct.value,
);
export const AFFORESTATION_BIOMASS_SPAN = removal(
  RESTORE_OUTCOME_FACTORS.afforestationBiomass.value,
  RESTORE_OUTCOME_FACTORS.afforestationBiomassUncertaintyPct.value,
);

const IS_DEVELOP = (s: Scenario) => s.startsWith("develop_");

/**
 * One metric that is a difference to continued arable use, valued under one
 * restoration option: 0 under status quo and preserve (W1), not modelled under
 * develop and under the other options, not applicable off arable mineral land.
 */
function arableDifference(
  metric: string,
  owner: RestoreOptionId,
  valued: OutcomeResult,
  zeroUnit: string,
  zeroConfidence: "low" | "medium",
) {
  return (scenario: Scenario, values: readonly CriterionValue[], restoreOption: RestoreOptionId | null): MetricOutcome[] => {
    const land = arableOnMineralSoilLand(values);
    if (land.present === false) return [{ metric, result: "not_applicable", inputs: land.inputs }];
    if (land.present === null) return [{ metric, result: null, inputs: [] }];
    if (IS_DEVELOP(scenario)) return [{ metric, result: null, inputs: [] }];
    if (scenario === "restore") {
      return [{ metric, result: restoreOption === owner ? valued : null, inputs: restoreOption === owner ? land.inputs : [] }];
    }
    return [{ metric, result: { value: 0, unit: zeroUnit, confidence: zeroConfidence }, inputs: land.inputs }];
  };
}

const ARABLE_CRITERIA = ["agripv_farmland", "peat_share", "peat_organic_unassessed_share"] as const;

// --- mineral-soil-carbon-nir2026-v1 -----------------------------------------

export const MINERAL_SOIL_CARBON_METHOD_VERSION = "mineral-soil-carbon-nir2026-v1";
export const MINERAL_SOIL_CARBON_CHANGE = "mineral_soil_carbon_change";

export const MINERAL_SOIL_CARBON_METHOD: OutcomeMethod = {
  methodVersion: MINERAL_SOIL_CARBON_METHOD_VERSION,
  dimension: "climate",
  nameDe: "Acker zu Grünland: Bodenkohlenstoff (bundesweiter Inventarfaktor)",
  nameEn: "Cropland to grassland: soil carbon (German inventory factor)",
  citation:
    `${NIR_2026}, Tabelle 395, S. 740–741; Zeitraum S. 564. Thünen Report 64 (2018), S. 191–192, zur Dauer des ` +
    "gemessenen Aufbaus.",
  descriptionDe:
    "Wie viel Kohlenstoff ein Mineralboden aufnimmt, wenn Acker zu Grünland wird: der bundesweite Faktor des " +
    "deutschen Treibhausgasinventars, 0,801 t C/ha·a (±18,88 %) über 20 Jahre, umgerechnet in t CO₂ (negativ = " +
    "Aufnahme). Ein bundesweiter Mittelwert, nicht standortgenau. Die 20 Jahre sind eine Konvention des Inventars; " +
    "der gemessene Aufbau dauert mehr als 100 Jahre. Ist-Zustand und Erhalt sind 0, weil der Faktor schon der " +
    "Unterschied zur weiteren Ackernutzung ist. Nur auf Ackerland nach Feldblockkataster auf Mineralboden.",
  parameters: {
    ...RESTORE_OUTCOME_FACTORS,
    conversion: "t C × 44/12 = t CO₂; sign: negative = removal",
    span: GRASSLAND_SOIL_CARBON_SPAN,
    baseline: "status quo and preserve = 0: the factor is a difference to continued cropland (W1)",
    landType: "agripv_farmland = Ackerland (AL ≥ half the cell), peat_share = 0, peat_organic_unassessed_share = 0 (K1, K2)",
    perHectare: "per hectare of cell: the rule reads the dominant category, so the whole cell is treated as arable",
    afforestation: "not modelled until the CRF tables for mineral soil are checked (W3)",
  },
  metrics: [
    {
      metric: MINERAL_SOIL_CARBON_CHANGE,
      labelDe: "Bodenkohlenstoff gegenüber weiterer Ackernutzung (bundesweiter Mittelwert)",
      unit: BALANCE_UNIT,
      notApplicableDe: NOT_ARABLE_MINERAL_DE,
      siteAggregation: "sum_per_ha",
      rangeDe: "Unsicherheit des Inventarfaktors (±18,88 %)",
    },
  ],
};

export const MINERAL_SOIL_CARBON_CRITERIA = ARABLE_CRITERIA;

export const mineralSoilCarbonOutcomes = arableDifference(
  MINERAL_SOIL_CARBON_CHANGE,
  "cropland_to_grassland",
  { ...GRASSLAND_SOIL_CARBON_SPAN, unit: BALANCE_UNIT, confidence: "low" },
  BALANCE_UNIT,
  "low",
);

// --- afforestation-carbon-nir2026-v1 ----------------------------------------

export const AFFORESTATION_CARBON_METHOD_VERSION = "afforestation-carbon-nir2026-v1";
export const FOREST_BIOMASS_CARBON_CHANGE = "forest_biomass_carbon_change";

export const AFFORESTATION_CARBON_METHOD: OutcomeMethod = {
  methodVersion: AFFORESTATION_CARBON_METHOD_VERSION,
  dimension: "climate",
  nameDe: "Erstaufforstung: Kohlenstoff in der Biomasse (bundesweiter Inventarwert)",
  nameEn: "Afforestation: biomass carbon (German inventory rate)",
  citation: `${NIR_2026}, Tabellen 351 und 369, S. 666.`,
  descriptionDe:
    "Wie viel Kohlenstoff junger Wald auf früherem Acker in seiner Biomasse bindet: der bundesweite Mittelwert des " +
    "deutschen Treibhausgasinventars über alle Baumarten, 3,22 t C/ha·a (2,67 ober- und 0,55 unterirdisch, " +
    "2013–2024) in der 20-jährigen Übergangszeit, umgerechnet in t CO₂ (negativ = Aufnahme). Das Band nimmt das " +
    "obere Ende der Inventar-Unsicherheit (±46 %). Ob Wald auf Brandenburgs trockenen Sanden langsamer wächst, ist " +
    "nicht geprüft. Bodenkohlenstoff und Totholz sind noch nicht modelliert, bis die CRF-Tabellen geprüft sind. " +
    "Ist-Zustand und Erhalt sind 0, weil der Wert schon der Unterschied zur weiteren Ackernutzung ist.",
  parameters: {
    ...RESTORE_OUTCOME_FACTORS,
    conversion: "t C × 44/12 = t CO₂; sign: negative = removal",
    span: AFFORESTATION_BIOMASS_SPAN,
    baseline: "status quo and preserve = 0 (W1)",
    landType: "as mineral-soil-carbon-nir2026-v1 (K3)",
    notUsed: "mineral soil 1.16 and dead wood 0.1 t C/ha·a (NIR 2026 Tables 372–375): headers ambiguous, CRF check pending",
    context: "forest remaining forest is a net source in Germany (NIR 2026 Table 350, 2024: −0.06 t C/ha) — shown beside the option",
  },
  metrics: [
    {
      metric: FOREST_BIOMASS_CARBON_CHANGE,
      labelDe: "Kohlenstoff in der Biomasse gegenüber weiterer Ackernutzung (bundesweiter Mittelwert)",
      unit: BALANCE_UNIT,
      notApplicableDe: NOT_ARABLE_MINERAL_DE,
      siteAggregation: "sum_per_ha",
      rangeDe: "oberes Ende der Inventar-Unsicherheit (±46 %)",
    },
  ],
};

export const AFFORESTATION_CARBON_CRITERIA = ARABLE_CRITERIA;

export const afforestationCarbonOutcomes = arableDifference(
  FOREST_BIOMASS_CARBON_CHANGE,
  "afforestation",
  { ...AFFORESTATION_BIOMASS_SPAN, unit: BALANCE_UNIT, confidence: "low" },
  BALANCE_UNIT,
  "low",
);

// --- restore-landuse-v1 ------------------------------------------------------

export const RESTORE_LANDUSE_METHOD_VERSION = "restore-landuse-v1";
export const ARABLE_AREA_RELEASED = "arable_area_released";
const AREA_UNIT = "ha/ha";

export const RESTORE_LANDUSE_METHOD: OutcomeMethod = {
  methodVersion: RESTORE_LANDUSE_METHOD_VERSION,
  dimension: "land_use",
  nameDe: "Renaturierung auf Acker: Fläche, die aus der Erzeugung geht",
  nameEn: "Restoration on cropland: area leaving crop production",
  citation: "Feldblockkataster Brandenburg (MLEUV); Festlegungen des Projekts vom 10.12. und 14.12.2026.",
  descriptionDe:
    "Wie viel Ackerfläche aus der Erzeugung geht, wenn Acker zu Grünland oder zu Wald wird: je Hektar der Zelle " +
    "1 ha, weil die Regel nur Zellen liest, die das Feldblockkataster überwiegend als Ackerland führt. Über einen " +
    "Standort zusammengezählt ergibt das die Fläche der Zellen. Was dabei an Nahrungsmitteln nicht mehr erzeugt wird, " +
    "ist noch nicht modelliert. Ist-Zustand und Erhalt sind 0.",
  parameters: {
    value: "1 ha per ha of cell under cropland_to_grassland and afforestation",
    reading: "the cell's area, labelled 'Zelle überwiegend Ackerland (DFBK)' — not the Feldblock's area (W2)",
    baseline: "status quo and preserve = 0 (W1)",
    landType: "as mineral-soil-carbon-nir2026-v1 (K1–K3)",
    foodForegone: "not modelled — no method",
  },
  metrics: [
    {
      metric: ARABLE_AREA_RELEASED,
      labelDe: "Ackerfläche, die aus der Erzeugung geht (Zelle überwiegend Ackerland laut Feldblockkataster)",
      unit: AREA_UNIT,
      notApplicableDe: NOT_ARABLE_MINERAL_DE,
      siteAggregation: "sum_per_ha",
    },
  ],
};

export const RESTORE_LANDUSE_CRITERIA = ARABLE_CRITERIA;

const landUseByOption = {
  cropland_to_grassland: arableDifference(ARABLE_AREA_RELEASED, "cropland_to_grassland", { value: 1, unit: AREA_UNIT, confidence: "medium" }, AREA_UNIT, "medium"),
  afforestation: arableDifference(ARABLE_AREA_RELEASED, "afforestation", { value: 1, unit: AREA_UNIT, confidence: "medium" }, AREA_UNIT, "medium"),
};

/** The released area: valued under both arable options, not modelled under the others. */
export function restoreLandUseOutcomes(
  scenario: Scenario,
  values: readonly CriterionValue[],
  restoreOption: RestoreOptionId | null,
): MetricOutcome[] {
  if (restoreOption === "afforestation") return landUseByOption.afforestation(scenario, values, restoreOption);
  return landUseByOption.cropland_to_grassland(scenario, values, restoreOption);
}
