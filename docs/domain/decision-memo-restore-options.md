# Decision memo — the other four `restore` options: where each applies, what it shows

**Version band:** `0.3.x` · **Status:** **decided by the owner on 2026-12-14 — every
recommendation K1–K8 and W1–W5 accepted as written (K1 DFBK, K5/K6 either dataset at share > 0,
K4 CLC 312 only); implemented on 2026-12-14 as `restore-options-v2`
(`docs/domain/scoring-criteria.md` §4.7)** (Phase C2 of `docs/product/roadmap-agripv-restore.md`, owner's request of 2026-12-14:
*"Start C2 with the option rules memo"*, scope *"Rules + outcome wiring"*) · **Last updated:**
2026-12-14

ADR-0013 keeps a catalogue of restoration options. It records, per cell and option, whether the
option's prerequisite is present. Only `peat_rewetting` is in the catalogue so far. This memo sets
out the rule for each of the other four options and how the outcomes the owner decided on
2026-12-10 attach to it. Those outcomes are R2 soil carbon, R3 forest rates, R5 target text and
R6 time bands (`decision-memo-restore.md`). After one decision on K1–K8 and W1–W5, C2 (rules) and C3
(outcomes) can be built in one step. Every decision here is behind the `CLAUDE.md` §3 gate: scoring,
user-visible behaviour, and for K5–K7 also data sources.

**What is already decided and not reopened here.**

- R0: several options per cell, never ranked.
- R2: soil carbon from the German inventory factor.
- R3: *Erstaufforstung* with inventory rates; *Waldumbau* with no quantities; pine from CLC 312 for
  now (re-confirmed by the owner on 2026-12-14, with the question of CLC 313 left open → K4).
- R4: floodplain gains *noch nicht modelliert*; soil carbon class and naturalness as facts.
- R5: categories plus target text.
- R6: cited bands, never sela's own years.
- O1: Brandenburg only.

ADR-0013 §3 also stands: an option applying is a **physical land-type rule**. It never says the
option is permitted, funded or advisable.

**Evidence.** All Uckermark counts are from the local database on 2026-12-14 (117 191 cells,
`restore-options-v1` materialised). The two LfU floodplain archives were downloaded and read for
this memo. They went into a scratch schema, not into the pipeline. Fields, quotes, sizes and hashes
are in `docs/domain/evidence/2026-12-14-restore-options/README.md`, and the verification log is in
`docs/data/sources.md` §6.

---

## 1. Which inputs the rules can read

| Criterion (in the database) | What it is | Coverage |
|---|---|---|
| `agripv_farmland` | Dominant DFBK category of the cell: 1 *Ackerland* (AL), 2 *Grünland* (GL), 3 *Dauerkultur*, 0 none (`agripv-v1`, `sources.md` §2.16) | Brandenburg |
| `pv_land_cover` | Dominant CORINE Land Cover 5 ha class, 2018 (CLC5-2018) | Both Länder |
| `peat_share`, `peat_organic_unassessed_share` | Share of the cell on *Moorboden*, and on *Moorgley*/*Anmoorgley*/unclassified organic soils (LBGR Moorbodenkarte) | Brandenburg |
| *new:* floodplain inputs (K5–K7) | Share of the cell in a *festgesetztes Überschwemmungsgebiet* and/or in the LfU *Böden in der Aue*; soil carbon class and naturalness | Brandenburg, where the LfU maps exist |

## 2. Cropland → extensive permanent grassland (`cropland_to_grassland`)

### 2.1 Rule

R2 set the land type as *"arable cells on **mineral** soil (on peat, rewetting is the option).
Arable per the DFBK … or CLC 211"*. That leaves two choices open: which arable source to use, and
what "mineral" means.

**K1 — which source says "arable".** In the Uckermark the two sources mostly agree. 48 952 cells on
mineral soil are arable in both. They disagree on about 3 400 mineral cells:

| Rule | Arable cells on mineral soil |
|---|---|
| a) DFBK AL | 50 338 |
| b) CLC 211 | 51 007 |
| c) either | 52 393 |
| d) both | 48 952 |

The DFBK is the field-block register of the farm payments, and it is the source Agri-PV already
uses (G3). CLC 211 is a satellite classification of 2018 with a 5 ha minimum mapping unit (CLC5).
Where the two disagree, the DFBK is the more direct statement about the field.

