# Research: two new `restore` options for Brandenburg — evidence log

Date of research: 2026-12-06. Scope: source research only, nothing in the repository was changed.
Format follows `docs/data/sources.md` practice: every row says whether it was **read at source**.
"Secondary" = seen only in a search-engine summary or another document's citation; never to be
cited for a number until read at source.

Downloads (untrusted, kept outside the repo): a session working folder (downloads were not committed; re-fetch from the URLs below).
Helper scripts: a session working folder (downloads were not committed; re-fetch from the URLs below).

---

## 0. Access log — what was and was not reachable

| Host | Result | Consequence |
|---|---|---|
| `www.ipcc-nggip.iges.or.jp` (also `archive.` and `efdb.` subdomains) | **403, Cloudflare "Just a moment…" challenge** from curl and WebFetch | IPCC chapters were read from **CGSpace mirrors** (CGIAR repository, full PDFs of the official 2019 Refinement chapters, title pages and running footers identical to the IPCC layout). Ch. 3 (climate zones, Annex 3A.5) and Ch. 4 (Forest Land) have **no mirror found → not read** |
| `web.archive.org` / `archive.org` | connection reset / 429 | no Wayback copies |
| `www.thuenen.de` | 302 to a `/challenge` bot check | Thünen Report 64 read from the **DNB archive copy** (`https://d-nb.info/1172528241/34`, same DOI 10.3220/REP1542818391000); Thünen BWI-2022 brochure **not read** |
| `www.openagrar.de` | "Security Check" page | BZE-LW core dataset (DOI 10.3220/DATA20200203151139) — **licence not read** |
| `gdk.gdi-de.org` | empty reply | metadata read instead from `geoportal.brandenburg.de/gs-json/xml?fileid=…` (same record IDs) |
| `inspire-geoportal.ec.europa.eu` | 502 on CONNECT | as above |
| `www.un-redd.org` | 403 | no Ch. 4 mirror |
| `atlas.thuenen.de` API | 503 | Thünen dominant-tree-species map licence not read |
| `forst.brandenburg.de/…/BWI4 Brandenburg-WEB…pdf` | 404 | Brandenburg BWI-4 brochure not read; the BWI press slides were read instead |
| Reachable and used | `cgspace.cgiar.org`, `eur-lex.europa.eu`, `opendata.dwd.de`, `zenodo.org`, `umweltbundesamt.de`, `d-nb.info`, `mleuv.brandenburg.de`, `forst.brandenburg.de` (slides), `geoportal.brandenburg.de`, `inspire.brandenburg.de`, `geoservice.dlr.de`, `soil.copernicus.org`, `nominatim.openstreetmap.org` (one boundary query) | |

---

## A. Cropland → extensive permanent grassland (*Umwandlung von Acker in extensives Dauergrünland*)

### A.1 IPCC Tier 1 — soil organic carbon, mineral soils (2019 Refinement, Vol. 4)

Sources read (CGSpace mirrors of the official chapters):
- Ch. 2 *Generic Methodologies*: `https://cgspace.cgiar.org/server/api/core/bitstreams/3b66023b-e38a-4d72-9468-49677b9d3157/content` (96 pp.)
- Ch. 5 *Cropland*: `https://cgspace.cgiar.org/server/api/core/bitstreams/541a4fe1-53bb-4241-b321-a47fc821c690/content` (102 pp.; authors Ogle, Wakelin, Buendia, McConkey, …)
- Ch. 6 *Grassland*: `https://cgspace.cgiar.org/server/api/core/bitstreams/dcc34584-3efe-4b8e-97ed-0923ad05e5e3/content` (21 pp.)
- Official URLs (blocked here): `https://www.ipcc-nggip.iges.or.jp/public/2019rf/pdf/4_Volume4/19R_V4_Ch05_Cropland.pdf`, `…/19R_V4_Ch06_Grassland.pdf`, `…/19R_V4_Ch02_Generic.pdf` (filename of Ch. 2 inferred from the series pattern, not verified).
- Licence: IPCC guidelines are a citation, not a dataset (as with §2.11 in `sources.md`). CGSpace item licence bundle not read.

