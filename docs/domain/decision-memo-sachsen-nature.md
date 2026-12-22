# Decision memo — peat, habitat and water for Sachsen

**Version band:** `0.3.x` · **Status:** **S1–S8 decided by the owner on 2026-12-22 as recommended**
("Confirmed, merge PR #29 and start with peat"). Phase 1 (peat) is built; Phase 2 (habitat) is
decided and not yet built; water stays open (S8) · **Last updated:** 2026-12-22 · Follows U3 of `docs/product/roadmap-planning-tool.md`

Sachsen shows *noch nicht eingelesen* for climate, water and habitat, because no source had passed
the gate (`docs/data/sources.md` §2.14). The owner asked on 2026-12-18 for a plan to close that gap,
and limited it to these three outcomes: the other restoration options stay Brandenburg-only.

**In short:** peat and habitat can be closed with openly licensed data. Water cannot yet: the only
candidate has an unconfirmed licence and is too coarse for a cell. The recommendation is to build
the first two and ask LfULG about the third.

**Evidence.** Read at source on 2026-12-18, checked against the files on 2026-12-22. Quotes, checksums
and the queries behind every count: `docs/domain/evidence/2026-12-22-sachsen-nature/README.md`.

---

## 1. The task, assumptions, unknowns

**Restated.** Decide which sources may give Sachsen its peat climate, habitat and water outcomes, what
those outcomes may claim, and what stays open.

**Assumptions**

- The methods stay as decided for Brandenburg. Where Saxon data cannot feed a method, the outcome stays
  open; no substitute formula is introduced.
- Saxon and Brandenburg values come from different maps, so no screen compares them across the border.

**Unknowns.** None blocks peat or habitat. The water licence (S8) blocks water. The questions for the
publishers are in §6.

## 2. What the sources say

### 2.1 Peat — Thünen, *Aktualisierte Kulisse organischer Böden in Deutschland* (2023)

- **Licence:** CC BY 4.0, read in the OpenAgrar record's rights fields.
- **Coverage:** 9 215 Saxon polygons, 34 019 ha, without overlaps. Built from three LfULG sources: the
  soil map BK50, the peat information system SIMON, and the *Bodenschätzung*.
- **Its classes match the split sela already uses** (`scoring-criteria.md` §4.1):

| Thünen class (`KAT_KURZ`) | Sachsen | In sela's terms |
|---|---|---|
| `NH` *Niedermoorboden* | 13 812 ha | peat body |
| `DK_FL_NH`, `DK_MA_NH` *überdeckter Niedermoorboden* | 259 ha | peat body, as for Brandenburg's covered classes |
| `HH` *Hochmoorboden* | 981 ha | peat body, but nutrient-poor — see S3 |
| `MF` *Moorfolgeboden* (Moorgley, Anmoorgley) | 18 966 ha | organic soil the method does not cover |

- **No carbon stock.** The paper says so (WP 212, p. 17). No Saxon source with one was found.
- **Limits:** 3 609 ha of the fen has unknown peat thickness. The file does not say which of the three
  sources a polygon came from. Scale is 1:10 000 to 1:50 000.
- **Checksum:** the downloaded archive has the listed size and tests clean, but its MD5 is not the one
  the record lists. Its Saxon areas match the paper's Table 6 (p. 43) exactly.

**What it would show.** Peat lies in 17 624 cells (fen classes). The greenhouse-gas balance needs
cropland or grassland, so it would have a value in **8 289** of them, about half. Another 7 580 are
forest, where the method has no factors and the screen says *noch nicht modelliert*.

### 2.2 Habitat — LfULG, *Biotope und Lebensraumtypen* (`bt_lrt`, Stand 08/2026)

- **Licence:** `dl-de/by-2-0`, stated in the archive's own documentation and in the dataset record.
- **Content:** 46 651 polygons with biotope type, legal protection type, FFH habitat type, conservation
  grade and survey date; also lines, points and FFH development areas. Updated yearly.
- **Protection:** the field `GG_30_21` names the statutory type. Its categories are those of § 30
  BNatSchG (read on buzer.de) plus the Saxon additions in § 21 Abs. 1 SächsNatSchG (read on REVOSax).
- **Coverage is uneven.** Forest biotopes were mapped across the Land (2006–2016). In open land, FFH
  monitoring since 2010 covers selected areas and records only biotopes that match an FFH type.
- **Age:** 82 % of the polygons were surveyed more than five years ago; the median is 2015.

