# Decision memo — Agri-PV in Brandenburg: definition, criteria, outcomes

**Version band:** `0.3.x` · **Status:** **decided by the owner on 2026-12-10 — every
recommendation G1–G9 accepted as written; implemented on 2026-12-10 as `agripv-v1`,
`agripv-yield-v1` and `agripv-landuse-v1` (`scoring-criteria.md` §2, §4.5, §4.6, §6.3), pending the
owner's review of the choices listed there** (Phase B of
`docs/product/roadmap-agripv-restore.md`; owner's decisions O1–O4 of 2026-12-06: Brandenburg only,
memos first) · **Last updated:** 2026-12-10

Today Agri-PV has no criterion of its own: its class is the ground-mounted PV class
(`scoring-criteria.md` §2, §6: *"Agri-PV equals PV"*) and its energy outcome is *noch nicht
modelliert* (`decision-memo-energy-outcome.md` E3). This memo sets out what the evidence now allows
and asks the owner to decide the questions G1–G9. Every decision here is behind the `CLAUDE.md` §3
gate (scoring, data sources, user-visible behaviour).

**Evidence.** Read at source on 2026-12-06 unless marked. Full log with quotes and pages:
`docs/data/sources.md` §2.15 (research rows) and the verification log entry of that date; quotes and pages in `docs/domain/evidence/2026-12-06-agripv-restore/`.

---

## 1. What the sources say

### 1.1 What Agri-PV is — three definitions, one reference

