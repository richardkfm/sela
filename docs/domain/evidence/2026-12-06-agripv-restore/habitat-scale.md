# Research — can sela quantify habitat value and habitat gain (`restore`) with an established points scale?

Read on 2026-12-06. Source research only; no change to the repository. Working files (downloads, text
extractions, the parsed Brandenburg crosswalk as CSV) are in
a session working folder (downloads were not committed; re-fetch from the URLs below).

"Read at source: yes" = I opened the document itself and the quote is copied from it (via `pdftotext`
or the HTML). "No" = only a search-tool summary or a secondary mention; treat as unverified.

## Summary of decision-relevant findings

1. **An established scale exists and a Brandenburg crosswalk to it is published.** BKompV Anlage 2
   (0–24 *Wertpunkte*, ~643 valued types parsed; BfN says 668 types). BfN publishes official
   *Übersetzungsschlüssel* from each Land's biotope list to Anlage 2 — including **Brandenburg**
   (`Uebersetzung BKompV Anl 2-BB.xls`, *Stand 11.08.2020*) and **Sachsen** (*Stand 03.07.2020*).
   The earlier sela statement "no crosswalk … has been found" (`scoring-criteria.md` §4.3) is
   **superseded by this finding**.
2. **But the BKompV value is not a pure habitat value.** It is the sum of three *Zieldimensionen*:
   ZD 1 natural/cultural heritage (Red-List status, 0–8), ZD 2 performance of natural assets
   (land-use intensity, incl. **±2 for carbon source/sink**, 0–8), ZD 3 experiencing nature
   (*Eigenart*, beauty, 0–8). Showing it as "habitat value" would be a mislabel, and ZD 2 overlaps
   sela's peat/carbon dimension (double-counting risk).
3. **Scope:** BKompV binds only where the federal administration executes the *Eingriffsregelung*
   (§ 1 Abs. 1). Brandenburg's own guidance (HVE, April 2009) is explicitly *verbal-argumentativ*,
   rejects cross-function numerical aggregation and has no points list. Brandenburg itself had no
   numeric scheme — the BB key says so in its own words.
4. **Designed for field survey at 1:1 000–1:2 500**, with ±3 points per object on site criteria,
   forest age classes (J/M/A in years) that the Kataster does not carry, and the explicit statement
   that remote sensing cannot replace field work. The Biotopkataster is 1:10 000, selective, and
   partly aerial-only (`INTEN = A`, "Eine Überprüfung im Gelände findet nicht statt").
5. **The crosswalk is dated and imperfect:** built on the 2011 Brandenburg list and the *BKompV-Entwurf
   2020*; 127 of 437 valued rows give several values (age classes or variants), 20 are averaged
   ("vgl. insb. … sowie …"); 3 of 855 code–value pairs disagree with the Anlage 2 in force today.
   The current Brandenburg list (2026 xlsx) has 8 100 codes, most of them forest species-mix codes.
6. **Restoration "uplift" needs a target-biotope assumption** (BKompV § 8 Abs. 2: value of the
   *Zielbiotop* minus the *Ausgangsbiotop*, times area). The scale supplies the numbers; which
   target each measure reaches, and when, would be sela's stated assumption. Anlage 5 B gives
   development times (< 30 / 30–100 / > 100 years) for example target/start pairs, including
   fen rewetting and intensive → extensive arable.
7. **Licence:** the Verordnung and its Anlage 2 are *amtliche Werke* (§ 5 Abs. 1 UrhG — no copyright).
   The BfN translation keys carry **no licence statement**; the BfN site says "Das BfN behält sich
   alle Rechte vor". The Handreichung has no licence statement; BfN-Schriften 721 is **CC BY-ND 4.0**.
   HVE has no stated terms.

---

## 1. Bundeskompensationsverordnung (BKompV, 2020), Anlage 2 "Biotopwertliste"

**What I read.** The consolidated PDF from gesetze-im-internet.de (the HTML pages were reset or 404
through the proxy; the PDF downloaded):
`https://www.gesetze-im-internet.de/bkompv/BKompV.pdf` — 93 pages, *"Stand: Geändert durch Art. 4
G v. 22.12.2025 I Nr. 351"*, *Ausfertigungsdatum 14.05.2020*. Also the Begründung in BT-Drs.
19/17344 (`https://dserver.bundestag.de/btd/19/173/1917344.pdf`), the BfN/BMU *Handreichung zum
Vollzug der BKompV* (November 2021; copy at `https://epflicht.ulb.uni-bonn.de/download/pdf/692898`,
original link on BfN: `https://www.bfn.de/sites/default/files/2021-11/Handreichung%20zur%20BKompV.pdf`)
and the BfN page `https://www.bfn.de/eingriffsregelung-und-bundeskompensationsverordnung`.

