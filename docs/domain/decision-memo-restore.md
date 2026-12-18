# Decision memo — `restore` in Brandenburg: four options, a habitat scale, time-to-effect

**Version band:** `0.3.x` · **Status:** **decided by the owner on 2026-12-10 — every
recommendation R0–R7 accepted as written (R2: the German inventory factor; R5: option a, categories
plus target text); implementation started 2026-12-14 with R0 (ADR-0013, Phase C1); Phase C done on 2026-12-14 with C4
(R1–R3 and R7: `moor_bfap`, LBGR erosion and LFB forest areas through the gate,
`restore-options-v3`; `docs/domain/scoring-criteria.md` §4.7)** · Phase A of
`docs/product/roadmap-agripv-restore.md` (owner's decisions O1–O4 of 2026-12-06: Brandenburg only;
four options — peat rewetting, cropland → extensive grassland, forest, floodplains and waters;
research a habitat points scale; memos first) · **Last updated:** 2026-12-14

`mvp.md` §5 asks `restore` for *"realistic restoration options for this land type, with the outcome
uplift each would deliver and an indicative time-to-effect"*. Today it holds one option on one
dimension: the greenhouse-gas balance of rewetted peat (`peat-climate-ipcc2013-v1`). Water under
`restore` is withdrawn (D7), habitat is categories without a gain (D5), and time-to-effect is not
modelled. This memo sets out what the evidence allows for each option and asks the owner to decide
R0–R7. Every decision is behind the `CLAUDE.md` §3 gate.

**Evidence.** Read at source on 2026-12-06 unless marked. Research rows: `docs/data/sources.md`
§2.15; verification log of that date; quotes and pages in `docs/domain/evidence/2026-12-06-agripv-restore/`.

---

## 1. One finding that changes D5

`scoring-criteria.md` §4.3 said *"no crosswalk from Brandenburg biotope codes to BKompV values has
been found"*. **One exists.** The BfN publishes *Übersetzungsschlüssel* from every Land's biotope
list to the *Biotopwertliste* of BKompV Anlage 2, among them *"Übersetzungsschlüssel der
Biotoptypen und -werte der BKompV (Anlage 2) in die Landesbiotoptypenliste Brandenburg, Stand:
11.08.2020"* (`bfn.de/…/BKOMP-VO/bkomp-vo.zip`; 588 rows, 437 with a value). What that does and does
not settle is in R5.

> **Decided 2026-12-10.** The owner accepted every recommendation in this memo, asked through the
> `CLAUDE.md` §3 gate in the session: R0 b) an option key on the outcome row, behind a new ADR;
> R1; R2 the German inventory factor (IPCC Tier 1 not used); R3; R4; R5 a) categories, target
> biotope as cited text and development-time band — **D5 stands**, BKompV points only once the four
> conditions of §4 are met and the owner decides again; R6; R7. The questions for third parties (§7)
> are the owner's to send.

## 2. The question underneath every option — R0, several options per cell

`restore` is one scenario with one outcome row per dimension (ADR-0008). Four options mean a cell
on drained fen under arable use can have two (rewetting; conversion to grassland), a pine stand
one, a floodplain field two. The comparison screen has to show them side by side without implying
sela picks one.

| Option | What it means | Recommendation |
|---|---|---|
| a) one scenario per option (`restore_rewet`, `restore_grassland`, …) | Simple to query; the "four futures" become up to eight columns | |
| b) **an option key on the outcome row** (`restore` + `option_id`), options listed per cell where their land type applies | Keeps the four scenarios; the comparison shows *restore* as a group of options | **b)**, recorded as a new ADR before any code |
| c) one "best" option per cell | sela would be choosing — against `CLAUDE.md` §4.5 | not recommended |

> **Implemented 2026-12-14** as `docs/architecture/adr-0013-restore-options.md`. In it, *Waldumbau*
> and *Erstaufforstung* are two option keys, so there are five keys for four options.

## 3. The four options

### 3.1 Peat rewetting (*Moorwiedervernässung*) — extend `peat-climate-ipcc2013-v1`