**Recommendation: a) DFBK AL**, as for Agri-PV. CLC 211 is not used in Brandenburg. There is no
DFBK for Sachsen; see K8.

**K2 — what "mineral soil" means.** Recommendation:

| Cell | Finding | Reason shown |
|---|---|---|
| `peat_share` = 0 and `peat_organic_unassessed_share` = 0 | applies (if arable) | — |
| `peat_share` > 0 | not_applicable | *"Moorboden: hier ist die Wiedervernässung die Option"* |
| `peat_share` = 0, organic share > 0 | not_checked | *"Moorgley/Anmoorgley — ob Moorboden, ist nicht geklärt"* |

This mirrors the `peat_rewetting` rule exactly. A cell is never told both "rewet" and "convert to
grassland on mineral soil". In the Uckermark, 8 831 DFBK arable cells carry some peat and go to
rewetting, and 1 083 are organic only and stay *nicht geprüft*.

The alternative is a dominant-soil rule: mineral when `peat_share` < 0.5. That would offer both
options on mixed cells. It is not recommended, because it shows grassland conversion on land where
part of the cell is drained peat.

### 2.2 Outcome wiring (C3)

| Dimension | What the column shows | Decided by |
|---|---|---|
| Climate | **New metric `mineral_soil_carbon_change`**, t CO₂/ha·a, sign as the peat balance (negative = removal): 0.801 t C/ha·a × 44/12 = **−2.94 (−2.38 to −3.49)** t CO₂/ha·a for 20 years. Labelled *"bundesweiter Mittelwert, nicht standortgenau"*, with the Thünen sentence that the real build-up takes more than 100 years. Preserve (continued cropland) = 0 by construction (W1) | R2, NIR 2026 Table 395 |
| Climate, peat balance | *nicht zutreffend* (no peat in the cell) | ADR-0008 |
| Soil and water | Erosion hazard as **context**, once `lbgr-bb-erosion` is through the gate in C4. Until then *noch nicht modelliert* with reason | R2, R7 |
| Land use | The cell's arable area leaving crop production (W2); food production foregone *noch nicht modelliert* | R2 |
| Nature capital | Target text *"extensiv genutztes Dauergrünland"*. Time band: **none cited** for arable → grassland. BKompV Anlage 5 B has no such row (`decision-memo-restore.md` §3.2). The nearest row, extensive ← intensive arable < 30 years, is a different conversion and is **not** shown as this option's band | R5, R6 |
| Time-to-effect | Soil carbon: *"20 Jahre (Inventarkonvention); gemessener Aufbau > 100 Jahre"* | R6 |

## 3. *Erstaufforstung* (`afforestation`)

### 3.1 Rule

**K3 — the same land as §2: DFBK AL on mineral soil, with the same three findings.**
Recommendation: yes. 50 338 cells in the Uckermark. So every cell where grassland conversion applies
also shows afforestation, side by side and in catalogue order (R0).

- Afforesting drained peat is excluded, as in §2 (`peat_share` > 0 → not_applicable).
- *Grünland* (DFBK GL) is not offered. R3 names arable land, and the inventory rates are for
  conversion to forest from all land uses, not from grassland in particular.
- Whether *Erstaufforstung* needs approval under the LWaldG, and what it does to water on dry sands,
  stays *nicht untersucht* (`decision-memo-restore.md` §3.3). The option's description says so.

### 3.2 Outcome wiring (C3)

| Dimension | What the column shows | Decided by |
|---|---|---|
| Climate | **Biomass**: 3.22 t C/ha·a (2.67 above + 0.55 below ground) → −11.8 t CO₂/ha·a over the 20-year conversion period. Range from the emission-factor RMSE of 23–46 % (W3). **Mineral soil 1.16 and dead wood 0.1 t C/ha·a only after the CRF check**: the memo flagged the Table 372–375 headers as ambiguous, so until they are confirmed they are *noch nicht modelliert* with that reason. Context sentence: *"Wald, der Wald bleibt, ist in Deutschland derzeit eine Netto-Quelle"* (NIR Table 350, 2024: −0.06 t C/ha) | R3 |
| Soil and water | *noch nicht modelliert* (water use not researched) | R3 |
| Land use | As §2.2 (W2) | — |
| Nature capital | Target text: the BKompV Anlage 5 B row *"Buchen(misch)wälder (alte Bestände) ← Acker (Aufforstung)"*, quoted as the **nearest cited row**, not as sela's forecast of the stand | R5 |
| Time-to-effect | Carbon: *"20-jährige Übergangszeit; Totholz länger"*. Habitat: **> 100 Jahre** | R6 |

