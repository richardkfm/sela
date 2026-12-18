# Source research — `restore` options for Brandenburg: peat rewetting, floodplain and river restoration

Researched 2026-12-06 for sela (`docs/domain/scoring-criteria.md` §4, `docs/data/sources.md` §2.9–2.11).
No repository file was changed. Downloads are in
a session working folder (downloads were not committed; re-fetch from the URLs below) (PDFs, extracted `.txt`, and `dl/` for datasets).

**Conventions.** "Read at source: yes" means the quote below was read in the downloaded document itself, at the page
given. Page numbers are the **printed** page unless marked "PDF p.". Licences are stated only where read; otherwise
marked. Every number in this file is a quote from a source, not a sela value.

**Blocked or unreachable hosts (2026-12-06).**

| Host | What happened | Workaround |
|---|---|---|
| `www.ipcc-nggip.iges.or.jp` | HTTP 403, Cloudflare "Just a moment…" challenge | Entire report at `https://www.ipcc.ch/site/assets/uploads/2018/03/Wetlands_Supplement_Entire_Report.pdf` (HTTP 200, 8 043 535 bytes) |
| `lirias.kuleuven.be` | curl: connection reset | Fetched through WebFetch, which returned the PDF |
| `www.sciencedirect.com` | HTTP 403 | Repository copies (see rows) |
| `epub.ub.uni-greifswald.de` | Anubis bot check | `pubdata.leuphana.de` copy |
| `inspire-geoportal.ec.europa.eu` | proxy 502 "connect_unreachable" | none; BfN floodplain metadata not read |
| `gdk.gdi-de.org` | empty reply | none |
| `metaver.de` CSW | HTTP 429 (three attempts) | none; Brandenburg catalogue not searched |
| `mires-and-peat.net` | DNS not resolved | NERC (`nora.nerc.ac.uk`) and Scholastica copies |
| `link.springer.com` (Couwenberg et al. 2011, *Hydrobiologia*) | Paywall HTML | **not read**; described through Joosten et al. 2015 |

---

## A. Peat rewetting (*Moorwiedervernässung*) — extending what exists

### A1. Time-to-effect after rewetting