| Dimension | What the sources allow | Read |
|---|---|---|
| Climate | **Unchanged** — IPCC 2013 Tier 1 rewetted factors (D8) | — |
| Time-to-effect | **No number.** IPCC: *"the Tier 1 basic methodology assumes that there is no transient period"* (Ch. 3, p. 3.13), but *"the time needed for the recovery of the sink function may vary from years to several decades"* (p. 3.5) and datasets *"generally cover a period of 10 years or less"* (p. 3.9). Wilson et al. 2016 and Tiemeyer et al. 2020 (the German inventory method) make the same no-transient assumption. MoorFutures requires ≥ 30 years *"to cover possible transient dynamics (methane spike, colonisation of new species)"* (BfN-Skripten 407, p. 35) | yes (IPCC from the ipcc.ch full report; IGES host blocked) |
| Water | **No per-hectare method.** MoorFutures models retention per site from a DEM and flood heights (BfN-Skripten 407, pp. 44, 53); Tanneberger et al. 2024 drop flood control because it *"largely depend[s] on the position of a peatland in the catchment"* (p. 2); the Moorschutzprogramm Brandenburg (2023) and the Nationale Moorschutzstrategie (2022) state effects qualitatively only. **Supports D7** | yes |
| Habitat | A cited **succession**, not a value: rewetted eutrophic fens in NE Germany *"initially exhibit stretches of open water with low cover of Typha … later develop into tall reeds … and only after a longer period of time sedges become established"* (BfN-Skripten 407, pp. 72–73); *"no general trend towards natural conditions up to three decades after rewetting"* (Kreyling et al. 2021, *Nat. Commun.* 12:5693, CC BY 4.0, p. 3). Rewetting can also **lose** value — resting areas for birds on drained fen grassland (BfN-Skripten 407, p. 75) | yes |
| Context per cell | LfU *Moorböden mit besonderer Funktionsausprägung* (`moor_bfap`, Stand 2022, dl-de/by-2-0): *Naturnähe* 1–5, *C-Speicher* class, *Schutzwürdigkeit* — *"Hinweise auf Suchräume für Erhaltungs- und Entwicklungsmaßnahmen"*, **not** a rewetting priority. No Brandenburg rewetting *Gebietskulisse* was found: the Moorschutzprogramm says experts *"müssen zunächst Kriterien für eine geeignete Flächenkulisse erarbeiten"* (p. 34) | yes |

**R1 — recommendation.** Keep the climate method. Replace the bare *noch nicht modelliert* for
time-to-effect with the cited caveat above (years to decades; no transition in the factors). Show the
expected succession as cited text. Water stays *noch nicht modelliert* with its reason. Add
`moor_bfap` *Naturnähe* and *C-Speicher* class as facts. **Not** the Moorschutzprogramm's GEST-based
emission ranges by water level (Tabelle 1): they would replace D8 and carry the programme's own
caveat *"müssen individuell ermittelt werden"*.

### 3.2 Cropland → extensive permanent grassland (*Umwandlung von Acker in extensives Dauergrünland*)

Applies to arable cells on **mineral** soil (on peat, rewetting is the option). Arable per the DFBK
(`decision-memo-agripv.md` G3) or CLC 211.

**Soil carbon — the methods disagree.**