| # | Claim | Exact quote | Source | Read at source |
|---|---|---|---|---|
| 1.1 | **Scope:** federal administration only | § 1 Abs. 1: *"Diese Verordnung findet Anwendung, soweit die Vorschriften des Dritten Kapitels des Bundesnaturschutzgesetzes … ausschließlich durch die Bundesverwaltung ausgeführt werden."* | BKompV.pdf p. 1 | yes |
| 1.2 | Which projects (BfN) | *"Erfasst sind insbesondere die Errichtung oder Änderung von länderübergreifenden oder grenzüberschreitenden Höchstspannungsleitungen …, der Bau und die Änderung von Betriebsanlagen der Eisenbahn, die Errichtung und der Betrieb von Windenergieanlagen auf See sowie sonstige Eingriffe in der AWZ, der Ausbau, der Neubau oder die Beseitigung von Bundeswasserstraßen, militärische Vorhaben sowie der Aus- oder Neubau von Bundesautobahnen."* | BfN page | yes |
| 1.3 | Bayern deviates | *"Abweichendes Landesrecht: Bayern - Abweichung durch § 1 Abs. 1 Satz 1 u. 3 der Bayerischen Kompensationsverordnung (BayKompV)"* | BKompV.pdf p. 1 (footnote) | yes |
| 1.4 | How a value is assigned (type → list value, ±3 per object) | § 5 Abs. 1: *"… jedes Biotop im Einwirkungsbereich des Vorhabens zunächst einem der in der Anlage 2 Spalte 2 aufgeführten Biotoptypen und anschließend dem zugehörigen Biotoptypenwert nach Anlage 2 Spalte 3 zuzuordnen. Im Einzelfall kann der Biotoptypenwert … um bis zu drei Wertpunkte erhöht werden, wenn das Biotop überdurchschnittlich gut ausgeprägt ist, oder um bis zu drei Wertpunkte verringert werden … Dafür sind als Kriterien zugrunde zu legen: 1. die Flächengröße, 2. die abiotische und die biotische Ausstattung und 3. die Lage zu anderen Biotopen."* | BKompV.pdf p. 3 | yes |
| 1.5 | Value bands | § 5 Abs. 2: *"Biotopwerte 0 bis 4: sehr gering, … 5 bis 9: gering, … 10 bis 15: mittel, … 16 bis 18: hoch, … 19 bis 21: sehr hoch, … 22 bis 24: hervorragend."* | p. 4 | yes |
| 1.6 | Scale 0–24 | Begründung zu § 5: *"Anlage 2 enthält eine bundesweite Liste der Biotoptypen, die jeweils mit einem Biotoptypenwert im Rahmen einer Skala von 0 bis 24 Punkten bewertet sind. Sie beruht auf der Roten Liste der gefährdeten Biotoptypen Deutschlands (Finck et. al., … 2017)."* Note: the BMUV background page says *"Skala von 1-24 Wertpunkten"*; Anlage 2 itself contains 0-point types (e.g. 52.01.01a, 52.02.01a), so 0–24 is right | BT-Drs. 19/17344 p. 164–165; BMUV page `bundesumweltministerium.de/themen/naturschutz/gebietsschutz-und-vernetzung/bundeskompensationsverordnung` | yes |
| 1.7 | **Derivation criteria** — three *Zieldimensionen* summed, not Naturnähe/Gefährdung/Wiederherstellbarkeit as such | Begründung: *"Die Bewertung der Biotoptypen wurde anhand der drei in § 1 Absatz 1 Nummer 1 bis 3 BNatSchG genannten Zielbereiche … – dauerhafte Sicherung der Vielfalt, der Leistungs- und Funktionsfähigkeit des Naturhaushalts und des Erlebens und Wahrnehmens von Natur und Landschaft – auf der Typusebene vorgenommen. Zur Bildung des Biotoptypenwerts wurden die drei Einzelwerte … addiert."* Handreichung 2.2.1: *"Für jede der Zieldimensionen wurden … jeweils 0 bis 8 Punkte vergeben."* | BT-Drs. p. 165; Handreichung p. 13 | yes |
| 1.8 | ZD 1 = Red-List status | Handreichung Tab. 1: *"8 — 1! akut von vollständiger Vernichtung bedroht, 1 …; 7 — 1-2 …; 6 — 2 stark gefährdet; … 2 — * aktuell kein Verlustrisiko … standortspezifisch …"*; +1 old / −1 middle-aged woods | Handreichung p. 15 | yes |
| 1.9 | **ZD 2 contains a carbon component** | Tab. 2 Zusatzwert: *"-2 bis +2 Bewertung der Biotoptypen bezüglich ihrer Klimarelevanz als Kohlenstoffquellen, -speicher oder -senken z. B.: Torfstiche: -2 Punkte; nicht regenerierbar geschädigte Moore: -1 Punkt; … Wälder (nur mittlere und alte Ausprägung), Feuchtgrünland …: +1 Punkt; intakte Moore und Moorwälder: +2 Punkte"*; also +1 *"Biotoptypen mit besonderer Bodenfruchtbarkeit"* | Handreichung p. 16 | yes |
| 1.10 | ZD 3 = experience/beauty | Tab. 3: *"Kernkriterium der Eigenart"*, Zusatz *"besondere Naturnähe oder besondere kulturgeschichtliche Prägung"*, *"besondere Formen konsensualer Schönheit (z. B. blumenbunte Wiesen …)"* | Handreichung p. 17 | yes |
| 1.11 | Worked decomposition (useful for sela's explainability) | Tab. 4, e.g. *"34.08a.01 Artenarmes intensiv genutztes, frisches Dauergrünland — RLD * 1 — 4+0+0+0 4 — 1+1+1 3 — 8"*; *"44.04M … 2 … 5 … 4 … 11"* | Handreichung p. 18–19 | yes — but **only for a sample**: *"Aufgrund der Fülle an Biotoptypen kann dies nur für eine exemplarische Auswahl vorgenommen werden."* The ZD split for every type is **not published** |
| 1.12 | Forest age classes (time component in the list itself) | Begründung: *"Bei Biotoptypen des Waldes … entsprechen <30 Jahre einer jungen Ausprägung, 30-80 Jahre einer mittleren Ausprägung und >80 Jahre einer alten Ausprägung."* Fast-growing types (43.01–43.04.02, …): *"<10 Jahre … 10-40 Jahre … >40 Jahre"* | BT-Drs. p. 165 | yes |
| 1.13 | **Gain formula (restore)** | § 8 Abs. 2: *"Der Biotopwert der Aufwertung ergibt sich aus der Differenz zwischen den Biotopwerten des zu erreichenden Zustands (Zielbiotop) und des vorhandenen Zustands (Ausgangsbiotop) multipliziert mit der aufgewerteten Fläche in Quadratmetern."* § 8 Abs. 4: *"Eine höhere Wertpunktzahl als 24 Punkte kann jedoch nicht erreicht werden."* | p. 5 | yes |
| 1.14 | **Development time — Anlage 5 Abschnitt B** | *"Sofern die Entwicklungszeit bis zur Erreichung des Zielzustandes … 30 Jahre überschreitet, ist eine Vergrößerung der Maßnahmenfläche um 25 Prozent erforderlich … (Timelag-Aufschlag)."* *"Bei Entwicklungszeiten von weniger als 30 Jahren ist kein Timelag-Aufschlag erforderlich."* *"Die Bestimmung der Entwicklungszeit ist maßnahmenspezifisch ausgehend von den jeweiligen Ausgangsbiotopen … sowie dem Zielbiotoptyp … vorzunehmen."* | p. 68 | yes |
| 1.15 | Anlage 5 B example rows relevant to sela's restore options | *Niedermoore mit Torfen* ← *"brachgefallene, ehemals extensiv genutzte Niedermoorstandorte (regelmäßige Mahd, ggf. Wiedervernässung)"* **< 30 Jahre**; ← *"intensiv genutztes Feuchtgrünland (Wiedervernässung, Aushagerung, regelmäßige Mahd)"* **30 bis 100 Jahre**, Timelag-Aufschlag. *Bruchwälder (alte Bestände)* ← *"entwässerter, eutrophierter Bruchwald (Wiedervernässung, Nutzungsverzicht)"* < 30. *Weichholzauenwälder* ← krautige Uferflur: < 30 (young–middle) / 30–100 (old). *Naturnahe Fließgewässer* ← mäßig or stark beeinträchtigt: **< 30**. *Großseggenried* ← entwässert: < 30. *Extensiv genutzter Acker* ← intensiv genutzter Acker: < 30. *Buchen(misch)wälder (alte Bestände)* ← Fichtenforst (Unterpflanzung): 30–100; ← Acker (Aufforstung): > 100 | pp. 68–69 | yes. **Note:** these are *"beispielhafte Zielbiotope"*; no row for pine forest → mixed broadleaf (Brandenburg's typical *Waldumbau*), none for cropland → grassland |
| 1.16 | Anlage 3 = significance matrix, not values | Anlage 3 maps *Wertstufe* × impact strength (gering/mittel/hoch) → *"–", "eB", "eBS"* | p. 45 | yes |
| 1.17 | Sample values relevant to Brandenburg restoration | 33.03.03 Acker, stark verarmte Segetalvegetation (Sand) **6**; 33.05.03 (Torf/Anmoor) **5**; 34.08a.01 intensiv frisches Dauergrünland **8**; 34.08a.02 extensiv **11**; 34.07b.01 mäßig artenreiche Mähwiese **15**; 34.07a.01 artenreiche Mähwiese **20**; 35.02.06.01 feuchtes intensiv Dauergrünland **10**; 35.02.03a.01 sonstiges extensives Feucht-/Nassgrünland bewirtschaftet **20**; 35.01a Niedermoore weitgehend intakt **24**, 35.01b degeneriert **16**; 36.03a Moordegenerationsstadium regenerierbar **17**; 37.02 nährstoffreiches Großseggenried **16**; 38.02.02 Schilf-Landröhricht **15**; 44.04 Nadel(misch)forste einheimisch **9/11/14** (J/M/A); 44.05 eingeführt **6/10/12**; 43.02.02.01 Erlenbruch intakt **14/20/23**, 43.02.02.02 degradiert **11/14/17** | Anlage 2 pp. 20–44 | yes |
| 1.18 | Anlage 2 also offered as spreadsheet by BfN | *"Liste der Biotoptypen und -werte nach Anlage 2 BKompV im Excel-Format (xls, 184.5 KB)"* — `https://www.bfn.de/sites/default/files/2022-02/2020%2003%2004%20-%20BKompV%20Anlage%202.xls` (downloaded, not parsed) | BfN page | yes (page); file not parsed |
| 1.19 | Number of types | BfN: *"Anlage 2 BKompV enthält eine 668 terrestrische und marine Biotoptypen umfassende, bundesweit gültige Biotoptypenliste"*. My own parse of the PDF found 643 rows with a value (wrapped lines missed; order of magnitude consistent) | BfN page; own parse | yes / own count |

