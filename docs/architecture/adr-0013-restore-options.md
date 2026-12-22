# ADR-0013 — Several restoration options per cell: an option key on the outcome row

**Status:** Accepted. The direction is the owner's R0 b) of 2026-12-10; the details below are the
owner's answers of 2026-12-14 · **Band:** `0.3.x` · **Date:** 2026-12-14 · **Amends:** ADR-0008 (the
`outcome` key) and migration `0012_restore_options.sql` · **Answers:** U6
(`docs/product/roadmap-agripv-restore.md`, Phase C)

---

## Context

`restore` is one scenario, with one outcome row per dimension and metric (ADR-0008). That was
enough while sela had one restoration option, the rewetting of peat
(`peat-climate-ipcc2013-v1`). `docs/domain/decision-memo-restore.md` sets out four options for
Brandenburg, which become five keys once forest is split into *Erstaufforstung* and *Waldumbau*.
One cell can carry more than one of them. Drained fen under arable use allows rewetting and
conversion to grassland, and a floodplain field allows two as well.

`UNIQUE (spatial_unit_id, scenario, dimension, metric, method_version)` allows one restore value
per metric. Something has to give, without sela choosing an option for the reader
(`CLAUDE.md` §4.5).

The memo (§2, R0) weighed three shapes:

- a) one scenario per option;
- b) an option key on the outcome row;
- c) one "best" option per cell.

The owner chose b) on 2026-12-10 and asked for this ADR before any code. On 2026-12-14, through the
`CLAUDE.md` §3 gate, the owner answered four detail questions:

1. a nullable key column;
2. a table of its own for why an option is offered;
3. a column group on the comparison screen;
4. this step goes as far as ADR, migration and screen, with no new options yet.

## Decision

Migration `0012_restore_options.sql`:

### 1. The option key — `outcome.restore_option`

- `restore_option text`, nullable. `CHECK (restore_option IS NULL OR scenario = 'restore')`: only a
  restore row can carry an option.
- The unique key becomes
  `UNIQUE NULLS NOT DISTINCT (spatial_unit_id, scenario, restore_option, dimension, metric, method_version)`.
  PostgreSQL 15 or later is required; compose and CI run 16.
- **A cited method's restore row always carries an option.** This is checked where rows are
  written (`replaceOutcomesForPilotRegion` refuses the batch) and by a test. It is not a database
  constraint, for the same reason ADR-0008 gave for `method_version`. The illustrative fixture
  writes one restore row per dimension under the current method version and has no options. A
  restore row with no option means *restore as one undifferentiated scenario*. Only the fixture
  writes such rows.
- Deltas stay against `status_quo`, now per option. `status_quo` has no option, so the baseline
  lookup does not change.
- There is no foreign key from `outcome.restore_option` to the catalogue, as with
  `outcome.method_version`. The materialiser writes the catalogue before the outcomes, in the same
  run.

### 2. The catalogue — `restore_option`

`restore_option` has these columns:

- `option_id` (primary key)
- `catalogue_version`
- `position`: the fixed display order
- `name_de`, `name_en`
- `description_de`
- `applies_where_de`: the rule, in words

Like `outcome_method`, the table is written by the materialiser from its single definition in code
(`lib/scoring/restore/options.ts`). That way the method page cannot describe a rule the code does
not apply.

The intended keys, in catalogue order:

| Key | Option | From |
|---|---|---|
| `peat_rewetting` | *Moorwiedervernässung* | R1 (this step) |
| `cropland_to_grassland` | *Umwandlung von Acker in extensives Dauergrünland* | R2 (Phase C2) |
| `afforestation` | *Erstaufforstung* | R3 (C2) |
| `forest_conversion` | *Waldumbau* | R3 (C2) |
| `floodplain` | *Auen- und Gewässerrenaturierung* | R4 (C2) |

Only `peat_rewetting` is in the catalogue as of this ADR. The others are added with their rules in
Phase C2, each behind the gate. **Order is fixed by the catalogue and never by gain.** sela does not
rank the options (memo §2, option c, not taken).

**Note, 2026-12-22 (`restore-options-v4`).** Sachsen has a peat map
(`docs/domain/decision-memo-sachsen-nature.md` S1, S5), so `peat_rewetting` is checked there too. Its rule
reads one more criterion, `peat_bog_share`: raised bog without fen is *nicht geprüft*. Peat climate is
now `peat-climate-ipcc2013-v2`. The decision and the schema are unchanged.

**Note, 2026-12-14 (C4, `restore-options-v3`).** Two more additions, again without changing this
decision. **Facts in a finding:** classes that describe the land without deciding the option
(the `moor_bfap` peat classes, the LBGR erosion levels) are added to a finding's inputs only
where it applies. The re-derivation test therefore still holds: the same inputs give the same
status. **A second source in one rule:** `forest_conversion` reads the LFB forest share beside the
land cover. A missing LFB value makes it *nicht geprüft*, not *trifft nicht zu*.

**Note, 2026-12-14 (C2 and C3, `restore-options-v2`).** All five keys are now in the catalogue, with
the rules decided in `docs/domain/decision-memo-restore-options.md` (K1–K8). Three things were
added without changing this decision:

- **A Land context.** An option's rule takes the cell's Land as well as its criterion values
  (`find(values, context)`), because the four new options are worked out for Brandenburg only (O1,
  K8). Elsewhere they are *nicht geprüft* with that reason. The materialiser and the comparison
  screen derive the Land from the region id.