| # | Claim | Exact quote | Where (printed page) | Read at source |
|---|---|---|---|---|
| A1.1 | Tier 1 equation; stock change spread over D | *"ΔC_Mineral = (SOC_0 − SOC_(0−T)) / D"*; *"SOC_Mineral = Σ SOC_REF·F_LU·F_MG·F_I·A"* | Ch. 2, **Eq. 2.25**, p. 2.33 | yes (mirror) |
| A1.2 | D = 20 years, linear | *"Soil organic C stock change during the transition to a new equilibrium SOC occurs in a linear fashion over a period of 20 years."* and D = *"Commonly 20 years, but depends on assumptions made in computing the factors"* | Ch. 2, pp. 2.32–2.33 | yes |
| A1.3 | Same D for grassland; 0–30 cm | *"The time dependence (D) is 20 years for default stock change factors in grasslands, and they represent the influence of management to a depth of 30cm. Default reference soil organic C stocks are found in Table 2.3 of Chapter 2."* | Ch. 6, §6.2.3.2, p. 6.5 | yes |
| A1.4 | Tier 1 steps for *Land Converted to Grassland*: same SOC_REF before and after; factors before from Ch. 5, after from Ch. 6 | *"The reference C stocks are the same for all land-use categories…"*; Step 4 *"…representing the land-use and management system present before conversion to grassland"* | Ch. 6, §6.3.3.4, pp. 6.15–6.16 (worked example p. 6.16) | yes |
| A1.5 | **SOC_REF (t C/ha, 0–30 cm), Table 2.3 (Updated)** — rows relevant to Brandenburg | Cool temperate dry (C2): HAC **43 ± 8 % (n 177)**, LAC 33 ± 90 %, **Sandy (SAN) 13 ± 33 % (n 10)**, Spodic **NO**, Wetland 87 ± 90 %. Cool temperate moist (C1): HAC 81 ± 5 %, **SAN 51 ± 13 % (n 126)**, Spodic 128 ± 14 %. Warm temperate dry (W2): HAC 24 ± 5 %, **SAN 10 ± 5 % (n 338)**. Warm temperate moist (W1): HAC 64 ± 5 %, SAN 36 ± 23 % | Ch. 2, **Table 2.3**, p. 2.35 | yes |
| A1.6 | Meaning of the ± and of SAN | *"± the 95% confidence limit expressed as a percentage of the mean"*; SAN = *"Soils (regardless of taxonomic classification) having > 70% sand and < 8% clay (in WRB classification: Arenosols…)"*; HAC includes *"…Luvisols, Albeluvisols, … Cambisols, Regosols"*; POD = Podzols; WET = *"Soils with restricted drainage … (in WRB classification Gleysols…)"* | Table 2.3 footnotes 2, 7, 9, 10, 12, pp. 2.35 | yes |
| A1.7 | **Cropland land-use factor F_LU, long-term cultivated** | Cool temperate/Boreal **Dry 0.77 ±14 %**, **Moist 0.70 ±12 %**; Warm temperate Dry 0.76 ±12 %, Moist 0.69 ±16 %. *"Represents area that has been converted from native conditions and continuously managed for predominantly annual crops over 50 yrs."* | Ch. 5, **Table 5.5 (Updated)**, p. 5.27 | yes |
| A1.8 | Set-aside is a different, smaller factor | Set aside (< 20 yrs), Temperate/Boreal and Tropical: **Dry 0.93 ±11 %**, Moist/Wet 0.82 ±17 % — *"temporary set aside of annually cropland (e.g., conservation reserves) or other idle cropland that has been revegetated with perennial grasses"* | Table 5.5, p. 5.27 | yes |
| A1.9 | Cropland tillage/input defaults | Full tillage F_MG **1.00 (n/a)**; Medium input F_I **1.00 (n/a)**; reduced tillage cool temperate dry 0.98 ±5 %; no-till cool temperate dry 1.03 ±4 %; low input temperate dry 0.95 ±13 % | Table 5.5, pp. 5.27–5.28 | yes |
| A1.10 | Error definition for Table 5.5 | *"+ two standard deviations, expressed as a percent of the mean"*; *"This error range does not include potential systematic error due to small sample sizes…"* | Table 5.5 notes 2–3, p. 5.28 | yes |
| A1.11 | **Grassland factors, Table 6.2 (Updated)** | F_LU all permanent grassland **1.0 (NA)**; F_MG *nominally managed (non-degraded)* **1.0 (NA)** — *"Represents low or medium intensity grazing regimes, in addition to periodic cutting and removal of above-ground vegetation, without significant management improvements."*; improved grassland Temperate/Boreal 1.14 ±11 %; high-intensity grazing 0.90 ±8 %; severely degraded 0.7 ±40 %; F_I high (improved only) 1.11 ±7 % | Ch. 6, **Table 6.2**, p. 6.6 | yes |
| A1.12 | Organic soils excluded from this method | Ch. 5 and Ch. 6: *"Organic soils — No refinement. The 2013 Supplement … Wetlands provides additional guidance"* | Ch. 5 p. 5.26; Ch. 6 p. 6.5 | yes |

**Illustrative Tier 1 arithmetic (mine, not from a source — for orientation only).** Cropland
(full tillage, medium input) → nominally managed grassland: ΔSOC over 20 years = SOC_REF × (1 − F_LU).

| Climate / soil | SOC_REF | F_LU cropland | Gain over 20 a, t C/ha | per year, t C/ha·a | t CO₂/ha·a |
|---|---|---|---|---|---|
| C2 cool temperate dry, SAN | 13 (±33 %) | 0.77 (±14 %) | 3.0 | 0.15 | 0.55 |
| C2 cool temperate dry, HAC | 43 (±8 %) | 0.77 | 9.9 | 0.49 | 1.81 |
| C1 cool temperate moist, SAN | 51 (±13 %) | 0.70 (±12 %) | 15.3 | 0.77 | 2.81 |
| W2 warm temperate dry, SAN | 10 (±5 %) | 0.76 (±12 %) | 2.4 | 0.12 | 0.44 |

The answer is dominated by which climate zone and soil class apply — a factor of ~5 between rows.

**Credibility problem with Tier 1 in Brandenburg (my comparison of two read sources).** The German
inventory gives the **measured/modelled mean stock of Brandenburg cropland as 44.35 t C/ha (0–30 cm,
2024)** (A2.1). Under Tier 1, a C2/SAN cropland would hold 13 × 0.77 = 10 t C/ha. The Tier 1 sandy
default is therefore inconsistent with Brandenburg's observed cropland stocks by a factor of ~4,
and the inventory itself does **not** use Tier 1 for mineral soils (A2.3). Using the Tier 1 SAN
default on a public screen would understate both stock and gain.

**Older (2006) values, for the record.** Commission Decision 2010/335/EU (OJ L 151, 17.6.2010,
p. 19; `https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32010D0335`, read) reproduces
the 2006 defaults: Table 1 SOC_ST *"Cold temperate, dry"* sandy **34**, HAC 50; *"Cold temperate,
moist"* sandy **71**, HAC 95; Table 2 cropland *"Temperate/Boreal, dry — Cultivated"* F_LU **0,8**.
The 2019 Refinement lowered C2/SAN from 34 to 13. Read at source (EUR-Lex HTML); reuse terms not checked (cited, not redistributed).

### A.1b Which IPCC climate zone is Brandenburg?