## 4. *Waldumbau* (`forest_conversion`)

### 4.1 Rule

**K4 — CLC 312 (coniferous forest).** 17 363 cells in the Uckermark. The owner kept CLC 312 on
2026-12-14; two questions remain:

- **a) Mixed forest (CLC 313)?** Adding it gives 3 224 more cells (20 587). CLC 313 is already
  mixed, so the programme's aim, pine to mixed or broadleaf, is partly met there.
  **Recommendation: 312 only.**
- **b) Coniferous cells on peat** (2 661 cells): both `peat_rewetting` and `forest_conversion` would
  apply. **Recommendation: allow both.** They are different measures on the same land, which is
  what R0 allows, and neither is ranked.

CLC is a 2018 classification with a 5 ha minimum mapping unit (CLC5). Each cell takes CLC's dominant
class, so a "coniferous" cell may hold other trees. The finding's text says *"laut CORINE 2018
überwiegend Nadelwald"* and does not say *Kiefernforst*.

### 4.2 Outcome wiring (C3)

| Dimension | What the column shows |
|---|---|
| All quantities | *noch nicht modelliert*. Reason: *"Für den Umbau liegt keine Quelle mit einer Wirkung je Hektar vor; Ernte und Unterpflanzung machen selbst das Vorzeichen der ersten Jahrzehnte offen"* (R3) |
| Context | *"Kiefer auf rund 69 % der Waldfläche Brandenburgs; geförderter Umbau 518 / 902 / 997 ha in 2022–2024"* (MLEUV report, pp. 3, 15) |
| Nature capital, time | BKompV Anlage 5 B has **no pine row**. The spruce row (*"Fichtenforst (Unterpflanzung)"*, 30–100 years) is quoted as the nearest row and named as spruce (W4) |

## 5. *Auen- und Gewässerrenaturierung* (`floodplain`)

### 5.1 What the two LfU datasets are (read 2026-12-14)

| | *Festgesetzte Überschwemmungsgebiete* (`uesg.zip`) | *Böden in der Aue* (`auenboeden.zip`) |
|---|---|---|
| Content | 481 polygons. Legal floodplains under § 100 BbgWG: *"Gebiete zwischen oberirdischen Gewässern und Deichen oder Hochufern (Vorländer)"* (`SATZ` 1), the HQ100 area (`SATZ` 2), and *"Hochwasserschutzräume … oder Flutungspolder (§ 100 Absatz 5 BbgWG)"* (`ABSATZ` 5) | 428 779 polygons in four themes (`QUELLE`): carbon stock class `CPL` 1 *"> 300"* … 5 *"<= 75"* t C/ha; naturalness `NAT` 1 *naturnah* … 5 *vollständig überprägt*; conductivity `KF`; and `GES`, a potential *Schutzwürdigkeit* that *"wird … doppelt gewertet"* for NAT. 50 m grids alongside |
| Kulisse | Only rivers already *festgesetzt*. In the Uckermark: Ucker (12.08.2021), Untere Oder (01.08.2024), Polder A/B and Polder 10 (14.08.2024) | The *Hochwasserrisikogebiete* 2019, which *"die Kulisse von Böden in der Aue nicht vollständig abbilden, sondern nur eine Teilsicht ermöglichen"* |
| Caveat | *"Unberücksichtigt bleiben oberflächliche Vernässungen durch hoch anstehendes Grundwasser und nicht abfließendes Niederschlagswasser"* | *"Für weitergehende Planungen ist es wichtig, diese Bewertungen immer zusätzlich vor Ort zu überprüfen"* |
| Stand, scale | Fachlicher Stand August 2024; target scale 1:2 500, *"Einsatzmaßstab: Uneingeschränkt"* | Fachlicher Stand 18.01.2019; built from Bodenschätzung 1936–1954, forest site maps 2018, Moorbodenkarte 2013, CIR biotopes 2009 |
| Licence | dl-de/by-2-0; *"Daten des Landesamtes für Umwelt Brandenburg"* or *"Daten LfU BB"* plus Stand | dl-de/by-2-0; *"Daten LfU BB"* plus Stand |
| CRS | ETRS89 / UTM 33N (EPSG:25833, with a height component); sela's grid is 25832, so each source is reprojected on load | ETRS89 / UTM 33N |