| Method | Gain | Problem |
|---|---|---|
| IPCC 2019 Refinement Tier 1 — SOC_ref × (1 − F_LU), D = 20 a | Cool temperate dry (C2), sandy: SOC_ref **13 t C/ha ±33 %** (Ch. 2, Table 2.3, p. 2.35), F_LU cropland **0.77 ±14 %** (Ch. 5, Table 5.5, p. 5.27), grassland nominally managed 1.0 (Ch. 6, Table 6.2, p. 6.6) → about 0.15 t C/ha·a (sela's arithmetic). High-activity clay soils: about 0.5. Cool temperate *moist*, sandy: about 0.77 | (1) **Brandenburg sits on the climate-zone boundary**: DWD 1991–2020 gives a Land mean of 9.69 °C against the 10 °C boundary to *warm* temperate, and 10.02 °C for 2001–2025; precipitation over potential evapotranspiration is 0.80–1.00. The IPCC thresholds (Annex 3A.5) were **not read** (host blocked). (2) **It contradicts measured stocks**: the German inventory gives Brandenburg cropland **44.35 t C/ha** (NIR 2026, Table 321, p. 568); Tier 1 sandy cropland would hold about 10. Germany does not use Tier 1 for mineral soils |
| **German inventory, implied factor** (NIR 2026, Tier 2/3, stock difference from 100 m BZE-LW maps, spread over 20 a) | Cropland → grassland, mineral soils: **0.801 t C/ha·a, ±18.88 %**, for 20 years (Table 395, pp. 740–741) | A **national** mean; the 100 m stock maps behind it are not published |
| Time-to-effect | Thünen Report 64 (BZE-LW, 2018): *"Eine Akkumulationszeit des Corg im Boden von mehr als 100 Jahren ist dabei in temperatem Klima anzunehmen"* (pp. 191–192) — the 20-year convention is an accounting choice | — |

| Other dimension | What the sources allow |
|---|---|
| Soil — erosion | LBGR water (DIN 19708, 5 m) and wind (DIN 19706, 2 m) hazard maps, dl-de/by-2-0, via WCS. They are **potential** hazard *without* the cover factor (*"C: … (entfällt)"*), so they show where bare soil is exposed, not how much a conversion saves. As context only; avoided loss *noch nicht modelliert* |
| Water | Not researched as a method; stays *noch nicht modelliert* (consistent with D7) |
| Land use | The arable area leaving crop production is a fact of the option (ha); food production foregone has no method |
| Habitat | See R5; BKompV Anlage 5 B gives *"Extensiv genutzter Acker ← intensiv genutzter Acker: < 30 Jahre"*; no row for arable → grassland |

**R2 — recommendation.** Soil carbon from the **German inventory factor**: 0.80 t C/ha·a (±19 %)
over the 20-year inventory convention, labelled *"bundesweiter Mittelwert, nicht standortgenau"*,
with the Thünen statement that the real build-up takes over a century. IPCC Tier 1 is not used: its
answer turns on a climate-zone call at a threshold and contradicts Brandenburg's measured stocks.
Erosion hazard as context. Everything else *noch nicht modelliert*.

### 3.3 Forest — *Erstaufforstung* on arable land, and *Waldumbau* of pine stands

| | *Erstaufforstung* (arable → forest) | *Waldumbau* (pine → mixed/broadleaf) |
|---|---|---|
| Climate | **German inventory rates**, national, all species, for the 20-year conversion period: biomass **3.22 t C/ha·a** (2.67 above + 0.55 below ground, 2013–2024, NIR 2026 Table 351, p. 666; emission-factor RMSE 23–46 %, Table 369), mineral soil **1.16**, dead wood **0.1** t C/ha·a (2024, Tables 372–375 — header printing ambiguous, to be confirmed in the CRF tables) | **No source read gives a per-hectare carbon effect**; conversion involves harvest and underplanting, so even the sign over the first decades is not established → *noch nicht modelliert* |
| Context | German forest remaining forest is currently a net **source** (NIR Table 350, 2024: −0.06 t C/ha) — to be said beside any afforestation gain | Pine covers about 69 % of Brandenburg's forest; funded conversion 518 / 902 / 997 ha in 2022–2024 (MLEUV, *Bericht zur Lage der Forstwirtschaft 2022 bis 2024*, pp. 3, 15) |
| Time-to-effect | IPCC: dead-organic-matter gains over a default 20 years, *"probably too short for dead wood carbon stocks"* (2019 Refinement Ch. 2, p. 2.25). BKompV Anlage 5 B: *Buchen(misch)wälder (alte Bestände)* ← *Acker (Aufforstung)*: **> 100 Jahre** | BKompV Anlage 5 B: ← *Fichtenforst (Unterpflanzung)*: 30–100 years (no row for pine) |
| Data | LFB forest extent (GML, dl-de/by-2-0); site classes as WMS only. **No open per-stand species data**; DLR *Tree Species 2022* (10 m, CC BY 4.0) could identify pine cells (accuracy not read). CLC 312 (coniferous) as a fallback | |
| Not researched | Water use of new forest on dry sands; whether *Erstaufforstung* needs approval under the LWaldG | |

**R3 — recommendation.** Offer *Erstaufforstung* on arable cells with the inventory rates as a
range, labelled national, with the forest-is-a-source context and the > 100-year habitat band.
Offer *Waldumbau* on coniferous cells with **all** quantities *noch nicht modelliert* and the
reason; the option is still listed, because it is Brandenburg's largest restoration programme.
Pine identification: CLC 312 now; DLR *Tree Species* only after its accuracy is read and the
source passes the gate.

### 3.4 Floodplains and waters (*Auen-* und *Gewässerrenaturierung*)

| Candidate | Use | Read |
|---|---|---|
| **LfU *Ausprägung ausgewählter Funktionen von Böden in der Aue*** (`auenboeden.zip`, 50 m grid, Stand 2019, dl-de/by-2-0) | Floodplain soil **carbon-stock class** (1 *">300"* … 5 *"<=75"* t/ha) and **naturalness** 1–5, as facts — within the *Hochwasserrisikogebiete*, *"nur eine Teilsicht"* | yes |
| **LfU *Festgesetzte Überschwemmungsgebiete*** (`uesg.zip`, HQ100, 1:2 500, Stand 2024, dl-de/by-2-0) | Whether a cell lies in a legal floodplain — **incomplete**, only rivers already *festgesetzt* | yes |
| LfU WRRL *Bewirtschaftungsplan 2021* | Ecological status and morphology per **water body** (km-long), as context | yes |
| BfN *Auenzustand* 2021 (1 km segments per bank, five classes; Elbe, Havel, Spree, Oder and more) | **Blocked**: only PDF maps found, no GIS download, no data licence | yes (report) |
| Nitrogen retention gain from reconnection (denitrification classes by soil and floodplain status) | **Not usable**: read only second-hand (Kaden et al. 2021 citing Schulz-Zunkel et al. 2012); reported values span *"less than 1 … to more than 600 kg N ha−1 a−1"* | secondary |
| Flood-retention gain | Needs DEM and flood heights per site (BfN-Skripten 407, p. 53) | yes |

**R4 — recommendation.** Offer the option where a cell lies in the LfU floodplain soils or a
*festgesetztes Überschwemmungsgebiet*, showing the soil carbon class and naturalness as facts. **All
gains *noch nicht modelliert***, with the reason. Ask the BfN for the *Auenzustand* geodata and
licence (§5).

## 4. The habitat scale — R5

| | What the BKompV *Biotopwert* offers | What speaks against using it as it stands |
|---|---|---|
| Method | 0–24 points per biotope type, six bands from *sehr gering* to *hervorragend* (§ 5 Abs. 2); gain = (target − starting value) × area (§ 8 Abs. 2); development-time bands in Anlage 5 B | **Not a habitat value alone**: the sum of three *Zieldimensionen*, each 0–8 — Red-List status, *Leistungs- und Funktionsfähigkeit des Naturhaushalts* (**incl. −2 to +2 for carbon source or sink** and +1 for soil fertility) and *Erleben von Natur und Landschaft* (Handreichung zum Vollzug der BKompV 2021, pp. 13–17). The split per type is published only for a sample (Tab. 4). Shown beside sela's peat climate outcome, carbon would count twice |
| Crosswalk | BfN key for Brandenburg (2020), 437 valued types; Brandenburg-relevant rows read: intensive sandy arable **6**, extensive sandy arable **16**, intensive grassland **8**, *wiedervernässtes Feuchtgrasland* **20**, *Seggenriede* **16**, pine forest **9/11/14** (young/middle/old), *Eichenmischwälder* **15/20/23** | Built on the **2011** Brandenburg list and the **2020 draft** of the BKompV (3 of 855 values differ from Anlage 2 in force); the current list (2026) has 8 100 codes; whether the Kataster's `BIOTYP` follows 2011 or 2026 is **not checked**. 127 rows carry several values (forest age, variants) |
| Scale of use | — | Built for a field survey at **1:1 000–1:2 500**, with ±3 points per object judged on site; *"Fernerkundliche Methoden können die Geländearbeit unterstützen, aber nicht vollständig ersetzen"* (BfN-Schriften 721, §2.1). The Biotopkataster is 1:10 000, selective, without stand age, and about a fifth of the Uckermark's biotope overlaps rest on aerial interpretation alone (47 565 of 219 208, `evidence/2026-09-28-habitat/a_overlaps.out`) |
| Starting state | — | The starting biotopes of restoration — intensive arable, intensive grassland, pine plantation — are **mostly not in the Kataster** (it records protected biotopes and FFH types outside large protected areas). sela would have to map land cover or *Antragsdaten* to biotope types itself — a mapping no published key covers |
| Brandenburg's practice | — | The HVE (2009) is *verbal-argumentativ*: *"Keine schutzgut- oder funktionsübergreifende, numerische Aggregation der Werturteile"* (p. 11). The BfN key's own note: *"Für das Land Brandenburg liegt kein gültiges Bewertungsschema der Biotope vor, das auf einem nummerischen System beruht"* |
| Licence | Anlage 2 itself is an *amtliches Werk* (§ 5 Abs. 1 UrhG, read on buzer.de) | The BfN keys carry **no licence**; BfN: *"Das BfN behält sich alle Rechte vor"* |

Alternatives read: the Bavarian *Biotopwertliste* (BayKompV, 0–15, with an explicit 25-year
*Prognosewert*) — no Brandenburg crosswalk; the Brandenburg mire scale of Hammerich et al. 2022
(0–15 points) — needs species data from the field.

**Options.**

| | Option | Recommendation |
|---|---|---|
| a) | Keep D5: categories, plus for each restoration option the **target biotope type as cited text** and its **development-time band** | **a) now** |
| b) | BKompV values via the BfN key, labelled *"Biotopwert nach BKompV (Naturschutz, Naturhaushalt und Landschaftserleben)"*, as a range per type, only where the Kataster records the biotope | **b) later, only if** (1) BfN grants use of the key or confirms it is an *amtliches Werk*, (2) an expert reviews the crosswalk and the code-version match (D5's condition), (3) the carbon overlap is handled, and (4) the owner accepts showing a value for the starting state only where the Kataster has one |
| c) | sela's own target values for each option (e.g. rewetting → 20) | not recommended: the target is a sela assumption with a published number attached, exactly the precision D5 warned against |

