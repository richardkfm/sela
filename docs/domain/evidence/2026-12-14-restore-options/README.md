# Evidence — rules for the other `restore` options, 2026-12-14

Behind `docs/domain/decision-memo-restore-options.md` (Phase C2). The two LfU archives were
downloaded into `data/raw/` (git-ignored, not committed), read with `ogrinfo` and the PDF documentation
in each archive, and loaded into a scratch schema `inspect` of the local database. They were **not**
loaded into the pipeline; no `criterion_value` was written. All counts are for the Uckermark
(`uckermark-12073`, 117 191 cells of 100 m) and are the researcher's own queries, not sela outputs.

## 1. Archives

| Archive | URL | Bytes | Last-Modified | sha256 |
|---|---|---|---|---|
| `uesg.zip` | LfU, `…/geofachdaten/Wasser/Hochwasser/uesg.zip` (`sources.md` §2.15) | 39 102 937 | Thu, 03 Apr 2025 09:21:24 GMT | `f0bee1e65e9c896c7b96ad506f5491d5b9ebbde09e0c2f3bc881362022030d71` |
| `auenboeden.zip` | LfU, `…/geofachdaten/Boden/auenboeden.zip` (`sources.md` §2.15) | 22 598 257 | Mon, 25 Mar 2024 05:48:20 GMT | `8593907ae479db630dca678044a50157b5532a2bdf85d1b745e2d0da63df0ef9` |

§2.15 gave the sizes as 37 MB and 22 MB (MiB); the byte counts above are exact.

## 2. `uesg.zip` — *Festgesetzte Überschwemmungsgebiete*

- **Layer:** 481 single-part polygons; CRS ETRS89 / UTM 33N with a height component (loaded with
  `-dim XY -s_srs EPSG:25833 -t_srs EPSG:25832`; `SHAPE_AREA` overflows a numeric column, so
  `-lco PRECISION=NO`).
- **Fields (documentation, attribute table):** `FLUSSGEB`; `STAND` *"Datum der Festsetzung"*; `SCALE`
  *"Zielmaßstab des Datesatzes, Standard: „1:2.500“"*; `ABSATZ` *"1: Fläche ist Bestandteil von
  Absatz 1 (§ 100 BbgWG)"*, *"5: Fläche ist Bestandteil des Absatz 5"*; `SATZ` 1 / 2 / *"0: Keine
  Trennung erfolgt bzw. notwendig"*. Counts `ABSATZ`/`SATZ`: 1/1 = 35, 1/2 = 444, 5/0 = 2.
- **Method:** *"Zur Ausweisung der Überschwemmungsgebiete im Land Brandenburg wird ein
  Hochwasserereignis mit einer statistischen 100 jährlichen Wiederkehrwahrscheinlichkeit zugrunde
  gelegt. Es werden ausschließlich Ausuferungen der als hochwasserführend ermittelten Fließgewässer des
  Landes Brandenburg erfasst. Unberücksichtigt bleiben oberflächliche Vernässungen durch hoch
  anstehendes Grundwasser und nicht abfließendes Niederschlagswasser."*
- **Cases:** *"Gebiete zwischen oberirdischen Gewässern und Deichen oder Hochufern (Vorländer) gemäß
  § 100 Absatz 1 Satz 1 BbgWG"*; *"Gebiete an den nach Absatz 2 Satz 1 bestimmten Gewässern …, die bei
  einem hundertjährlichen Hochwasserereignis überschwemmt oder durchflossen werden"*; *"die zur
  Hochwasserentlastung und Rückhaltung beanspruchten Hochwasserschutzräume von Talsperren und
  Rückhaltebecken oder Flutungspolder (§ 100 Absatz 5 BbgWG)"*. *"Sind am Gewässer keine Deiche
  vorhanden, wird keine Differenzierung vorgenommen."*
- **Rivers and dates of Festsetzung:** Schwarze Elster 2016, Untere Spree 2017, Stepenitz 2019, Dosse
  2019, Havel (Brandenburg a. d. Havel, *"vorläufig gesichert"*) 29.01.2020, GHHK 2020, Dahme 2021,
  **Ucker 12.08.2021**, Mittlere Spree 2023, Elbe (Mühlberg) 2008, **Untere Oder 01.08.2024**,
  **Polder A/B and Polder 10 14.08.2024**.
