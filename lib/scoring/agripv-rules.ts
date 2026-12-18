// agripv-v1 — Agri-PV in Brandenburg (Phase B of docs/product/roadmap-agripv-restore.md;
// docs/domain/decision-memo-agripv.md G1–G9, decided by the project owner on
// 2026-12-10). One module for every Agri-PV rule, read by the materialiser and
// every screen, so the class, the Prüfhinweise and the facts cannot disagree.
//
//   G2  Agri-PV is classified like PV (protection exclusion, slope, irradiation
//       shown) plus Agri-PV Prüfhinweise; no new exclusion.
//   G3  Its land class is the Feldblock category of the Digitales
//       Feldblockkataster (agripv_farmland) where the Land publishes one; else
//       it keeps the PV land-cover class (agripvClassValues).
//   G4  The 2026 crop is a fact with its shade-tolerance group, never a class.
//   G5  The Acker-/Grünlandzahl is a fact, never a criterion.
//
// Wording is advisory by construction (CLAUDE.md §5): the Prüfhinweise say
// which condition of the EEG the data touches and that sela decides nothing.
// The statutes were read at gesetze-im-internet.de on 2026-12-10 (EEG: "Zuletzt
// geändert durch Art. 23 G v. 18.12.2025 I Nr. 347"; evidence in
// docs/domain/evidence/2026-12-10-agripv-g9/).

import { CATEGORY_LABEL_DE, formatShareDe, type ProtectionOverlap } from "./protection-flags";
import type { HabitatOverlap } from "./habitat";
import { PROTECTION_FLAG_MIN_SHARE } from "./pv-rules";
import type { CriterionValue } from "./types";

export const AGRIPV_RULES_VERSION = "agripv-v1";

export const AGRIPV_FARMLAND = "agripv_farmland";

/**
 * The share of a cell Feldblöcke of category AL, GL or DK must cover before
 * the cell counts as farmland for Agri-PV — the same "dominant" line as the
 * PV land-cover class (half the cell). An implementation choice under G3,
 * stated for the owner's review in the roadmap. ingest/real/20c_sample_agripv.sql
 * applies it when it writes the value; keep the two equal.
 */
export const AGRIPV_FARMLAND_MIN_SHARE = 0.5;

export type FarmlandCategory = "ackerland" | "dauergruenland" | "dauerkultur" | "kein_feldblock";

/** `agripv_farmland` values (ingest/real/20c_sample_agripv.sql). */
export const FARMLAND_BY_CODE: Readonly<Record<number, FarmlandCategory>> = {
  0: "kein_feldblock",
  1: "ackerland",
  2: "dauergruenland",
  3: "dauerkultur",
};

export const FARMLAND_LABEL_DE: Readonly<Record<FarmlandCategory, string>> = {
  ackerland: "Ackerland",
  dauergruenland: "Dauergrünland",
  dauerkultur: "Dauerkultur",
  kein_feldblock: "überwiegend kein landwirtschaftlicher Feldblock",
};

/** The DFBK's own category names (Doku_DFBK_aktuell.html, Stand 08.12.2026), for field_block_overlap rows. */
export const DFBK_CATEGORY_DE: Readonly<Record<string, string>> = {
  AL: "Ackerfläche",
  "AL-AF": "Agroforst auf Ackerfläche",
  "AL-APV": "Agri-PV auf Ackerfläche",
  DK: "Dauerkulturen",
  "DK-AF": "Agroforst auf Dauerkulturen",
  "DK-APV": "Agri-PV auf Dauerkulturen",
  GL: "Grünland",
  "GL-AF": "Agroforst auf Grünland",
  "GL-APV": "Agri-PV auf Grünland",
  "GL-ELP": "Grünlandbewirtschaftung unter „etablierten lokalen Praktiken“",
  "GL-ELP-AF": "Agroforst auf Grünland – etablierte lokale Praktiken",
  "GL-ELP-APV": "Agri-PV auf Grünland – etablierte lokale Praktiken",
  "GL-MO": "Grünland, entstanden aus Ackerflächen auf Moorstandorten",
  "GL-MO-AF": "Agroforst auf Grünland Moorflächen",
  "GL-MO-APV": "Agri-PV auf Grünland Moorflächen",
  HE: "Heide, keine landwirtschaftliche Fläche",
  "34A": "nicht landwirtschaftliche Fläche auf ehemaligem Ackerland (beihilfefähig)",
  "34G": "nicht landwirtschaftliche Fläche auf ehemaligem Grünland (beihilfefähig)",
};