## 2. Brandenburg's own practice

| # | Claim | Exact quote | Source | Read at source |
|---|---|---|---|---|
| 2.1 | HVE edition | Cover *"Hinweise zum Vollzug der Eingriffsregelung HVE"*, *"April 2009"*, Herausgeber MLUV; second edition after 2003 | `https://mleuv.brandenburg.de/sixcms/media.php/9/Handlungsanleitung-Vollzug-Eingriffsregelung.pdf` | yes |
| 2.2 | **Verbal-argumentative, no points** | 6.2: *"Bislang wurden keine einheitlichen naturschutzfachlichen Bewertungsmethoden verbindlich vorgeschrieben. In Brandenburg hat sich die verbal- argumentative Vorgehensweise etabliert … Diese Methodik ist zwischen den stark formalisierten (numerischen) und den rein deskriptiven Bewertungsansätzen anzusiedeln."* | HVE p. 10 | yes |
| 2.3 | Ordinal, five steps, no numeric aggregation | *"Bewertung vorzugsweise anhand eines fünfstufigen Wertstufenmodells (z.B. sehr hoch, hoch, mittel, gering, sehr gering)."* *"Ermittlung des Kompensationsumfanges unter Zuhilfenahme von Wertstufen und Flächengrößen bzw. Flächenverhältnissen ohne direkte Verrechnung ordinaler Werturteile mit kardinalen Flächenzahlen"*. *"Keine schutzgut- oder funktionsübergreifende, numerische Aggregation der Werturteile."* *"Gegenüberstellung von Wertverlusten … und Wertsteigerungen … erfolgt funktionsbezogen und verbal beschreibend. Numerische Angaben können ergänzend hinzugezogen werden"* | HVE p. 11 | yes |
| 2.4 | Area also verbal | *"Die Bemessung des Flächenumfangs ist verbal-argumentativ abzuleiten. Im Regelfall sind die erheblichen Beeinträchtigungen auf mindestens gleicher Fläche zu kompensieren."* Worked tables use *Wertstufe* and *Kompensationsfaktor* (e.g. "Faktor 3"); legend: *"*angenommenes fünfstufiges Wertstufenmodell (5=sehr hoch)"* | HVE p. 20; Anhang | yes |
| 2.5 | Development time is considered, but verbally | *"Eindeutige Definition des Zielzustands mit voraussichtlich erforderlicher Entwicklungsdauer"*; *"Ausgangsbiotop/-nutzungstyp auf Basis der Biotopkartierung Brandenburg"*; example: *"Ausgleich nicht möglich, da Entwicklungszeit über 25 Jahre"*; *"ökologischer Waldumbau"* named as an acceptable Ersatz for felling a 60-year pine plantation | HVE pp. 19–21 | yes |
| 2.6 | **Flächenpool** — certification criteria and a 10 % area reduction, **no values** | *"Der räumliche Umfang jeder Kompensationsmaßnahme in einem zertifizierten Flächenpool kann aufgrund der höheren ökologischen Effektivität um 10 Prozent geringer sein …"*; ten criteria (≥ 30 ha, concept, documented Ausgangszustand …); *Flächenpoolverordnung - FPV vom 24 Februar 2009 (GVBl. II S. 111)* cited | HVE pp. 41–42 | yes (HVE); **the FPV itself not read** |
| 2.7 | **Brandenburg has no numeric scheme** — stated in the BfN crosswalk | *"Für das Land Brandenburg liegt kein gültiges Bewertungsschema der Biotope vor, das auf einem nummerischen System beruht. Somit ist eine Übersetzung des Biotopwertes nicht möglich. Vielmehr wird somit der Wert nach BKompV für die zugeordneten Biotoptypen übernommen."* | `2020 06 02 Erlaeuterung Uebersetzung BKompV Anl 2-BB.docx` in BfN zip (§3) | yes |
| 2.8 | No newer HVE found | One search (2026-12-06) found no 2024–2026 revision; the ministry still serves the 2009 PDF | WebSearch + ministry URL | partly — absence not proven |