| Source | What it requires | Read |
|---|---|---|
| **DIN SPEC 91434:2021-05** *Agri-Photovoltaik-Anlagen – Anforderungen an die landwirtschaftliche Hauptnutzung* | Kategorie I: *"Aufständerung mit lichter Höhe (mindestens 2,10 m) und einer landwirtschaftlichen Bewirtschaftung unter der Anlage"*; Kategorie II: *"bodennah aufgeständerte Anlagen, bei denen die landwirtschaftliche Bewirtschaftung zwischen den Anlagenreihen stattfindet"* (§4, pp. 10–11). Land loss *"höchstens 10 % der Gesamtprojektfläche bei Kategorie I und höchstens 15 % bei Kategorie II"* (§5.2.3, p. 15). Crop yield *"mindestens 66 % des Referenzertrages"* (§5.2.10, p. 16). Use forms 1A–1D / 2A–2D: permanent crops, arable, mown and grazed permanent grassland (Tab. 1, p. 10) | Yes — in a copy re-hosted by LAVES Niedersachsen with a customer watermark. DIN Media lists the PDF as **free** (*"Kostenlos"*); sela must obtain and cite its own copy (G9). A full DIN standard is in preparation: draft expected Q4 2027 (Niedersächsischer Landtag Drs. 19/11109, reporting DIN) |
| **EEG 2023, *besondere Solaranlagen*** (§ 37 Abs. 1 Nr. 3, § 48 Abs. 1 Satz 1 Nr. 5, § 85c) | a) arable land, c) permanent grassland, b) permanent/perennial crops, each **excluding Moorboden, Naturschutzgebiet and Nationalpark**; grassland additionally **not in a Natura 2000 area and not an Annex I habitat type** (§ 48 Abs. 1 Nr. 5). *Moorboden* is defined by the GAP *GLÖZ 2* Kulisse (§ 3 Nr. 34a). *[Corrected 2026-12-10 after reading at gesetze-im-internet.de: § 3 Nr. 34a defines Moorboden through § 11 Abs. 2 and 3 GAP-Konditionalitäten-Verordnung and does not name "GLÖZ 2"; the GLÖZ-2 Kulisse is the area § 11 GAPKondV describes. Both § 37 Abs. 1 Nr. 3 and § 48 Abs. 1 Satz 1 Nr. 5 have letters a–f, f being artificial waters; § 85c lets the BNetzA set requirements for a–e.]* A higher tariff needs ≥ 0.80 m clearance for vertical systems, ≥ 2.10 m otherwise (§ 48 Abs. 1b) | Yes, on **buzer.de** (a private consolidation; gesetze-im-internet.de reset the connection). **Re-verified at gesetze-im-internet.de on 2026-12-10** (EEG *Stand*: zuletzt geändert durch Art. 23 G v. 18.12.2025 I Nr. 347; § 35 BauGB: Art. 8 Abs. 2 G v. 23.7.2026 I Nr. 226), `docs/domain/evidence/2026-12-10-agripv-g9/` |
| **BNetzA Festlegungen** (2021, Az. 8175-07-00-21/1 for arable and permanent crops; 2023, Az. 4.08.01.01/1#4 for grassland and rewetted peat) | Both name DIN SPEC 91434 as the presumption of *Stand der Technik*; 2021: *"mindestens 66 Prozent des Ertrags der Kulturpflanzen eines Referenzertrags"*, expert certificate at commissioning and every third year (pp. 3–4) | Yes (2021 pp. 2–4; 2023 pp. 1–2 only) |
| **§ 35 Abs. 1 Nr. 9 BauGB** (privileging in the *Außenbereich*) | Agri-PV per § 48 Nr. 5 a–c, *"in einem räumlich-funktionalen Zusammenhang mit einem Betrieb"*, Grundfläche ≤ 25 000 m², one installation per *Hofstelle* | Yes, on buzer.de |

**Reading.** DIN SPEC 91434 is the reference every legal text points to; its two categories differ
in what they cost agriculture (10 % vs. 15 % land loss) and in energy density. The EEG and BauGB
conditions decide *support* and *privileging*; several of them (Moorboden, Natura 2000, Annex I
types) are observable from data sela can hold, others (a farm business, one plant per *Hofstelle*,
the 66 % yield in practice) are not.

### 1.2 Brandenburg data — open, field-level, `dl-de/by-2-0`

| Dataset | What it holds | Licence and caveats (read) |
|---|---|---|
| **InVeKoS *Antragsdaten* 2026, anonymised** (`data.geobasis-bb.de/geofachdaten/Landwirtschaft/antrag.zip`, 114 MB) | 288 708 *Teilflächen*, 1 325 485 ha; one *Kulturart* (use code) per *Schlag*, GIS resolution 2.4 m | *"Nutzungsrechte: uneingeschränkt (OpenData) … © MLEUV, dl_de/by-2-0, Daten geändert"*. Personal data, per the publisher's release correspondence shipped in the archive: *"vollständig anonymisiert und ohne jeglichen Personenbezug"*. **Reported (*gemeldet*), not verified (*festgestellt*)** data; cooperative areas appear twice; **only the current year** is in the open file |
| **Digitales Feldblockkataster (DFBK) 2027** (`…/dfbk.zip`, 94 MB) | 90 293 *Feldblöcke*, 1 325 194 ha; categories AL (arable), GL (grassland), DK (permanent crops) **and already AL-APV, GL-APV, DK-APV** (*"Agri-PV auf Ackerfläche"* …) | same licence wording, © MLEUV |
| **ALKIS *Bodenschätzung*** in the open NAS extract *ohne Eigentümer* (`data.geobasis-bb.de/geobasis/daten/alkis/…`, per Landkreis, quarterly) | `AX_Bodenschaetzung` with *Acker-/Grünlandzahl* and *Bodenzahl*: Uckermark 104 818 objects, values 1–81, median 38 | Directory banner: dl-de/by-2-0, *Bereitsteller GeoBasis-DE / LGB*. **No dataset-specific licence note read** for the *Bodenschätzung* part (originally finance-administration data); areal completeness **not checked** |
| **GLÖZ 2 Moor Kulisse** (`…/gloez2_moor.zip`) | the *Moorboden* areas the EEG definition points to | *"uneingeschränkt (open data) … © MLUK, dl_de/by-2-0"* |
| LBGR *Landwirtschaftliches Ertragspotenzial* (WFS) | *Bodenzahl* classes at 1:300 000 | dl-de/by-2-0, but *"für Darstellungen in Maßstäben größer 1 : 100.000 nicht geeignet"* — not usable per cell |
| BGR *SQR1000* (national Soil Quality Rating, 250 m) | 0–102 points | **Licence not read** (hosts blocked); secondary to ALKIS |

### 1.3 Energy density and land use (Fraunhofer ISE, *Agri-Photovoltaik … Ein Leitfaden für Deutschland*, 4. Aufl., Juni 2025)

| Quantity | Value | Page |
|---|---|---|
| Elevated systems (*hoch aufgeständert*, Kategorie I) | **500–800 kWp/ha** | p. 56 |
| Ground-level systems (*bodennah*, Kategorie II) | **250–430 kWp/ha** | p. 56 |
| Conventional ground-mounted PV, for comparison | 700–1100 kWp/ha | p. 56 (sela's `pv-yield-v1` uses 0.88 ha/MWp from ZSW) |
| Vertical systems: share still farmable | *"auf mindestens 90 Prozent der Fläche"* | p. 42 |
| Crop yield loss under elevated systems | *"Ertragseinbußen insgesamt 20 Prozent nicht übersteigen sollten"* (recommendation) | p. 41 |

**Not found:** a specific yield (kWh/kWp) for vertical bifacial east–west systems, or any
Brandenburg-specific Agri-PV yield. The Heggelbach figures (1 266–1 285 kWh/kWp) are a southern
German site and are not transferable.

### 1.4 Shade tolerance — one citable classification

Laub et al. 2022, *Agronomy for Sustainable Development* 42:51 (**CC BY 4.0**), a meta-analysis
of 58 studies, sorts nine crop types into *shade benefiting*, *tolerant* and *susceptible*:
berries, fruits and fruity vegetables benefit up to 30 % less radiation; forages, leafy vegetables,
tubers and C3 cereals *"initially showed less than proportional crop yield loss"*; *"maize and
grain legumes experienced strong crop yield losses even at low shade levels"* (abstract). The
authors: *"absolute yields will be site dependent"* (p. 7). Two statements on C3 cereals (tolerant
to 15 % vs. 50 % shade, pp. 6–7) need reconciling with Table S2 (not read).

Mapped to Brandenburg's 2026 crops (sela's own aggregation of the *Antragsdaten*, not a source
claim): grassland and forage ≈ 25 %, C3 cereals ≈ 34 %, maize ≈ 14 %; **rapeseed (7.1 %) and
sunflower (2.5 %) are not among the nine types** and would stay *nicht klassifiziert*.

---

## 2. Decisions for the owner

> **Decided 2026-12-10.** The owner accepted the recommendation of every row below (G1–G9),
> asked through the `CLAUDE.md` §3 gate in the session. The *Recommendation* column is therefore the
> decision. The verifications G9 names (own DIN SPEC copy, laws at gesetze-im-internet.de, ALKIS
> licence note and completeness) remain conditions for implementation, not done.

Each row gives the options, the recommendation and why. "Fact" means shown on the parcel page and
in exports with its source, without changing a class; "class" means it changes the Agri-PV class.

| # | Question | Options | Recommendation |
|---|---|---|---|
| **G1** | Which definition does sela use? | a) DIN SPEC 91434, both categories; b) EEG *besondere Solaranlagen* only; c) none — Agri-PV stays equal to PV | **a)** Show Agri-PV as **two variants**, Kategorie I (elevated) and Kategorie II (ground-level, incl. vertical), because they differ in land loss and density. Name the EEG and BauGB conditions as text, never as a statement that a field *qualifies* |
| **G2** | Does Agri-PV get its own class? | a) keep `real-pv-v1` unchanged; b) `agripv-v1` = `real-pv-v1` plus Agri-PV-specific **Prüfhinweise**; c) also exclusions | **b)**. Same protection exclusion and slope as PV (the reason for those is the same). New Prüfhinweise, each with its source and the advisory wording of ADR-0009: **GLÖZ 2 Moorkulisse** (EEG § 48 Nr. 5 a–c name *Moorboden*); for grassland, **Natura 2000** and an **FFH *Lebensraumtyp*** recorded in the Biotopkataster (§ 48 Nr. 5 c). No new exclusion: these decide support, not permission |
| **G3** | Which land counts as farmland for Agri-PV? | a) CLC5 classes as for PV; b) the *Feldblock* category (AL / GL / DK) from the DFBK | **b)**. The DFBK is the register the EEG and the BNetzA rules are applied to, at 2.4 m instead of a 5 ha minimum mapping unit. CLC5 stays for PV. A cell's Agri-PV land-cover tier would then read: arable, grassland or permanent crop *laut Feldblockkataster 2027*, with the share |
| **G4** | The current crop and its shade tolerance | a) a criterion that changes the class; b) a **fact**: *"angebaut 2026 laut Agrarantrag: Winterroggen — schattentolerant (Laub et al. 2022)"*; c) not shown | **b)**. A crop is that year's choice on a rotating field, not a property of the land, and only one year is open. Showing it as a class would describe the tenant, not the site. Rapeseed and sunflower: *nicht klassifiziert* |
| **G5** | Soil quality (*Ackerzahl*) | a) a criterion, higher = better for Agri-PV; b) a criterion, higher = worse (best soils kept free); c) a **fact**, and an input to the land-use outcome | **c)**. Its direction is a policy stance sela should not bake in (`decision-memo-scoring-rules.md`: the cost to agriculture belongs on the outcome side). Shown per cell as the area-weighted *Acker-/Grünlandzahl* from ALKIS, with range |
| **G6** | Field geometry and § 35 BauGB | a) a geometry metric as a criterion; b) facts: *Feldblock* size, and the § 35 Abs. 1 Nr. 9 conditions as text | **b)**. No source defines a machinery-access metric (DIN SPEC §5.2.4 is qualitative). The 2.5 ha cap and the farm link are conditions sela cannot observe; it states them |
| **G7** | Energy outcome `agripv-yield-v1` | a) capacity and yield for both categories; b) capacity for both, **yield only for Kategorie I**; c) not modelled | **b)**. Capacity per ha from Fraunhofer ISE p. 56 (500–800 and 250–430 kWp/ha), always as a range. Yield for Kategorie I = `pv-yield-v1`'s specific yield × capacity — this **assumes** elevated systems are oriented like conventional ones (south, 20°–25°), which must be stated. Kategorie II yield: *noch nicht modelliert* until a citable kWh/kWp for vertical east–west systems is found |
| **G8** | The first **land-use** outcome (farmland kept or lost), for PV and Agri-PV | a) the DIN SPEC limits as requirements: Agri-PV I ≤ 10 %, II ≤ 15 % of the project area lost, crop yield ≥ 66 %; vertical ≥ 90 % farmable (Fraunhofer p. 42); b) predicted values; c) not modelled | **a)**, worded as **what the definition requires**, not as a forecast (*"darf höchstens … betragen"*). Ground-mounted PV's farmland loss: *noch nicht modelliert* until a source is read — not assumed to be 100 %. Shown with the cell's *Ackerzahl* (G5) as context |
| **G9** | Sources through the gate (`sources.md` §7) | — | Confirm `mleuv-bb-antragsdaten` (2026), `mleuv-bb-dfbk` (2027), `mluk-bb-gloez2-moor`, `lgb-bb-alkis-bodenschaetzung` (after reading a dataset-specific licence note and checking areal completeness). **Before citing:** obtain sela's own DIN SPEC 91434 copy from DIN Media; re-verify §§ 3, 37, 48, 85c EEG and § 35 BauGB at gesetze-im-internet.de |