export function farmlandCategory(code: number): FarmlandCategory {
  return FARMLAND_BY_CODE[Math.round(code)] ?? "kein_feldblock";
}

/** Agri-PV is defined on farmland (DIN SPEC 91434; EEG § 48 Abs. 1 Satz 1 Nr. 5 a–c): elsewhere it is not considered. */
export function farmlandIsAgripvLand(code: number): boolean {
  return farmlandCategory(code) !== "kein_feldblock";
}

/**
 * The values Agri-PV is classified on (G3): where the cell has an
 * agripv_farmland value, the Feldblock category replaces the CLC5 land-cover
 * tier; without it (a Land with no Feldblockkataster) Agri-PV keeps the PV class.
 */
export function agripvClassValues(values: readonly CriterionValue[]): readonly CriterionValue[] {
  if (!values.some((v) => v.criterionId === AGRIPV_FARMLAND)) return values;
  return values.filter((v) => v.criterionId !== "pv_land_cover");
}

/** Whether the Agri-PV class of these values rests on the Feldblockkataster (else it equals PV's). */
export function agripvHasOwnLandClass(values: readonly CriterionValue[]): boolean {
  return values.some((v) => v.criterionId === AGRIPV_FARMLAND);
}

// ---------------------------------------------------------------------------
// Facts per cell (agripv_cell_fact, migration 0011)

export interface AgripvCellFact {
  readonly spatialUnitId: string;
  readonly farmlandShare: number | null;
  readonly grasslandShare: number | null;
  readonly fieldBlockSource: string | null;
  readonly moorShare: number | null;
  readonly moorSource: string | null;
  readonly soilQualityMean: number | null;
  readonly soilQualityMin: number | null;
  readonly soilQualityMax: number | null;
  readonly soilCoveredShare: number | null;
  readonly soilSource: string | null;
}

/** LGB AGNB Nr. 2.4: a presentation based on the Liegenschaftskataster must say it is no official extract. */
export const SOIL_QUALITY_NOTE_DE =
  "Acker- bzw. Grünlandzahl der Bodenschätzung, flächengewichtet über den Teil der Zelle, den die Bodenschätzung " +
  "abdeckt (ALKIS, LGB). Grundlage ist das Liegenschaftskataster; kein amtlicher Nachweis. Die Zahl beschreibt die " +
  "natürliche Ertragsfähigkeit des Bodens (Skala bis etwa 100) – sela bewertet sie nicht: Ob gute Böden für " +
  "Agri-PV sprechen oder freigehalten werden sollen, ist eine Abwägung, keine Eigenschaft der Fläche.";

const NUMBER_DE = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });

/** "Ackerzahl 38 (24–52), Bodenschätzung deckt 92 % der Zelle" — or null where nothing was read. */
export function soilQualityDe(fact: AgripvCellFact | null): string | null {
  if (!fact || fact.soilQualityMean === null) return null;
  const range =
    fact.soilQualityMin !== null && fact.soilQualityMax !== null && fact.soilQualityMin !== fact.soilQualityMax
      ? ` (${fact.soilQualityMin}–${fact.soilQualityMax})`
      : "";
  const covered = fact.soilCoveredShare === null ? "" : `, Bodenschätzung deckt ${formatShareDe(fact.soilCoveredShare)} der Zelle`;
  return `Acker-/Grünlandzahl ${NUMBER_DE.format(fact.soilQualityMean)}${range}${covered}`;
}

// ---------------------------------------------------------------------------
// Prüfhinweise for Agri-PV (G2)

export type AgripvFlagKind = "agripv_moor" | "agripv_grassland_natura2000" | "agripv_grassland_lrt";

/** One line per kind, for screens that count cells per Prüfhinweis (the site summary, the export). */
export const AGRIPV_FLAG_LABEL_DE: Readonly<Record<AgripvFlagKind, string>> = {
  agripv_moor: "GLÖZ-2-Moorkulisse – Moorboden nach EEG prüfen",
  agripv_grassland_natura2000: "Dauergrünland und Natura-2000-Gebiet in der Zelle – EEG-Bedingung prüfen",
  agripv_grassland_lrt: "Dauergrünland und FFH-Lebensraumtyp in der Zelle – EEG-Bedingung prüfen",
};

export interface AgripvFlag {
  readonly kind: AgripvFlagKind;
  readonly share: number;
  readonly shortDe: string;
  readonly textDe: string;
  readonly legalRef: string;
  readonly sourceIds: readonly string[];
}

