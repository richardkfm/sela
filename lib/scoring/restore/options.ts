// The restoration options sela lists under `restore` (ADR-0013,
// docs/domain/decision-memo-restore.md, docs/domain/decision-memo-restore-options.md).
// The single definition of each option's rule: the materialiser writes the
// catalogue to `restore_option` from here and stores each cell's finding in
// `restore_option_unit`, so the method page cannot describe a rule the code
// does not apply. Pure (ADR-0002).
//
// An option "applies" where the land type it needs is present. That is a
// physical rule, never a statement that the option is permitted, funded,
// advisable or planned (CLAUDE.md §5). The catalogue order is fixed; sela does
// not rank the options (memo §2, option c, not taken).
//
// Each finding's `inputs` are enough to re-derive it: the unit page re-runs
// `find` on the stored inputs to print the reason, so a rule must reach the
// same status and reason from the inputs it returns.

import { AGRIPV_FARMLAND, farmlandCategory } from "../agripv-rules";
import type { CriterionValue, RestoreOptionId } from "../types";

export const RESTORE_CATALOGUE_VERSION = "restore-options-v4";

/** `not_applicable`: checked, the land type is absent. `not_checked`: an input has no value for this cell. */
export type RestoreOptionStatus = "applies" | "not_applicable" | "not_checked";

/** A finding's status in the words every screen and export uses. */
export const RESTORE_STATUS_DE: Readonly<Record<RestoreOptionStatus, string>> = {
  applies: "Voraussetzung liegt vor",
  not_applicable: "trifft nicht zu",
  not_checked: "nicht geprüft",
};

export interface RestoreOptionFinding {
  readonly status: RestoreOptionStatus;
  /** The criterion values the finding was read from (restore_option_input). */
  readonly inputs: readonly CriterionValue[];
  /** Why, in one line, for a finding other than `applies`. */
  readonly reasonDe: string | null;
}

/** Where the cell lies: the Land's two-digit key (ADR-0012), or null for the fixture. */
export interface RestoreContext {
  readonly landAgs: string | null;
}

/** A cited statement shown with an option (R5, R6): what is said, and where it was read. */
export interface CitedText {
  readonly topicDe: string;
  readonly textDe: string;
  readonly sourceDe: string;
  /** Set where the text is about one Land's data: shown only for cells of that Land. */
  readonly onlyLandAgs?: string;
}

export interface RestoreOption {
  readonly id: RestoreOptionId;
  readonly nameDe: string;
  readonly nameEn: string;
  readonly descriptionDe: string;
  /** The rule, in words — printed on the method page and stored in restore_option. */
  readonly appliesWhereDe: string;
  /** Every criterion id the rule reads (facts shown with the finding included). */
  readonly criteria: readonly string[];
  /** The target state as cited text (R5) — never a value sela computes. */
  readonly target: CitedText;
  /** Time-to-effect as cited bands (R6), never a number of years sela computes. */
  readonly timeBands: readonly CitedText[];
  /** Context that belongs beside the option's numbers, with its source. */
  readonly context: readonly CitedText[];
  /** What is not modelled for this option, and why. */
  readonly notModelled: readonly { readonly topicDe: string; readonly reasonDe: string }[];
  readonly find: (values: readonly CriterionValue[], context: RestoreContext) => RestoreOptionFinding;
}

const BKOMPV_5B = "BKompV Anlage 5 Abschnitt B";
const NIR_2026 = "Nationaler Inventarbericht 2026 (UBA Climate Change 31/2026)";

const BRANDENBURG = "12";
const ONLY_BRANDENBURG = "Renaturierung ist bisher nur für Brandenburg ausgearbeitet";

function byCriterion(values: readonly CriterionValue[]): Map<string, CriterionValue> {
  return new Map(values.map((v) => [v.criterionId, v]));
}

function present(...values: (CriterionValue | undefined)[]): CriterionValue[] {
  return values.filter((v): v is CriterionValue => v !== undefined);
}

type Find = RestoreOption["find"];

/**
 * Facts shown with an option that applies (C4): their values join the finding's
 * inputs, so the page prints them beside the option. They never change the
 * status — a re-derived finding reaches the same status without them.
 */
