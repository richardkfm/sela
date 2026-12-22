# Evidence — peat, habitat and water sources for Sachsen

Supports `docs/domain/decision-memo-sachsen-nature.md`. Sources read on 2026-12-18; files re-checked and
cells counted on 2026-12-22. The downloads are not committed.

## 1. Peat — Thünen

| | |
|---|---|
| Record | OpenAgrar `openagrar_mods_00087123`, DOI `10.3220/DATA20230510130443-0`, read through the record's API (`https://www.openagrar.de/api/v2/objects/openagrar_mods_00087123`); the HTML page is behind a bot check |
| Licence | MODS `mir_licenses#cc_by_4.0`; OAI `dc:rights` `https://creativecommons.org/licenses/by/4.0/`. The archive's `README.txt` names none |
| File | `Thuenen_Kulisse_OrgBoeden_v1.zip`, 192 399 082 bytes, last modified 2023-08-04, Shapefile, EPSG:25832, 303 672 polygons |
| Checksums | sha256 `f2544a9330fe21ca7e86895cf1cb9b4ec2f7de79f0c47d65020697894c98a424`; MD5 `d369645a44b5bd30a6c3d7285ce68147`, **listed as** `27c6aabfe25abef74700c91f089fdac4`. `unzip -t`: no errors |
| Method | Thünen Working Paper 212 (copy at the DNB, `https://d-nb.info/1294328409/34`) and its Anhang §2.13 (Sachsen: BK50, SIMON *BKkonz*, *Bodenschätzung*; tipped mining land and still waters removed) |
| No carbon | *"enthält keine Parametrisierung der Trockenrohdichte oder der Corg- bzw. N-Gehalte"* (WP 212, p. 17) |

Saxon area by class (file; identical to WP 212, Tab. 6, p. 43): NH 13 812 ha · HH 981 · MF 18 966 ·
DK_FL_NH 142 · DK_MA_NH 117 · total 34 019. No two Saxon polygons overlap. Fen by peat thickness: 30 cm and
more 10 204 ha (TM2–TM5), unknown 3 609 ha (TMX).

**Cells.** Hexagons of sela's grid (`ST_HexagonGrid(100, …)`, EPSG:25832) that a polygon touches, with the
CLC5-2018 class covering most of the cell. Not clipped to the Land boundary, so an ingest will differ
slightly at the edge.

| Dominant CLC5 class | Cells with fen or covered fen | Its area | Cells with raised bog | Its area |
|---|---|---|---|---|
| 211 Ackerland | 2 888 | 1 536 ha | 11 | 1 ha |
| 231 Wiesen und Weiden | 5 401 | 4 393 ha | 57 | 21 ha |
| 311–313 Wald | 7 580 | 6 678 ha | 1 711 | 909 ha |
| other | 1 755 | 1 464 ha | 116 | 50 ha |
| **Total** | **17 624** | **14 071 ha** | **1 895** | **981 ha** |

423 cells hold both. A further 17 438 cells hold only `MF`.

**Saxon alternatives, not chosen:** SIMON (WFS at `luis.sachsen.de`; thickness in four classes; record says
*"Es gelten keine Bedingungen"*, service says `dl-de/by-2-0`; includes mire biotopes without peat) ·
*Suchraumkulisse Moorrenaturierung* (`Moorkulisse.zip`; no thickness) · *Fachkulisse GLÖZ 2* (record only,
no download found) · BK50 (humus classes per horizon, no carbon stock).

**As loaded, 2026-12-22** (`ingest/run.sh` for `sachsen-14`, 706 488 cells clipped to the Land):

| Dominant CLC5 class | Cells with fen or covered fen | Cells with raised bog |
|---|---|---|
| 211 Ackerland | 2 836 | 11 |
| 231 Wiesen und Weiden | 5 240 | 54 |
| 311–313 Wald | 7 446 | 1 672 |
| other | 1 715 | 102 |
| **all** | **17 237** (13 842 ha) | **1 839** (954 ha), 410 of them with fen too |

Rewetting: 17 237 cells *Voraussetzung liegt vor*, 670 718 *trifft nicht zu*, 18 533 *nicht geprüft* (raised
bog or `MF` without fen). No cell with fen, raised bog or `MF` reads *trifft nicht zu*.

## 2. Habitat — LfULG