| # | Claim | Evidence | Read at source |
|---|---|---|---|
| A1b.1 | Climate classes are defined by elevation, MAT, MAP, MAP:PET and frost (IPCC 2006 p. 3.39) | Table 2.3 footnote 5: *"Climate classes are defined according to (IPCC 2006, p. 3.39) using elevation, mean annual temperature, mean annual precipitation, mean annual precipitation to potential evapotranspiration ratio and frost occurrence."* | yes (2019R Ch. 2 p. 2.35). **The thresholds themselves (Annex 3A.5, Fig. 3A.5.2) were NOT read** — Ch. 3 blocked |
| A1b.2 | Thresholds as implemented by a third party: warm temperate = MAT > 10 °C; cool temperate = 0 < MAT ≤ 10 °C; moist if MAP:PET > 1, else dry | R script `ipcc_climate_zones_2019.R` in Zenodo record 10.5281/zenodo.7303808 (CC BY 4.0), comments *"# mean temp > 10"*, *"# pre:pet >1"* | **secondary** (a reconstruction, not IPCC text) |
| A1b.3 | A search summary says the 2019R corrigendum states that Fig. 3A.5.1 (map) used MAP:PET 0.5 for temperate while the decision tree Fig. 3A.5.2 uses 1, and the map ignored the frost criterion | search snippet of `…/public/2019rf/corrigenda1.html` | **not read at source** (blocked). If true, map and tree can disagree exactly in Brandenburg's MAP:PET range |
| A1b.4 | **DWD 1991–2020, per 1 km cell inside Brandenburg (29 700 cells)**: MAT mean 9.69 °C, p5–p95 **9.2–10.0**, max 10.3, **2 % of cells > 10 °C**; MAP mean 580 mm (p5–p95 533–632); grass-reference PET (AMBAV) mean 656 mm; **MAP:PET mean 0.89, p5–p95 0.80–1.00; 95 % of cells < 1**, none < 0.5 | my computation from `opendata.dwd.de/climate_environment/CDC/grids_germany/multi_annual/` (`air_temperature_mean/…1991_2020_17`, `precipitation/…1991-2020_17`, `evapo_p/…1991-2020_01…12`), Brandenburg polygon from Nominatim/OSM, GK3 inverse projection written by hand (± ~150 m, irrelevant at 1 km) | data read at source; computation mine. DWD PET is AMBAV grass-reference ET, which may differ from the PET the IPCC used — **not checked** |
| A1b.5 | DWD Land averages (*Gebietsmittel* Brandenburg/Berlin): MAT 1961–90 8.68 °C, 1991–2020 **9.69 °C**, 2001–2025 **10.02 °C**; every year 2018–2025 except 2021 > 10 °C (2024: 11.54); MAP 1991–2020 579 mm | `https://opendata.dwd.de/climate_environment/CDC/regional_averages_DE/annual/air_temperature_mean/regional_averages_tm_year.txt` and `…/precipitation/regional_averages_rr_year.txt` (file dated 20261202) | yes |
| A1b.6 | Zenodo reconstruction of the 2019R climate map (CRU TS3.25, 1985–2015, 0.5°) classes Brandenburg's cells as **8 = Cool Temperate Dry**, with two cells (≈13.25 °E 52.25 °N, 13.75 °E 51.75 °N) as **6 = Warm Temperate Dry** | `IPCC_Climate_Zones_ts_3.25.tif`, Zenodo 10.5281/zenodo.7303808, licence **CC BY 4.0** (record metadata read). Author: *"These data (re)create spatial data for the 2019 IPCC Climate Zones, shown in Figure 3A.5.1"*, *"Known discrepancies"* listed | raster read; it is **not an IPCC product** |

**Conclusion for A.1b.** On the evidence read, Brandenburg is **cool temperate dry (C2)** for
1991–2020 normals, but sits ~0.3 °C below the warm-temperate boundary and is crossing it in recent
years; MAP:PET straddles 1. The zone is a **blocking-grade sensitivity** for any Tier 1 number.
Open: read Annex 3A.5 at source (needs the IPCC host or another mirror).

### A.2 German evidence — Thünen BZE-LW and the National Inventory Report

**NIR 2026** — UBA, *Climate Change* 31/2026, *Submission under the United Nations Framework
Convention and the Paris Agreement – 2026, National Inventory Report for the German Greenhouse Gas
Inventory 1990–2024*. `https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-05/31_2026_CC.pdf`
(English, read); German edition `…/30_2026_CC.pdf` (downloaded, not used). This supersedes the NIR
2025 cited in `sources.md` §2.11. Licence of the report: not read (citation use).