**What it would show.** At least one record in about 114 000 cells, 16 % of Sachsen; a legally protected
type in about 52 000.

**The older survey (SBK2/SBK3, 1994–2008) is a real loss if left out.** LfULG calls it the last available
state for open-land types that are no longer mapped. But its archives name no licence, its notes ask for
publication *"mit Erlaubnis"*, and it records protection under the former § 26 SächsNatSchG.

### 2.3 Water — LfULG, KliWES 3.0 through the GWN-Viewer

- **Same model family as Brandenburg** (ArcEGMO), but only averages per catchment are published:
  7 087 areas, median 143 ha. A cell is 2.6 ha, so more than fifty cells would share one value.
- **Percolation only.** There is no root-zone soil moisture. The period is 1988–2020, not 1991–2020.
- **Licence not confirmed for this export.** The `dl-de/by-2-0` record describes the climate projection,
  not the simulation of the observed climate. The export's readme asks for a source note and names no
  licence.
- **Hard to pin:** each export is generated on request, so there is no fixed file for the manifest.
- 204 areas (353 km²) have negative percolation. What that means on screen is unresolved.

The BGR's national map of groundwater recharge stays excluded: its terms withhold public display
(`sources.md` §8).

## 3. Decisions for the owner

*Decided 2026-12-22: every row as recommended. What the build added to them is in §8.*

| # | Question | Options | Recommendation |
|---|---|---|---|
| **S1** | Adopt the Thünen map as Sachsen's peat source? | Yes / wait | **Yes.** Open licence, full coverage, classes that fit. Pin it by sela's own sha256 and ask Thünen about the MD5 |
| **S2** | Which classes count as peat? | Fen only / fen and covered fen / everything | **`NH`, `DK_FL_NH`, `DK_MA_NH`.** `MF` goes to *organic, not assessed*, as Moorgley does in Brandenburg. The 3 609 ha of unknown thickness count as peat, because Thünen classes them so. Confidence `low` |
| **S3** | Raised bog (`HH`)? | Treat as fen / leave the balance open / add nutrient-poor factors | **Leave the balance open.** The method's factors are for nutrient-rich peat and would be wrong here. Only 68 of 1 895 bog cells are farmland, so little is lost. The screen must say *Hochmoor*, not "kein Moorboden" |
| **S4** | Carbon stock? | Leave open / estimate from thickness and assumed density | **Leave open** (*noch nicht modelliert*). An estimate would need a new method with its own evidence |
| **S5** | Offer peat rewetting under `restore` in Sachsen? | Yes / Brandenburg only | **Yes, on fen.** It reads the same peat share. K8 kept it out of Sachsen only because there was no peat map; O1 said *Brandenburg only for now*. The LfU facts on peat function stay absent |
| **S6** | Adopt `bt_lrt` as Sachsen's habitat source? | `bt_lrt` / plus SBK2/3 / wait | **`bt_lrt` only**, including FFH development areas. Add SBK2/3 later, as a separate historic layer, if LfULG confirms the licence |
| **S7** | What may the habitat screen claim? | — | Protected type: *"als gesetzlich geschützter Biotoptyp erfasst (§ 30 BNatSchG i. V. m. § 21 SächsNatSchG)"*. **Empty field: no statement**, never "not protected". Survey year on every record, and the caveat in §4 |
| **S8** | Water? | Adopt KliWES percolation / leave open and ask | **Leave open and ask LfULG** (§6). The licence is unconfirmed, and one value for fifty cells would look more precise than it is |

## 4. Proposed caveat for Sachsen (S7)

> Die Daten des LfULG erfassen nur ausgewählte Biotope: im Offenland vor allem FFH-Lebensraumtypen in
> Teilen Sachsens, im Wald landesweit. Viele Erfassungen sind älter als fünf Jahre. Fehlt ein Eintrag,
> heißt das nicht, dass hier kein geschütztes Biotop liegt. Geschützt ist ein Biotop kraft Gesetzes –
> der Eintrag ist ein Hinweis, keine Feststellung.

## 5. Phases and files, once decided (all `0.3.x`)

**Phase 1 — Peat (S1–S5)**