const EEG_48 = "§ 48 Abs. 1 Satz 1 Nr. 5 EEG";

/**
 * The Agri-PV-specific Prüfhinweise of one cell, on top of the protection
 * Prüfhinweise PV has (lib/scoring/protection-flags.ts). Each names an EEG
 * condition for *besondere Solaranlagen* the data touches; none decides
 * anything, and none changes the class (G2: they bear on support, not on
 * permission). Grassland and Natura 2000 or a habitat type are read as
 * co-occurring in the cell, not as lying on top of each other — the texts say so.
 */
export function agripvFlags(
  fact: AgripvCellFact | null,
  protection: readonly ProtectionOverlap[],
  habitats: readonly HabitatOverlap[],
): AgripvFlag[] {
  if (!fact) return [];
  const flags: AgripvFlag[] = [];

  if (fact.moorShare !== null && fact.moorShare >= PROTECTION_FLAG_MIN_SHARE && fact.moorSource) {
    const share = formatShareDe(fact.moorShare);
    flags.push({
      kind: "agripv_moor",
      share: fact.moorShare,
      legalRef: `§ 3 Nr. 34a, § 48 Abs. 1 Satz 1 Nr. 5 EEG; § 11 GAPKondV`,
      sourceIds: [fact.moorSource],
      shortDe: `GLÖZ-2-Moorkulisse (${share}) – Moorboden nach EEG prüfen`,
      textDe:
        `Liegt zu ${share} in der GLÖZ-2-Moorkulisse des Landes (Gebietskulisse nach § 11 GAP-Konditionalitäten-` +
        `Verordnung). Das EEG nennt Agri-PV auf Acker-, Dauerkultur- und Grünlandflächen nur dann eine besondere ` +
        `Solaranlage, wenn die Fläche kein Moorboden ist (${EEG_48} Buchst. a–c); Moorboden ist dort ein Boden nach ` +
        `§ 11 GAPKondV (§ 3 Nr. 34a EEG). Für entwässerte Moorböden, die mit der Anlage dauerhaft wiedervernässt ` +
        `werden, gilt Buchst. e. Ob die Fläche Moorboden ist, ist zu prüfen – sela entscheidet das nicht.`,
    });
  }

  const grassland = fact.grasslandShare ?? 0;
  if (grassland >= PROTECTION_FLAG_MIN_SHARE && fact.fieldBlockSource) {
    const grasslandDe = formatShareDe(grassland);
    const natura = protection
      .filter((o) => (o.category === "ffh" || o.category === "spa") && o.share >= PROTECTION_FLAG_MIN_SHARE)
      .sort((a, b) => b.share - a.share);
    const top = natura[0];
    if (top !== undefined) {
      const names = natura.map((o) => `${CATEGORY_LABEL_DE[o.category]} „${o.name}“ (${formatShareDe(o.share)})`).join(", ");
      flags.push({
        kind: "agripv_grassland_natura2000",
        share: Math.min(grassland, top.share),
        legalRef: `${EEG_48} Buchst. c`,
        sourceIds: [fact.fieldBlockSource, ...new Set(natura.map((o) => o.sourceId))],
        shortDe: `Dauergrünland (${grasslandDe}) und Natura-2000-Gebiet in der Zelle – EEG-Bedingung prüfen`,
        textDe:
          `Die Zelle enthält Dauergrünland laut Feldblockkataster (${grasslandDe}) und liegt im ${names}. ` +
          `Für Agri-PV auf Dauergrünland setzt das EEG voraus, dass die Fläche nicht in einem Natura-2000-Gebiet ` +
          `liegt (${EEG_48} Buchst. c). Ob das Grünland selbst im Gebiet liegt, zeigt die Zelle nicht – zu prüfen.`,
      });
    }

    const lrt = habitats.filter(
      (h) => h.lrtCode !== null && (h.geometryKind !== "area" || (h.share ?? 0) >= PROTECTION_FLAG_MIN_SHARE),
    );
    if (lrt.length > 0) {
      const types = [...new Map(lrt.map((h) => [h.lrtCode, `${h.lrtCode} ${h.lrtName ?? ""}`.trim()])).values()];
      const areaShare = lrt.reduce((max, h) => Math.max(max, h.share ?? 0), 0);
      flags.push({
        kind: "agripv_grassland_lrt",
        share: Math.min(grassland, areaShare || grassland),
        legalRef: `${EEG_48} Buchst. c; Anhang I der Richtlinie 92/43/EWG`,
        sourceIds: [fact.fieldBlockSource, ...new Set(lrt.map((h) => h.sourceId))],
        shortDe: `Dauergrünland (${grasslandDe}) und FFH-Lebensraumtyp in der Zelle – EEG-Bedingung prüfen`,
        textDe:
          `Die Zelle enthält Dauergrünland laut Feldblockkataster (${grasslandDe}), und das Biotopkataster verzeichnet ` +
          `in ihr den Lebensraumtyp ${types.join(", ")}. Für Agri-PV auf Dauergrünland setzt das EEG voraus, dass die ` +
          `Fläche kein Lebensraumtyp nach Anhang I der Richtlinie 92/43/EWG ist (${EEG_48} Buchst. c). Ob der ` +
          `Lebensraumtyp auf dem Grünland liegt, zeigt die Zelle nicht – zu prüfen.`,
      });
    }
  }
  return flags;
}