| | |
|---|---|
| File | `https://luis.sachsen.de/natur/download/bt_lrt.zip`, 29 015 516 bytes, last modified 2026-09-15, sha256 `579e063c96d0d2b27bcb636374e0c383b523a7f131159d7ae7f9ff8db9427c07`; Shapefiles, EPSG:25833 |
| Licence | `Datenbeschreibung.pdf` in the archive (Stand 27.08.2026): *"Es gelten die Nutzungsbestimmungen von Datenlizenz Deutschland – Namensnennung – Version 2.0 … unter Angabe der Quelle: „Sächsisches Landesamt für Umwelt, Landwirtschaft und Geologie""*; same terms in the dataset record `8390fd1c-9777-491d-88fd-6a7b57b57271` (GDI-DE) |
| Objects | 46 651 polygons, 10 026 lines, 5 116 points; development areas 3 207 / 374 / 45 |
| Polygons | 31 238 with an FFH type, 25 135 with a statutory type, 1 598 with an FFH type only; about 84 000 ha |
| Survey dates | 1994-08-03 to 2025-09-05, median 2015-09-22; 38 106 of 46 651 (82 %) before 2021-12-22 |
| Grades (`EHZ`) | A 1 628 · B 25 796 · C 3 811 · none 3 |
| Cells (polygons only, at least 1 % of the cell) | 114 328 with a record, 51 979 with a statutory type, 87 762 with an FFH type, of 706 488 cells in Sachsen |

**Coverage, from the page** (`https://luis.sachsen.de/natur/biotopkartierung.html`): the FFH monitoring runs
*"seit 2010 sukzessive jährlich in ausgewählten Landesteilen"* and records *"nur Biotope …, die einem
FFH-Lebensraumtyp entsprechen"*; the forest mapping WBK2 was carried out *"von 2006 bis 2016 landesweit"*. On
the older survey: *"Für aktuell nicht mehr/ nicht mehr vollständig erfasste Biotoptypen stellen die alten
Daten daher noch den letzten verfügbaren Stand dar, sofern an gleicher Stelle keine aktuellen Daten
vorliegen."*

**Statutory types.** `GG_30_21` is *"Nummer gesetzlicher Biotoptyp"*. § 21 Abs. 1 SächsNatSchG (REVOSax,
`vorschrift/12836`) adds to § 30 BNatSchG: *"magere Frisch- und Bergwiesen"*, *"höhlenreiche Altholzinseln
und höhlenreiche Einzelbäume"*, *"Serpentinitfelsfluren"*, and *"Streuobstwiesen, Stollen früherer Bergwerke
sowie in der freien Landschaft befindliche Steinrücken, Hohlwege und Trockenmauern"*. All of these appear in
the field `GG_BT_BEZ`; the other types there are those of § 30 Abs. 2 BNatSchG (read on buzer.de, a private
consolidation, 2026-12-22; gesetze-im-internet.de reset the connection).

**Older survey.** `SBK2_ohne_Bund.zip` (21 341 668 bytes, sha256 `9df3b5dc…`), `SBK3_ohne_Bund.zip`
(4 311 080 bytes, sha256 `80c75947…`). No licence in the archives or the dataset records; the note asks for
*"Darstellung auf der Grundlage von Daten und mit Erlaubnis des Sächsischen Landesamtes …"*. Only the service
records name `dl-de/by-2-0`. No FFH types; protection under the former § 26 SächsNatSchG.

## 3. Water — LfULG KliWES 3.0

| | |
|---|---|
| Access | Export module of `https://www.gwn-sachsen.de`; one export generated on 2026-12-18 (13 383 003 bytes): *"KLiWES 3.0 – Simulation"*, scenario `kalib_beo_ERA5`, *Teileinzugsgebiete 3.0*, 1988–2020 |
| Values | 7 087 polygons, `sw` *Sickerwasserrate (mm/a)* and `eta`; area-weighted mean 178.5 mm/a, from −625 to 735; 204 areas (353 km²) negative. The polygons sum to 22 195 km², more than Sachsen's 18 478 km² |
| Not published | *"Die ArcEGMO-Hydrotope selbst werden im GWN Viewer nicht dargestellt"* (LfULG, *Arbeitshilfe zur Nutzung des GWN Viewers*, §4.1) |
| Licence | The export's readme names none and asks for *»Darstellung auf der Grundlage von Daten des Sächsischen Landesamtes für Umwelt, Landwirtschaft und Geologie«*. The record `97b81d2e-e4f7-4a57-ae2d-bf85ef5080ac` states `dl-de/by-2-0`, but describes the projection `WETTREG_r85_r1` |

**Also read, not suitable:** BGR SWR1000 (250 m, 1:1 000 000) and GWN1000 (1 km, 1961–1990), both under the
BGR's terms · DWD soil moisture (1 km, one fixed soil under grass) · LfULG *Monate mit sehr häufig hohen
Bodenfeuchten* (counts months, not %nFK).

## 4. Not read

The Thünen Atlas catalogue (503) · `boden.sachsen.de` (connection reset) · `wasser.sachsen.de` (no response)
· the KliWES 3.0 final report · the attributes of BTLNK 2005 · whether LfULG holds a peat carbon stock that
it does not publish.