## 3. Mapping (crosswalk) Brandenburg ↔ BKompV

**Finding: a published crosswalk exists.** BfN page, section *Biotoptypen nach Anlage 2 BKompV*:
*"Da auf Landesebene mit anderen Biotoptypenlisten gearbeitet wird, wurden im Jahr 2020 bereits
Übersetzungsschlüssel angefertigt, die eine Zuordnung der jeweiligen Biotoptypen der Länder zu den
mit Wertpunkten versehenen Biotoptypen der Anlage 2 BKompV ermöglichen."* — link *"Übersetzungsschlüssel
der Biotoptypen und -werte der Länder und deren Erläuterungen (zip, 2.2 MB)"*:
`https://www.bfn.de/sites/default/files/BfN/planung/eingriffsregelung/Dokumente/BKOMP-VO/bkomp-vo.zip`
(downloaded 2026-12-06, 2 305 523 bytes; 35 files, keys for BB, BE, BW, BY, HB, HE, HH, MV, NI, NRW,
RP, SH, SL, SN, ST, TH). Read at source: **yes** (BB and SN files opened).

Purpose, per the Handreichung (p. 21): *"Als Hilfestellung hierzu wurden eigens Übersetzungsschlüssel
der Landesbiotoptypenlisten in die Biotoptypen und Biotoptypenwerte der BKompV erarbeitet."* Also used
to convert Länder *Ökokonten* into BKompV points (pp. 90–91, worked Hessen example). BT-Drs. 19/17344
p. 173–174: *"Diese stellen die Überführung der Biotope aus den Länderkartierschlüsseln zu den Schlüsseln der
Anlage 2 sicher."*

