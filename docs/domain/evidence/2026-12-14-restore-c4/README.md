# Evidence — `restore` Phase C4: peat facts, erosion, Waldumbau, afforestation pools, 2026-12-14

Behind `restore-options-v3` and `afforestation-carbon-nir2026-v2`
(`docs/domain/scoring-criteria.md` §4.7). This was built on the owner's instruction of 2026-12-14
("Mach weiter mit dem Rest von C4", built directly on the recommendations): Waldumbau is narrowed
by the LFB forest areas, the erosion class is shown as a fact, and the three afforestation carbon pools
are shown as separate figures. The decisions behind it are R1–R3 and R7 of
`docs/domain/decision-memo-restore.md` (2026-12-10). All three archives sit in `data/raw/`
(git-ignored, not committed). Counts are for the Uckermark (`uckermark-12073`, 117 191 cells of
100 m).

## 1. Artefacts

| id | Artefact | Bytes | Last-Modified / retrieved | sha256 |
|---|---|---|---|---|
| `lfu-bb-moor-bfap` | `https://data.geobasis-bb.de/geofachdaten/Boden/moor_bfap.zip` | 50 902 979 | Tue, 14 Feb 2023 10:53:37 GMT | `823b89f39b32dcc74452e45161acd72d6735dfb36a8452dbc321dbc8dcd6110f` |
| `lfb-bb-waldflaechen` | `https://www.brandenburg-forst.de/inspire/dls/ifgk_wld/ifgk_wld_25833.gml` | 136 750 023 | Thu, 12 Feb 2026 14:23:10 GMT | `7215582374d9c8ec95a4b6ce0f04ea4bc55a5331cada679f70e0e3fbbdb1abab` |
| `lbgr-bb-erosion` water | WCS `https://inspire.brandenburg.de/services/so_boerosion_wcs`, coverage `so_risklevelswatererosion_rksl`, EPSG:25833, bbox 380000 5860000 470000 5940000, 72 tiles of 10 km sampled at 10 m | 7 791 029 | 2026-12-14T11:54Z | `5abe9a7f695f6fdc707693078b1e26b4d3fbb139c57a10470f47974512712707` |
| `lbgr-bb-erosion` wind | same service, coverage `so_risklevelswinderosion` | 4 043 332 | same | `5bcfe3dc89d88839b8296cd8e1e368ed791dc5dbb35e023e72abbc338077f7cd` |

A WCS answer has no `Last-Modified` header. The two GeoTIFFs are built by sela from the tiles that
`ingest/01_fetch.sh` (kind `wcs`) requests, so their hashes pin what sela read on that day, not a
file the LBGR publishes.

## 2. `moor_bfap` — *Moorböden mit besonderer Funktionsausprägung* (LfU)

Read from the PDF documentation in the archive (*fachlicher Stand der Daten* 18.03.2022,
*Stand der Dokumentation* 04.04.2022):

- **Purpose:** *"Das sind insbesondere Moorböden, die besonders naturnah sind, Archive der
  Naturgeschichte beinhalten und als hoher Kohlenstoffspeicher dienen."* — *"Zu beachten ist,
  dass es sich nur um eine Teilmenge der referenzierten Moorbodenkarte handelt."*
- **Use:** *"Die bewerteten Daten können Hinweise auf Suchräume für Erhaltungs- und
  Entwicklungsmaßnahmen liefern."* — *"Für weitergehende Planungen ist es wichtig, diese
  Bewertungen immer vor Ort zu überprüfen."*
- **Classes:** Naturnähe (`inat`) 1 *naturnah*, 2 *potenziell naturnah*, 3 *mäßig naturnah*,
  4 *naturfern*, 5 *vollständig überprägt*; C-Speicher (`icpl`) 1 *extrem hoch (>2000 t/ha)*,
  2 *sehr hoch (1000 – 2000 t/ha)*, 3 *hoch (500 – 1000 t/ha)*, 4 *mittel (250 – 500 t/ha)*,
  5 *gering bis mittel (< 250 t/ha)*; −999 *Ausfallwert*.
- **Licence:** *"Datenlizenz – Deutschland Namensnennung Version 2.0"*; *"Präsentation mit
  Erlaubnisvermerk Quelle: „Daten des Landesamtes für Umwelt“ oder „Daten LfU BB“ sowie Stand der
  Daten"*. *Einsatzmaßstab* 1:500–1:3 000 000.
- **Geometry:** *"Überlappungen sind nicht zulässig"*. In the Uckermark, the summed area of the area
  layer equals its union area (218.813 km²). sela reads only the area layer `Moor_bfap_fl`; the
  point layer and the two layers of unassessed peat (`nbmfb`, `nbmb`) are not read.
- **Uckermark:** 17 538 polygons staged. One class per criterion and cell is the dominant valid class
  by area (ties go to the lower class): Naturnähe in 19 025 cells (1: 10, 2: 952, 3: 8 808,
  4: 6 197, 5: 3 058), C-Speicher in 19 806 cells (1: 920, 2: 1 723, 3: 8 550, 4: 7 182,
  5: 1 431). Of the 27 805 cells where rewetting applies, 19 104 have a class; 1 162 cells with a
  class are not peat cells in the Moorbodenkarte. They are shown nowhere, because the facts join only
  an applying rewetting finding.

## 3. LBGR erosion hazard (WCS)

- **Service record** (`3bddcde7-…`, *INSPIRE-WCS Soil / Bodenerosionsgefährdung BB*) and the display
  service record (`ed59b9cb-…`, created 2023-10-13): *"Die potenzielle Erosionsgefährdung entspricht
  der Gefährdung der Flächen auf Grund naturräumlicher Bedingungen, d.h. ohne Berücksichtigung von
  landwirtschaftlichen Bewirtschaftungsmaßnahmen wie Bodenbearbeitung, Bodenbedeckung und
  Fruchtfolge."* Water: *"Gefährdungsstufen Wassererosion (RxKxSxL)"*, *"nach DIN19708 in einer
  räumlichen Auflösung von 5x5 Meter"*.