## 3. What would still be *noch nicht modelliert*

- Kategorie II (incl. vertical) yield — no citable specific yield.
- Crop yield under the modules — DIN SPEC sets a floor (66 %), not a forecast; Laub et al. give
  relative tolerance, not a Brandenburg yield.
- Farmland lost under ground-mounted PV.
- Whether a farm business exists and the § 35 BauGB conditions are met.
- *Local benefit* (the sixth outcome dimension).

## 4. Risks

- **Legal reading.** Prüfhinweise built on EEG conditions can read as *"keine Förderung"*. They must
  say which condition the data touches and that sela decides nothing (`CLAUDE.md` §5).
- **Reported crop data.** The *Antragsdaten* are what farmers declared, not what was checked;
  cooperative areas are doubled. The parcel page has to say so.
- **One year only.** A field shown as maize in 2026 may be wheat in 2027. Shown as a fact with its
  year, never as a site property.
- **Agri-PV looking better than it is.** Two variants with ranges and requirements avoid presenting
  a best case as the outcome.
- **Standard in flux.** DIN SPEC 91434 becomes a DIN standard in 2027–2029; thresholds may change.
  The method version must name the edition.

## 5. Not verified

- DIN SPEC 91434 read in a third-party copy; the 2023 BNetzA Festlegung pp. 3–25 not read.
- ALKIS *Bodenschätzung*: licence beyond the directory banner, areal completeness.
- BGR SQR1000 licence; earlier *Antragsdaten* years; Laub et al. Table S2.