| # | Claim | Exact quote / value | Where | Read |
|---|---|---|---|---|
| A2.1 | **Brandenburg cropland SOC (0–30 cm), RothC-updated** | BB: 1990 **47.14**, 2015 44.68, 2024 **44.35 t C/ha**; area 922 081 ha; change 1990–2024 −0.08 t C/ha·a. Germany (DT) 2024: 59.42 | NIR 2026 **Table 321**, p. 568 | yes |
| A2.2 | National cropland and grassland SOC (measured, BZE-LW) | Cropland_annual measured mean **61.18**, median 55.58 t C/ha·30 cm (n 2204); Grassland measured mean **88.09**, median 83.21 (n 740) | **Table 322**, p. 578; **Table 324**, p. 580 | yes |
| A2.3 | **How Germany computes land-use change on mineral soils** (Tier 2/3, stock difference, 20 a) | *"For each conversion category, the carbon-stock changes in mineral soils resulting from land-use changes are calculated as the difference between the carbon stocks of the final land-use category and the carbon stocks of the initial land-use category. For Forest Land, Croplandannual and Grassland, the final values are taken from the relevant maps … Pursuant to IPCC Default (IPCC, 2006a), the total changes are distributed on a linear basis over a period of 20 years."* (Eq. 30, Eq. 31 ΔC_i = (C_final,i − C_initial,i)/20) | §6.1.2.1.1, p. 564 | yes |
| A2.4 | The stock maps behind A2.3 | *"…complete-coverage grid maps (100 x 100 m grids) of soil carbon stocks and C/N ratios for Germany's mineral soil areas were prepared by regionalising the results of the German Agricultural Soil Inventory"* (Sakhaee et al. 2022) | pp. 576–577 | yes. **The maps themselves are not published**: Sakhaee et al. 2022 (SOIL 8, 587–604, CC BY 4.0 article, read) give as data availability only the point data DOI 10.3220/DATA20200203151139 and LUCAS |
| A2.5 | **Implied factor, Cropland_annual → Grassland (strict sense), mineral soils** | **0.801 t C/ha·a**, uncertainty ±18.88 % (upper and lower); footnote *"The calculation covers a 20-year period; stock change: positive ≙ sink"*; biomass **0.048 t C/ha·a** ±16.73 % (*"only for the first year of the land-use change"*); N₂O direct 0.001, indirect 0.0003 kg N₂O/ha·a | **Table 395**, pp. 740–741 | yes. National mean — not Brandenburg |
| A2.6 | Same category in the CRF comparison | Germany 2024 mineral soils, *Cropland converted to Grassland* **0.803**, 2023 0.828 t C/ha·a; living biomass 0.281 (2024) | **Table 403**, p. 747; Table 401, p. 746 | yes |
| A2.7 | Grassland remaining grassland trend | *"an average trend of -0.02 (-0.28 to -0.25) t C ha-1 a-1 for German grasslands"* (interval as printed; looks like a typo for −0.28 to +0.25) | p. 574 | yes |
| A2.8 | Cropland trend uncertainty | *"95% confidence interval for soil carbon change of -0.46 t C ha-1 a-1 to 0.14 Mg C ha-1 a-1"* | p. 574 | yes |
| A2.9 | Crop rotation inputs use InVeKoS + remote sensing | *"Crop rotations of main crops were derived from InVekoS data, remote-sensing data (Schwieder et al., 2024); (Tetteh et al., 2024), and agricultural statistics"* | p. 566 | yes |

**Thünen Report 64** — Jacobs A, Flessa H, Don A, et al. (2018) *Landwirtschaftlich genutzte Böden in
Deutschland – Ergebnisse der Bodenzustandserhebung*. Thünen Rep 64, 316 p., DOI 10.3220/REP1542818391000.
Read from `https://d-nb.info/1172528241/34` (DNB archive). Licence statement: none found in text.

| # | Claim | Exact quote | Page | Read |
|---|---|---|---|---|
| A2.10 | National means 0–30 cm | *"Für Deutschland wurde ein mittlerer Corg-Vorrat im Oberboden (0-30 cm) von 61 t ha-1 (Ackernutzung) und 88 t ha-1 (Dauergrünlandnutzung) ermittelt … Es ist nicht bekannt, ob es sich dabei um einen Vorrat im Fließgleichgewicht handelt"* | p. 155 | yes |
| A2.11 | **Time-to-effect: accumulation after cropland → grassland takes > 100 years** | *"Die Umnutzung von Acker zu Dauergrünland führte zu sehr viel langsamer Anreicherung des Corg im Boden als der Verlust bei Grünlandumbruch (Poeplau et al. 2011). Eine Akkumulationszeit des Corg im Boden von mehr als 100 Jahren ist dabei in temperatem Klima anzunehmen"*; *"Bei Grünlandumbruch ist hingegen schon nach 20 Jahren ein neues Fließgleichgewicht erreicht"*; *"…der Aufbau und die Rückgewinnung sind langsame, langfristige Prozesse, die über 100 Jahre dauern können"* | pp. 191–192 | yes (the underlying Poeplau et al. 2011 meta-analysis **not read**) |
| A2.12 | Field evidence (Niedersachsen subset) | *"Poeplau et al. (2011) … konnten nach etwa 120 Jahren kein neues Fließgleichgewicht feststellen … Zudem hatte sich der Corg-Vorrat im Oberboden in dieser Zeitspanne in etwa verdoppelt."*; grassland sites that were cropland until 1990 had *"einen mit den Langzeitäckern identischen mittleren Corg-Vorrat (89 t ha-1)"* | p. 154 | yes |
| A2.13 | Sandy soils store less | Lower topsoil Corg in the *Bodenarten-Hauptgruppe "Sande"* than in *"Tone"* (Abb. 3-22, 0–10 cm) | pp. 124–125 | yes (figure values not extracted) |
| A2.14 | Brandenburg share of sample | *"In Brandenburg lagen 7,7 % der Beprobungspunkte"* (context: a soil class count) | line ref. ch. 3 | yes, context only |

**Decision-relevant reading of A.2.** The defensible German number is the inventory's implied
factor (0.80 t C/ha·a for 20 years ≈ 16 t C/ha, ±19 %), but it is a **national mean**, the
underlying 100 m maps are **not public**, and BZE-LW says the real process runs **> 100 years** with
grassland that was cropland until 1990 still at cropland level. A Brandenburg-specific grassland
stock was **not found** in any document read.

### A.3 Soil erosion — LBGR maps (DIN 19708 water, DIN 19706 wind)