| File | Change |
|---|---|
| `ingest/sources.manifest.json`, `ingest/seed_real_sources.sql`, `docs/data/sources.md` | New confirmed source, opened together |
| `ingest/real/15b_moorkulisse.sh` (new), `ingest/run.sh` | Load the Saxon polygons for Land 14 |
| `ingest/real/20b_sample_nature.sql`, `seed_nature_criteria.sql` | Class mapping and source per Land; today both are fixed to the LBGR |
| `lib/scoring/nature/peat-climate.ts` | New method version naming both maps. **Brandenburg's values must not change**, held by a test |
| `lib/scoring/restore/options.ts` | Per-Land wording, and the bog case |
| `lib/pilot-region.ts` | `peat: true` for Sachsen |

**Phase 2 — Habitat (S6, S7)**

| File | Change |
|---|---|
| Manifest, source seed, `sources.md` | New confirmed source |
| `ingest/real/18e_biotope_sachsen.sh` (new), `23_habitat_overlap.sql` | Load `bt_lrt` and map its fields |
| `lib/scoring/habitat.ts`, `components/HabitatFacts.tsx`, `app/method/page.tsx`, `app/compare/page.tsx` | Protection wording, caveat and source name per Land; today they are Brandenburg's |
| `lib/pilot-region.ts` | `habitat: true` for Sachsen |

`habitat_overlap` needs no new column. The mapping: `ID`, `BT_CODE`/`BT_BEZEICH`, `GG_30_21`/`GG_BT_BEZ`,
`LRT_CODE`/`LRT_BEZEIC`, `EHZ`, `A_DATUM`. The 1 598 polygons with only an FFH type use its name.

**Phase 3 — Water.** Only the questions in §6 until LfULG answers.

Each phase ends with unit tests, the fixture pipeline, and one real run on a Saxon Landkreis whose
counts are checked against the evidence file.

## 6. Questions for the publishers

Not sent. They go out only if the owner sends them or asks for it.

**LfULG, Wasser (KliWES / GWN-Viewer)**

1. Gilt für den Export „KliWES 3.0 – Simulation, kalib_beo_ERA5" die Datenlizenz Deutschland –
   Namensnennung – 2.0?
2. Sind Mittelwerte 1991–2020 oder die Hydrotop-Ergebnisse als Datensatz erhältlich?
3. Wie sind negative Sickerwasserraten zu lesen?

**LfULG, Naturschutz (Biotope)**

4. Unter welcher Lizenz stehen `SBK2_ohne_Bund.zip` und `SBK3_ohne_Bund.zip`?
5. Bedeutet ein leeres Feld `GG_30_21` „nicht geschützt" oder „keine Angabe"?
6. Gibt es eine Übersicht der kartierten Gebiete, damit Lücken sichtbar werden?

**Thünen-Institut**

7. Die Prüfsumme von `Thuenen_Kulisse_OrgBoeden_v1.zip` weicht von der im Datensatz genannten ab. Ist die
   Datei die aktuelle Fassung?

## 7. Risks

- **Silence read as "no habitat".** About 84 % of Saxon cells would have no record, and the data do not say
  whether a cell was surveyed and empty or never surveyed. The caveat must stand beside the empty state too.
- **Old surveys read as current.** The year is shown on every record.
- **A false comparison across the border.** Thünen and the LBGR map peat differently. The source is named on
  every value, and the method page says the two are not comparable.
- **Peat with no number.** On about half the peat cells the balance stays open; the reason must be given.
- **Licence by record.** Thünen's licence sits in metadata fields, not in the archive's readme. The record
  is quoted in the evidence file.
- **Regression in Brandenburg.** Both phases touch shared SQL and wording. Brandenburg's counts are compared
  before and after.

## 8. Phase 1 as built (2026-12-22)

Method `peat-climate-ipcc2013-v2`, catalogue `restore-options-v4`. Choices made while building, for the
owner's review:

1. **A criterion of its own for raised bog.** `peat_bog_share` is written for Sachsen only, with no
   weight. Without it the database could not tell a bog cell from a mineral one, and S3 asks for exactly
   that.
2. **Cells with fen and raised bog.** The balance covers the fen share. The screen says that the bog is
   not in the number. This is how Moorgley beside peat was already treated.
3. **Bog and rewetting.** On raised bog alone the option is *nicht geprüft*, with *Hochmoor* as the
   reason: rewetting a bog is a real option, but its climate factors here are for nutrient-rich peat.
4. **A reason for every open balance.** The comparison page now says why a cell's stock or balance is
   *noch nicht modelliert* (forest, raised bog, Moorgley, no stock in the map). Brandenburg's cells get
   these lines too; their numbers do not change.
5. **Pin by checksum.** The new fetch kind `pinned-file` accepts a file only with sela's sha256, and
   needs no download if that file is already in place.
