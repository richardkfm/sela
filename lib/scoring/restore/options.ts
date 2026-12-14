// The restoration options sela lists under `restore` (ADR-0013,
// docs/domain/decision-memo-restore.md). The single definition of each option's
// rule: the materialiser writes the catalogue to `restore_option` from here and
// stores each cell's finding in `restore_option_unit`, so the method page
// cannot describe a rule the code does not apply. Pure (ADR-0002).
//
// An option "applies" where the land type it needs is present. That is a
// physical rule, never a statement that the option is permitted, funded,
// advisable or planned (CLAUDE.md §5). The catalogue order is fixed; sela does
// not rank the options (memo §2, option c, not taken).

import type { CriterionValue, RestoreOptionId } from "../types";

export const RESTORE_CATALOGUE_VERSION = "restore-options-v1";

/** `not_applicable`: checked, the land type is absent. `not_checked`: an input has no value for this cell. */
export type RestoreOptionStatus = "applies" | "not_applicable" | "not_checked";

export interface RestoreOptionFinding {
  readonly status: RestoreOptionStatus;
  /** The criterion values the finding was read from (restore_option_input). */
  readonly inputs: readonly CriterionValue[];
  /** Why, in one line, for a finding other than `applies`. */
  readonly reasonDe: string | null;
}

export interface RestoreOption {
  readonly id: RestoreOptionId;
  readonly nameDe: string;
  readonly nameEn: string;
  readonly descriptionDe: string;
  /** The rule, in words — printed on the method page and stored in restore_option. */
  readonly appliesWhereDe: string;
  /** Every criterion id the rule reads. */
  readonly criteria: readonly string[];
  readonly find: (values: readonly CriterionValue[]) => RestoreOptionFinding;
}

const PEAT_REWETTING: RestoreOption = {
  id: "peat_rewetting",
  nameDe: "Moorwiedervernässung",
  nameEn: "Peat rewetting",
  descriptionDe:
    "Der Wasserstand eines entwässerten Moorbodens wird bis nahe an die Oberfläche angehoben. Klimawirkung nach " +
    "den IPCC-Standardfaktoren für wiedervernässte, nährstoffreiche Moore; der Übergang dorthin ist nicht modelliert.",
  appliesWhereDe:
    "wo die Moorbodenkarte des LBGR (2021) Moorboden in der Zelle zeigt. Moorgley, Anmoorgley und nicht " +
    "eingestufte Böden fasst die Karte in einer Klasse zusammen; dort ist nicht geprüft, ob die Option zutrifft.",
  criteria: ["peat_share", "peat_organic_unassessed_share"],
  find(values) {
    const byId = new Map(values.map((v) => [v.criterionId, v]));
    const peat = byId.get("peat_share");
    const organic = byId.get("peat_organic_unassessed_share");
    const inputs = [peat, organic].filter((v): v is CriterionValue => v !== undefined);
    if (peat === undefined) {
      return { status: "not_checked", inputs, reasonDe: "für dieses Gebiet liegt keine Moorbodenkarte vor" };
    }
    if (peat.value > 0) return { status: "applies", inputs: [peat], reasonDe: null };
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
  },
};

/** The catalogue, in display order. Phase C2 adds the other options of ADR-0013 §2, each behind the gate. */
export const RESTORE_OPTIONS: readonly RestoreOption[] = [PEAT_REWETTING];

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

/** One cell's findings, one per catalogue option, in catalogue order. */
export function findRestoreOptions(values: readonly CriterionValue[]): { option: RestoreOption; finding: RestoreOptionFinding }[] {
  return RESTORE_OPTIONS.map((option) => ({ option, finding: option.find(values) }));
}