| # | Claim | Evidence | Read at source |
|---|---|---|---|
| 3.1 | BB key basis and date | Sheet title *"Übersetzungsschlüssel der Biotoptypen und -werte der BKompV (Anlage 2) in die Landesbiotoptypenliste Brandenburg, Stand: 11.08.2020"*; *"Spalte 1: Codes der Biotoptypen nach "Biotopkartierung Brandenburg - Liste der Biotoptypen" (LUGV 2011)"*; explanation: *"… der Anlage 2 zum BKompV-Entwurf 2020 zugeordnet"* | yes |
| 3.2 | Four mapping cases (incl. averaging and ±1–3 adjustments) | *"Falls die Biotoptypen der Anlage 2 (BKompV) eine größere Differenzierung als die von Brandenburg aufweisen … wird teilweise der arithmetische Mittelwert gebildet, teilweise erfolgt eine Gewichtung nach dem Grad der Entsprechung."* *"Falls eine größere Differenzierung der brandenburgischen Biotoptypen gegeben ist, erfolgt … eine Auf- bzw. Abwertung von in der Regel 1 bis 3 Wertpunkten"* | yes |
| 3.3 | Size | 588 rows; **437 with a value**; 127 of these give several values ("9 / 11 / 14" for J/M/A forests, "22 / 17" for variants); 20 use averaged/weighted "vgl. insb. … sowie …" (own count from the sheet) | own count |
| 3.4 | Consistency with Anlage 2 in force | 855 code–value pairs parsed from column 4; **3 differ** from the current Anlage 2: `34.04.03.03` key 18 vs Anlage 16; `38.01` key 16 vs 19 (row 04519 "sonstige Röhrichte" — probably meant 38.07 = 16); `43.07.05M` key 18 vs 16; 5 codes not found in my parse (`23.08.a02`, `41.06.01J`, `41.06.01MA`, `43.08.05`, `44.02.03` — possibly typos or wrapped lines) | own check |
| 3.5 | Restoration-relevant rows (BB code → value) | 09134 intensiv genutzte Sandäcker **6**; 091254 extensiv genutzte Sandäcker **16**; 09144 Ackerbrachen auf Sandböden **11**; 051512 Intensivgrasland frischer Standorte **8 / 7**; 051511 feuchter Standorte **10 / 10**; 051122 Frischwiesen verarmt **15**, 051121 artenreich **20**; **05108 "wiedervernässtes Feuchtgrasland" 20**; **05134 "Grünlandbrachen, wiedervernässt" 16**; 04511 Schilfröhricht eutropher Moore **15**; 04530 Seggenriede rasig **16**; 04540 Kleinseggenriede **24**; 0848a Kiefernforst Wald-Kiefer **9 / 11 / 14**; 08192 frisch bis mäßig trockene Eichenmischwälder **15 / 20 / 23**; 081031… Schwarzerlenwälder **14 / 20 / 23**; 01113 begradigte naturferne Bäche **11**, 01111/01112 naturnah **22 / 17**; 01114 verbaut **5** | yes |
| 3.6 | Current Brandenburg list differs from 2011 | LfU page: *"Band 1 umfasst die Kartieranleitung und Kartierungsmethodik einschließlich der aktuell gültigen Liste der Biotoptypen von Brandenburg (Anlage 2)"*, *"Stand: 2026"*. The xlsx `https://lfu.brandenburg.de/sixcms/media.php/9/Biotopliste-Brandenburg.xlsx` has **8 100 codes** (813 five-digit, 2 036 six-, 765 seven-, 4 486 eight-digit); most eight-digit codes are forest species-mix combinations (e.g. `08480922` *"Kiefernforste ohne Mischbaumart … Faulbaum-Kiefernforst"*). A naive prefix match finds 1 298 of 8 100 codes in the key — an **undercount**, because the key uses composite notations (`0848a (alle Untertypen)`, `0110X1 (011011, 011021)`). Mapping needs rule-based matching, not a join | yes (page, xlsx); match own |
| 3.7 | Sachsen also covered | *"Erläuterung zum Übersetzungsschlüssel … in die Landesbiotoptypenlisten von Sachsen, Stand: 03.07.2020"*, based on *"Arbeitshilfe A 1 "Vorläufige Biotoptypenliste Sachsen mit Biotopwert und Planungswert" der "Handlungsempfehlung zur Bewertung und Bilanzierung von Eingriffen im Freistaat Sachsen" mit Stand Mai 2009"*; 454 rows; keyed to BTLNK and SBK codes (LfULG 2010) | yes (BfN files); Saxon Handlungsempfehlung itself **not read** |