- **Wind dataset record** (`01226dbf-…`): *"Die potenzielle Erosionsgefährdung ergibt sich aus der
  Kombination von Erodierbarkeit des Oberbodens, Erosivität des Windes und Schutzwirkung von
  Windhindernissen. Die Gefährdung wird in sechs Stufen von 0 (keine Gefährdung) bis 5 (sehr hohe
  Gefährdung) angegeben."* 2 × 2 m, DIN 19706 and Funk et al. 2023.
- **Licence** (both records): *"Die Daten können gemäß der „Datenlizenz Deutschland - Namensnennung -
  Version 2.0“ … genutzt werden. Namensnennung: "Landesamt für Bergbau, Geologie und Rohstoffe
  Brandenburg (LBGR)", Beispiel: „© Landesamt für Bergbau, Geologie und Rohstoffe Brandenburg (LBGR),
  dl-de/by-2-0, (Daten geändert)“"*.
- **Levels:** the WMS legend gives water *keine* to *extrem hohe* (0–6) and wind *keine* to
  *sehr hohe* (0–5). NoData is −9999. **The wind coverage also carries the value 15**, which no
  legend or record explains. It is frequent: the raster mean is 10.7. sela treats it as no class.
  **Open:** ask the LBGR what 15 means. Agricultural land only is the likely reading, but it is not
  verified.
- **Sampling:** the server resamples with `SCALEFACTOR` by nearest neighbour. At 10 m, the
  distribution of a test tile matched the native 5 m local mode within about 1 %. A native 10 km tile
  at 5 m is 16 MB and takes 8.6 s, which is why sela samples at 10 m.
- **Per cell:** the most frequent level among the valid 10 m samples (ties go to the lower level),
  written only where valid samples cover at least half the cell. Uckermark: water in 72 571 cells
  (0: 1 784, 1: 22 060, 2: 19 625, 3: 1 553, 4: 19 004, 5: 3 905, 6: 4 640), wind in 74 836 cells
  (0: 9 202, 1: 12 469, 2: 17 738, 3: 24 464, 4: 527, 5: 10 436). Of the 60 252 cells the
  Feldblockkataster shows as mostly Ackerland, 60 089 have a water level and 60 219 a wind level.

## 4. LFB *Forstgrunddaten: Waldflächen*

- **Metadata** (`C071BF46-BA79-444F-82DC-683104DCDCD9`): *"Datenlizenz Deutschland Namensnennung
  2.0"*, *"Quellenvermerk: Landesbetrieb Forst Brandenburg"*, scale 1:5000, dated 2026-10-28.
- **File:** 62 637 `ExistingLandUseObject` features, all HILUCS `1_2_Forestry`. The file does
  **not** separate *Wald nach § 2 LWaldG* from *sonstige Betriebsflächen*. The Waldumbau rule
  therefore reads "Forstfläche", not "Wald".
- **Uckermark:** 5 071 polygons, 1 116.5 km², no overlap. `forest_lfb_share` written for every cell:
  41 703 cells > 0, 28 037 cells ≥ 0.5.
- **Against the v2 Waldumbau cells** (CORINE 312 dominant, 17 363 cells): 17 340 have a share > 0,
  16 711 have ≥ 0.5, 23 have 0; mean share 0.913.

## 5. NIR 2026 — the afforestation pools (`afforestation-carbon-nir2026-v2`)

The CRT tables on unfccc.int could not be read: both a direct request and the fetch agent got
empty pages behind a bot check (Incapsula). The column question was settled from the NIR itself
(UBA *Climate Change* 31/2026, English and German editions).

- **Columns:** Tables 372–376 compare carbon-stock changes in forests across countries, with Germany's
  values for 2023 and 2024. The English header labels both 4.A.2.1 and 4.A.2.2 *"Cropland"*.
  The German edition labels 4.A.2.2 *Grünland → Wald*, so 4.A.2.1 is cropland → forest.
- **Mineral soil:** Table 375, p. 705 (German p. 717), 4.A.2.1, 2024: **1.161 t C/ha·a**
  (2023: 1.156), litter included elsewhere (*IE*, Table 374). The NIR publishes no uncertainty for
  this pool, so sela shows it **without a range**: −1.161 × 44/12 = **−4.26 t CO₂-Äq./ha·a**.
- **Dead wood:** Table 360, p. 677 (German p. 689), land converted to forest, *Neuwaldflächen*
  2018–2024: **0.113 t C/ha·a**. Uncertainty from Table 371, p. 700, *Aufforstung* 2012–2017:
  RMSE **117.84 %** (2008–2012: 45.50 %). Result −0.41 (−0.90 to +0.07) t CO₂-Äq./ha·a. **The band
  crosses zero.**
- **Biomass** stays at v1: Table 351, 3.22 t C/ha·a, ±46 %. For comparison, Germany's figure for
  4.A.2.1 in 2024 in Table 372 (living biomass, a comparison across countries) is 2.620; v2 does not switch to it (a choice for review, §4.7).
- The three pools are three metrics, **never summed** (owner's choice, 2026-12-14).

## 6. What was not done

- The LfU method report (*Fachbericht* 2020) behind `moor_bfap` was not read.
- The value 15 of the wind coverage is unexplained (§3).
- No erosion amount (t/ha·a) is used. The *Bodenabtrag* layers exist but describe bare soil without
  cover, so they say nothing about what a permanent cover avoids.