- **Stand:** *"Fachlicher Stand der Daten: August 2024"*; documentation 29.10.2024.
- **Licence:** Datenlizenz Deutschland – Namensnennung – Version 2.0; attribution *"Daten des
  Landesamtes für Umwelt Brandenburg“ oder „Daten LfU BB“ sowie Stand der Daten"*. *"Einsatzmaßstab:
  Uneingeschränkt (Daten wurden für den Zielmaßstab 1:2.500 optimiert)"*.

## 3. `auenboeden.zip` — *Ausprägung ausgewählter Funktionen von Böden in der Aue*

- **Layer:** shapefile `BOD_auenboeden_alle`, 428 779 polygons, plus four ESRI grids
  (`_kf`, `_nat`, `_cpl`, `_ges`, *"Zellgröße 50 x 50 m"*). Fields `GES`, `NAT`, `CPL`, `KF`,
  `QUELLE`. Each polygon belongs to one theme (`QUELLE`: kf 109 552, nat 107 455, cpl 106 230, ges
  105 542); its theme's field is filled, the others are 0 (*"Feld nicht befüllt"*); −999 is an
  *Ausfallwert*. CRS ETRS89 / UTM 33N.
- **Classes:** `CPL` *"C-Speicher in t/ha"* 1 > 300, 2 ≤ 300, 3 ≤ 225, 4 ≤ 150, 5 ≤ 75; `NAT` 1
  naturnah, 2 mäßig naturnah, 3 deutlich verändert, 4 stark verändert, 5 vollständig überprägt; `GES`
  *"5-stufige Bewertung als Summenparameter aus Kohlenstoffspeicher und standorttypischer Ausprägung
  … wird der Summenparameter der standorttypischen Ausprägung doppelt gewertet und die
  C-Speicherfunktion einfach."*
- **Kulisse:** *"Verschneidung der Areale der Hochwasserrisikogebiete (HWG200) mit den
  Datengrundlagen der Bodenschätzung, der Forstlichen Standortkartierung, der Moorbodenkarte
  Brandenburg und der …"*; *"An dieser Stelle wird darauf hingewiesen, dass die
  Hochwasserrisikogebiete die Kulisse von Böden in der Aue nicht vollständig abbilden, sondern nur eine
  Teilsicht ermöglichen."*
- **Caveat:** *"Für weitergehende Planungen ist es wichtig, diese Bewertungen immer zusätzlich vor Ort
  zu überprüfen."*
- **Inputs named:** Hochwasserrisikogebiete im Land Brandenburg (2019), Bodenschätzung (1936–1954),
  Digitale Forstliche Standortkarten (2018), Moorbodenkarte (2013), CIR-Biotoptypen (2009).
- **Stand:** *"fachlicher Stand der Daten: 18.01.2019"*; documentation 22.03.2024.
- **Licence:** *"Datenlizenz – Deutschland Namensnennung Version 2.0"*; attribution *"Daten des
  Landesamtes für Umwelt"* or *"Daten LfU BB"* plus Stand der Daten.

## 4. Uckermark queries

Per cell: `uesg_share` = area share in any `uesg` polygon; `auen_share` = area share in `QUELLE = 'nat'`
polygons (the NAT theme stands for the soil-map Kulisse); `nat_mean` = area-weighted mean NAT.

| | > 0 | ≥ 0.5 |
|---|---|---|
| `uesg` | 4 806 | 3 900 |
| `auenboeden` | 5 971 | 4 844 |
| either | 6 412 | 5 508 |
| both | — | 3 236 |

`uesg` ≥ 0.5 by `FLUSSGEB`: Ucker 1 482; Polder A/B 987; Polder 10 605; Untere Oder 475; Polder A/B +
Untere Oder 201; Polder 10 + Untere Oder 150.

Either ≥ 0.5 (5 508 cells), joined to the materialised criteria:
DFBK none 3 191 / GL 2 206 / AL 111; CLC 231 1 921, 321 1 698, 512 804, 411 320, 311 204, 511 163,
211 129, 112 74; `pv_protection_status` ≥ 0.5 on 3 010; `peat_share` > 0 on 2 451; `nat_mean` ≤ 2 on
3 007, 2–3.5 on 1 154, > 3.5 on 790, none on 557.

Arable and forest rule variants (all 117 191 cells; mineral = `peat_share` = 0 and
`peat_organic_unassessed_share` = 0): DFBK AL mineral 50 338; CLC 211 mineral 51 007; either 52 393;
both 48 952; CLC 312 17 363 (2 661 with `peat_share` > 0); CLC 313 3 224.