### 5.2 Rule

**K5 — which Kulisse.** Uckermark cells:

| Rule | Share > 0 | Share ≥ 0.5 |
|---|---|---|
| a) in either dataset | **6 412** | 5 508 |
| b) *Überschwemmungsgebiet* only | 4 806 | 3 900 |
| c) *Böden in der Aue* only | 5 971 | 4 844 |

At ≥ 0.5, the two datasets overlap on 3 236 cells. 1 608 cells are floodplain soil without a
*festgesetztes Gebiet*: rivers not yet *festgesetzt*, or soils behind a dike. 664 cells are the
reverse: mostly the Oder's Vorland and the Polder, where the soil map is thin.

**Recommendation: a) either**, as R4 put it. The legal floodplain alone misses every river not yet
*festgesetzt*; the soil map alone misses parts of the Oder valley. The finding shows which of the
two holds, with each share as an input.

**K6 — threshold.** **Recommendation: share > 0, with the share shown**, as for `peat_rewetting`.
A ≥ 0.5 rule would drop 904 edge cells. It would also make the floodplain rule stricter than the
peat rule without a reason that the sources give.

**K7 — Vorland and Polder.** In the Uckermark the *Überschwemmungsgebiet* cells at ≥ 0.5 are along
the Ucker (1 482), in Polder A/B (987), in Polder 10 (605) and along the Untere Oder (475, plus 351
shared with the Polder). The Polder are *Flutungspolder* under `ABSATZ` 5 and lie in the
Nationalpark Unteres Odertal. They are already flooded on purpose.

**Recommendation: include them, without a separate rule.** The option means floodplain land. That
its water regime is already partly restored is what the naturalness class and the protection
Prüfhinweis show. Excluding the Polder would need a rule sela cannot cite.

**What the floodplain cells are** (≥ 0.5, from the same query):

- **DFBK:** none 3 191, *Grünland* 2 206, *Ackerland* 111.
- **CLC:** pastures 1 921, natural grassland 1 698, water bodies 804, inland marshes 320.
- **Protection:** 3 010 at least half inside a *Naturschutzgebiet* or the Nationalpark (`pv_protection_status` ≥ 0.5).
- **Peat:** 2 451 with some peat, where `peat_rewetting` also applies.

So in the Uckermark this option will mostly appear on grassland and Nationalpark land, not on
arable land.

### 5.3 Outcome wiring (C3)

| | What the column and the finding show |
|---|---|
| All gains | *noch nicht modelliert* (R4). Reasons: flood retention needs a DEM and flood heights per site (BfN-Skripten 407, p. 53); nitrogen retention was read only second-hand, with a range of *"less than 1 … to more than 600 kg N ha−1 a−1"* |
| Facts (inputs of the finding, with sources) | Share in an *Überschwemmungsgebiet*; share in *Böden in der Aue*; **dominant `CPL` class** and **dominant `NAT` class** of the cell, as categories with the LfU's wording (W5). `GES` is **not** shown: it is the LfU's own weighting of NAT twice and CPL once into a protection value, and sela would be showing a composite as a fact |
| Caveat shown | The LfU's *"vor Ort zu überprüfen"* and *"nur eine Teilsicht"*, quoted |
| Time-to-effect | BKompV Anlage 5 B: *"naturnaher Fluss aus mäßig oder stark beeinträchtigtem"* < 30 years. This band is for the **water body**, and the column says so |
| Nature capital | Target text *"Auenlebensräume (Auengrünland, Auwald, Röhricht) — welcher, entscheidet die Fachplanung"*. This is not a sela forecast |

For reference only: among the cells at ≥ 0.5, the mean NAT is ≤ 2 for 3 007 cells, 2–3.5 for 1 154
and > 3.5 for 790, with no NAT polygon for 557. These were computed as an area-weighted mean,
whereas the column will show the dominant class.

## 6. `peat_rewetting` in C3 (decided, listed for completeness)

R1, unchanged:

- the time-to-effect caveat (years to decades; no transition in the factors);
- the succession as cited text;
- water *noch nicht modelliert*;
- `moor_bfap` naturalness and carbon-stock class as facts, once that source is through the gate
  (C4).

## 7. Sachsen — K8

*Amended 2026-12-22 (`decision-memo-sachsen-nature.md` S5): Sachsen now has a peat map, and
`peat_rewetting` is checked there. K8 still holds for the other four options.*