function withFacts(find: Find, facts: readonly string[]): Find {
  return (values, context) => {
    const finding = find(values, context);
    if (finding.status !== "applies") return finding;
    const byId = byCriterion(values);
    return { ...finding, inputs: [...finding.inputs, ...present(...facts.map((id) => byId.get(id)))] };
  };
}

/** LfU Moorböden mit besonderer Funktionsausprägung: Naturnähe and C-Speicher (R1). */
const PEAT_FACTS = ["moor_bfap_naturalness", "moor_bfap_carbon_class"] as const;
/** LBGR potential erosion hazard, water and wind (R2 context). */
const EROSION_FACTS = ["erosion_water_class", "erosion_wind_class"] as const;

const EROSION_CONTEXT: CitedText = {
  topicDe: "Erosion",
  textDe:
    "Die Gefährdungsstufen zeigen die mögliche Erosion von Wasser und Wind „ohne Berücksichtigung von " +
    "landwirtschaftlichen Bewirtschaftungsmaßnahmen wie Bodenbearbeitung, Bodenbedeckung und Fruchtfolge“ – wo " +
    "offener Boden gefährdet ist, nicht wie viel Abtrag eine dauerhafte Bedeckung vermeidet.",
  sourceDe: "LBGR, Metadaten des INSPIRE-Darstellungsdienstes Bodenerosionsgefährdung Brandenburg (2023-10-13)",
};

const EROSION_NOT_MODELLED = {
  topicDe: "Vermiedene Erosion",
  reasonDe:
    "Die Karten des LBGR zeigen eine mögliche Gefährdung ohne Bodenbedeckung; wie viel Abtrag eine dauerhafte " +
    "Pflanzendecke vermeidet, rechnen sie nicht.",
};