// ---------------------------------------------------------------------------
// The reported crop and its shade tolerance (G4)

export type ShadeResponse = "benefiting" | "tolerant" | "susceptible";

export const SHADE_RESPONSE_DE: Readonly<Record<ShadeResponse, string>> = {
  benefiting: "profitiert von leichter Beschattung",
  tolerant: "schattentolerant",
  susceptible: "schattenempfindlich",
};

export const LAUB_2022 =
  "Laub, Pataczek, Feuerbacher, Zikeli, Högy (2022): Contrasting yield responses at varying levels of shade suggest " +
  "different suitability of crops for dual land-use systems: a meta-analysis. Agronomy for Sustainable Development 42:51, " +
  "https://doi.org/10.1007/s13593-022-00783-7 (CC BY 4.0)";

/** The nine crop types of Laub et al. 2022 (p. 4) and their response (abstract, p. 1). */
export const LAUB_CROP_TYPES = {
  berries: { de: "Beeren", response: "benefiting" },
  fruits: { de: "Obst", response: "benefiting" },
  fruity_vegetables: { de: "Fruchtgemüse", response: "benefiting" },
  forages: { de: "Futterpflanzen (Gräser, Futterleguminosen, Gemenge)", response: "tolerant" },
  leafy_vegetables: { de: "Blattgemüse", response: "tolerant" },
  tubers_root_crops: { de: "Knollen- und Wurzelfrüchte", response: "tolerant" },
  c3_cereals: { de: "C3-Getreide", response: "tolerant" },
  maize: { de: "Mais", response: "susceptible" },
  grain_legumes: { de: "Körnerleguminosen", response: "susceptible" },
} as const satisfies Record<string, { de: string; response: ShadeResponse }>;

export type LaubCropType = keyof typeof LAUB_CROP_TYPES;

/**
 * sela's assignment of the Brandenburg Nutzcodes 2026 (Agrarfoerderantrag2026-
 * Nutzcodeliste.xlsx in the Agrarantrag archive) to the nine crop types — sela's
 * reading, not the authors'. Only codes whose crop the type plainly names are
 * assigned; mixtures, millets, oilseeds (rapeseed, sunflower), fallow, flowers
 * and the rest stay *nicht klassifiziert*.
 */
const CROP_TYPE_BY_CODE: Readonly<Record<string, LaubCropType>> = {
  // C3 cereals: wheat, durum, spelt, emmer/einkorn, rye, barley, oats, triticale, cereal mixtures
  ...Object.fromEntries(
    ["112", "113", "114", "115", "116", "118", "119", "120", "121", "122", "125", "131", "132", "142", "143", "144", "156", "157"].map(
      (c) => [c, "c3_cereals" as const],
    ),
  ),
  // maize (grain and silage)
  "171": "maize",
  "411": "maize",
  // grain legumes: peas, grass pea, field bean, lentils, lupins, peas/beans, soy, chickpea
  ...Object.fromEntries(["210", "211", "212", "213", "220", "222", "230", "240", "330", "645"].map((c) => [c, "grain_legumes" as const])),
  // forages: clover, grass-clover, lucerne, ley grass, forage legumes, permanent grassland
  ...Object.fromEntries(
    [
      "421", "422", "423", "424", "425", "426", "427", "429", "430", "431", "432", "433", "434",
      "441", "444", "451", "452", "453", "454", "458", "459",
    ].map((c) => [c, "forages" as const]),
  ),
  // tubers and root crops: potatoes, sugar beet, fodder beet
  ...Object.fromEntries(["601", "602", "606", "603", "413"].map((c) => [c, "tubers_root_crops" as const])),
  // leafy vegetables: rocket, cress, lamb's lettuce, lettuce, spinach, chicory
  ...Object.fromEntries(["616", "617", "636", "637", "638", "644"].map((c) => [c, "leafy_vegetables" as const])),
  // fruity vegetables: tomato, pepper, cucumber, squash, melon
  ...Object.fromEntries(["622", "624", "627", "629", "630", "631"].map((c) => [c, "fruity_vegetables" as const])),
  // berries: strawberries, berry fruit
  "707": "berries",
  "827": "berries",
  // fruits: orchards
  ...Object.fromEntries(["823", "824", "825", "826", "830", "831", "832", "836", "837"].map((c) => [c, "fruits" as const])),
};