There is no DFBK, peat map or floodplain map for Sachsen (`sources.md` §2.14). Restore was scoped to
Brandenburg (O1). CLC 312 exists in Sachsen, so `forest_conversion` could technically run there.
Its context (the 69 % pine share and the funding figures) is Brandenburg's.

**Recommendation:** in Sachsen every new option is **nicht geprüft**, with the reason *"Renaturierung
ist bisher nur für Brandenburg ausgearbeitet"*. `peat_rewetting` keeps its own reason: there is no
peat map.

## 8. Wiring choices to confirm (W1–W5)

| | Choice | Recommendation |
|---|---|---|
| W1 | Baseline for the new climate metrics: preserve (status quo) = 0, because the inventory factors are already a difference to continued use | yes; say so in the method text |
| W2 | Land use under grassland conversion and afforestation: the cell's area, labelled *"Zelle überwiegend Ackerland (DFBK)"*. Not the DFBK polygon area, because the dominant category is what the rule read | yes |
| W3 | Afforestation biomass range: the RMSE band 23–46 % applied as ±46 %, the wider end | yes, the wider end; the narrower would claim more than the inventory does |
| W4 | Nearest BKompV rows (grassland: none; forest conversion: spruce) are named as nearest, never presented as the option's own band | yes |
| W5 | Floodplain CPL and NAT as the cell's **dominant** class | yes, as `pv_land_cover` |

## 9. What the build would add (C2 + C3, after the decision)

- **Catalogue `restore-options-v2`:** the four options with rules as decided, in the order of
  ADR-0013 §2.
- **Criteria (C4, behind the gate):** `floodplain_uesg_share`, `floodplain_soil_share`,
  `floodplain_soil_carbon_class`, `floodplain_soil_naturalness`, from `lfu-bb-uesg` and
  `lfu-bb-auenboeden`. Both are reprojected from 25833 and loaded by a new ingest step.
- **Methods:** `mineral-soil-carbon-nir2026-v1` (grassland) and `afforestation-carbon-nir2026-v1`
  (biomass only until the CRF check). Time bands and target texts are held in the catalogue as
  cited text, not as outcome rows.
- **Screens:** none new. The column group, *Welche Renaturierungsoptionen?* and the method page
  section take the options as they come (ADR-0013 §5).

Expected Uckermark findings under the recommendations:

| Option | Cells that apply |
|---|---|
| `cropland_to_grassland` | 50 338 |
| `afforestation` | 50 338 |
| `forest_conversion` | 17 363 |
| `floodplain` | 6 412 |

## 10. Risks

- **Credibility — "applies" read as "recommended".** Afforestation and grassland conversion will
  apply on about 43 % of the Uckermark. Showing both on every arable cell is honest under R0. A
  reader may still take it as advice. The column header and the finding keep ADR-0013's wording:
  *"Voraussetzung liegt vor"*, never *"geeignet"*.
- **Credibility — the size of the afforestation number.** About −11.8 t CO₂/ha·a for biomass
  is large next to grassland's −2.9, and it is a national mean over all species and sites.
  Brandenburg's dry sands likely grow less. This is not verified. The label *"bundesweit"* and the
  ±46 % band carry that.
- **Data — CLC 2018 and DFBK disagree on about 3 % of cells.** K1 picks one source; the other
  is not shown.
- **Data — the floodplain soil map is from 2019 and built on 1936–1954 Bodenschätzung.** It is
  shown as the LfU's assessment, with its own caveat.
- **Legal — none of the options is checked against what is permitted.** That includes the
  *Grünlandumbruchverbot* (not relevant here, since arable → grassland), LWaldG approval for
  afforestation, and § 78 WHG restrictions in *Überschwemmungsgebiete*. The finding never implies
  permission (`CLAUDE.md` §5).
- **Double counting.** On a peat cell under pine, the rewetting climate gain and *Waldumbau* (no
  quantity) sit side by side. They are never summed, because sela does not combine options.

## 11. Not verified

- The CRF table headers for afforestation mineral soil and dead wood (blocking W3's soil and
  dead-wood part only).
- Whether Brandenburg's afforestation growth is below the national mean.
- How the HWRG 2019 behind the floodplain soil map relates to today's *Hochwasserrisikogebiete*.
- How much of the 1 608 soil-only floodplain cells lie behind dikes, i.e. are *Altaue* rather than
  *rezente Aue*. That would need the LfU dike data, which was not fetched.