const PEAT_REWETTING: RestoreOption = {
  id: "peat_rewetting",
  nameDe: "Moorwiedervernässung",
  nameEn: "Peat rewetting",
  descriptionDe:
    "Der Wasserstand eines entwässerten Moorbodens wird bis nahe an die Oberfläche angehoben. Klimawirkung nach " +
    "den IPCC-Standardfaktoren für wiedervernässte, nährstoffreiche Moore; der Übergang dorthin ist nicht modelliert.",
  appliesWhereDe:
    "wo die Bodenkarte des Landes Moorboden in der Zelle zeigt: in Brandenburg die Moorbodenkarte des LBGR (2021), " +
    "in Sachsen Niedermoor in der Kulisse organischer Böden des Thünen-Instituts (2023). Auf Moorgley, Anmoorgley, " +
    "nicht eingestuften Böden und sächsischem Hochmoor ist nicht geprüft, ob die Option zutrifft.",
  criteria: ["peat_share", "peat_organic_unassessed_share", "peat_bog_share", ...PEAT_FACTS],
  target: {
    topicDe: "Zielbild",
    textDe:
      "Wiedervernässte nährstoffreiche Niedermoore zeigen zunächst offene Wasserflächen mit Rohrkolben, entwickeln " +
      "sich dann zu Röhrichten (Schilf, Wasserschwaden); erst nach längerer Zeit siedeln sich Seggen an. Welcher " +
      "Zustand sich einstellt, hängt vom Standort ab.",
    sourceDe: "BfN-Skripten 407, S. 72–73",
  },
  timeBands: [
    {
      topicDe: "Treibhausgase",
      textDe:
        "Jahre bis mehrere Jahrzehnte, bis die Senkenfunktion zurückkehrt; die Standardfaktoren nehmen keinen " +
        "Übergang an.",
      sourceDe: "IPCC 2013 Wetlands Supplement, Kap. 3, S. 3.5 und 3.13",
    },
    {
      topicDe: "Lebensraum",
      textDe: "Kein allgemeiner Trend zurück zu naturnahen Verhältnissen bis drei Jahrzehnte nach der Wiedervernässung.",
      sourceDe: "Kreyling et al. 2021, Nat. Commun. 12:5693, S. 3 (CC BY 4.0)",
    },
    {
      topicDe: "Lebensraum",
      textDe: "Niedermoor aus intensiv genutztem Feuchtgrünland: 30 bis 100 Jahre.",
      sourceDe: BKOMPV_5B,
    },
  ],
  context: [
    {
      topicDe: "Lebensraum",
      textDe:
        "Wiedervernässung kann auch Werte nehmen: entwässertes Niedermoorgrünland verliert seine Rolle als Rastfläche " +
        "für Vögel.",
      sourceDe: "BfN-Skripten 407, S. 75",
    },
    {
      topicDe: "Moorböden mit besonderer Funktionsausprägung",
      textDe:
        "Naturnähe und Kohlenstoffspeicher bewertet das LfU aus Sicht des Bodenschutzes; die Bewertung kann „Hinweise " +
        "auf Suchräume für Erhaltungs- und Entwicklungsmaßnahmen liefern“, ist aber keine Rangfolge für die " +
        "Wiedervernässung. „Für weitergehende Planungen ist es wichtig, diese Bewertungen immer vor Ort zu überprüfen.“",
      sourceDe: "LfU Brandenburg, Dokumentation Moorböden mit besonderer Funktionsausprägung (04.04.2022)",
      onlyLandAgs: BRANDENBURG,
    },
  ],
  notModelled: [
    {
      topicDe: "Wasser",
      reasonDe:
        "Für den Wasserrückhalt gibt es kein Verfahren je Hektar; er hängt von der Lage des Moores im Einzugsgebiet ab " +
        "(Tanneberger et al. 2024, S. 2).",
    },
  ],
  find: withFacts((values) => {
    const byId = byCriterion(values);
    const peat = byId.get("peat_share");
    const organic = byId.get("peat_organic_unassessed_share");
    // Raised bog (decision-memo-sachsen-nature.md S3, S5): only Sachsen's map tells it apart.
    const bog = byId.get("peat_bog_share");
    const inputs = present(peat, organic, bog);
    if (peat === undefined) {
      return { status: "not_checked", inputs, reasonDe: "für dieses Gebiet liegt keine Moorbodenkarte vor" };
    }
    if (peat.value > 0) return { status: "applies", inputs: [peat], reasonDe: null };
    if (bog !== undefined && bog.value > 0) {
      return {
        status: "not_checked",
        inputs,
        reasonDe: "hier liegt Hochmoor; die Option ist bisher nur für Niedermoor ausgearbeitet",
      };
    }
    if (organic !== undefined && organic.value === 0) {
      return { status: "not_applicable", inputs, reasonDe: "laut Moorbodenkarte kein Moorboden in dieser Zelle" };
    }
    return {
      status: "not_checked",
      inputs,
      reasonDe:
        organic === undefined
          ? "die Moorbodenkarte ist für diese Zelle unvollständig"
          : "kein Moorboden, aber Moorgley, Anmoorgley oder nicht eingestufter Boden – nicht geprüft",
    };
  }, PEAT_FACTS),
};

/**
 * K1–K3 (decision-memo-restore-options.md, decided 2026-12-14): arable land per
 * the Feldblockkataster (`agripv_farmland` = Ackerland, i.e. AL Feldblöcke on at
 * least half the cell) on mineral soil — neither peat nor Moor-/Anmoorgley.
 * Shared by grassland conversion and afforestation. K8: Brandenburg only.
 */