## 5. Time-to-effect — R6

Show it per option as a **cited band, never a number of years computed by sela**:

| Option | Band | Source |
|---|---|---|
| Peat rewetting, greenhouse gases | *Jahre bis mehrere Jahrzehnte*; factors assume none | IPCC 2013 Ch. 3, pp. 3.5, 3.13 |
| Peat rewetting, habitat | sedges *only after a longer period*; no trend to natural fen within three decades | BfN-Skripten 407 pp. 72–73; Kreyling et al. 2021 |
| Fen from intensively used wet grassland | 30–100 years | BKompV Anlage 5 B |
| Cropland → grassland, soil carbon | 20 years (inventory convention); > 100 years (measured process) | NIR 2026 p. 564; Thünen Report 64 pp. 191–192 |
| Extensive from intensive arable, habitat | < 30 years | BKompV Anlage 5 B |
| *Erstaufforstung*, carbon | 20-year conversion period; dead wood longer | NIR 2026 p. 666; IPCC 2019R Ch. 2 p. 2.25 |
| Old broadleaf forest from arable | > 100 years | BKompV Anlage 5 B |
| Floodplain reconnection, near-natural river | < 30 years (from moderately or strongly impaired) | BKompV Anlage 5 B |

## 6. R7 — sources through the gate