**How hard would sela's own mapping be?** No longer "build one" — the work is (a) matching the
Kataster's `BIOTYP` codes (recorded over 1993–2026 under several list versions) to the key's
2011-based rows, (b) resolving multi-value rows (forest age; variants such as "extensiv / intensiv
bewirtschaftet"), (c) reviewing the averaged rows and the 3 value mismatches. Whether the Kataster's
`BIOTYP` values follow the 2011 list or the 2026 list was **not checked** (no Kataster data in this
environment).

## 4. Alternatives — other established scales

| Scale | Key facts | Source | Read at source |
|---|---|---|---|
| **BayKompV Biotopwertliste** (Bayern) | Scale 0–15: *"„hoch“ (11-15 Wertpunkte), „mittel“ (6-10 Wertpunkte), „gering“ (1-5 Wertpunkte) und „keine naturschutzfachliche Bedeutung“ (0 Wertpunkte)"*. Criteria: *"Seltenheit / Gefährdung (G) • Wiederherstellbarkeit / Ersetzbarkeit (W) • Natürlichkeit (N)"*, each 0–5. **Explicit time component:** *"Der Prognosewert gibt an, welche Wertigkeit der Biotop- und Nutzungstyp nach einer Entwicklungszeit von 25 Jahren erreicht hat … Abschlag vom Grundwert in einer Höhe von 1 bis 3 Wertpunkten"* (26–49 y: −1; 50–79 y: −2; ≥ 80 y: −3). +1 point for § 30 / FFH types. Keyed to Bavarian mapping codes — no Brandenburg crosswalk | `https://www.stmuv.bayern.de/themen/naturschutz/eingriffe/doc/biotopwertliste.pdf` (*Stand 28.02.2014, mit redaktionellen Änderungen vom 31.03.14*) | yes |
| **Hessen KV 2018** | Point-based *Wertliste nach Nutzungstypen* (Anlage 3 per search summary); used in the Handreichung's Ökokonto example (KV HE codes 11.191, 06.350 …). Search summary states validity *10.11.2018 bis 31.12.2026* — would need checking | Handreichung pp. 90–91 (read); KV text **not read** (umwelt-online page truncated; lexaris not fetched) | partly / no |
| **Sachsen Handlungsempfehlung 2009** | *"Biotopwert und Planungswert"* per biotope type | via BfN SN Erläuterung only | no (only the reference) |
| **Rote Liste der gefährdeten Biotoptypen Deutschlands** (Finck et al. 2017, *Naturschutz und Biologische Vielfalt* 156) | The base of BKompV ZD 1; a categorical threat status, not a points scale | cited in BT-Drs. and Handreichung | no |
| **Mengel et al. 2018**, *Methodik der Eingriffsregelung im bundesweiten Vergleich* (F+E) | Where the Anlage 2 values were developed: *"In wesentlichen Zügen wurde die Liste … im Rahmen des F+E-Vorhabens … (Mengel et al. 2018) erarbeitet"* | Handreichung p. 13 | no (only the citation) |
| **BfN-Schriften 721** (Tschiche, Bildstein, Ackermann 2025), *Kartieranleitung für die Biotoptypen nach Anlage 2 BKompV* | The mapping guide § 17 Abs. 4 BKompV called for; defines the 668 types | `https://epflicht.ulb.uni-bonn.de/download/pdf/786861`; DOI 10.19217/skr721 | yes |

## 5. Copyright / licence

| # | Claim | Exact quote | Source | Read at source |
|---|---|---|---|---|
| 5.1 | Verordnungen are free of copyright | § 5 Abs. 1 UrhG: *"Gesetze, Verordnungen, amtliche Erlasse und Bekanntmachungen sowie Entscheidungen und amtlich verfaßte Leitsätze zu Entscheidungen genießen keinen urheberrechtlichen Schutz."* Abs. 2: other official works published *"im amtlichen Interesse zur allgemeinen Kenntnisnahme"* likewise, but with *"Änderungsverbot und Quellenangabe in § 62 Abs. 1 bis 3 und § 63 Abs. 1 und 2"* | `https://www.buzer.de/5_UrhG.htm` (gesetze-im-internet and dejure reset by the proxy) | yes (buzer, secondary host) |
| 5.2 | ⇒ BKompV Anlage 2 values may be reproduced | Anlage 2 is part of the Verordnung (§ 5 Abs. 1 UrhG) | inference from 5.1 | — (legal inference, not a ruling) |
| 5.3 | **BfN translation keys: no licence** | No licence or terms in the BB Erläuterung or sheet header. BfN *Rechtliche Hinweise*: *"Das BfN behält sich alle Rechte vor. Die im Internetangebot des BfN zur Verfügung gestellte Texten, Textteile, Grafiken, Tabellen … dürfen ohne vorherige Zustimmung des BfN nicht vervielfältigt, verbreitet oder anderweitig genutzt werden, soweit sie nicht ausdrücklich hierfür zur Verfügung gestellt werden."* Whether the keys are *amtliche Werke* under § 5 Abs. 2 is **open** | `https://www.bfn.de/impressum` | yes |
| 5.4 | Handreichung | Gives a *"Vorschlag für die Quellenangabe"*, no licence; *"Als allgemeine Handreichung kommt ihr keine rechtliche Verbindlichkeit zu."* (BfN page) | Handreichung p. 2; BfN page | yes |
| 5.5 | BfN-Schriften 721 | *"Diese Schriftenreihe wird unter den Bedingungen der Creative Commons Lizenz Namensnennung – keine Bearbeitung 4.0 International (CC BY - ND 4.0) zur Verfügung gestellt"* | BfN-Schriften 721 imprint | yes |
| 5.6 | HVE | No licence or terms of use found in the PDF (imprint lists MLUV, Froelich & Sporbeck) | HVE imprint | yes (absence) |
| 5.7 | BayKompV Biotopwertliste | No licence statement checked | — | no |
| 5.8 | Brandenburg Biotopliste xlsx | Not checked for licence | — | no |

## 6. Intended scale of application — risk for a 2.6 ha cell from the Kataster

| # | Caveat | Exact quote | Source | Read at source |
|---|---|---|---|---|
| 6.1 | Survey of each biotope in the impact area | § 4 Abs. 2 BKompV: *"Die im Einwirkungsbereich des Vorhabens liegenden Biotope sind zu erfassen und zu bewerten."* § 17 Abs. 4: *"Die Erfassung … erfolgt anhand der Kartieranleitung zu dieser Verordnung."* | BKompV | yes |
| 6.2 | Map scale 1:1 000–1:2 500 | Handreichung 2.2.2: *"Die Erfassung und Bewertung der Biotope im Einwirkungsbereich des Vorhabens hat gemäß § 5 Abs. 1 S. 1 BKompV flächendeckend unter Bezug auf Anlage 2 BKompV zu erfolgen. … Hierfür eignet sich in der Regel der Maßstab 1: 1.000 bis 1: 2.500"*; Kartieranleitung: *"Ein gröberes Auskartieren (z. B. im Maßstab 1 : 5.000) muss … nachvollziehbar begründet werden"* | Handreichung 2.2.2 (p. 21); BfN-Schriften 721 §2 | yes |
| 6.3 | Field work required; remote sensing not enough | *"Merkmale, die zur gutachterlichen Auf- oder Abwertung von Biotopen (§ 5 Abs. 1 BKompV) herangezogen werden sollen, werden ebenfalls im Gelände erfasst. Fernerkundliche Methoden können die Geländearbeit unterstützen, aber nicht vollständig ersetzen."* | BfN-Schriften 721, 2.1 | yes |
| 6.4 | Per-object ±3 adjustment is part of the value | § 5 Abs. 1 (see 1.4); Begründung: *"Nach Satz 3 erfolgt diese Prüfung auf der Objektebene"* | BKompV; BT-Drs. p. 165 | yes |
| 6.5 | Forest age in years needed; Kataster has diameter classes at most | Handreichung: *"Wie die jeweiligen Altersstufen mit Hilfe von Forst- oder Biotopdaten bestimmt bzw. im Gelände erfasst werden können, wird Gegenstand der zu erarbeitenden Kartieranleitung sein."* Brandenburg Band 1: *"Die Wuchsklasse (WK) wird für jede Baumart angegeben … zur Ansprache wird der Durchmesser in 1,3 m Höhe geschätzt"* (Waldbogen, i.e. intensity C). sela's ingested attributes (sources.md §2.12) list no age field | Handreichung p. 14; `Biotopkartierung-Brandenburg-Band-1-Methodik-2026.pdf` | yes |
| 6.6 | Kataster: 1:10 000 and aerial-only records | Band 1: *"Die Abgrenzung der Biotope sollte im Maßstab 1:10.000 gut lesbar sein"*; intensity *"A CIR-Luftbildinterpretation … Es wird nur der Biotoptyp, der Bearbeiter und das Datum der Luftbildinterpretation angegeben … Eine Überprüfung im Gelände findet nicht statt."* sela's Uckermark ingest: 47 565 of 219 208 overlaps are `A` (`docs/domain/evidence/2026-09-28-habitat/a_overlaps.out`) | Band 1 2026 pp. 2–4; repo | yes |
| 6.7 | Kataster is selective | sources.md §2.12: outside FFH areas and Großschutzgebiete only protected biotopes and FFH types; an empty cell is not evidence of absence — so a cell's *Ausgangsbiotop* (cropland, intensive grassland, pine plantation — the very starting states of restoration) is mostly **not in the Kataster** at all | repo | yes (repo) |
| 6.8 | BKompV is a compensation-accounting tool, not a landscape assessment | § 1 Abs. 1 (scope); Kartieranleitung: *"Die Kartierung wird durchgeführt, um anhand der Flächengrößen und Biotoptypenwerte den biotopwertbezogenen Kompensationsbedarf ermitteln zu können"* | BKompV; BfN-Schriften 721 | yes |

**Implication for the memo (my reading, not a source statement):** applying Anlage 2 to a 2.6 ha cell
would give a *type-level default value* (no ±3, no field check, forest age unknown → a range), and for
most restoration starting states the *Ausgangsbiotop* would have to come from another source (e.g. land
cover or InVeKoS), mapped to an Anlage 2 type by sela — a further mapping no published key covers.

---

## Open questions

1. **Label and double counting.** If the BKompV value is used, can sela call it "habitat value"? ZD 2
   includes ±2 for carbon and +1 for soil fertility; ZD 3 is aesthetics. The full per-type ZD split is
   not published (only Tab. 4 samples), so sela cannot strip ZD 2/3 out. Ask BfN (Fachgebiet II 4.2)
   whether the per-type ZD 1/2/3 table is available.
2. **Licence of the BfN translation keys** — no licence; BfN reserves all rights. Ask BfN for
   permission or a licence, or whether they count as *amtliche Werke* (§ 5 Abs. 2 UrhG).
3. **Which Brandenburg list version do the Kataster's `BIOTYP` codes follow** (2011 list, older, or
   the 2026 list)? Check against the ingested data; ask LfU (Referat N3).