function arableOnMineralSoil(values: readonly CriterionValue[], context: RestoreContext): RestoreOptionFinding {
  if (context.landAgs !== BRANDENBURG) return { status: "not_checked", inputs: [], reasonDe: ONLY_BRANDENBURG };
  const byId = byCriterion(values);
  const farmland = byId.get(AGRIPV_FARMLAND);
  const peat = byId.get("peat_share");
  const organic = byId.get("peat_organic_unassessed_share");
  if (farmland === undefined) {
    return { status: "not_checked", inputs: [], reasonDe: "für diese Zelle liegt kein Feldblockkataster vor" };
  }
  if (farmlandCategory(farmland.value) !== "ackerland") {
    return { status: "not_applicable", inputs: [farmland], reasonDe: "laut Feldblockkataster überwiegend kein Ackerland" };
  }
  if (peat === undefined) {
    return { status: "not_checked", inputs: [farmland], reasonDe: "für dieses Gebiet liegt keine Moorbodenkarte vor" };
  }
  if (peat.value > 0) {
    return {
      status: "not_applicable",
      inputs: [farmland, peat],
      reasonDe: "Ackerland auf Moorboden – hier ist die Moorwiedervernässung die Option",
    };
  }
  if (organic === undefined || organic.value > 0) {
    return {
      status: "not_checked",
      inputs: present(farmland, peat, organic),
      reasonDe: "Moorgley, Anmoorgley oder nicht eingestufter Boden – ob Mineralboden, ist nicht geklärt",
    };
  }
  return { status: "applies", inputs: [farmland, peat, organic], reasonDe: null };
}

/**
 * Whether the land type of grassland conversion and afforestation is present,
 * for the outcome methods that attach to them (W1, W2): true, false, or null
 * where an input is missing. The Land is not checked here — the option's own
 * finding does that, and a method only writes a restore row where it applies.
 */
export function arableOnMineralSoilLand(values: readonly CriterionValue[]): { present: boolean | null; inputs: readonly CriterionValue[] } {
  const f = arableOnMineralSoil(values, { landAgs: BRANDENBURG });
  return { present: f.status === "applies" ? true : f.status === "not_applicable" ? false : null, inputs: f.inputs };
}

const CROPLAND_TO_GRASSLAND: RestoreOption = {
  id: "cropland_to_grassland",
  nameDe: "Acker zu extensivem Dauergrünland",
  nameEn: "Cropland to extensive permanent grassland",
  descriptionDe:
    "Ackerland auf Mineralboden wird dauerhaft und extensiv als Grünland genutzt. Bodenkohlenstoff nach dem " +
    "bundesweiten Faktor des deutschen Treibhausgasinventars; nicht standortgenau.",
  appliesWhereDe:
    "wo das Feldblockkataster die Zelle überwiegend als Ackerland führt und die Moorbodenkarte weder Moorboden noch " +
    "Moorgley, Anmoorgley oder nicht eingestuften Boden zeigt. Auf Moorboden ist die Wiedervernässung die Option.",
  criteria: [AGRIPV_FARMLAND, "peat_share", "peat_organic_unassessed_share", ...EROSION_FACTS],
  target: {
    topicDe: "Zielbild",
    textDe: "Extensiv genutztes Dauergrünland.",
    sourceDe: "Festlegung des Projekts vom 10.12.2026; beschreibt die Option, kein Zielbiotop nach BKompV",
  },
  timeBands: [
    {
      topicDe: "Bodenkohlenstoff",
      textDe: "20 Jahre nach der Konvention des Treibhausgasinventars.",
      sourceDe: `${NIR_2026}, S. 564`,
    },
    {
      topicDe: "Bodenkohlenstoff",
      textDe: "Der gemessene Aufbau dauert in temperatem Klima mehr als 100 Jahre.",
      sourceDe: "Thünen Report 64 (2018), S. 191–192",
    },
    {
      topicDe: "Lebensraum",
      textDe:
        "Für Acker zu Grünland ist keine Entwicklungszeit belegt: BKompV Anlage 5 B hat dafür keine Zeile. Die " +
        "nächstliegende Zeile (extensiv aus intensiv genutztem Acker, unter 30 Jahren) beschreibt eine andere Umstellung.",
      sourceDe: BKOMPV_5B,
    },
  ],
  context: [EROSION_CONTEXT],
  notModelled: [
    { topicDe: "Wasser", reasonDe: "Für diese Umstellung ist bisher kein Verfahren gelesen." },
    EROSION_NOT_MODELLED,
    { topicDe: "Nahrungsmittelerzeugung", reasonDe: "Für die entgangene Erzeugung gibt es kein Verfahren." },
  ],
  find: withFacts(arableOnMineralSoil, EROSION_FACTS),
};