| # | Claim | Exact quote | Page | URL | Read at source | Licence |
|---|---|---|---|---|---|---|
| A1.1 | IPCC Tier 1 assumes **no transition**: rewetted soils behave like undrained ones at once | *"Given the limitations in the available scientific literature, the Tier 1 basic methodology assumes that there is no transient period and that rewetted organic soils immediately behave like undrained/natural organic soils in terms of CO2 flux dynamics."* | Ch. 3, p. 3.13 | ipcc.ch Entire Report (above) | yes | © IPCC 2014 (citation, not data) |
| A1.2 | The sink can take years to decades; a site can stay a CO₂ source at first | *"However, during the first years after rewetting a site can remain a CO 2 source (Petrone et al., 2003; Waddington et al., 2010); upon restoration the ecosystem sink can temporarily be significantly larger (Soini et al., 2010,Wilson et al., 2013). The time needed for the recovery of the sink function may vary from years to several decades (Tuittila et al., 1999, Samaritani et al., 2011) depending on restoration methods and pre-rewetting and climate conditions."* | Ch. 3, p. 3.5 | same | yes | same |
| A1.3 | CH₄ is comparable to undrained sites "after the first years"; N₂O falls quickly | *"CH4 emissions from rewetted sites are generally comparable to undrained sites after the first years following rewetting as shown later in this chapter. In temperate regions N2O emissions are found to rapidly decrease close to zero after rewetting (Augustin & Merbach, 1998; Wilson et al., 2013)."* | Ch. 3, p. 3.5 | same | yes | same |
| A1.4 | Data cover ≤ 10 years; no clear temporal pattern | *"Available datasets from rewetted organic soils generally cover a period of 10 years or less after rewetting; for this reason it is difficult to identify clear temporal patterns in CO2 fluxes."* | Ch. 3, p. 3.9 | same | yes | same |
| A1.5 | CH₄ trend over time is unclear and may go either way | *"The number of long-term rewetting studies is limited and changes in CH4 flux over time remain unclear. Research on restored cutover peatlands in Canada indicates a steady increase in CH4 emissions in the years immediately after rewetting … In contrast, rewetting of intensively used grassland on fen peat suggests that CH4 emissions may decline over time as litter inundated during rewetting activities is rapidly decomposed in the first few years (Limpens et al. 2008)."* | Ch. 3, p. 3.17 | same | yes | same |
| A1.6 | DOC: an initial pulse, then return to natural levels | *"… this reversal is likely to occur after an initial pulse of DOC associated with disturbance during the rewetting process, depending on the techniques used."* | Ch. 3 Annex, p. 3.28 | same | yes | same |
| A1.7 | IPCC gives no transition period between land-use categories for rewetting | *"In particular, no recommendation is provided in relation to transition periods between land-use categories; countries can apply the existing transition period of appropriate land-use categories to rewetted organic soils."* | Ch. 3, p. 3.6 | same | yes | same |
| A1.8 | Do **not** borrow the 20-year default: it is for drainage (Ch. 2), not rewetting | *"Unless other country-specific evidence is available, the default length of 20 years can be used for the transition phase."* (context: Tier 2 CO₂ after land conversion on **drained** organic soils) | Ch. 2, p. 2.45 | same | yes | same |
| A1.9 | Wilson et al. 2016 (basis of the IPCC rewetted factors) states the same no-transient assumption | *"Given the limitations in the available scientific literature, our derived emission factors assume that there is no transient period and that rewetted organic soils immediately behave like undrained organic soils in terms of GHG dynamics."* Abstract: factors *"could in turn be disaggregated by factors such as vegetation composition, water table level, time since rewetting and previous land use history."* | p. 14; p. 1 | `https://nora.nerc.ac.uk/id/eprint/514571/1/N514571JA.pdf` (Mires and Peat 17:04, DOI 10.19189/MaP.2016.OMB.222) | yes | CC BY per OpenAlex metadata — **not read at source** |
| A1.10 | German inventory method (Tiemeyer et al. 2020): rewetting not tracked; wet = zero; rewetted EF assumes complete rewetting, no time term | *"Rewetting is currently not considered in the German inventory due to a lack of national time series of drainage status, but here we provide emission factors for future use."* (p. 2). *"As long as undrained and rewetted soils cannot be distinguished, emissions from wet organic soils are assumed to be zero."* (p. 5). *"In line with the Wetlands Supplement (IPCC, 2014) and Wilson et al. (2016), undrained and rewetted peatlands were not distinguished for the derivation of EFs."* (p. 5). *"Emission factors for organic soils that were completely rewetted to near-natural hydrological conditions (as assumed by both the IPCC default values and our EF for rewetted organic soils …)"* (p. 11) | pp. 2, 5, 11 | Ecol. Indic. 109 (2020) 105838; copy via `https://lirias.kuleuven.be/retrieve/551306` | yes | **CC BY-NC-ND** (*"open access article under the CC BY-NC-ND license"*, p. 1) |
| A1.11 | Greifswald / MoorFutures standard: ≥ 30-year crediting period **because** of transient dynamics | *"The project crediting period of MoorFutures projects is 30-100 years. A minimum of 30 years is required to cover possible transient dynamics (methane spike, colonisation of new species)."* | p. 35, Table 3 | Joosten et al. 2015, BfN-Skripten 407, `https://bfn.bsz-bw.de/files/362/Skript_407.pdf` | yes | © BfN; *"Reprint, as well as in extracts, only with permission"* (imprint) |
| A1.12 | GEST practice: a CH₄ spike is a **project assumption**, not a general rule | *"For the 5+ sites, a methane emission increase of 10 t CO2e ha-1 y-1 is assumed for the first three years following rewetting."* (Kieve Polder, Mecklenburg-Vorpommern) | p. 40 | same | yes | same |
| A1.13 | GEST monitoring timeline | *"Vegetation mapping to determine the area fractions of different GESTs is carried out over the entire project period, namely before rewetting, in the third year after rewetting, and then every ten years."* | p. 36, Table 3 | same | yes | same |
| A1.14 | Five years after rewetting, the GEST estimate was close to the project scenario | *"emissions decreased from 1,306 t CO2e in the baseline scenario to 532 t CO2e in the project scenario, whereas 5 years after rewetting they were assessed to be 543 t CO2e per year."* (54.5 ha site) | p. 1 (abstract) | Tanneberger et al. 2024, Ecol. Indic. 163, 112048; `https://pubdata.leuphana.de/bitstreams/7b4b0aef-f1f0-43cd-9e7d-44c251da0e4a/download` | yes | **CC BY 4.0** (p. 1) |
| A1.15 | Radiative-forcing view (Greifswald/Rostock): benefits are immediate relative to status quo; modelled with IPCC factors as sustained fluxes | *"Rewetting of drained peatlands instantly leads to climatic benefits compared with keeping the status quo (Fig. 1)."* (p. 2). *"We applied all emission factors as sustained fluxes."* (p. 4). *"individual studies have discussed the presence of a CH4 peak for the first years after rewetting7,8. Although this is likely not a global phenomenon23 …"* (p. 4) | pp. 2, 4 | Günther et al. 2020, Nat. Commun. 11:1644, `https://www.nature.com/articles/s41467-020-15499-z.pdf` | yes | **CC BY 4.0** |

**Reading for sela.** No established source gives a defensible year-by-year GHG trajectory after rewetting for a
Brandenburg fen. IPCC, Wilson 2016 and Tiemeyer 2020 all assume an immediate steady state *by construction* and say
so. The Greifswald practice (MoorFutures) handles the transition by a project-specific assumption and by monitoring.
This supports keeping time-to-effect **not modelled**, and allows a stronger, cited caveat on screen (A1.1, A1.2,
A1.4). A citable qualitative statement exists; a citable number does not.

### A2. Water effects of rewetting — is there a per-ha method?