| # | Claim | Exact quote / value | Where | Read |
|---|---|---|---|---|
| A3.1 | Products, resolution, coverage | Water (DIN 19708): *Bodenabtrag* R×K×S and R×K×S×L, t/ha/a, raster **5×5 m**; classes. Wind (DIN 19706): *Erosionsgefährdung* DIN class, raster **2×2 m**. Field-block hazard classes (vector) via Geobroker. *"Kulisse (für alle Produkte): Landwirtschaftliche Fläche in Brandenburg (inkl. Grünland)"* | LBGR, R. Müller, *Informations- und Datengrundlagen zur Erosionsgefährdung in Brandenburg*, 06.11.2024, slide "Produkte Bodenerosion des LBGR" — `https://mleuv.brandenburg.de/sixcms/media.php/9/Bodenschutz-Erosion-06112024-Vortrag-Mueller-LBGR.pdf` | yes |
| A3.2 | Water method: ABAG without C and P | *"C: Bodenbedeckung & -bearbeitung (entfällt)"*, *"P: Erosionsschutzmaßnahmen (entfällt)"*; R from RADKLIM (Fischer et al. 2019) extrapolated to 2021; K from LBGR humus/texture maps; S, L from 5 m DEM | same, slide "Methodik Wassererosion" | yes |
| A3.3 | Water classes R×K×S (DIN 19708) | <0.5 → 0 *keine bis gering*; 0.5–<2.5 → 1; 2.5–<5 → 2; 5–<7.5 → 3 *mittel*; 7.5–<15 → 4 *hoch*; 15–<27.5 → 5 *sehr hoch*; ≥27.5 → 6 *extrem hoch* | same, slide "Abtragswert und Gefährdungsklasse" | yes |
| A3.4 | Wind method | *"G = f(K, W, H, C)"*, classes 0 *keine* – 5 *sehr hoch*; W from DWD wind field; H from a digital object height model (Funk et al. 2023, Aeolian Research 62, 100878); *"C: Bewirtschaftungsmaßnahmen … (entfällt)"* | same, slide "Methodik Winderosion" | yes |
| A3.5 | Policy use | GLÖZ 5: field block K_Wind if *"> 50% der Gridpunkte im Feldblock"* in wind class 5; K_Wasser1/2 at mean R×K×S 15–<27.5 / ≥27.5 t/ha/a | same, slides "Gefährdung Feldblöcke" | yes |
| A3.6 | **Licence — wind dataset** | *"Die Daten können gemäß der „Datenlizenz Deutschland - Namensnennung - Version 2.0" … genutzt werden. Namensnennung: "LBGR", Beispiel: „© LBGR, dl-de/by-2-0, (Daten geändert)""*; *"Es gelten keine Zugriffsbeschränkungen"*; 2×2 m; record created 2023-09-11 | metadata *"Gefährdungsstufen Winderosion BB"*, `https://geoportal.brandenburg.de/gs-json/xml?fileid=01226dbf-390b-4789-be7b-99c5d982bb80` | yes |
| A3.7 | **Licence and download — WCS with all five coverages** | dl-de/by-2-0, attribution *"© Landesamt für Bergbau, Geologie und Rohstoffe Brandenburg (LBGR), dl-de/by-2-0"*; WCS `https://inspire.brandenburg.de/services/so_boerosion_wcs?` — GetCapabilities **fetched (HTTP 200)**, coverages `so_soillosswatererosion_rks`, `so_risklevelswatererosion_rks`, `so_soillosswatererosion_rksl`, `so_risklevelswatererosion_rksl`, `so_risklevelswinderosion` | metadata `…fileid=3bddcde7-4f52-4b64-be4b-3bb1ab10a3af` (WCS), `ed59b9cb-…` (WMS), `a0b4c95f-…` (water R×K×S INSPIRE dataset), `bd383864-…` (wind INSPIRE dataset) | yes |
| A3.8 | Field-block vector layer is open data | *"Nutzungsrechte uneingeschränkt (Open Data)"*, Stand 01.09.2022 | search summary only | **not read** |

**What erosion can and cannot say for this option.** The LBGR layers are **potential (natural)
hazard with the cover factor removed** — they show where bare cropland soil is exposed, not how
much soil a conversion saves. A per-cell *avoided soil loss* needs a C factor for arable vs.
permanent grassland (DIN 19708 / Schwertmann et al. 1990 tables) and, for wind, the DIN 19706
management term — **neither read**. Defensible now: show the hazard class (and R×K×S t/ha/a) of the
cell's agricultural land as context for `restore`, labelled *potenzielle Gefährdung ohne
Bodenbedeckung*; leave avoided loss as *noch nicht modelliert*.

### A.4 Field-level cropland/grassland data beyond CLC5 (note only; InVeKoS is another task)

| Dataset | What | Licence | Read |
|---|---|---|---|
| DLR *CropTypes — Crop Type Maps for Germany — Yearly, 10 m* | Sentinel-1/2, 2017–today, v2.1, release 2026-10-29 | *"License: CC-BY-4.0"* | product page `https://geoservice.dlr.de/web/maps/eoc:croptypes` read; data not fetched |
| DLR *GrassLands — Mowing Dynamics — Germany, 10 m* | first cut, mowing frequency, 2018–ongoing (Reinermann et al. 2022) — a possible *extensive vs. intensive* signal | *"License: CC BY 4.0"* | `…/eoc:gl:mowing` read; not fetched |
| LBGR field-block erosion classes (Geobroker) | per *Feldblock* | see A3.8 | not read |
| Feldblock geometry / InVeKoS | — | other research task | — |

---

## B. Forest conversion and first afforestation (*Waldumbau*, *Erstaufforstung*)

### B.1 Carbon

**IPCC 2019R Ch. 4 (Forest Land), Tables 4.7–4.12 — NOT READ** (host blocked, no mirror found).
A search summary says Table 4.9 (Updated) on p. 4.34 is *"Above-ground net biomass growth in natural
forests"* and Table 4.10 covers tropical/sub-tropical plantations only — **not read at source**.

Read instead, as a legal reproduction of the 2006 Tier 1 defaults:

| # | Claim | Value | Where | Read |
|---|---|---|---|---|
| B1.1 | Natural forest, > 30 % canopy, *Temperate continental forest*, Asia/Europe, C_VEG (above + below ground) | **≤ 20 y: 27 t C/ha; > 20 y: 87 t C/ha**; *Temperate oceanic forest* Europe 84 | Commission Decision 2010/335/EU, **Table 17** (OJ L 151, 17.6.2010) | yes |
| B1.2 | Forest plantations, *Temperate continental forest and mountain systems*, Asia/Europe | **coniferous ≤ 20 y: 7, > 20 y: 52; broadleaf ≤ 20 y: 4, > 20 y: 60 t C/ha**; root-to-shoot R 0,27 | same, **Table 18** | yes |
| B1.3 | Accounting convention: accumulation is credited at 20 years | *"in the case of carbon stock accumulation: the estimated carbon stock after 20 years or when the crop reaches maturity, whichever the earlier"* | same, Annex point 2(2) | yes |

**German inventory (NIR 2026)** — Tier 3, stock difference from the Bundeswaldinventur:

| # | Claim | Value / quote | Where | Read |
|---|---|---|---|---|
| B1.4 | **Afforestation biomass growth, national, all species** | EF above-ground / below-ground, t C/ha·a: 1990–2002 2.82/0.58; 2003–2007 1.42/0.21; 2008–2012 1.96/0.37; **2013–2024 2.67/0.55** (sum **3.22**) — *"without reference to previous uses"* | **Table 351**, p. 666 | yes |
| B1.5 | Why the periods differ | *"…different site conditions, different choice of tree types, planting or natural rejuvenation, different climatic conditions…"* | p. 666 | yes |
| B1.6 | Conversion period | *"It must be remembered that afforested areas remain in this land-use category for 20 years."*; prior-use biomass losses counted in the conversion year | p. 666 | yes |
| B1.7 | Uncertainty of afforestation biomass EF | RMSE of the emission factor 22.99 % (1987–2002 old Länder), 45.57 % (2002–2008), 23.48 % (2008–2012), 35.95 % (later period, as printed) | **Table 369**, p. 698 | yes |
| B1.8 | CRF comparison, Germany 2024, *Cropland converted to Forest Land* (column 4.A.2.1) | living biomass **2.620**, dead wood **0.1**, litter IE, mineral soils **1.161** t C/ha·a (2023: 3.290 / 0.09 / IE / 1.156) | **Tables 372, 373, 375**, pp. 704–705 | yes — **caveat**: the printed header labels both 4.A.2.1 and 4.A.2.2 as *"Cropland converted to Forest Land"*; the CRF code 4.A.2.1 is cropland, 4.A.2.2 grassland; confirm in the CRF tables |
| B1.9 | Forest remaining forest is currently a source | Total biomass EF 2018 −0.81 … 2022 −0.77, 2023 −0.53, **2024 −0.06 t C/ha** | **Table 350**, pp. 664–665 | yes |
| B1.10 | Forest mineral-soil stocks by substrate (BZE-Wald I → II, 0–30 cm) | substrate group 1 *"Soils from nutrient-poor sands"* 52.8 → **65.5 t/ha**, change 0.95 ± 0.12 t/ha·a; *"…lowland sandy soils exhibited the largest carbon stock increases"* | **Table 363**, p. 690; group names **Table 361**, p. 682 | yes — the mapping of Table 363 IDs to Table 361 names is assumed, not stated |

**Brandenburg forest facts (read):**

| # | Claim | Quote / value | Where | Read |
|---|---|---|---|---|
| B1.11 | Pine dominance and trend | *"In Brandenburg ist die Kiefer mit einem Waldflächenanteil von circa 69 Prozent weiterhin mit Abstand die dominierende Baumart, gefolgt von Eichen (circa 8 Prozent), Birken (circa 6 Prozent) und Buchen (circa 4 Prozent)"*; forest area 1 092 109 ha (2024, LFB); growing stock *"rund 296 Kubikmeter je Hektar"* | MLEUV, *Bericht zur Lage der Forstwirtschaft 2022 bis 2024*, p. 3 (and p. 2) — `https://mleuv.brandenburg.de/sixcms/media.php/9/Bericht-zur-Lage-FoWi-2022-2024.pdf` | yes |
| B1.12 | **Actual Waldumbau pace (funded, private + communal)** | *"umgebaute Waldfläche in Hektar"* **518 (2022), 902 (2023), 997 (2024)**, under EU-MLUK-Forst-RL Maßnahmenbereich I (*"Umbau von Reinbeständen (vorwiegend der noch vorherrschenden Kiefernbestände) in stabile Laub- und Mischbestände"*) | same report, p. 15 | yes |
| B1.13 | Waldumbau potential and historic pace | *"…ist für die nächsten 20 bis 30 Jahre von einem Waldumbaupotenzial in Höhe von 5.000 Hektar pro Jahr auszugehen."*; *"Derzeit werden zirka 2.000 Hektar pro Jahr, davon 1.500 Hektar im Landeswald, aktiv umgebaut."*; *"Im Zeitraum von 1990 bis 2017 wurden in Brandenburg 84.000 Hektar Kiefernwälder mit Laubbäumen angereichert."* | MLUK flyer *Waldumbau in Brandenburg*, `https://mleuv.brandenburg.de/sixcms/media.php/9/fb_waldumbau2018.pdf` (publisher line not extracted; year from filename) | yes |
| B1.14 | Regeneration composition (BWI 2022) | *"Kiefer nur noch mit 21 %"* in the regeneration layer; *"oberirdische C-Vorräte 2012−2022 leicht angestiegen"*; *Holzvorrat* 296 m³/ha (+16) | LFB/LFE press slides 14.10.2024, `https://forst.brandenburg.de/sixcms/media.php/9/BWI_Pr%C3%A4sentation_f%C3%BCr_Pressemappe.pdf`, slides 11, 17 | yes |
| B1.15 | Waldvision 2050 targets (pure conifer 66 % → 5 %, mixed 21 % → 83 %) | — | search summary of a waldwissen.net article | **not read** |
| B1.16 | **Carbon per ha by tree species (pine vs. mixed/broadleaf), Brandenburg** | — | BWI-2022 *Ergebnisdatenbank* (`https://bwi.info/`, reachable but an interactive ASP.NET app) and Thünen brochure (blocked) | **not read — gap** |