4. **Is there an updated BB key** for the final BKompV (2020) and the 2026 Brandenburg list? The zip
   dates from 2020–2021; the 3 value mismatches suggest the draft. Ask BfN.
5. **Forest age**: can LFB forest-inventory data (Forsteinrichtung) supply stand age per cell, or must
   forest values be shown as a J/M/A range?
6. **Ausgangsbiotop outside the Kataster**: which source gives cropland/grassland intensity per cell
   (e.g. InVeKoS), and is mapping it to Anlage 2 types (e.g. 33.03.03 vs 33.05.03 by soil) defensible?
7. **Target biotope per restoration option** (e.g. peat rewetting → 05108 *wiedervernässtes
   Feuchtgrasland* 20, or → 35.01b 16, or → 37.02 16?) is a sela assumption; it needs an expert to
   own it, with the Anlage 5 B time bands as the only published anchor.
8. **Hessen KV 2018** — read Anlage 3 at source and confirm whether it lapses on 31.12.2026 (search
   summary only).
9. **Sachsen**: read the *Handlungsempfehlung zur Bewertung und Bilanzierung von Eingriffen im
   Freistaat Sachsen* (2009) at source; sela's second Land has its own numeric *Biotopwert* plus a BfN
   key.
10. **Brandenburg Flächenpoolverordnung (FPV, 24.02.2009)** — not read; HVE quotes it only for the
    10 % reduction and certification, no values.
11. Whether HVE 2009 is still the current ministerial guidance (no newer edition found, absence not
    proven).

## Not verified / limits of this research

- gesetze-im-internet.de HTML pages and dejure.org were reset by the proxy; the BKompV was read from
  the official consolidated PDF on gesetze-im-internet.de, § 5 UrhG from buzer.de.
- Finck et al. 2017, Mengel et al. 2018, the Hessen KV text, the Saxon Handlungsempfehlung, the FPV and
  the BayKompV Verordnung itself were not read.
- The Kataster's own code values were not available in this environment (no `data/`), so the key's fit
  to the real `BIOTYP` values is untested.
- Counts (643 valued Anlage 2 rows, 437 valued BB key rows, 3 mismatches) come from my own parsing of
  text extractions and may be off by a few rows from line wrapping.