| # | Claim | Exact quote | Page | URL | Read at source | Licence |
|---|---|---|---|---|---|---|
| A2.1 | MoorFutures 2.0 water services are quantified **per project** by modelling, not by per-ha defaults | Table 7: flood prevention *"Modelling of the retention volume (m3) – as a standard procedure if entry data are available, or else as a premium procedure"*; groundwater *"Modelling of the total available amount of water (m3) and the water table (cm above/below surface)"* | p. 44 | BfN-Skripten 407 | yes | © BfN, reprint with permission |
| A2.2 | Flood retention needs DEM + historic flood heights; effect depends on downstream | *"Standard approach: Flood mitigation is quantified as the retention volume of the rewetted area, which is derived from available elevation models and historic data on flood heights (unit: absolute retention volume m3)."* | p. 53, Table 14 | same | yes | same |
| A2.3 | A saturated peatland may store little extra flood water | *"After rewetting the peat should ideally be permanently saturated with water. Consequently, the peatland could not store any additional water in case of flooding (unless the peat is very loose and elastic) and, in this sense, its value for flood mitigation is limited."* | p. 52 | same | yes | same |
| A2.4 | Groundwater effect needs a site geo-hydraulic model | *"a detailed assessment requires investigation of the stratigraphy of all involved aquifers and of the peatland itself, as well as (ideally) a long time series of groundwater data with fine spatial resolution. Then, this information is fed into a geo-hydraulic model, which can predict the effects of rewetting."* | p. 59 | same | yes | same |
| A2.5 | The 2024 MoorFutures paper **drops** flood control because it depends on catchment position | *"Other services, e. g. flood control, largely depend on the position of a peatland in the catchment and are therefore not considered."* | p. 2 | Tanneberger et al. 2024 | yes | CC BY 4.0 |
| A2.6 | The one per-ha default that exists is for **water quality** (N release by vegetation type, NEST), derived for Mecklenburg-Vorpommern | *"For Mecklenburg-Western Pomerania the default values presented in Table 9 and Appendix 2 are assumed to be valid for a first assessment."* Table 9 *"Examples of default values for N release (following SCHEFFER 1994)"*: Ryegrass meadow −50 cm → 20 kg N ha⁻¹ y⁻¹; Periodically flooded grassland −20 → 15; Moist meadow −10 → 10; Alder carr −10 → 10; Tall reed −5 → 5 | p. 47 | BfN-Skripten 407 | yes | © BfN, reprint with permission — the table itself is from Scheffer 1994 (**not read**) |
| A2.7 | Rewetting can also **release** P; risk must be assessed per site | *"Both drained and rewetted peatlands are a source of phosphorous."* | p. 45 | same | yes | same |
| A2.8 | Moorschutzprogramm Brandenburg: water effects are stated **qualitatively** only | *"(1) Die Verdunstung in Mooren steigt mit abnehmendem Grundwasserflurabstand. Die höhere Verdunstung nasser Moore übersteigt jedoch nicht das zusätzliche Wasserdargebot aus dem Wasserrückhalt. … Zudem wird die Grundwasserneubildung begünstigt."* A text search for m³, mm/a, Liter, Kubikmeter found no per-ha water quantity | p. 21 | `https://mluk.brandenburg.de/sixcms/media.php/9/Moorschutzprogramm-Brandenburg.pdf` (MLUK; cabinet decision 14 March 2023 per search result, **not read at source**) | yes (quote) | none stated read |
| A2.9 | The Brandenburg emission ranges by water level come from GEST 2.0 and must be determined per measure | Tabelle 1, *"Kategorien der Moorentwässerungsintensität … (in Anlehnung an Greifswald Moor Centrum, 2021)"*: *moorerhaltend* "15 und weniger" cm → "0-5" t CO₂-Äq./ha/a; *schwach moorzehrend* "15 - 40" → "5-20"; *stark moorzehrend* "40 und mehr" → "20-50". Footnote: *"Bei den Emissionsspannen handelt es sich um Schätzungen, die sich aus dem GEST 2.0 Modell GMC 2018 und damit aus der Bewirtung der Fläche ergeben. Die abgeschätzten THG-Emissionen einer Maßnahme müssen individuell ermittelt werden."* | p. 4 | same | yes | none stated read |
| A2.10 | Nationale Moorschutzstrategie: qualitative; calls for catchment-wide concepts | *"Moore haben eine ausgleichende Wirkung auf den Landschaftswasserhaushalt."* (p. 19) … *"den Wasserrückhalt auf der gesamten Fläche zu verbessern und übergreifende Konzepte für den Landschaftswasserhaushalt zu erarbeiten, die hydrologische Einheiten vollständig einbeziehen."* (p. 20). No per-ha quantity found in Ch. 1.4 | pp. 19–20 | `https://www.bmuv.de/fileadmin/Daten_BMU/Pools/Broschueren/nationale_moorschutzstrategie_bf.pdf` (*Kabinettsbeschluss vom 9. November 2022*) | yes | none stated read |

**Reading for sela.** **Nothing defensible per hectare for water quantity** (retention, recharge, percolation)
after rewetting was found in any established source. Both the Greifswald method and the Brandenburg programme say
the effect has to be modelled per site and per catchment. This supports D7 (`water-arcegmo-v2`, restore = not
modelled). Note that the Brandenburg programme asserts that rewetting *favours* groundwater recharge (A2.8), while
the withdrawn v1 artefact also showed higher percolation; neither is a method, and the direction must stay unstated.
The only per-ha water-related default found is **N release by vegetation type (NEST)** — derived for
Mecklenburg-Vorpommern, from a 1994 source not read, and under a reprint-with-permission copyright.

