// How a criterion's measured value is written in the interface — with its
// unit, in German number format, and never more precise than its source
// (design-language.md §5, §8: "no false precision"). A 1 km irradiation grid
// is shown to the kWh, a 200 m slope to a tenth of a degree, a land-cover
// class by its documented name, a share as whole percent.

import { AGRIPV_FARMLAND, FARMLAND_LABEL_DE, farmlandCategory } from "./agripv-rules";
import { formatClcClass } from "./clc-classes";

/** LfU, Böden in der Aue: C-Speicher in t/ha per class (1 = most). */
const FLOODPLAIN_CARBON_CLASS_DE: Readonly<Record<number, string>> = {
  1: "über 300 t C/ha",
  2: "bis 300 t C/ha",
  3: "bis 225 t C/ha",
  4: "bis 150 t C/ha",
  5: "bis 75 t C/ha",
};

/** LfU, Böden in der Aue: standorttypische Ausprägung (Naturnähe). */
const FLOODPLAIN_NATURALNESS_DE: Readonly<Record<number, string>> = {
  1: "naturnah",
  2: "mäßig naturnah",
  3: "deutlich verändert",
  4: "stark verändert",
  5: "vollständig überprägt",
};

/** LfU, Moorböden mit besonderer Funktionsausprägung: Naturnähe (INAT), documentation §4. */
const PEAT_NATURALNESS_DE: Readonly<Record<number, string>> = {
  1: "naturnah",
  2: "potenziell naturnah",
  3: "mäßig naturnah",
  4: "naturfern",
  5: "vollständig überprägt",
};

/** LfU, Moorböden mit besonderer Funktionsausprägung: C-Speicher (ICPL), documentation §4. */
const PEAT_CARBON_CLASS_DE: Readonly<Record<number, string>> = {
  1: "extrem hoch, über 2000 t/ha",
  2: "sehr hoch, 1000–2000 t/ha",
  3: "hoch, 500–1000 t/ha",
  4: "mittel, 250–500 t/ha",
  5: "gering bis mittel, unter 250 t/ha",
};

/**
 * LBGR erosion levels: the metadata name only the ends of each scale (water 0
 * "keine" to 6 "extrem hohe", wind 0 "keine" to 5 "sehr hohe Gefährdung"; the WMS
 * legend names every level, in English only), so the level is written against its
 * scale rather than given a German name sela made up.
 */
const EROSION_SCALE_DE: Readonly<Record<string, string>> = {
  erosion_water_class: "von 0 (keine) bis 6 (extrem hohe Gefährdung)",
  erosion_wind_class: "von 0 (keine) bis 5 (sehr hohe Gefährdung)",
};

const INTEGER = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
const ONE_DECIMAL = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const TWO_DECIMALS = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatCriterionValue(criterionId: string, value: number, unit: string | null): string {
  if (criterionId === "pv_land_cover") return formatClcClass(Math.round(value));
  // agripv-v1: the dominant Feldblock category, written like the CLC5 class ("2 · Dauergrünland").
  if (criterionId === AGRIPV_FARMLAND) return `${Math.round(value)} · ${FARMLAND_LABEL_DE[farmlandCategory(value)]}`;
  // The LfU's own classes of the Böden in der Aue, in its wording (documentation §5).
  if (criterionId === "floodplain_soil_carbon_class") {
    const k = Math.round(value);
    return `Klasse ${k} · ${FLOODPLAIN_CARBON_CLASS_DE[k] ?? "unbekannte Klasse"}`;
  }
  if (criterionId === "floodplain_soil_naturalness") {
    const k = Math.round(value);
    return `Klasse ${k} · ${FLOODPLAIN_NATURALNESS_DE[k] ?? "unbekannte Klasse"}`;
  }
  if (criterionId === "moor_bfap_naturalness") {
    const k = Math.round(value);
    return `Klasse ${k} · ${PEAT_NATURALNESS_DE[k] ?? "unbekannte Klasse"}`;
  }
  if (criterionId === "moor_bfap_carbon_class") {
    const k = Math.round(value);
    return `Klasse ${k} · ${PEAT_CARBON_CLASS_DE[k] ?? "unbekannte Klasse"}`;
  }
  const erosionScale = EROSION_SCALE_DE[criterionId];
  if (erosionScale !== undefined) return `Stufe ${Math.round(value)} ${erosionScale}`;
  switch (unit) {
    case "Flächenanteil":
      return `${INTEGER.format(value * 100)} % der Fläche`;
    case "kWh/m²·a":
      return `${INTEGER.format(value)} kWh/m²·a`;
    case "°":
      return `${ONE_DECIMAL.format(value)}°`;
    // Peat carbon (LBGR, whole kg/m² → t/ha) and the ArcEGMO water balance are
    // model outputs; whole units are already more than they resolve.
    case "t C/ha":
      return `${INTEGER.format(value)} t C/ha`;
    case "mm/a":
      return `${INTEGER.format(value)} mm/a`;
    case "%nFK":
      return `${INTEGER.format(value)} % nFK`;
    default:
      return unit ? `${TWO_DECIMALS.format(value)} ${unit}` : TWO_DECIMALS.format(value);
  }
}