**Decision-relevant reading of B.1.** For *Erstaufforstung* on cropland there is a defensible,
German, cited rate (NIR: biomass 3.22 t C/ha·a over the 20-year conversion period, RMSE 23–46 %;
mineral soil 1.16 t C/ha·a; dead wood 0.1), all **national means, all species**. For *Waldumbau*
(pine → mixed) **no source read gives a per-hectare carbon effect**; the conversion involves harvest
and underplanting, so even the sign over the first decades is not established by anything read.
It should be *noch nicht modelliert* on the climate dimension.

### B.2 Brandenburg forest data — open datasets found

All metadata read at `https://geoportal.brandenburg.de/gs-json/xml?fileid=<id>`; all state
**"Datenlizenz Deutschland Namensnennung 2.0"**, *"Quellenvermerk: Landesbetrieb Forst Brandenburg"*,
*"Es gelten keine Zugriffsbeschränkungen"*.

| Dataset (record id) | Content | Access | Note |
|---|---|---|---|
| *Forstgrunddaten des Landes Brandenburg: Waldflächen* (`C071BF46-BA79-444F-82DC-683104DCDCD9`) | *"Waldflächen nach §2 LWaldG sowie die sonstigen Betriebsflächen"*, 1:5 000 | GML download `https://www.brandenburg-forst.de/inspire/dls/ifgk_wld/ifgk_wld_25833.gml` (listed, **not fetched**) | forest extent, no species |
| *Forstgrundkarte des Landes Brandenburg (WMS)* (`f6beafce-afe7-4c98-9d4b-5c498203c07b`) | Holzboden / Nichtholzboden / nicht eingerichtete Flächen, 1:5 000 | WMS `https://www.brandenburg-forst.de/ogc/fgk?` | display only |
| *Forstliche Standortskarte des Landes Brandenburg (WMS)* (`d45f2ae0-dd18-403f-bf56-bd4653c5b1be`) | *Standortsdaten* (site classes) | WMS `https://www.brandenburg-forst.de/ogc/stok?` | no download listed — site class could stratify growth; not checked |
| Waldfunktionen (e.g. `E2E9694D-…` *WF 7300 Arboretum*) | per function code (3100, 3200, … 9300 per search summary) | LFB geoportal download, WMS `…/ogc/wfk_…` | categories, not values; the LFB *Kartieranleitung* says no legal effect (search summary, not read) |
| *Waldbedeckung im Land Brandenburg (WMS, Inspire)* (`32A64A24-7EC7-475C-A6AB-C5C44A8B185F`) | *"Waldflächen nach §2 LWaldG"* | WMS | — |
| **Stand-level tree species / Bestandestypen (Datenspeicher Wald)** | — | **no open dataset found** | gap |
| DLR *Tree Species — Sentinel-1/2 — Germany, 2022* | dominant species, 10 m, 2021–2023, COG | *"License: CC BY 4.0"*; Wegler et al. 2025, IJRS, doi 10.1080/01431161.2025.2530236 — product page `https://geoservice.dlr.de/web/maps/eoc:tcde:2022` read | the only open, licensed species map found; not fetched; accuracy not read |
| DLR *Forest Canopy Cover Loss (FCCL) — Germany — Monthly, 10 m* | 09/2017–10/2025 | *"License: CC BY 4.0"* — `…/eoc:fcclde` read | context for disturbance |
| Thünen *Dominant Tree Species for Germany (2017/2018)* (Blickensdörfer et al. 2024) | — | atlas.thuenen.de 503 | licence **not read** |

### B.3 Time-to-effect

| # | Claim | Quote | Where | Read |
|---|---|---|---|---|
| B3.1 | Tier 1 dead organic matter builds linearly over 20 years — and that is too short for dead wood | *"DOM carbon gains on land converted to forest occur linearly, starting from zero, over a transition period (default assumption is 20 years). This default period may be appropriate for litter carbon stocks, but in temperate and boreal regions it is probably too short for dead wood carbon stocks."* | IPCC 2019R Ch. 2 §2.3.2.2, p. 2.25 | yes (mirror) |
| B3.2 | Inventory convention: 20-year conversion category for afforestation | see B1.6 | NIR 2026 p. 666 | yes |
| B3.3 | Stock difference between young and older stands (proxy for time) | Tier 1 plantation conifer ≤ 20 y 7 vs. > 20 y 52 t C/ha; natural temperate continental ≤ 20 y 27 vs. > 20 y 87 | EU 2010/335 Tables 17, 18 | yes |
| B3.4 | Habitat / biodiversity gain timescale (e.g. old-growth features, dead-wood quality) | Brandenburg report notes dead wood at 17 m³/ha vs. Waldvision target 25 m³/ha and *"die Qualität des Totholzes oft noch unzureichend, da das Holz zu dünn"* | Lage-Bericht 2022–2024, p. 3 | yes — but **no source read quantifies years-to-habitat** |
| B3.5 | Age structure | *"Es gibt einen historisch bedingten Überhang bei Beständen zwischen 41 und 80 Jahren"* | same, p. 3 | yes |

---