- **Cited texts per option.** Target text (R5), time bands (R6), context facts and what is not yet
  modelled are held with the option in `lib/scoring/restore/options.ts`. The screens read them from
  there. They are not columns of `restore_option`, so no migration was needed. The table still
  carries name, description and rule as above.
- **Outcome methods per option** (`docs/domain/scoring-criteria.md` §4.7): a method returns a value
  only under the option it belongs to, and nothing under the others.

### 3. Why an option is offered — `restore_option_unit` and `restore_option_input`

- `restore_option_unit` has `spatial_unit_id`, `option_id`, `status` and `catalogue_version`. Its
  primary key is (`spatial_unit_id`, `option_id`).
- There is **one row per cell and catalogue option**, so no option is silently missing:
  - `applies`: the option's rule finds the land type it needs.
  - `not_applicable`: the rule was checked and does not find it. This is a claim about the land, as
    with ADR-0008's `not_applicable`.
  - `not_checked`: an input the rule needs has no value for this cell. For example, Sachsen had no
    peat map until 2026-12-22 (`docs/data/sources.md` §2.19).
- `restore_option_input` holds (`spatial_unit_id`, `option_id`, `criterion_value_id`): the criterion
  values the finding read. With `criterion_value.source_id NOT NULL`, every finding reaches a source
  and a licence in two joins, as outcomes do (ADR-0008 §4).
- Outcome rows under `restore` are written **only for options that apply**. If a cell has no
  applicable option, it has no restore outcome rows. The screen then says *keine
  Renaturierungsoption* and gives each option's reason from these tables. It never shows an empty
  column or a zero.

Whether an option applies is a **physical land-type rule**. It does not say whether the option is
permitted, funded, wise or planned. sela states this wherever the options are listed
(`CLAUDE.md` §5, "advisory, not authoritative"; memo §8, "options as recommendations").

### 4. The methods

The `compute` of each cited method takes the option. Under `restore` it is called once per option
that applies on the cell, and it is never called without one.

- `peat-climate-ipcc2013-v1`: under `peat_rewetting`, the rewetted factors as before. Under any
  other option, the balance is *noch nicht modelliert* and the stock is shown unchanged.
- `water-arcegmo-v2`: *noch nicht modelliert* under every option (D7).
- `pv-yield-v1`, `agripv-yield-v1`, `agripv-landuse-v1`: *trifft nicht zu*, because no new plant
  is built in this scenario, under every option.

### 5. The comparison screen

- **Single-cell comparison** (`/unit/[id]/compare`): *Renaturierung* is a header spanning one
  sub-column per applicable option, in catalogue order. A cell with no applicable option has one
  column, which states that and gives the reasons. Below the table, *Welche
  Renaturierungsoptionen?* lists every catalogue option with its status, its rule and the criterion
  values it read, with their sources.
- **Site** (`/site`): the same column group, over the options that apply on any cell of the site.
  Each total counts only the cells where that option applies, and says over how many cells, as
  every total does.
- **Side by side** (`/compare`): the scenario switcher gains one entry per option.
- The energy chart keeps one bar per scenario, because no restore option builds a plant.

## Consequences

- **BREAKING for anything that reads `outcome` directly.** A restore metric can now have several
  rows per cell, one per option. Every reader in the code is updated (`lib/db/queries/outcomes.ts`,
  `lib/db/queries/unit-set.ts`, the three screens). An outside reader of the database
  must add `restore_option` to its grouping.
- The catalogue's rule for `peat_rewetting` is **peat soil in the cell** (LBGR Moorbodenkarte 2021,
  `peat_share > 0`). Where the cell has no peat but does have soils that the method does not cover,
  the finding is *nicht geprüft*. Those soils are Moorgley, Anmoorgley or unclassified soil, which
  `peat_organic_unassessed_share` puts into one class. *Trifft nicht zu* is used only where the map
  shows neither. Before this change, such a cell's restore balance read *noch nicht modelliert*.
  Now its restore column says that the option could not be checked, and why. This is a choice for
  the owner's review (`docs/domain/scoring-criteria.md` §4.7).
- An install that migrates but has not re-materialised keeps its earlier restore rows, which have no
  option. The screens show them as one *Renaturierung* column, as before, until
  `pnpm db:materialize` runs.
- Rows: `restore_option_unit` has one row per cell and option. For a Land of about 1.1 million cells
  and five options, that is about 5.5 million rows, each a few dozen bytes.
- Time-to-effect (R6), target-biotope text (R5) and each option's facts are properties of an option
  and its methods. They are not new keys. They were added in C3 (2026-12-14) as cited text in the
  catalogue code (note under §2).

## Alternatives not taken

- **One scenario per option** (memo R0 a). This would turn the four futures into up to eight
  columns and change the scenario vocabulary of `mvp.md` §5, which is a scope change.
- **A sentinel value instead of NULL** (`restore_option = 'none'` on every other scenario). The
  key would be simpler, but five of six scenarios would carry a value that means nothing.
- **A separate restore outcome table.** It would leave `outcome` untouched, but every reader of
  outcomes would need two queries and two shapes. A delta against `status_quo` would cross tables.
- **Applicability implied by the outcome rows.** An option whose outcomes are all *noch nicht
  modelliert* (*Waldumbau*, R3) would then have no evidence for why it is offered.
- **One "best" option per cell** (memo R0 c). sela would be choosing, which is against
  `CLAUDE.md` §4.5.