const AFFORESTATION: RestoreOption = {
  id: "afforestation",
  nameDe: "Erstaufforstung",
  nameEn: "Afforestation",
  descriptionDe:
    "Auf Ackerland wird Wald begründet. Kohlenstoff in Biomasse, Mineralboden und Totholz nach den bundesweiten " +
    "Werten des deutschen Treibhausgasinventars, je Speicher getrennt; nicht standortgenau.",
  appliesWhereDe:
    "auf derselben Fläche wie Acker zu Grünland: wo das Feldblockkataster die Zelle überwiegend als Ackerland führt " +
    "und die Moorbodenkarte weder Moorboden noch Moorgley, Anmoorgley oder nicht eingestuften Boden zeigt. Entwässerte " +
    "Moore werden nicht aufgeforstet.",
  criteria: [AGRIPV_FARMLAND, "peat_share", "peat_organic_unassessed_share", ...EROSION_FACTS],
  target: {
    topicDe: "Zielbild",
    textDe:
      "Nächstliegende zitierte Zeile: Buchen(misch)wälder, alte Bestände, aus Acker durch Aufforstung. Welcher Wald " +
      "entsteht, sagt sela nicht voraus.",
    sourceDe: BKOMPV_5B,
  },
  timeBands: [
    {
      topicDe: "Kohlenstoff",
      textDe: "20-jährige Übergangszeit nach dem Inventar; für Totholz vermutlich zu kurz.",
      sourceDe: `${NIR_2026}, S. 666; IPCC 2019 Refinement, Bd. 4 Kap. 2, S. 2.25`,
    },
    { topicDe: "Lebensraum", textDe: "Alter Buchen(misch)wald aus Acker: mehr als 100 Jahre.", sourceDe: BKOMPV_5B },
  ],
  context: [
    {
      topicDe: "Kohlenstoff",
      textDe: "Wald, der Wald bleibt, ist in Deutschland derzeit eine Netto-Quelle (2024: −0,06 t C/ha).",
      sourceDe: `${NIR_2026}, Tabelle 350`,
    },
    EROSION_CONTEXT,
  ],
  notModelled: [
    {
      topicDe: "Summe der Speicher",
      reasonDe:
        "Biomasse, Mineralboden und Totholz stammen aus verschiedenen Zeiträumen und sind verschieden unsicher; sela " +
        "zählt sie nicht zusammen.",
    },
    EROSION_NOT_MODELLED,
    { topicDe: "Wasser", reasonDe: "Der Wasserbedarf neuer Wälder auf trockenen Sanden ist nicht untersucht." },
    { topicDe: "Genehmigung", reasonDe: "Ob eine Erstaufforstung nach dem LWaldG genehmigt werden müsste, ist nicht untersucht." },
  ],
  find: withFacts(arableOnMineralSoil, EROSION_FACTS),
};