## C. What can be quantified per 100 m cell, defensibly — and what stays *noch nicht modelliert*

### Option A — Acker → extensives Dauergrünland (CLC 211 cells, mineral soil; peat cells stay with `peat-climate-ipcc2013-v1`)

| Dimension | Quantifiable now | Basis | Stays *noch nicht modelliert* |
|---|---|---|---|
| Climate — SOC | **Yes, as a range, with a method choice to confirm**: (a) German inventory implied factor **0.80 t C/ha·a for 20 a (±19 %)**, national (NIR T395); and/or (b) IPCC Tier 1 C2 with soil class from a soil map (HAC 0.49 / SAN 0.15 t C/ha·a; C1 alternative up to 0.77). Tier 1 SAN conflicts with BB measured cropland stock (44 vs. 10 t C/ha) | A1.5, A1.7, A1.11, A2.1, A2.5 | Brandenburg-specific grassland stock; per-cell stock maps (not public); the > 100-year accumulation beyond the 20-year convention (show as text, A2.11) |
| Climate — N₂O/fertiliser, biomass | biomass 0.048 t C/ha·a first year only (negligible) | A2.5 | fertiliser/N₂O change from extensification — no method read |
| Soil and water — erosion | **Context only**: LBGR wind class (2 m) and water R×K×S (5 m) aggregated to cell, dl-de/by-2-0 | A3.1–A3.7 | avoided soil loss (needs C factors not read) |
| Soil and water — water balance | — | — | grassland vs. cropland percolation (consistent with D7: restore water not modelled) |
| Nature capital | Biotopkataster categories as today (D5) | — | habitat gain of extensive grassland |
| Land use | the cropland area converted (ha) is a fact of the scenario | CLC5 | food production foregone — no method read |

### Option B — Erstaufforstung (CLC 211/231 cells) and Waldumbau (CLC 312/313 pine cells)

| Dimension | Erstaufforstung | Waldumbau |
|---|---|---|
| Climate | **Yes, national rates**: biomass 3.22 t C/ha·a (NIR T351, 2013–2024; RMSE ~23–46 %, T369), mineral soil 1.16, dead wood 0.1 t C/ha·a (T372–375, 2024), for the 20-year conversion period; Tier 1 stock reference 7→52 t C/ha (conifer plantation) / 4→60 (broadleaf) from EU 2010/335 T18 | **noch nicht modelliert** — no per-ha carbon effect of pine → mixed read; BWI species carbon not read |
| Soil and water | — (forest water use on sands not researched) | — |
| Nature capital | categories (Biotopkataster; Waldfunktionen as categories) | same |
| Land use | area leaving agriculture | — |
| Time-to-effect | show the 20-year convention and B3.1's caveat; habitat timescale *noch nicht modelliert* | same |

Species/site data: forest extent (LFB GML, dl-de/by-2-0) and site classes (WMS only) are open;
per-stand species are not; DLR Tree Species 2022 (10 m, CC BY 4.0) could identify pine cells.

---

## D. Open questions

**Blocking (a public number would be wrong or indefensible without them)**

1. **Method choice for SOC** (scoring gate, `CLAUDE.md` §3): IPCC Tier 1 (internationally citable,
   but SAN default contradicts Brandenburg's measured stocks) vs. the German inventory's implied
   factor (national, 100 m maps not public) vs. showing both as a range (as D9 did for peat).
2. **IPCC climate zone for Brandenburg**: read Annex 3A.5 (Fig. 3A.5.2 thresholds, the 2019R
   corrigendum on Fig. 3A.5.1) at source; decide whether 1991–2020 DWD normals or the IPCC map
   govern; Brandenburg is ~0.3 °C below the C/W temperate boundary and recent years are above it.
3. **IPCC soil class per cell**: which soil map (LBGR BÜK300? BÜK200?) and which crosswalk to
   HAC / SAN / POD / WET (Table 2.3 footnotes; IPCC 2006 pp. 3.40–3.41 decision tree **not read**).
   The SAN definition (> 70 % sand, < 8 % clay) needs texture, not soil type.
4. **IPCC 2019R Ch. 4 Tier 1 forest growth (Tables 4.9–4.12)** — not read; needed if sela wants an
   IPCC (not NIR) forest number.
5. **Waldumbau carbon**: is there any citable per-hectare effect of pine → mixed (BWI-2022
   *Ergebnisdatenbank*, Thünen)? Until then climate = *noch nicht modelliert*.

**Non-blocking (proceed under a stated assumption)**

6. Licence of the BZE-LW core dataset (openagrar blocked) and of Thünen Report 64.
7. Brandenburg-specific grassland mineral-soil stock (BZE-LW by Land) — not found.
8. NIR Tables 372–376 header duplication (4.A.2.1 vs 4.A.2.2) — confirm in CRF tables.
9. Mapping of NIR Table 363 substrate IDs to Table 361 names.
10. C factors for avoided erosion (DIN 19708 Beiblatt / Schwertmann 1990; DIN 19706) — not read.
11. Field-block erosion vector layer licence (Geobroker) — only a search summary.
12. Accuracy and class list of DLR Tree Species 2022 and CropTypes v2.1 — product pages read, papers not.
13. Habitat time-to-effect for new grassland and new forest — no source read.
14. Poeplau et al. 2011 (GCB) — the primary source for > 100-year accumulation, read only via
    Thünen Report 64.

**Risks to name in any plan:** a polished SOC number that silently depends on a climate-zone call at
a threshold; Tier 1 defaults that contradict national measurements; national means presented per
cell; afforestation shown as a pure gain while forest-remaining-forest in Germany is currently a net
source (NIR T350); afforestation on dry sands affecting percolation (not researched); any wording
implying sela predicts approval of *Erstaufforstung* (whether and how it needs approval under the
LWaldG was not researched here).
