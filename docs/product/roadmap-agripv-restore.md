# Roadmap — Agri-PV and *restore* in Brandenburg, before the area grows

**Version band:** `0.3.x` · **Status:** plan; **Phase A done; the owner decided both memos on
2026-12-10, accepting every recommendation (`docs/domain/decision-memo-agripv.md` G1–G9,
`decision-memo-restore.md` R0–R7). Phase B implemented on 2026-12-10 (Agri-PV; the choices made in implementation are listed in `docs/domain/scoring-criteria.md` §6.3 for the owner's review). Phase C started on 2026-12-14 with step C1: ADR-0013 (U6, several options per cell — an option key on the outcome row), the catalogue with its first option (peat rewetting) and the column group on the screens; C2 and C3 implemented on 2026-12-14 after their decision memo (`docs/domain/decision-memo-restore-options.md`, rules K1–K8 and outcome wiring W1–W5, all recommendations accepted by the owner on 2026-12-14): catalogue `restore-options-v2` with all five options, three outcome methods, time bands and target texts (`docs/domain/scoring-criteria.md` §4.7); C4 done on 2026-12-14 (the two LfU floodplain sources, `docs/data/sources.md` §2.17; `moor_bfap`, LBGR erosion and LFB, §2.18, with catalogue `restore-options-v3` and the afforestation pools `afforestation-carbon-nir2026-v2`, built on the recommendations at the owner's instruction; choices for review in `docs/domain/scoring-criteria.md` §4.7); Phase D done on 2026-12-17 (the screens were built with each step of C; D added the restore findings and every scenario's outcomes to the site's export files and brought `mvp.md` up to date, on the owner's choices of 2026-12-17: core scope, status plus outcomes, all scenarios; no map layer for restore)** · **Set by the project owner on
2026-12-06** · **Last updated:** 2026-12-14

This document is the `CLAUDE.md` §2 plan for the owner's instruction of 2026-12-06: *"Restore and
agri pv … before we increase the area."* It follows `docs/product/roadmap-planning-tool.md` (the
two-Länder milestone, still pending the owner's review) and does not widen the geography.

---

## 1. The task, restated

Two of sela's four promised answers are thin today, and the owner wants them made real **before**
sela covers more of Germany:

1. **Agri-PV** has no criterion of its own. Its verdict is the ground-mounted PV verdict
   (`docs/domain/scoring-criteria.md` §2, §6: *"Agri-PV equals PV"*), and its energy outcome is
   *noch nicht modelliert* (`decision-memo-energy-outcome.md` E3). The trade-off that makes Agri-PV
   worth showing — less energy per hectare, far less farmland lost (`mvp.md` §4.2) — is not shown.
2. **`restore`** covers one option on one dimension: the greenhouse-gas balance of rewetted peat
   (`peat-climate-ipcc2013-v1`). Water under `restore` was withdrawn (D7), habitat is categories
   without a gain (D5), time-to-effect is not modelled. `mvp.md` §5 asks for *"realistic restoration
   options for this land type, with the outcome uplift each would deliver and an indicative
   time-to-effect"*.

**Owner's decisions of 2026-12-06** (asked and answered in the session):

| # | Question | Decision |
|---|---|---|
| O1 | Which area | **Brandenburg only for now.** Sachsen follows once Brandenburg is done; it lacks peat, water and habitat sources anyway (`sources.md` §2.14) |
| O2 | Which restoration options | **All four:** peat rewetting (extend the existing method), cropland → extensive grassland, forest conversion / afforestation (*Waldumbau*, *Erstaufforstung*), floodplains and waters (*Auen-* und *Gewässerrenaturierung*) |
| O3 | Habitat gain | **Research an established points scale** (e.g. the federal *Biotopwertliste*, BKompV Anlage 2) in a decision memo; the owner decides afterwards. D5 stands until then |
| O4 | How to proceed | **Memos first.** Phase A is documents only; nothing is implemented before the owner decides on the memos |
| O5 | *(2026-12-10)* The memos | **Every recommendation accepted** — Agri-PV G1–G9; restore R0–R7 with R2 = German inventory factor and R5 = categories plus target text (D5 stands) |

**Where the restatement differs from the words.** The instruction said "the two counties". The
owner confirmed Brandenburg as a whole (O1), not two Landkreise. "Restore" in the instruction is
read as the `restore` scenario with several options per cell — which `mvp.md` §5 already
describes, but which the data model does not yet hold (§3, U6).

## 2. Assumptions

| # | Assumption | Why it is one |
|---|---|---|
| A1 | sela keeps classifying without a score where no outcome can tell cells apart, as `real-pv-v1` does. Agri-PV gets its own classification and outcomes, not a weighted suitability score. | The PV decision (`decision-memo-pv-method.md`) set that precedent; a weighted score would reopen it. |
| A2 | Every restoration effect needs a published method with a range. Where none is found, the dimension stays *noch nicht modelliert* — the option is still listed, with what it would change in words. | `CLAUDE.md` §4.3, §5 and `mvp.md` §8.3. |
| A3 | A restoration option is shown for a cell only where its land type makes it physically plausible (rewetting on peat, conversion on cropland, forest conversion on forest or cropland, floodplain restoration in a floodplain). Whether it is *permitted* or *funded* is not sela's claim. | `CLAUDE.md` §5 (advisory, not authoritative). |
| A4 | Brandenburg sources already confirmed (LBGR Moorbodenkarte, LfU Wasserhaushalt, LfU Biotopkataster, LfU Schutzgebiete) stay the basis; new sources go through the licence gate in `sources.md` §7. | Existing practice. |

## 3. Unknowns

**Blocking for implementation (Phase B onward), not for Phase A** — each is a question for the
decision memos:

| # | Question | Memo |
|---|---|---|
| U1 | Is a crop type per field (InVeKoS) openly downloadable for Brandenburg, under which licence, without personal data? | Agri-PV |
| U2 | Is soil quality (*Ackerzahl*, *Bodenzahl*, or the BGR *Soil Quality Rating*) available for Brandenburg at a usable resolution and licence? | Agri-PV |
| U3 | Which definition of Agri-PV does sela use — DIN SPEC 91434 categories, the EEG *besondere Solaranlagen*, § 35 BauGB? Each sets a different land-loss limit. | Agri-PV |
| U4 | Is there an established points scale for habitat value that can be applied to the Biotopkataster's types, and who reviews the crosswalk? D5 requires an expert review. | Restore (habitat) |
| U5 | For each restoration option: which climate, soil, water and habitat effects have a citable method and range, and what is the time-to-effect? | Restore |
| U6 | **Architecture:** `restore` is one scenario with one outcome row per dimension today. Several options per cell need either an option key on the outcome or one scenario per option. That is a data-model change behind the gate. **Answered 2026-12-14: ADR-0013** (an option key on the outcome row; per-cell findings in `restore_option_unit`). | Restore → ADR |
| U7 | Where are restorable floodplains and waters in Brandenburg (BfN *Auenzustand*, LfU water data), and under which licence? | Restore |

**Non-blocking:** whether Sachsen can reuse the methods once its sources exist (A2 makes the
methods source-agnostic where possible); recorded as `mvp.md` U11.

## 4. Phases

| Phase | What | Gate |
|---|---|---|
| **A — Research and decision memos** *(now)* | Read every candidate source at source; record it in `sources.md` as a research row; write `docs/domain/decision-memo-agripv.md` and `docs/domain/decision-memo-restore.md`, each with options and a recommendation. | Documents only; the owner decides |
| **B — Agri-PV** | The sources the owner confirms; `agripv-v1` classification; Agri-PV energy outcome (density and yield with a range); the first **land-use** outcome (farmland kept vs. lost) for PV and Agri-PV. | Scoring, data sources, user-visible behaviour |
| **C — Restore** | An ADR for options per cell (U6); the options catalogue; each option's outcomes where a method exists; time-to-effect; habitat value if the owner adopts a scale. Steps (owner, 2026-12-14): **C1** ADR-0013, migration, the first option, the column group (*done 2026-12-14*); **C2** the other options' rules (R2–R4) — memo decided and implemented 2026-12-14; **C3** their methods, time-to-effect bands (R6), target-biotope text (R5) — *done 2026-12-14*; **C4** sources through the gate (R7) — *done 2026-12-14* (floodplain sources; `moor_bfap`, erosion and LFB with `restore-options-v3`). | Architecture, scoring, data sources |
| **D — Screens and record** | Comparison screen with options, method page, exports, CHANGELOG, `mvp.md`. *Done 2026-12-17:* the screens and method page came with C1–C4; D added the restore findings and all outcomes to the exports (`design-language.md` §7b) and updated `mvp.md`. A map view per restore option was not built (owner, 2026-12-17). | User-visible behaviour, visual language |

## 5. Files

| File | Phase | Why |
|---|---|---|
| `docs/product/roadmap-agripv-restore.md` | A | This plan |
| `docs/domain/decision-memo-agripv.md` | A | Options for the Agri-PV definition, criteria, outcomes |
| `docs/domain/decision-memo-restore.md` | A | Options per restoration option and for the habitat scale |
| `docs/data/sources.md` | A | Research rows for every candidate source read |
| `docs/product/mvp.md` | A | U2 status and the order of work |
| `CHANGELOG.md` | A | The record |
| `lib/scoring/agripv/`, `lib/scoring/nature/`, `ingest/real/*`, a migration, an ADR | B–C | Only after the owner's decisions |

## 6. Risks

- **Data.** Field-level farm data may be restricted or personal; soil quality may exist only as a
  coarse national map. Agri-PV may then stay partly facts-only.
- **Credibility.** Restoration gains invite challenge from both sides. Every number needs a method,
  a range and a time-to-effect, or it is not shown.
- **Habitat points.** A points scale built for a field survey of one site, applied to a 2.6 ha cell
  from a selective, partly aerial-interpreted Kataster, can look more precise than it is (D5's
  reason). The memo has to say whether that can be made honest.
- **Legal.** Agri-PV definitions decide EEG support and § 35 BauGB privileging. sela must not read
  as saying a field *qualifies*; it can say what a definition requires and what the data shows.
- **Scope creep.** Four restoration options on four dimensions is sixteen methods. Phase B–C may
  ship some options with several dimensions *noch nicht modelliert*; that is honest, not a failure.
- **Pending review.** The two-Länder milestone (PR #23) is still unconfirmed; this plan builds on it.