### A3. Habitat effect — which biotopes develop after rewetting

| # | Claim | Exact quote | Page | URL | Read at source | Licence |
|---|---|---|---|---|---|---|
| A3.1 | Eutrophic rewetted fens in NE Germany: open water/*Typha* → tall reeds → only later sedges | *"Inundated fens initially exhibit stretches of open water with low cover of Typha angustifolia or T. latifolia (Figure 17). They later develop into tall reeds of Phragmites australis, Glyceria maxima and G. fluitans, and only after a longer period of time sedges become established (Carex spp.; SCHULZ 2005, TIMMERMANN et al. 2006, STEFFENHAGEN et al. 2008). A slow and controlled rewetting such as that carried out in the Randow-Rustow Polder, more quickly leads to less nutrient rich conditions (within 4-8 years)."* | pp. 72–73 | BfN-Skripten 407 | yes | © BfN, reprint with permission |
| A3.2 | Fauna responds quickly (birds, amphibians, beetles); butterflies slowly | *"A slow, 'controlled' rewetting leads to the occurrence of numerous species listed in Annex I of the Birds Directive (Figure 18) within just a short number of years."* (p. 73). Beetles *"already reacted to changes within the first year, and spiders (Arachnida) in the third year"*; *"eight years after rewetting in Randow-Rustow Polder, VEGELIN et al. (2009) observed only six ubiquitous species of butterflies"* (p. 75) | pp. 73, 75 | same | yes | same |
| A3.3 | Rewetting can **lose** values (resting birds on drained fen grassland) | *"Such areas lose their capacity as resting areas after they are rewetted."* (Randow-Welse-Bruch, SPA for Golden Plover) | p. 75 | same | yes | same |
| A3.4 | Biodiversity standard approach (BEST) uses the Land's impact-regulation biotope values; example values for MV/NRW | *"Standard approach: Estimation using the BEST approach (Biodiversity Evaluation Site Type), which employs regionally accepted methods of impact regulation or other biotope assessment procedures (unit: biotope value)."* (p. 75). Table 24 (MV, LUNG 1999): *"9.3.1 High intensity grassland on peat 0*"*, *"9.1 Moist and wet grassland 2"*, *"6.1 Tall sedges 2"*, *"6.2 Reeds 2"*, *"7.3 Near-natural base rich and calcareous transition mire 4"* | pp. 75, 77 | same | yes | same |
| A3.5 | Brandenburg-specific mire biodiversity scale (0–15 points) exists | *"Hammerich et al. (2022) developed an indicator-based tool to assess mire-specific biodiversity in Brandenburg (Northeast Germany). By assessing the species, biocoenosis and ecosystem level of mire-specific biodiversity with 5 points each, an overall evaluation ranging from 0 (no mire-specific biodiversity) to 15 points (very high mire-specific biodiversity) is reached (Annex D)."* | p. 4 | Tanneberger et al. 2024 | yes | CC BY 4.0 |
| A3.6 | …and it lagged five years after rewetting | *"In the verification 5 years after rewetting, the mire-specific biodiversity had increased by 4 points compared to the baseline scenario, resulting in 7 out of 15 points, which is, however, still low."* (baseline 3, project scenario 11) | p. 5 | same | yes | same |
| A3.7 | Pan-European evidence: rewetted fens become **novel** tall-graminoid systems, with no trend back for ≥ 3 decades | Abstract: *"rewetting of drained fen peatlands induces the establishment of tall, graminoid wetland plants (helophytisation) and long-lasting differences to pre-drainage biodiversity (vegetation), ecosystem functioning (geochemistry, hydrology), and land cover characteristics"* (p. 1). *"No general trend towards natural conditions up to three decades after rewetting."* … *"restoration success is either reached promptly after rewetting or not at all within the observed three decades covered by our data."* (p. 3) | pp. 1, 3 | Kreyling et al. 2021, Nat. Commun. 12:5693, `https://www.nature.com/articles/s41467-021-25619-y.pdf` | yes | **CC BY 4.0** (*"Open Access This article is licensed under a Creative Commons Attribution 4.0 International License"*, p. 8) |
| A3.8 | Brandenburg: where peat is kept or grows today, it is mostly reeds, sedge fens, wet alder carr | *"Der überwiegende Teil der oben genannten Moorflächen, auf denen Torfwachstum oder -erhalt stattfindet, ist mit Rieden, Röhrichten oder Brachen aus Seggen oder Schilf bzw. mit nassen Erlen-Bruchwäldern bewachsen."* | p. 6 | Moorschutzprogramm Brandenburg | yes | none stated read |
| A3.9 | Brandenburg FFH priority concept names mire LRTs and *prioritäre Entwicklungsflächen* | *"… wurden prioritäre Entwicklungsflächen benannt, die vorrangig zu Lebensraumtypen entwickelt werden sollen. In diesen Konzepten sind auch die Moor-Lebensraumtypen 7140 … 7150 … 7210 … 7230 … 91D0 Moorwälder vertreten."* | p. 18 | same | yes | dataset not found |
| A3.10 | Hammerich et al. 2022 (the scale itself) | Summary: *"Based on data from 30 study sites, we developed scales for rating mire-specific biodiversity in six categories."* | p. 1 | Mires and Peat 28 (2022) 32, DOI 10.19189/MaP.2021.SJ.StA.2205; `https://mires-and-peat.scholasticahq.com/article/128821.pdf` | yes (summary only) | **not found in the PDF text** |

**Reading for sela.** An established, citable statement of *which* biotope types follow rewetting of eutrophic fens
in NE Germany exists (A3.1, A3.7): open water / *Typha* → tall reed (*Phragmites*, *Glyceria*) → sedges only later;
long-lasting "novel" tall-graminoid systems. It is a qualitative succession, site-dependent (nutrient status,
inundation depth, speed of rewetting), and time-dependent (A3.6). The link to a habitat value scale has two
candidates: the Land's *Eingriffsregelung* biotope values (BEST standard approach) and the Brandenburg
Hammerich scale (needs field data on species, not derivable per cell).

### A4. Brandenburg datasets for rewetting potential or priority

All four datasets below sit under `https://data.geobasis-bb.de/geofachdaten/`, whose directory banner (read
2026-12-06) says: *"Diese Daten stehen unter der Datenlizenz Deutschland Namensnennung 2.0 , Bereitsteller:
GeoBasis-DE / LGB."* This also closes the open item in `docs/data/sources.md` §2.10 ("licence line on the
download directory page itself was not read").

| Dataset | File (listing date, size) | What it is | Licence (read in the dataset documentation) | Fit for "rewetting potential" |
|---|---|---|---|---|
| **Moorböden mit besonderer Funktionsausprägung aus Sicht des Bodenschutzes** (LfU W15) | `Boden/moor_bfap.zip` (2023-02-14, 49M; sha256 prefix `823b89f39b32dcc7`) | 86 037 areas, 84 879 profile points, plus 34 559 + 58 345 *nicht bewertete* Moor-/Moorfolgeböden. Classes: *Naturnähe* 1 *naturnah* … 5 *vollständig überprägt*; *Archivfunktion* 1–5; *C-Speicher* 1 *"extrem hoch (>2000 t/ha)"* … 5 *"Gering bis mittel (<250 T/ha)"*; *Schutzwürdigkeit* 1–3; humosity `zgo_akt`/`zgm_akt` (current degradation). *"fachlicher Stand der Daten: 18.03.2022"* | *"Datenlizenz – Deutschland Namensnennung Version 2.0"*; *"Präsentation mit Erlaubnisvermerk Quelle: „Daten des Landesamtes für Umwelt" oder „Daten LfU BB" sowie Stand der Daten"* | Partial. Doc: *"Die bewerteten Daten können Hinweise auf Suchräume für Erhaltungs- und Entwicklungsmaßnahmen liefern."* A protection-worthiness rating, **not** a rewetting priority. Also: *"es sich nur um eine Teilmenge der referenzierten Moorbodenkarte handelt."* |
| **Sensible Moore in Brandenburg / Stand 2008** (LfU, Dr. L. Landgraf) | `Wasser/Wasserhaushalt/sensible_moore.zip` (2020-02-24, 1.8M) | 601 points + 557 catchment polygons (DBF counts); doc: *"Insgesamt wurden 585 Moore für die Bewertung berücksichtigt."* Field `KATEGORIE` = *"Handlungspriorität nach Moorschutzrahmenplan des NaturSchutzFonds Brandenburg"* (1a–3b); measure fields `ABZUGSGR`, `VERSICKGR`, `PUFFERZONE`, `WALDUMBAU` … Surveys *"überwiegend zwischen den Jahren 2003 und 2007"* | **Not stated in the documentation PDF**; only the directory banner (dl-de/by-2-0) | Yes for *nutrient-poor, sensitive* mires (Arm-/Zwischen-, Quell-, Hang-, Durchströmungsmoore) — **not** for drained agricultural fens. Old (2008) |
| LBGR *Moorbodenkarte* 2021 (already used, §2.9) | WFS | Moor thickness and substrate for 19xx/2013/2021; no degradation or rewetting-priority layer found in the service description | dl-de/by-2-0 | Only indirectly (thickness change 2013→2021) |
| *Gebietskulisse* for rewetting (MLUK/LfU) | **not found** | The Moorschutzprogramm says *"Experten müssen zunächst Kriterien für eine geeignete Flächenkulisse erarbeiten"* (p. 34) and that its area figures *"basieren auf der georeferenzierten Moorkarte (Stand 2013). Die Datenbasis ist im Zusammenhang mit der Umsetzung des Moorschutzprogrammes zu aktualisieren."* (p. 6). The national strategy: *"Die Bundesregierung setzt sich für die Erstellung von Gebietskulissen für den Moorschutz ein"* (p. 64) | — | **No published Brandenburg rewetting-priority dataset found.** MetaVer CSW was rate-limited, so the catalogue was not searched exhaustively |

Also present but not opened: `Wasser/Grundwasser/grundwasserflurabstand.zip` (depth to groundwater — relevant to
whether a site is wettable; documentation not read).

---

## B. Floodplain and river restoration (*Auen-* and *Gewässerrenaturierung*)

### B1. BfN *Auenzustandsbericht 2021* and the *Auenzustand* data

| # | Claim | Exact quote | Page | URL | Read at source | Licence |
|---|---|---|---|---|---|---|
| B1.1 | Spatial unit is a **1 km floodplain segment, left and right bank separately**, recent floodplain only | *"Die Bewertung des Auenzustands erfolgt jeweils für 1 km lange Abschnitte getrennt für die rechte und linke Seite der rezenten Auen."* | PDF p. 12 | AZB 2021, BMU/BfN; deposit copy `https://epflicht.ulb.uni-bonn.de/download/pdf/663268` | yes | not stated for data |
| B1.2 | Scope: 79 rivers, catchment > 1 000 km², no tidal reaches | *"… beziehen sich auf die Auen von 79 Flüssen mit einer Länge von 10.297 Flusskilometern und einer Gesamtfläche von 16.185 km² … Die Bearbeitungskulisse umfasst Flüsse mit einem Einzugsgebiet von mehr als 1.000 km² (ohne Tidebereiche)."* | PDF p. 4 | same | yes | — |
| B1.3 | Five classes; national shares | *"knapp 1 % der rezenten (überflutbaren) Flussauen sehr gering verändert (Auenzustandsklasse 1) sowie 8 % gering verändert (Auenzustandsklasse 2) … 33 % … Auenzustandsklasse 3 (deutlich verändert) … Auenzustandsklassen 4 (stark verändert) und 5 (sehr stark verändert) mit 32 % bzw. 26 %"* | PDF p. 4 | same | yes | — |
| B1.4 | Altaue is shown but **not assessed** | *"Ergänzend wird die flächenproportionale Ausdehnung der nicht bewerteten Altauen visualisiert"* | p. 15 | same | yes | — |
| B1.5 | What BfN offers for download is **maps** | *"Die Karten „Verlust von Überschwemmungsflächen" und „Auenzustand" stehen auf der BfN-Website zum Download bereit."* The BfN data page (via WebFetch) lists only a PDF map (`…/2021-06/Karte_Auenzustand_red_final_bf.pdf`), credit *"Geofachdaten: Bundesamt für Naturschutz 2021"*, and no licence for the BfN layer | p. 15; web | AZB 2021; `https://www.bfn.de/en/data-and-facts/floodplain-status` | yes / web page via WebFetch summary | **No licence for the BfN floodplain geodata found.** The base map is © GeoBasis-DE/BKG |
| B1.6 | Brandenburg rivers in scope | The method report's *Steckbriefe* (Anhang 1) include Dosse, Schwarze Elster, Spree, Ucker; the AZB discusses Elbe, Havel, Oder, Lausitzer Neiße; *"zusätzlich wurden die Auen der nicht tidebeeinflussten Bundeswasserstraße Dahme erfasst"* (Skript 591, line in §2) | Skript 591 Anhang 1; AZB pp. 56–66 | Günther-Diringer et al. 2021, BfN-Skripten 591, DOI 10.19217/skr591; `https://epflicht.ulb.uni-bonn.de/download/pdf/656639` | yes (names found in text; per-river tables are images, not read) | Skript: *"urheberrechtlich geschützt"* |
| B1.7 | Assessment uses Länder biotope data from 2014/15 | *"In der Regel wurde der Datenbestand verwendet, den die Bundesländer dem Bundesamt für Naturschutz in den Jahren 2014/15 zur Verfügung stellten."* | Skript 591 p. 25 | same | yes | — |

**Reading for sela.** Coverage of the major Brandenburg rivers is confirmed by name. Resolution is a 1 km segment
per bank — coarser than a 100 m cell along the river, but it *is* a cited per-segment class. **The GIS data and a
data licence were not found**; only PDF maps are offered. This is blocking for any use beyond citation, until BfN
is asked (open question Q-B1).

### B2. Ecosystem services of floodplains — quantitative per-ha values?

| # | Claim | Exact quote | Page | URL | Read at source | Licence |
|---|---|---|---|---|---|---|
| B2.1 | German proxy method: denitrification classes by soil type, raised where floodplain status is 1–3 | *"At the moment, a proxy-based approach with five denitrification classes is used for the nitrogen retention of German soils, depending mainly on the soil type (Brunotte et al., 2009; Schulz-Zunkel et al., 2012). In this classification, a denitrification rate of 30–50 kg N ha−1 a−1 was defined for alluvial soils in general, which is raised to 100–150 kg ha−1 a−1 if the floodplain status (FlStC) is not "severely or totally modified" …"* | p. 2 | Kaden et al. 2021, Front. Earth Sci. 9:708707, `https://www.frontiersin.org/articles/10.3389/feart.2021.708707/pdf` | yes — **but this is secondary**; Schulz-Zunkel et al. 2012 is **not read at source** | CC BY |
| B2.2 | The same paper: observed values vary by orders of magnitude | *"… highly varying estimations of the nitrate retention capacity of floodplains, ranging from less than 1 kg N ha−1 a−1 to more than 600 kg N ha−1 a−1"*; *"In Germany, knowledge about the spatial distribution of the denitrification potential in floodplains on the landscape scale is rather limited."* | p. 2 | same | yes | CC BY |
| B2.3 | Primary source for floodplain ecosystem functions | Scholz et al. 2012, *Ökosystemfunktionen von Flussauen*, Naturschutz und Biologische Vielfalt 124 (BfN) — Hochwasserretention, Nährstoffrückhalt, Kohlenstoffvorrat, Treibhausgasemissionen, Habitatfunktion | — | (search result; no free copy found) | **no** | commercial publication |
| B2.4 | Restoration retention requires flooding: the 1 km class works only on *rezente Aue* | (from B1.1/B1.4: Altaue not assessed) | — | — | — | — |

**Reading for sela.** One quantified, citable German proxy exists for **N retention** (denitrification classes by
soil, uplifted by *Auenzustandsklasse*), but sela has read it only second-hand. Before any number, the primary
(Schulz-Zunkel et al. 2012 / Brunotte et al. 2009) must be read, and its intended scale checked: it was built for
river-scale balances, and the spread in B2.2 shows a per-ha value carries very low confidence. Carbon per ha in
floodplain soils is better taken from the Brandenburg *Auenböden* dataset (B3) as a **stock**, not a restore gain.

### B3. Brandenburg LfU open data that locate floodplains and restorable reaches

All under `https://data.geobasis-bb.de/geofachdaten/` (directory banner: dl-de/by-2-0, GeoBasis-DE / LGB).

| Dataset | File | Content (read in its documentation) | Licence (documentation) | Use for sela |
|---|---|---|---|---|
| **Festgesetzte Überschwemmungsgebiete** (UeSG_BB) | `Wasser/Hochwasser/uesg.zip` (2025-04-03, 37M) | 481 polygons; HQ100; *"Fachlicher Stand der Daten: August 2024"*; target scale 1:2 500. Listed *Flussgebiete*: Schwarze Elster, Untere Spree, Stepenitz, Dosse, Havel (Brandenburg a. d. H., *vorläufig gesichert*), Großer Havelländischer Hauptkanal, Dahme, Ucker, Mittlere Spree, Elbe (Mühlberg), Untere Oder, Polder A/B, Polder 10. *"Unberücksichtigt bleiben oberflächliche Vernässungen durch hoch anstehendes Grundwasser"* | *"Datenlizenz Deutschland – Namensnennung – Version 2.0"*; *"Quelle: „Daten des Landesamtes für Umwelt Brandenburg" oder „Daten LfU BB" sowie Stand der Daten"* | A legal floodplain extent — but **incomplete** (only rivers already *festgesetzt*) |
| **Hochwasserrisikogebiete** | `Wasser/Hochwasser/hwrg.zip` (2026-01-08, 247M) | not downloaded | not read | likely the fuller HQ extent; check |
| **Ausprägung ausgewählter Funktionen von Böden in der Aue** (LfU W15) | `Boden/auenboeden.zip` (2024-03-25, 22M) | 428 779 polygons and 50 m grids, *within the Hochwasserrisikogebiete*. *Kohlenstoffspeicher* (CPL) 1 *">300"* … 5 *"<=75"* t/ha; *Standorttypische Ausprägung* (NAT) 1 *naturnah* … 5 *vollständig überprägt*; *potenzielle Schutzwürdigkeit* (GES, NAT weighted double); infiltration class KF. *"fachlicher Stand der Daten: 18.01.2019"*. Caveat: *"die Hochwasserrisikogebiete die Kulisse von Böden in der Aue nicht vollständig abbilden, sondern nur eine Teilsicht ermöglichen."* | *"Datenlizenz – Deutschland Namensnennung Version 2.0"*; presentation *"Daten des Landesamtes für Umwelt" oder "Daten LfU BB" sowie Stand der Daten* | **Best per-cell candidate found**: a cited C-stock class and a naturalness class in floodplain soils, at 50 m |
| **WRRL Bewirtschaftungsplan 2021** | `Wasser/WRRL/wrrl_2021.zip` (2021-11-30, 34M) | `rwbody_debb`: 1 582 river water bodies (incl. parts of BE, MV, ST, SN) with `QE23VAL` (morphological conditions), `ECO_STAT`, `ECO_POT`, measures table `wfd_msrprog_debb.xlsx`. *"fachlicher Stand der Daten: 22.12.2021"*; *"Erfassungsmaßstab: 1: 25.000"* | *"uneingeschränkt, Datenlizenz Deutschland 2.0"* | Per **water body** (km-long), not per 100 m reach. Locates where hydromorphology fails |
| **GEK-Gebiete** | `Wasser/WRRL/wrrl_gek.zip` (2014-04-25, 7.6M) | 162 planning-area polygons; *"Stand: 24.04.2014"* | *"Nutzungsrechte: siehe Freigabeformular"* — **licence not stated** in the readme; banner only | Boundaries of GEK areas only — the measures sit in per-area reports, not in this file |
| **Gewässerstrukturgüte** (100 m sections) | **not found** in the open-data directory | LfU *Band 37* report exists (`https://lfu.brandenburg.de/sixcms/media.php/9/Band37.pdf`, not read) | — | No open, licensed reach-level structure dataset found |

### B4. What could be quantified per 100 m cell, and what must stay *noch nicht modelliert*

| Candidate | Source | Defensible per cell? | Why |
|---|---|---|---|
| Cell lies in legal floodplain (HQ100, *festgesetzt*) | UeSG_BB | **Yes, as a category** | Polygon, 1:2 500, dl-de/by-2-0. Must say "only *festgesetzte* areas, list of rivers" |
| Floodplain soil C-stock class (t/ha band) | LfU *Auenböden* CPL | **Yes, as a status_quo/preserve stock band** | Same logic as peat stock (D2/D6); class bands, not a number |
| Floodplain naturalness (1–5) | LfU *Auenböden* NAT | **Yes, as a category** (habitat side, D5 style) | A state rating, not an outcome |
| BfN *Auenzustandsklasse* per 1 km segment | BfN 2021 | **Not yet** | No GIS download or licence found (Q-B1) |
| N retention gain from reconnecting a floodplain | Schulz-Zunkel 2012 classes (secondary) | **No — noch nicht modelliert** | Primary not read; spread < 1 to > 600 kg N/ha·a (B2.2); requires flooding regime |
| Flood retention volume gain | MoorFutures / hydrodynamic models | **No** | Requires DEM + flood heights per site (A2.2); depends on downstream (A2.5) |
| Groundwater / percolation change after rewetting | ArcEGMO / site models | **No** (D7 stands) | No state run; MoorFutures requires geo-hydraulic modelling (A2.4) |
| N release reduction on rewetted peat | NEST defaults (MV) | **Only after review** | A per-ha default exists (A2.6), but from MV, from a 1994 source not read, under reprint restriction; drainage depth unknown in sela (same issue as D9) |
| Time-to-effect (GHG) | IPCC, Wilson, Tiemeyer | **No** — keep *noch nicht modelliert*, add the cited caveat | All established factors assume immediate steady state (A1.1, A1.9, A1.10) |
| Expected biotope after rewetting | Joosten 2015, Kreyling 2021 | **As explanatory text only** | Qualitative, site- and nutrient-dependent succession (A3.1, A3.7) |

---

## Open questions

**Blocking for anything beyond citation**

- **Q-B1.** BfN *Auenzustand* 2021 geodata: is there a GIS download (1 km segments, left/right) and under which
  licence? Only PDF maps were found; the INSPIRE and GDI-DE catalogue records could not be reached.
- **Q-B2.** Read Schulz-Zunkel et al. 2012 (in Scholz et al. 2012, NaBiV 124, pp. 48–72 per search result, not read)
  and Brunotte et al. 2009 before any N-retention number is considered.
- **Q-A1.** NEST Table 9 (Joosten et al. 2015, p. 47) is *"following SCHEFFER 1994"*; the BfN imprint restricts
  reprint. If sela ever wanted N release, read Scheffer 1994 and ask BfN about reprint, or use the CC BY
  Tanneberger et al. 2024 annexes (not opened; supplementary data at the Elsevier DOI).

**Non-blocking (proceed under stated assumptions)**

- **Q-A2.** Couwenberg et al. 2011 (*Hydrobiologia* 674, GEST) was not read (paywall); GEST is described here only
  through Joosten et al. 2015 and Tanneberger et al. 2024. The GWP basis of the GEST t CO₂e values was not found
  in the pages read.
- **Q-A3.** Is there an unpublished or internal MLUK/LfU *Gebietskulisse* for fen rewetting (Moorschutzprogramm
  2023)? None found in the open-data directory; MetaVer CSW was rate-limited (HTTP 429) and should be retried.
- **Q-A4.** `sensible_moore.zip`: the documentation states 585 mires; the point DBF has 601 records. Licence is only
  the directory banner. Ask LfU or read the MetaVer record.
- **Q-A5.** LfU Fachbericht *"Moorböden mit besonderer Funktionsausprägung aus Sicht des Bodenschutzes"* (LfU 2020),
  the method behind `moor_bfap`, was not read; it may also address V4 (how C stocks were computed).
- **Q-A6.** Hammerich et al. 2022: licence not found in the PDF text; check the journal page before reusing figures.
- **Q-B3.** `hwrg.zip` (247M) and `grundwasserflurabstand.zip` not opened; their documentation and licence are
  unread.
- **Q-B4.** A Brandenburg reach-level *Gewässerstrukturgüte* dataset was not found as open data; LfU *Band 37* not
  read.

## Side findings relevant to existing docs (not changes)

- `docs/data/sources.md` §2.11 asks for the full IPCC citation from the title page. Read (ipcc.ch copy, p. ii):
  *"IPCC 2014, 2013 Supplement to the 2006 IPCC Guidelines for National Greenhouse Gas Inventories: Wetlands,
  Hiraishi, T., Krug, T., Tanabe, K., Srivastava, N., Baasansuren, J., Fukuda, M. and Troxler, T.G. (eds).
  Published: IPCC, Switzerland."*, ISBN 978-92-9169-139-5. The ipcc.ch Entire Report works while the IGES chapter
  links are behind a Cloudflare challenge.
- `docs/data/sources.md` §2.10 notes the download directory's licence line was not read. It reads: *"Diese Daten
  stehen unter der Datenlizenz Deutschland Namensnennung 2.0 , Bereitsteller: GeoBasis-DE / LGB."*
- The Brandenburg Moorschutzprogramm Tabelle 1 (GEST 2.0-based ranges by summer water level) is the Land's own
  framing of rewetting levels; any use would be a scoring change (confirmation gate, and it conflicts with D8 which
  chose IPCC Tier 1).