Confirm, each with its licence as read: `lfu-bb-moor-bfap`, `lfu-bb-auenboeden`, `lfu-bb-uesg`,
`lbgr-bb-erosion` (WCS), `lfb-bb-waldflaechen`; the NIR 2026 and Thünen Report 64 as citations
(like the IPCC, §2.11). Research rows only, not to be fetched yet: BfN *Auenzustand*, BfN
translation keys, DLR *Tree Species 2022*, `sensible_moore` (licence only the directory banner).

## 7. Questions for third parties

| To | Question |
|---|---|
| BfN (Eingriffsregelung) | May sela use and republish values from the *Übersetzungsschlüssel* Brandenburg, or are they *amtliche Werke*? Is there an update for the final BKompV and the 2026 Brandenburg list? Is the per-type split into the three *Zieldimensionen* available? |
| BfN (Auen) | Is the *Auenzustand* 2021 available as geodata, under which licence? |
| LfU Brandenburg, Referat N3 | Which list version do the Biotopkataster's `BIOTYP` codes follow? (together with the open questions of `decision-memo-habitat.md` §5) |
| MLEUV / LfU | Is a rewetting *Gebietskulisse* under the Moorschutzprogramm in preparation? |

## 8. Risks

- **National means per cell.** The inventory factors are Germany-wide; shown on a cell they look
  local. Every such value says *bundesweiter Mittelwert*.
- **Options as recommendations.** Listing *Erstaufforstung* on a field can read as advice to
  afforest it. The options are what the land type allows physically; whether they are permitted,
  funded or wise is not sela's claim.
- **Mostly *noch nicht modelliert*.** Of four options on five dimensions, most cells stay empty.
  That is the honest state; the screen must make it readable rather than look broken.
- **Losses from restoration.** Rewetting can lose bird resting areas; afforestation on sands may
  lower percolation (not researched). The options are not pure gains.
- **D5 and D8.** R5 b) would reopen D5; the Moorschutzprogramm's ranges would reopen D8. Neither is
  recommended now.

## 9. Not verified

IPCC 2019 Refinement Ch. 3 (climate-zone thresholds) and Ch. 4 (forest growth); Poeplau et al.
2011 (read via Thünen Report 64); Couwenberg et al. 2011 (GEST, paywalled); Schulz-Zunkel et al.
2012; the Hessen KV and the Saxon *Handlungsempfehlung*; the Brandenburg *Flächenpoolverordnung*;
`hwrg.zip` and `grundwasserflurabstand.zip`; the BfN *Auenzustand* geodata; licences of the BZE-LW
dataset and of Hammerich et al. 2022.