const FOREST_CONVERSION: RestoreOption = {
  id: "forest_conversion",
  nameDe: "Waldumbau",
  nameEn: "Forest conversion",
  descriptionDe:
    "Ein Nadelwald wird schrittweise zu Misch- oder Laubwald umgebaut. Für die Wirkung je Hektar liegt keine " +
    "Quelle vor; alle Mengen sind noch nicht modelliert.",
  appliesWhereDe:
    "wo CORINE Land Cover 2018 die Zelle überwiegend als Nadelwald (Klasse 312) führt und die Forstgrunddaten des " +
    "Landesbetriebs Forst mindestens die halbe Zelle als Forstfläche führen. Mischwald (313) zählt nicht. Ob es Kiefer " +
    "ist, sagt keine der beiden Quellen; die Forstgrunddaten trennen Wald nach § 2 LWaldG nicht von sonstigen " +
    "Betriebsflächen.",
  criteria: ["pv_land_cover", "forest_lfb_share"],
  target: {
    topicDe: "Zielbild",
    textDe: "Misch- oder Laubwald. Welcher Bestand entsteht, sagt sela nicht voraus.",
    sourceDe: "Festlegung des Projekts vom 10.12.2026",
  },
  timeBands: [
    {
      topicDe: "Lebensraum",
      textDe:
        "Für Kiefer gibt es keine Zeile. Nächstliegend: alter Buchen(misch)wald aus Fichtenforst durch Unterpflanzung, " +
        "30 bis 100 Jahre.",
      sourceDe: BKOMPV_5B,
    },
  ],
  context: [
    {
      topicDe: "Brandenburg",
      textDe:
        "Die Kiefer steht auf rund 69 % der Waldfläche; geförderter Umbau 518, 902 und 997 ha in den Jahren 2022, " +
        "2023 und 2024.",
      sourceDe: "MLEUV, Bericht zur Lage der Forstwirtschaft 2022 bis 2024, S. 3 und 15",
    },
  ],
  notModelled: [
    {
      topicDe: "Alle Mengen",
      reasonDe:
        "Für den Umbau liegt keine Quelle mit einer Wirkung je Hektar vor; Ernte und Unterpflanzung machen selbst das " +
        "Vorzeichen der ersten Jahrzehnte offen.",
    },
  ],
  find(values, context) {
    if (context.landAgs !== BRANDENBURG) return { status: "not_checked", inputs: [], reasonDe: ONLY_BRANDENBURG };
    const landCover = byCriterion(values).get("pv_land_cover");
    if (landCover === undefined) {
      return { status: "not_checked", inputs: [], reasonDe: "für diese Zelle liegt keine Landbedeckung vor" };
    }
    if (Math.round(landCover.value) !== 312) {
      return { status: "not_applicable", inputs: [landCover], reasonDe: "laut CORINE 2018 überwiegend kein Nadelwald" };
    }
    const forest = byCriterion(values).get("forest_lfb_share");
    if (forest === undefined) {
      return {
        status: "not_checked",
        inputs: [landCover],
        reasonDe: "Nadelwald laut CORINE; die Forstgrunddaten des Landesbetriebs Forst liegen für dieses Gebiet nicht vor",
      };
    }
    if (forest.value < 0.5) {
      return {
        status: "not_applicable",
        inputs: [landCover, forest],
        reasonDe: "Nadelwald laut CORINE, aber laut Forstgrunddaten des Landesbetriebs Forst überwiegend keine Forstfläche",
      };
    }
    return { status: "applies", inputs: [landCover, forest], reasonDe: null };
  },
};

const FLOODPLAIN_FACTS = ["floodplain_soil_carbon_class", "floodplain_soil_naturalness"] as const;