export interface CropOverlap {
  readonly spatialUnitId: string;
  readonly cropCode: string;
  readonly cropName: string;
  readonly applicationYear: number;
  readonly share: number;
  readonly sourceId: string;
}

export interface CropFact {
  readonly cropCode: string;
  readonly cropName: string;
  readonly year: number;
  readonly share: number;
  readonly cropType: LaubCropType | null;
  /** "Winterroggen – schattentolerant (C3-Getreide; Laub et al. 2022)" or "… – nicht klassifiziert". */
  readonly textDe: string;
  readonly sourceId: string;
}

/** A crop covering less than this share of the cell is not listed (the Prüfhinweis line). */
export const CROP_MIN_SHARE = PROTECTION_FLAG_MIN_SHARE;

export const CROP_CAVEAT_DE =
  "Angebaut laut Agrarantrag – vom Betrieb gemeldet, nicht verwaltungsseitig festgestellt; nur das Jahr 2026 ist " +
  "offen verfügbar. Auf einer Fläche mit Fruchtfolge wechselt die Kultur von Jahr zu Jahr: Sie beschreibt die " +
  "Bewirtschaftung, nicht die Eignung der Fläche. Die Zuordnung der Kulturen zu den Gruppen von Laub et al. (2022) " +
  "ist sela's Lesart; die Autoren betonen, dass absolute Erträge standortabhängig sind.";

export function cropFacts(overlaps: readonly CropOverlap[]): CropFact[] {
  return overlaps
    .filter((o) => o.share >= CROP_MIN_SHARE)
    .sort((a, b) => b.share - a.share || a.cropName.localeCompare(b.cropName, "de"))
    .map((o) => {
      const cropType = CROP_TYPE_BY_CODE[o.cropCode] ?? null;
      const tail = cropType
        ? `${SHADE_RESPONSE_DE[LAUB_CROP_TYPES[cropType].response]} (${LAUB_CROP_TYPES[cropType].de}; Laub et al. 2022)`
        : "nicht klassifiziert";
      return {
        cropCode: o.cropCode,
        cropName: o.cropName.trim(),
        year: o.applicationYear,
        share: o.share,
        cropType,
        textDe: `${o.cropName.trim()} (${formatShareDe(o.share)}) – ${tail}`,
        sourceId: o.sourceId,
      };
    });
}

export function cropTypeForCode(code: string): LaubCropType | null {
  return CROP_TYPE_BY_CODE[code] ?? null;
}

// ---------------------------------------------------------------------------
// Feldblöcke (G3, G6)

export interface FieldBlockOverlap {
  readonly spatialUnitId: string;
  readonly fieldBlockId: string;
  readonly category: string;
  readonly fieldBlockHa: number;
  readonly validityYear: number;
  readonly share: number;
  readonly sourceId: string;
}

/** § 35 Abs. 1 Nr. 9 BauGB, read at gesetze-im-internet.de on 2026-12-10 — stated, never checked. */
export const BAUGB_35_AGRIPV_DE =
  "Im Außenbereich privilegiert § 35 Abs. 1 Nr. 9 BauGB Agri-PV nach § 48 Abs. 1 Satz 1 Nr. 5 Buchst. a, b oder c " +
  "EEG nur, wenn das Vorhaben in einem räumlich-funktionalen Zusammenhang mit einem Betrieb nach § 35 Abs. 1 Nr. 1 " +
  "oder 2 BauGB steht, seine Grundfläche 25 000 m² nicht überschreitet und je Hofstelle oder " +
  "Betriebsstandort nur eine Anlage betrieben wird. Diese Bedingungen kann sela nicht sehen.";