const FLOODPLAIN: RestoreOption = {
  id: "floodplain",
  nameDe: "Auen- und Gewässerrenaturierung",
  nameEn: "Floodplain and river restoration",
  descriptionDe:
    "Eine Aue wird wieder an das Abflussgeschehen ihres Gewässers angebunden oder naturnäher genutzt. Alle Gewinne " +
    "sind noch nicht modelliert; Kohlenstoffspeicher und Naturnähe des Auenbodens werden als Einschätzung des LfU gezeigt.",
  appliesWhereDe:
    "wo die Zelle ganz oder teilweise in einem festgesetzten Überschwemmungsgebiet (LfU, Stand August 2024) oder in " +
    "den Böden in der Aue (LfU, Kulisse der Hochwasserrisikogebiete 2019) liegt. Vorland, Gebiete des " +
    "hundertjährlichen Hochwassers und Flutungspolder zählen gleich.",
  criteria: ["floodplain_uesg_share", "floodplain_soil_share", ...FLOODPLAIN_FACTS],
  target: {
    topicDe: "Zielbild",
    textDe: "Auenlebensräume wie Auengrünland, Auwald oder Röhricht – welcher, entscheidet die Fachplanung.",
    sourceDe: "Festlegung des Projekts vom 14.12.2026",
  },
  timeBands: [
    {
      topicDe: "Gewässer",
      textDe:
        "Naturnahes Fließgewässer aus mäßig oder stark beeinträchtigtem: unter 30 Jahren. Das Band gilt für das " +
        "Gewässer, nicht für die Fläche.",
      sourceDe: BKOMPV_5B,
    },
  ],
  context: [
    {
      topicDe: "Böden in der Aue",
      textDe:
        "„Für weitergehende Planungen ist es wichtig, diese Bewertungen immer zusätzlich vor Ort zu überprüfen.“ Die " +
        "Hochwasserrisikogebiete, auf denen die Karte beruht, „die Kulisse von Böden in der Aue nicht vollständig " +
        "abbilden, sondern nur eine Teilsicht ermöglichen“.",
      sourceDe: "LfU Brandenburg, Dokumentation Böden in der Aue (22.03.2024)",
    },
    {
      topicDe: "Überschwemmungsgebiete",
      textDe:
        "Nur bereits festgesetzte Gebiete; Vernässungen durch hoch anstehendes Grundwasser und nicht abfließendes " +
        "Niederschlagswasser bleiben unberücksichtigt.",
      sourceDe: "LfU Brandenburg, Dokumentation Überschwemmungsgebiete (29.10.2024)",
    },
  ],
  notModelled: [
    {
      topicDe: "Hochwasserrückhalt",
      reasonDe: "Braucht ein Geländemodell und Hochwasserstände je Standort (BfN-Skripten 407, S. 53).",
    },
    {
      topicDe: "Stickstoffrückhalt",
      reasonDe: "Nur aus zweiter Hand gelesen; die berichteten Werte reichen von unter 1 bis über 600 kg N/ha·a.",
    },
    {
      topicDe: "Kohlenstoff und Lebensraum",
      reasonDe: "Für die Gewinne liegt kein Verfahren je Hektar vor.",
    },
  ],
  find(values, context) {
    if (context.landAgs !== BRANDENBURG) return { status: "not_checked", inputs: [], reasonDe: ONLY_BRANDENBURG };
    const byId = byCriterion(values);
    const uesg = byId.get("floodplain_uesg_share");
    const soil = byId.get("floodplain_soil_share");
    const shares = present(uesg, soil);
    const inside = shares.filter((v) => v.value > 0);
    if (inside.length > 0) {
      return { status: "applies", inputs: [...inside, ...present(...FLOODPLAIN_FACTS.map((id) => byId.get(id)))], reasonDe: null };
    }
    if (uesg !== undefined && soil !== undefined) {
      return {
        status: "not_applicable",
        inputs: shares,
        reasonDe: "weder in einem festgesetzten Überschwemmungsgebiet noch in den Böden in der Aue des LfU",
      };
    }
    return { status: "not_checked", inputs: shares, reasonDe: "für dieses Gebiet liegen die Auenkarten des LfU nicht vor" };
  },
};

/** The catalogue, in display order (ADR-0013 §2). */
export const RESTORE_OPTIONS: readonly RestoreOption[] = [
  PEAT_REWETTING,
  CROPLAND_TO_GRASSLAND,
  AFFORESTATION,
  FOREST_CONVERSION,
  FLOODPLAIN,
];

export const RESTORE_OPTION_BY_ID: ReadonlyMap<RestoreOptionId, RestoreOption> = new Map(
  RESTORE_OPTIONS.map((o) => [o.id, o]),
);

/** Every criterion id any option's rule reads. */
export const RESTORE_OPTION_CRITERIA: readonly string[] = [...new Set(RESTORE_OPTIONS.flatMap((o) => o.criteria))];

/** Orders option ids by the catalogue — the only order sela shows them in. */
export function inCatalogueOrder(ids: Iterable<RestoreOptionId>): RestoreOptionId[] {
  const wanted = new Set(ids);
  return RESTORE_OPTIONS.filter((o) => wanted.has(o.id)).map((o) => o.id);
}

/** The context of a region id ending in its AGS (ADR-0012), e.g. "uckermark-12073" → Land "12". */
export function restoreContextOf(regionId: string): RestoreContext {
  const ags = /-(\d{2}|\d{5})$/.exec(regionId)?.[1];
  return { landAgs: ags ? ags.slice(0, 2) : null };
}

/** One cell's findings, one per catalogue option, in catalogue order. */
export function findRestoreOptions(
  values: readonly CriterionValue[],
  context: RestoreContext,
): { option: RestoreOption; finding: RestoreOptionFinding }[] {
  return RESTORE_OPTIONS.map((option) => ({ option, finding: option.find(values, context) }));
}
