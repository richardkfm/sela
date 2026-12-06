# Research: Agri-PV (Agri-Photovoltaik) in Brandenburg — evidence for a decision memo

**Prepared:** 2026-12-06 (all retrievals on this date unless stated). **Band:** `0.3.x` research, no repo changes.
**Scope:** source research for `docs/domain/scoring-criteria.md` §2 (`develop_agripv`; all four criteria currently "open").
**Working files:** downloads in a session working folder (downloads were not committed; re-fetch from the URLs below) (each archive in its own `z_*` folder).

Conventions: **Read at source = yes** means the quoted wording was read in the primary document or
service response at the URL given. "Not read at source" marks anything from search snippets or
secondary sources. Officials' names in publisher documents are deliberately not reproduced; roles
are given instead.

## Hosts that blocked or failed (2026-12-06)

| Host | Result | Workaround used |
|---|---|---|
| `www.gesetze-im-internet.de` | `curl: (35) Recv failure: Connection reset by peer` (all three § URLs) | `www.buzer.de` (private consolidation, *not* the official text) |
| `gdk.gdi-de.org` (GDI-DE catalogue) | `curl: (52) Empty reply from server` | Brandenburg geoportal metadata (`geoportal.brandenburg.de/gs-json/xml?fileid=…`) and the publisher's own docs inside the archives |
| `inspire-geoportal.ec.europa.eu` | no response (code 000) | as above |
| `metaver.de` | HTTP 429 | not needed — the data and its documentation were read on `data.geobasis-bb.de` |
| `resource.bgr.de` | returns an "Open this link?" interstitial, not the record | BGR ArcGIS REST service description |
| `download.bgr.de/bgr/boden/SQR1000/` | HTTP 403 (directory listing denied) | none — SQR1000 file names/licence not read |
| `www.bgr.bund.de` | HTTP 400 | none |

---

## 1. Definition and regulatory frame

### 1.1 DIN SPEC 91434:2021-05 — categories, land loss, yield share

**Correction to the brief:** DIN SPEC 91434 is **not paid**. DIN Media lists it as free.

| # | Claim | Exact quote | Source | Read at source |
|---|---|---|---|---|
| 1.1.1 | Current, free PDF from DIN Media (registration required for checkout) | Product page: "Technische Regel [AKTUELL] DIN SPEC 91434:2021-05 Agri-Photovoltaik-Anlagen - Anforderungen an die landwirtschaftliche Hauptnutzung … Seiten 26 … Verfahren PAS … PDF-Download Sprache: Deutsch Kostenlos" (English, French, Spanish, Dutch, Polish translations also "Kostenlos") | https://www.dinmedia.de/de/technische-regel/din-spec-91434/337886742 | Yes (product page). The PDF itself was **not** downloaded from DIN Media (requires an account) |
| 1.1.2 | Copyright | "DIN Deutsches Institut für Normung e. V. ist Inhaber aller ausschließlichen Rechte weltweit – alle Rechte der Verwertung … sind weltweit DIN e. V. vorbehalten." | Title page of the DIN SPEC (copy below) | Yes |
| 1.1.3 | Two categories, defined by clearance height 2,10 m | Kategorie I: "gekennzeichnet durch eine Aufständerung mit lichter Höhe (mindestens 2,10 m) und einer landwirtschaftlichen Bewirtschaftung unter der Anlage". Kategorie II: "bodennah aufgeständerte Anlagen, bei denen die landwirtschaftliche Bewirtschaftung zwischen den Anlagenreihen stattfindet … Grundsätzlich ist die Fläche unter Modulen mit einer lichten Höhe unter 2,10 m als landwirtschaftlich nicht nutzbare Fläche (AN) anzusehen." (§4, pp. 10–11) | DIN SPEC 91434:2021-05, read in a copy hosted by LAVES Niedersachsen: https://laves.niedersachsen.de/download/210771/Din_Spec_Agri_PV.pdf | Yes — **but** see caveat below |
| 1.1.4 | Use forms 1A–1D / 2A–2D | Tabelle 1: "1A: Dauerkulturen und mehrjährige Kulturen — Obstbau, Beerenobstbau, Weinbau, Hopfen; 1B: Einjährige und überjährige Kulturen — Ackerkulturen, Gemüsekulturen, Wechselgrünland, Ackerfutter; 1C: Dauergrünland mit Schnittnutzung; 1D: Dauergrünland mit Weidenutzung" (same A–D for Kategorie II) (p. 10) | same | Yes |
| 1.1.5 | **Maximum land loss** | §5.2.3: "Der Verlust an landwirtschaftlich nutzbarer Fläche durch Aufbauten und Unterkonstruktionen darf höchstens 10 % der Gesamtprojektfläche bei Kategorie I und höchstens 15 % bei Kategorie II betragen." (p. 15) | same | Yes |
| 1.1.6 | **Minimum agricultural yield** | §5.2.10: "Es muss sichergestellt sein, dass der Ertrag der Kulturpflanze(n) auf der Gesamtprojektfläche nach dem Bau der Agri-PV-Anlage mindestens 66 % des Referenzertrages beträgt." §5.2.12: "Die maximale Ertragsreduktion von einem Drittel des Referenzertrages errechnet sich aus dem Flächenverlust durch die Aufständerung und aus einer Abschätzung des Ertragsverlustes, der durch Beschattung, ungleichmäßige Wasserverteilung, Veränderung des Mikroklimas … erzeugt werden." (p. 16) | same | Yes |
| 1.1.7 | Public summary agrees (secondary) | "Der Flächenverlust durch die Installation der Anlage darf in Kategorie I maximal 10 Prozent der Gesamtprojektfläche und in Kategorie II maximal 15 Prozent betragen." … "dass der landwirtschaftliche Ertrag nach dem Bau der Agri-PV-Anlage mindestens 66 Prozent des Referenzertrags beträgt. Als Referenzertrag dienen beispielsweise ein dreijähriger Durchschnittswert derselben landwirtschaftlichen Fläche" (printed p. 11 = PDF p. 13) | Fraunhofer ISE Leitfaden, 4. Aufl. 06/2025 (see §3) | Yes |
| 1.1.8 | Being converted into a full DIN standard; DIN SPEC applies unchanged meanwhile | Fraunhofer ISE: "Das Konsortium zur Entwicklung der DIN SPEC stimmte im Oktober 2024 für die Überführung der DIN SPEC 91434 in eine Norm. Während des Normierungsprozess gilt die aktuelle Version der DIN SPEC 91434 unverändert." (printed p. 11). Niedersachsen government answer of 01.07.2026: "Nach Auskunft des DIN wird im DIN-Arbeitsausschuss NA 057-03-08 AA „Solarenergienutzung in der Landwirtschaft" an der Überführung der DIN SPEC 91434 in eine reguläre DIN-Norm gearbeitet. Der Norm-Entwurf soll voraussichtlich im vierten Quartal 2027 veröffentlicht werden. Eine Veröffentlichung der finalen Norm ist für Ende 2028 bis Mitte 2029 von dort anvisiert." | Fraunhofer ISE guide; Niedersächsischer Landtag Drs. 19/11109: https://www.landtag-niedersachsen.de/drucksachen/drucksachen_19_12500/11001-11500/19-11109.pdf | Yes (both); DIN's own statement is reported second-hand by the Land government |

**Caveat on 1.1.3–1.1.6:** the LAVES-hosted PDF carries a per-customer DIN/Beuth download watermark (a
named company, dated 2023-07-28). It is the official text, but sela should obtain and cite its own
free copy from DIN Media rather than link to that re-hosted file. Quotations above are short
extracts for citation.

### 1.2 EEG 2023 — "besondere Solaranlagen"

Text read on **buzer.de** (consolidation stated as "zuletzt geändert durch Artikel 23 G. v.
18.12.2025 BGBl. 2025 I Nr. 347"), because gesetze-im-internet.de reset the connection. buzer is
not the official publication — re-verify against gesetze-im-internet.de / BGBl. before citing in the product.

| # | Claim | Exact quote | Source | Read at source |
|---|---|---|---|---|
| 1.2.1 | § 48 Abs. 1 Satz 1 Nr. 5: Agri-PV types a–c (Acker, Dauer-/mehrjährige Kulturen, Grünland), each excluding Moorboden, NSG, Nationalpark; Grünland additionally Natura 2000 / Anhang-I-LRT | "5. eine besondere Solaranlage ist, die im Fall der Buchstaben a bis e den Anforderungen entspricht, die in einer Festlegung der Bundesnetzagentur nach § 85c an sie gestellt werden, und errichtet worden ist a) auf Ackerflächen, die kein Moorboden sind und nicht rechtsverbindlich als Naturschutzgebiet im Sinn des § 23 des Bundesnaturschutzgesetzes oder als Nationalpark im Sinn des § 24 des Bundesnaturschutzgesetzes festgesetzt worden sind, mit gleichzeitigem Nutzpflanzenanbau auf derselben Fläche, b) auf Flächen, die kein Moorboden sind und nicht rechtsverbindlich als Naturschutzgebiet … festgesetzt worden sind, mit gleichzeitiger landwirtschaftlicher Nutzung in Form eines Anbaus von Dauerkulturen oder mehrjährigen Kulturen auf derselben Fläche, c) auf Grünland bei gleichzeitiger landwirtschaftlicher Nutzung als Dauergrünland, wenn die Fläche kein Moorboden ist, nicht rechtsverbindlich als Naturschutzgebiet … oder als Nationalpark … festgesetzt worden ist, nicht in einem Natura 2000-Gebiet im Sinn des § 7 Absatz 1 Nummer 8 des Bundesnaturschutzgesetzes liegt und kein Lebensraumtyp ist, der in Anhang I der Richtlinie 92/43/EWG aufgeführt ist, d) auf Parkplatzflächen, e) auf Moorböden, die entwässert und landwirtschaftlich genutzt worden sind, wenn die Flächen mit der Errichtung der Solaranlage dauerhaft wiedervernässt werden, oder f) …" | https://www.buzer.de/48_EEG_2023.htm | Yes (buzer) |
| 1.2.2 | § 37 Abs. 1 Nr. 3 (tendered segment) — same list a–f; Grünland excludes Natura 2000 / Anhang-I-LRT | "3. als besondere Solaranlagen, die im Fall der Buchstaben a bis e den Anforderungen entsprechen, die in einer Festlegung der Bundesnetzagentur nach § 85c an sie gestellt werden, a) auf Ackerflächen, die kein Moorboden sind, mit gleichzeitigem Nutzpflanzenanbau auf derselben Fläche, b) … c) auf Grünland, das kein Moorboden ist, bei gleichzeitiger landwirtschaftlicher Nutzung als Dauergrünland, wenn das Grünland nicht in einem Natura 2000-Gebiet … liegt und kein Lebensraumtyp ist, der in Anhang I der Richtlinie 92/43/EWG aufgeführt ist, …" | https://www.buzer.de/37_EEG_2023.htm | Yes (buzer) |
| 1.2.3 | Definition of "Moorboden" ties to the GAP GLÖZ-2 Kulisse | § 3 Nr. 34a: "„Moorboden" jeder Boden, der die Voraussetzungen des § 11 Absatz 2 der GAP-Konditionalitäten-Verordnung erfüllt und der Erstellung der Gebietskulisse nach § 11 Absatz 3 der GAP-Konditionalitäten-Verordnung zugrunde gelegt werden kann" | https://www.buzer.de/3_EEG_2023.htm | Yes (buzer) |
| 1.2.4 | Higher tariff ("Technologie-Bonus") for a–c only if elevated: vertical ≥ 0,80 m, otherwise ≥ 2,10 m clearance | § 48 Abs. 1b: "Der anzulegende Wert nach den Absätzen 1 und 1a erhöht sich für besondere Solaranlagen nach Absatz 1 Satz 1 Nummer 5 Buchstabe a bis c, die bei ausschließlich senkrecht ausgerichteten Solaranlagen insgesamt mit einer lichten Höhe von mindestens 0,80 Metern und sonst insgesamt mit einer lichten Höhe von mindestens 2,10 Metern aufgeständert sind, … um die Differenz zwischen dem jeweils im vorangegangenen Kalenderjahr im Untersegment für besondere Solaranlagen nach § 37b Absatz 2 geltenden Höchstwert und dem anzulegenden Wert nach Absatz 1." | https://www.buzer.de/48_EEG_2023.htm | Yes (buzer) |
| 1.2.5 | § 85c: BNetzA sets the requirements; the 2021 Festlegung applies to a, b, d until replaced; c and e first set on 1 July 2023 | "(1) Die Bundesnetzagentur bestimmt durch Festlegung nach § 29 des Energiewirtschaftsgesetzes die Anforderungen, die an die besonderen Solaranlagen nach § 37 Absatz 1 Nummer 3 Buchstabe a bis e und § 48 Absatz 1 Satz 1 Nummer 5 Buchstabe a bis e zu stellen sind. … (2) Für besondere Solaranlagen nach § 37 Absatz 1 Nummer 3 Buchstabe a, b und d und § 48 Absatz 1 Satz 1 Nummer 5 Buchstabe a, b und d ist die Festlegung der Bundesnetzagentur vom 1. Oktober 2021 auf Grund des § 15 der Innovationsausschreibungsverordnung … als Festlegung im Sinn des Absatzes 1 anzuwenden, bis eine abweichende Festlegung nach Absatz 1 zu diesen besonderen Solaranlagen ergeht. (3) Für besondere Solaranlagen nach § 37 Absatz 1 Nummer 3 Buchstabe c und e und § 48 Absatz 1 Satz 1 Nummer 5 Buchstabe c und e legt die Bundesnetzagentur zum 1. Juli 2023 erstmalig die Anforderungen mit sofortiger Wirkung fest." | https://www.buzer.de/85c_EEG_2023.htm | Yes (buzer) |

**Note:** the brief's "BNetzA Festlegung (2023)" covers only **Grünland (c) and wiedervernässte Moorböden (e)**.
Acker-Agri-PV (a) and Dauerkulturen (b) are still governed by the **2021** Festlegung (§ 85c Abs. 2).

### 1.3 BNetzA Festlegungen

| # | Claim | Exact quote | Source | Read at source |
|---|---|---|---|---|
| 1.3.1 | BNetzA page: which Festlegung applies to what | "Für die Anforderungen, die an besondere Solaranlagen auf Ackerflächen, landwirtschaftlichen Flächen mit Dauerkulturen oder mehrjährigen Kulturen und auf Parkplatzflächen gestellt werden, gilt die Festlegung (Az. 8175-07-00-21/1) … vom 1.Oktober 2021. Die Anforderungen für besondere Solaranlagen auf Grünland und auf entwässerten Moorböden sind im Rahmen der Festlegung (Az. 4.08.01.01/1#4) … bestimmt worden." | https://bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/Ausschreibungen/Solaranlagen1/BesondereSolaranlagen/start.html | Yes |
| 1.3.2 | 2021 Festlegung (Az. 8175-07-00-21/1), Ackerflächen definition | "Ackerflächen im Sinne dieser Festlegung sind Flächen, auf denen landwirtschaftlicher Ackerbau betrieben wird. Keine Ackerflächen im Sinne dieser Festlegung sind Flächen mit Dauergrünland, Dauerweideland oder Dauerkulturen." (p. 2) | https://data.bundesnetzagentur.de/Bundesnetzagentur/SharedDocs/Downloads/DE/Sachgebiete/Energie/Unternehmen_Institutionen/Ausschreibungen/Innovations/gezeichnetefestlegungoktober2021.pdf (scanned PDF, 18 pp.; read as page images) | Yes |
| 1.3.3 | 2021 Festlegung: DIN SPEC 91434 = presumption of "Stand der Technik"; 66 % yield; expert certificate at commissioning; re-confirmation every third year | "Die Einhaltung des Standes der Technik ist insbesondere erbracht, wenn die Solaranlagen und der Nutzpflanzenanbau bzw. der Anbau von Dauerkulturen oder mehrjährigen Kulturen auf den Flächen über die gesamte Förderdauer die Anforderungen der DIN SPEC 91434:2021-05 erfüllen." … "Die landwirtschaftliche Tätigkeit muss dabei, um dem Stand der Technik zu entsprechen, mindestens 66 Prozent des Ertrags der Kulturpflanzen eines Referenzertrags von einer Fläche ohne Solaranlagen erreichen." … "Anlagenbetreiber müssen bei der Inbetriebnahme die Einhaltung des Standes der Technik bezüglich der Errichtung der Solaranlagen durch ein Gutachten eines sachverständigen Gutachters gegenüber dem Netzbetreiber nachweisen. Nach Inbetriebnahme ist in jedem dritten Jahr die Weiterführung der landwirtschaftlichen Tätigkeit … durch eine gutachterliche Bestätigung nachzuweisen." (pp. 3–4) | same | Yes |
| 1.3.4 | 2021 Festlegung: definitions of Dauer-/mehrjährige Kulturen | "Dauerkulturen sind nicht in die Fruchtfolge einbezogene Kulturen, die für die Dauer von mindestens fünf Jahren auf den Flächen verbleiben und wiederkehrende Erträge liefern … Mehrjährige Kulturen sind Kulturen, die mindestens für die Dauer von zwei aufeinanderfolgenden Jahren auf der Fläche verbleiben." (p. 3) | same | Yes |
| 1.3.5 | 2023 Festlegung (Az. 4.08.01.01/1#4), Grünland: DIN SPEC again the presumption; land-loss proportionality | "c) Errichtung und Betrieb der besonderen Solaranlagen sowie die gleichzeitige Nutzung der Fläche als Dauergrünland nach Stand der Technik sind gegeben, wenn eine landwirtschaftliche Tätigkeit auf dieser Fläche ausgeübt wird, ohne dass die Grünlandbewirtschaftung in ihrer Intensität, Art, Dauer oder Zeitpunkt durch den Betrieb der besonderen Solaranlagen deutlich eingeschränkt wird. d) Der Stand der Technik gilt grundsätzlich als eingehalten, wenn Errichtung und Betrieb der besonderen Solaranlagen die Anforderungen der DIN SPEC 91434:2021-05 erfüllen. Insbesondere muss die bisherige landwirtschaftliche Nutzbarkeit der Fläche unter Berücksichtigung eines nach Stand der Technik angemessenen Flächenverlusts erhalten bleiben." (p. 2) | https://bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/Ausschreibungen/_DL/Solar1/BesondereSolaranlagen/Festlegung.pdf?__blob=publicationFile&v=2 (scanned, 25 pp.; pp. 1–2 read as images) | Yes (pp. 1–2 only) |
| 1.3.6 | 2023 Festlegung press release: Grünland expert proof; Moor minimum water levels | "Für besondere Solaranlagen auf Grünland wird insbesondere darauf abgestellt, dass die Doppelnutzung nach dem Stand der Technik zu erfolgen hat. … Nach Inbetriebnahme ist in jedem dritten Jahr die erforderliche Bewirtschaftung des Grünlands gegenüber dem Netzbetreiber durch eine gutachterliche Bestätigung nachzuweisen. Für besondere Solaranlagen auf wiedervernässten Moorböden bestimmt die Festlegung die bei der dauerhaften Wiedervernässung zu erreichenden Mindestwasserstände auf den Flächen." | https://www.bundesnetzagentur.de/SharedDocs/Pressemitteilungen/DE/2023/20230628_SolarGruenlandMoor.html | Yes |

Not read: pages 3–25 of the 2023 Festlegung (the Moor water-level values and Gründe).

### 1.4 § 35 Abs. 1 Nr. 9 BauGB — privileging

Read on buzer.de (stated consolidation "zuletzt geändert durch Artikel 8 Abs. 2 G. v. 23.07.2026 BGBl. 2026 I Nr. 226").

| # | Claim | Exact quote | Source | Read at source |
|---|---|---|---|---|
| 1.4.1 | Conditions: Agri-PV per § 48 (1) Nr. 5 a–c; räumlich-funktionaler Zusammenhang with a farm or Gartenbau business; ≤ 25 000 m² Grundfläche (= 2,5 ha); one installation per Hofstelle/Betriebsstandort | "9. der Nutzung solarer Strahlungsenergie durch besondere Solaranlagen im Sinne des § 48 Absatz 1 Satz 1 Nummer 5 Buchstabe a, b oder c des Erneuerbare-Energien-Gesetzes dient, unter folgenden Voraussetzungen: a) das Vorhaben steht in einem räumlich-funktionalen Zusammenhang mit einem Betrieb nach Nummer 1 oder 2, b) die Grundfläche der besonderen Solaranlage überschreitet nicht 25.000 Quadratmeter und c) es wird je Hofstelle oder Betriebsstandort nur eine Anlage betrieben," | https://www.buzer.de/35_BauGB.htm | Yes (buzer) |
| 1.4.2 | Plus Rückbauverpflichtung (secondary) | "Für die erwähnten Privilegierungen nach § 35 Abs. 1 Nr. 9 und 8 lit. b BauGB muss zudem eine Verpflichtungserklärung abgegeben werden, wonach das Vorhaben nach dauerhafter Aufgabe der zulässigen Nutzung zurückgebaut und Bodenversiegelungen beseitigt werden" (printed p. 67 = PDF p. 69, citing § 35 Abs. 5 S. 2 BauGB) | Fraunhofer ISE guide 2025 | Yes (guide); § 35 Abs. 5 itself not read |

**Implication for sela (advisory, not legal):** the privileging is tied to a farm business and a 2,5 ha
cap — neither is observable from sela's data. sela can state the rule, not whether a parcel qualifies.

---

## 2. Brandenburg data that could feed Agri-PV criteria

All files from the LGB open-data server `https://data.geobasis-bb.de/` (directory banner: "Lizenzinformationen:
Diese Daten stehen unter der Datenlizenz Deutschland Namensnennung 2.0, Bereitsteller: GeoBasis-DE / LGB.").
The per-dataset documentation inside each archive names the actual attribution, quoted below.

### 2a. Crop type per field — **yes, publicly downloadable, open licence**

| # | Claim | Exact quote | Source | Read at source |
|---|---|---|---|---|
| 2a.1 | Dataset: anonymised, field-level ("Schlag"/Teilfläche) InVeKoS application data, **Antragsjahr 2026**, one crop per Schlag | Product page: "Die Antragsdaten werden digital auf der Grundlage des Feldblockkatasters (DFBK) erstellt. In die Feldblöcke digitalisieren die landwirtschaftlichen Betriebe die Landschaftselemente und Schläge, die sie bearbeiten wollen, ein. Den Schlägen werden Attribute wie Kulturart, Bodennutzung, Bindungen (Restriktionen) und Größe zugeordnet … Den Schlägen ist immer nur eine Kulturart zugeordnet." Aktualisierung "07.10.2026", Maßstab "1 : 2400" | Geobroker product "Agrarantragsdaten": https://geobroker.geobasis-bb.de/gbss.php?MODE=GetProductInformation&PRODUCTID=996f8fd1-c662-4975-b680-3b611fcb5d1f ; file https://data.geobasis-bb.de/geofachdaten/Landwirtschaft/antrag.zip (114 MB, dated 2026-10-16) | Yes |
| 2a.2 | **Licence** | Archive documentation §5: "Nutzungsrechte: uneingeschränkt (OpenData) … Präsentation: Bei unveränderten Daten: © MLEUV, dl_de/by-2-0, Bei veränderten Daten: © MLEUV, dl_de/by-2-0, Daten geändert". Geobroker: "Datenlizenz Deutschland Namensnennung 2.0 — Quellenvermerk: Bei unveränderten Daten: ©MLEUV, dl-de/by-2-0, Bei veränderten Daten: ©MLEUV, dl-de/by-2-0, Daten verändert" | `dok/20261007_Doku_Antrag2026gem_anonymisiert..pdf` in antrag.zip; geobroker page above | Yes |
| 2a.3 | Content and fields: `code` = "Code der Nutzung" with `code_bez`; `tf_typ` HNF/LE/NAF/NBF/NNF; `herkunft` GEM = reported by applicant; plus Öko-Regelungen, GLÖZ-8 | "code Text 10 Für Teilflächentyp LE: Typ des LE; Sonst: Code der Nutzung" … "herkunft … GEM = vom Antragsteller gemeldet FEST = Ergebnis der Verwaltungskontrolle" … "GIS-Auflösung: 2,4 Meter" … "Bezugssystem der Lage: ETRS89 UTM Zone 33N (EPSG 25833)" | same doc | Yes |
| 2a.4 | Statistics stated by publisher | "antrag_gem_xx 288708 1.325.484,9714" (records, ha) | same doc | Yes; my own read of `antrag_land_gem.dbf` also gives 288 708 records, all `antragjahr` 2026, `herkunft` GEM |
| 2a.5 | **Personal-data handling, as stated by the publisher** | Doc: "„gemeldete" GIS-InVeKoS-Antragsdaten des Landes Brandenburg mit anonymisierten Betriebsnummern"; `gp_xx` = "anonymisierte Gesamtparzellennummer (eindeutig über den gesamten Datenbestand und ohne Verbindung zum Originalbetrieb)". Release correspondence shipped in the archive (LGB GIS-InVeKoS to the ministry's EU-Zahlstelle, 2019): "dass die anonymisierten Antragsdaten 2018 und Folgende vollständig anonymisiert und ohne jeglichen Personenbezug sind. Informationen wie die Betriebsnummer oder Angaben zur Schlagbezeichnung wurden ausdrücklich entfernt." Ministry reply (2025): "ich gehe davon aus, dass es sich hier nicht um personenbezogene Daten handelt … Im Wesentlichen ist es wichtig, dass bei der Veröffentlichung keine Rückschlüsse auf eine Person gezogen werden können." | antrag.zip `dok/20261007_…pdf` and `dok/erweiterte Freigabe anonymisierter Antragsdaten.pdf` | Yes |
| 2a.6 | Known artefact: cooperative areas appear twice | "Dadurch entstehen in den Geo-Daten Flächenüberlagerungen. Die beteiligten Kooperativen können … identifiziert werden." Field `auswertung`: "alle Datensätze von Kooperativen sind mit der Zeichenkette „Kooperative AUKM" gekennzeichnet" | same doc | Yes |
| 2a.7 | Code list (Nutzcodeliste 2026) is shipped; it has a column "Agri-PV-Anlage" marking codes combinable with an Agri-PV installation (value "APV") | Column header row of `Agrarfoerderantrag2026-Nutzcodeliste.xlsx`: "NC | Kulturart | Flächenkategorie | Förderfähig | Bejagungsschneise | Agroforstsystem (flächig) | Agri-PV-Anlage | …" | antrag.zip `dok/` | Yes |
| 2a.8 | Existing Agri-PV in the 2026 data (my count) | 10 Teilflächen carry bind_code "APV" / bind_name "Agri-PV Anlage" | my scan of `antrag_land_gem.dbf`, 2026-12-06 | Own analysis |
| 2a.9 | Crop mix 2026 (my aggregation, HNF only, cooperative duplicates excluded; 1 296 285 ha) | Mähweiden 15,0 %; Winterweichweizen 12,4 %; Silomais 11,2 %; Winterroggen 9,3 %; Wintergerste 8,0 %; Winterraps 7,1 %; Wiesen 5,7 %; ÖR 1a ohne Produktion 4,3 %; Mais (ohne Silomais) 3,1 %; Sonnenblumen 2,5 %; Ackergras 2,4 %; Luzerne 2,4 %; Wintertriticale 2,2 % … | own analysis of `antrag_land_gem.dbf` | Own analysis — **reported (gemeldet) data, not verified (festgestellt)** |
| 2a.10 | Years available | Only the current year (2026) is in the open-data file; product "Erstellung 14.07.2010", "Pflegeintervall jährlich". The geobroker offers a "benutzerkonfiguriert" download; whether earlier years can be ordered was **not** checked. Earlier correspondence mentions "anonymisierten Antragsdaten 2018 und Folgende" being released for the Geobroker. | geobroker page; Freigabe PDF | Partly |

### 2b. Soil quality (Bodenzahl / Ackerzahl)

| # | Claim | Exact quote | Source | Read at source |
|---|---|---|---|---|
| 2b.1 | **Parcel-scale Bodenschätzung (Ackerzahl/Grünlandzahl) is in the open ALKIS NAS extract** ("Bestandsdatenauszug ohne Eigentümer"), per Landkreis, Stichtag 01.10.2026, updated quarterly | Directory: "Stichtag 01.10.2026 (Aktualisierung vierteljährlich) … alkis_um.zip 2026-10-01 19:43 276M Bestandsdatenauszug ohne Eigentümer"; directory licence banner "Datenlizenz Deutschland Namensnennung 2.0, Bereitsteller: GeoBasis-DE / LGB" | https://data.geobasis-bb.de/geobasis/daten/alkis/Vektordaten/nas/ | Yes (listing + banner). No separate per-dataset licence doc read for ALKIS |
| 2b.2 | Objects present and attributes (my parse) | `AX_Bodenschaetzung` with `ackerzahlOderGruenlandzahl`, `bodenzahlOderGruenlandgrundzahl`, `bodenart`, `zustandsstufe`, `entstehungsart`, `klimastufe`, `wasserverhaeltnisse`, `nutzungsart`; also `AX_GrablochDerBodenschaetzung`. **Uckermark (alkis_um.zip): 104 818 AX_Bodenschaetzung objects, Acker-/Grünlandzahl range 1–81, median 38.** Brandenburg an der Havel: 4 598 objects, range 6–61, median 28. | own parse of the NAS GML, 2026-12-06 | Own analysis. **Areal completeness not checked** |
| 2b.3 | LBGR "Landwirtschaftliches Ertragspotenzial" — Bodenzahl **classes** (<30, 30–50, >50, dominant/subdominant), scale 1:300 000 | WFS feature `app:boertrag_lw` attribute `ertrag_bez`, e.g. "Bodenzahlen vorherrschend 30 - 50", "Bodenzahlen überwiegend >50 und verbreitet 30 - 50". Fees: "Nutzung erfolgt derzeit kostenfrei unter Beachtung des Urheberrechts. Die dargestellten Inhalte wurden für den Maßstab 1 : 300.000 erstellt und sind für Darstellungen in Maßstäben größer 1 : 100.000 nicht geeignet." | https://inspire.brandenburg.de/services/boertrag_wfs?REQUEST=GetCapabilities&SERVICE=WFS | Yes |
| 2b.4 | Its licence | "Es gelten die Bedingungen der Datenlizenz Deutschland – Namensnennung – Version 2.0: https://www.govdata.de/dl-de/by-2-0. Als Bezeichnung des Bereitstellers ist „© Landesamt für Bergbau, Geologie und Rohstoffe Brandenburg" anzugeben." | same (AccessConstraints); also metadata record https://geoportal.brandenburg.de/gs-json/xml?fileid=5ade3af0-d7f9-40d4-acc9-4750106c7ae4 | Yes |
| 2b.5 | Its method (estimate from Bodenformengesellschaften, not from Bodenschätzung records) | "wurde für die Karte Landwirtschaftliches Ertragpotenzial zunächst der Weg der potenziellen Ertragsschätzung, wie bei der Bestimmung der Bodenzahl der Bodenschätzung gewählt … Grundlage für diese Abschätzungen zur Ertragsfähigkeit der Böden sind die für Brandenburg verbreiteten Bodenformen in ihren häufigsten natürlich auftretenden Kombinationen (Bodenformengesellschaften)." | metadata record above | Yes |
| 2b.6 | BGR SQR1000 (national Müncheberg Soil Quality Rating), 0–102 points, base BÜK 1:1 000 000, 250 m raster layers | Service description: "Die Karte zeigt eine solche Anwendung des Verfahrens für die Ackerböden in Deutschland auf Basis der nutzungsdifferenzierten Bodenübersichtskarte von Deutschland im Maßstab 1:1.000.000. … Das finale Soil Quality Rating bewertet die Standorte in einer Skala zwischen 0 und 102 Punkten." Layer "SQR1000_250 Version 1.0"; copyrightText "(C) BGR: 2026" | https://services.bgr.de/arcgis/rest/services/boden/sqr1000/MapServer?f=json | Yes (service). **Licence not read** — resource.bgr.de interstitial, download.bgr.de 403. Search snippet (not read at source) cites attribution "Datenquelle: SQR1000 V1.0, (C) BGR, Hannover, 2013" and a "georeferenziertes TIFF (Rasterweite 250 m)" |
| 2b.7 | BÜK 300 | Not separately researched; the Ertragspotenzial above is the agricultural-yield evaluation at 1:300 000 | — | — |

### 2c. Field geometry — **yes: Feldblock (DFBK) geometry is open**

| # | Claim | Exact quote | Source | Read at source |
|---|---|---|---|---|
| 2c.1 | Digitales Feldblockkataster, validity year 2027 | "Bezeichnung: Digitales Feldblockkataster des Landes Brandenburg … Fachl. Gültigkeit: 01.01.2027 – 31.12.2027 Aktualisierungszyklus: mehrmals jährlich" … "Feldbloecke 90293 1325194,25" (records, ha) | `dok/Doku_DFBK_aktuell.html` in https://data.geobasis-bb.de/geofachdaten/Landwirtschaft/dfbk.zip (94 MB, 2026-11-30) | Yes |
| 2c.2 | Licence | "Nutzungsrechte: uneingeschränkt (OpenData) Präsentation: Bei unveränderten Daten: © MLEUV, dl_de/by-2-0, Bei veränderten Daten: © MLEUV, dl_de/by-2-0, Daten geändert" | same | Yes |
| 2c.3 | Resolution / CRS | "GIS-Auflösung: 2,4 Meter"; "ETRS89 UTM Zone 33N (EPSG 25833)"; source orthophotos "0,2 m Bodenauflösung" | same | Yes |
| 2c.4 | **Agri-PV is already a Feldblock category** | HBN_KAT list includes "AL-APV = Agri-PV auf Ackerfläche … DK-APV = Agri-PV auf Dauerkulturen … GL-APV = Agri-PV auf Grünland … GL-MO-APV = Agri-PV auf Grünland Moorflächen"; NBF_KAT "AP = Agri-PV nicht landwirtschaftlich nutzbare Fläche" | same | Yes. My count (2027 layer): AL 46 577, GL 40 510, DK 1 921, GL-ELP 1 094, **AL-APV 1**; no NBF of type AP found |
| 2c.5 | Feldblock vs. Schlag | A Feldblock is the reference parcel (`FB_ID`, `FL_BRUTTO_HA`, `FL_NETTO_HA`); the actual worked field (Schlag) geometry with crop is in the Antragsdaten (2a). Landscape elements (LE) and non-eligible areas (NBF) are separate layers with an assignment table. | same | Yes |
| 2c.6 | Related: GLÖZ-2 Moor Kulisse (the basis the EEG § 3 Nr. 34a "Moorboden" definition points to) is also open | "Bezeichnung: GLÖZ2-Moor … Förderperiode 2023-2027 … Nutzungsrechte: uneingeschränkt (open data) Präsentation: Bei unveränderten Daten: „© MLUK, dl_de/by-2-0"" | PDF in https://data.geobasis-bb.de/geofachdaten/Landwirtschaft/gloez2_moor.zip | Yes |

---

## 3. Energy density and yield for Agri-PV

Source: Fraunhofer ISE, *Agri-Photovoltaik: Chance für Landwirtschaft und Energiewende. Ein Leitfaden
für Deutschland*, **4. Auflage, Juni 2025** (84 pp.), https://www.ise.fraunhofer.de/content/dam/ise/de/documents/publications/studies/APV-Leitfaden.pdf
(landing page https://www.ise.fraunhofer.de/de/veroeffentlichungen/studien/agri-photovoltaik-chance-fuer-landwirtschaft-und-energiewende.html shows "Fraunhofer ISE | 4. Auflage | Juni 2025"). Read at source: **yes**.
Page numbers: printed page (PDF page = printed + 2). Licence of the guide: not stated in what was read — cite, don't reproduce figures.

| # | Claim | Exact quote | Page | Read at source |
|---|---|---|---|---|
| 3.1 | **Installed capacity per ha by system type** | "Der Flächenbedarf von hoch aufgeständerten Agri-PV-Systemen liegt typischerweise 20 bis 40 Prozent über dem von PV-FFA. Hoch aufgeständerte Agri-PV-Systeme erreichen somit eine Leistung von 500 bis 800 kWp pro Hektar, eine konventionelle PV-FFA je nach Anlagentyp dagegen 700 bis 1100 kWp pro Hektar. Bodennahe Agri-PV-Systeme erreichen hingegen nur etwa 250 bis 430 kWp pro Hektar, der Flächenbedarf ist in diesem Fall somit etwa drei Mal so hoch wie bei PV-FFA." | p. 56 (§5.6) | Yes |
| 3.2 | Cost-model assumptions per ha | "werden hier für hochaufgeständerte Agri-PV-Systeme ab vier Meter größere Modulabstände und damit eine geringere Leistung pro Fläche mit 600 kWp pro Hektar angenommen. … Für niedrige Dauerkulturen wie beispielsweise Beeren wird eine Leistung von 700 kWp pro Hektar … angenommen. Im Dauergrünland wird mit einer Leistung von 300 kWp pro Hektar gerechnet … Für PV-FFA wurde eine Leistung von einem MWp pro Hektar angesetzt." | p. 45 (§4.1) | Yes |
| 3.3 | Ground-level density in the national potential estimate | "Bei einer Belegungsdichte von 0,35 MWp pro Hektar eröffnet der Anbau von Futterpflanzen auf Dauergrünland ein Potenzial von weiteren 1200 GWp." | p. 12 | Yes |
| 3.4 | **Vertical bifacial: share of land still farmable** | "Ein neuer Ansatz, welcher die Bewirtschaftung der Fläche trotz bodennaher Aufständerung auf mindestens 90 Prozent der Fläche weiterhin zulässt, ist die Installation vertikaler Agri-PV-Systeme" | p. 42 | Yes |
| 3.5 | Heggelbach (elevated, bifacial, Lake Constance): density vs. PV-FFA | "Pro Hektar liegt die installierte Leistung der Anlage aufgrund der höheren Reihenabstände ca. 25 Prozent unter der von herkömmlichen PV-FFA." Technical data: "Grundfläche: 3400 m² … Installierte Leistung: 194,4 kWp" | pp. 15–16 | Yes |
| 3.6 | Heggelbach specific yield (site-specific, southern Germany — **not transferable to Brandenburg**) | "In den ersten zwölf Monaten (September 2016 bis September 2017) hat die Agri-PV-Anlage 1266 kWh Strom pro installiertem kWp erzeugt. Dieses Ergebnis liegt ein Drittel über dem deutschlandweiten Durchschnitt von 950 kWh pro kWp. Dies ist zum einen auf die hohe Sonneneinstrahlung in der Region, zum anderen auf die Mehrerträge durch die bifazialen PV-Module zurückzuführen." 2018: "1 285,3 kWh pro kWp" | p. 16 | Yes |
| 3.7 | Land-use efficiency | "Bereits im ersten Projektjahr 2017 konnte eine Steigerung der Landnutzungsrate auf ca. 160 Prozent nachgewiesen werden." Abb. 15: up to "186 Prozent" (potatoes 2018) | pp. 15–16 | Yes |
| 3.8 | Crop yield loss guidance under elevated systems | "In niederschlagsreichen Jahren hingegen muss bei Kulturen wie Kartoffeln, Weizen und anderen Getreidearten (Gerste, Roggen oder Triticale) unter feststehenden Unterkonstruktionen im Fall von Heggelbach mit Ertragseinbußen von bis zu 20 Prozent gerechnet werden. … Als Empfehlung … gilt, dass die Ertragseinbußen insgesamt 20 Prozent nicht übersteigen sollten." | p. 41 | Yes |
| 3.9 | North/East Germany: larger arable systems | "In großflächigen Regionen Nord- und Ostdeutschlands könnten hingegen größere Systeme im Ackerbau sinnvoll sein, nicht zuletzt, um die geringere jährliche Sonneneinstrahlung wirtschaftlich durch Skaleneffekte zu kompensieren." | p. 56 | Yes |

**Not found in the guide:** a specific yield (kWh/kWp) for **vertical bifacial east–west** systems, or any
Brandenburg-specific yield. The guide lists vertical reference plants (e.g. "Eppelborn-Dirmingen … Vertikale
PV-Module | 2000 kWp | 2018", p. 24) without kWh/kWp. A vertical-system yield factor relative to
sela's `pv-yield-v1` would need another citable source (open question).

---

## 4. Crop shade tolerance — citable classification

| # | Claim | Exact quote | Source | Read at source |
|---|---|---|---|---|
| 4.1 | **Peer-reviewed, open-access classification** into "shade benefiting / shade tolerant / shade susceptible", nine crop types, from a meta-analysis of 58 studies | "Shade benefiting crops are defined as crops experiencing a yield increase at low levels of shading with declining yield only prevalent at higher levels of shade. Shade tolerant crops experience a decline in yield that is less than proportional to the level of shading. Shade susceptible crops, on the other hand, are defined as crops that show a disproportionately large decline in yield with shading." (p. 2) | Laub M., Pataczek L., Feuerbacher A., Zikeli S., Högy P. (2022): Contrasting yield responses at varying levels of shade suggest different suitability of crops for dual land-use systems: a meta-analysis. *Agronomy for Sustainable Development* 42:51. https://doi.org/10.1007/s13593-022-00783-7 ; PDF https://link.springer.com/content/pdf/10.1007/s13593-022-00783-7.pdf | Yes |
| 4.2 | The nine crop types | "Data on the individual crops were aggregated to the following nine crop types based on crop physiology and data availability: berries, fruits, fruity vegetables, leafy vegetables, C3 cereals, maize, tubers/root crops, grain legumes, as well as forages (including grasses, forage legumes and multispecies forage stands). The table containing the complete dataset of the analysis can be found in the Zenodo repository (doi: 10.5281/zenodo.5716091)." (p. 4) | same | Yes |
| 4.3 | Headline results | Abstract: "Most crops tolerate reduced solar radiation up to 15%, showing a less than proportional yield decline. … Berries, fruits and fruity vegetables benefited from reduction in solar radiation up to 30%. Forages, leafy vegetables, tubers/root crops, and C3 cereals initially showed less than proportional crop yield loss. In contrast, maize and grain legumes experienced strong crop yield losses even at low shade levels." (p. 1) | same | Yes |
| 4.4 | Numbers at 40 % radiation reduction (RSR) | "For maize … the estimated yield at 40% RSR is 45% (95% CI 37 to 56%). … grain legumes … Estimated yields at 40% RSR are 50% (CI 41 to 61%). … Forages are also estimated to have little susceptibility to RSR with an estimated yield of 103% at 20% RSR and 93% at 40% RSR (CI at 40% RSR: 75 to 117%). For leafy vegetables the estimate for 40% RSR is 86% (CI 61 to 120%)." (p. 6) | same | Yes |
| 4.5 | C3 cereals — **two statements that need reconciling** | Results: "C3 cereals only have a less than proportional yield decline until 15% RSR." (p. 6). Discussion: "C3 cereals are not shade benefiting, but shade tolerant until 50% RSR and shade susceptible with a RSR of > 50% (Table S 2)." (p. 7) | same | Yes (Table S2 not read) |
| 4.6 | Licence | "Open Access This article is licensed under a Creative Commons Attribution 4.0 International License" (p. 10) | same | Yes |
| 4.7 | Authors' own caveat | "As the large prediction intervals suggest, absolute yields will be site dependent and influenced by factors such as soil fertility and water availability. Notwithstanding, our results allow to assess the relative shade tolerance of different cop types compared to one another" (p. 7) | same | Yes |
| 4.8 | Fraunhofer ISE guide: qualitative only (no formal table) | "Nach derzeitigem Kenntnisstand eignen sich grundsätzlich alle Kulturpflanzen für den Anbau unter einer Agri-PV-Anlage … Ausgesprochen schattentolerante Kulturen wie Blattgemüsearten (z. B. Salat), Feldfutterarten (Kleegras), verschiedene Kern-, Stein- und Beerenobstarten sowie andere Sonderkulturen (z. B. Bärlauch, Spargel, Hopfen) scheinen besonders geeignet." (p. 40). "Mais eignet sich in gemäßigten Breiten aufgrund seiner Charakteristika als C4-Pflanze … kaum für den Anbau unter Teilverschattung. Erfahrungen mit anderen verbreiteten Kulturen wie Raps, Rüben und Leguminosen stehen noch aus." (p. 41) | Fraunhofer ISE guide 2025 | Yes |

**Fit to Brandenburg's crop mix (my mapping, not a source claim):** Laub et al. cover grassland/forage
(Mähweiden, Wiesen, Ackergras, Luzerne ≈ 25 %), C3 cereals (Weizen, Roggen, Gerste, Triticale, Hafer
≈ 34 %), maize (≈ 14 %, susceptible), grain legumes (Erbsen, Lupinen, susceptible). **Oilseeds
(Winterraps 7,1 %, Sonnenblumen 2,5 %) are not among the nine types**, and the Fraunhofer guide says
experience with Raps is lacking — these would have to be shown as *nicht klassifiziert*.

---

## Open questions

**Blocking for a criterion that uses the data:**
1. **Crop ≠ site property.** The Antragsdaten give the *2026 reported* crop of a rotating field; Agri-PV runs 20+ years. A shade-tolerance criterion on one year's crop would describe the current tenant's choice, not the land. Decide whether to show it as current use ("aktuell angebaut") rather than as suitability, or to use multi-year data (availability of earlier years via geobroker not verified).
2. **Bodenschätzung coverage** in the open ALKIS extract: object counts were read, areal completeness per Landkreis was not. Also whether Ackerzahl "higher_better" is the right direction for Agri-PV (high-quality soils are where land-loss matters most; the direction is a scoring decision under the `CLAUDE.md` §3 gate).
3. **ALKIS licence specifics:** only the directory banner (dl-de/by-2-0, GeoBasis-DE / LGB) was read; no dataset-specific note on the Bodenschätzung part (originally finance-administration data) was found.
4. **BNetzA 2023 Festlegung pp. 3–25** (Moor water levels, Nachweise) not read; 2021 Festlegung read pp. 2–4 only.

**Non-blocking:**
5. buzer.de is a private consolidation; re-verify §§ 3, 37, 48, 85c EEG and § 35 BauGB on gesetze-im-internet.de when reachable.
6. BGR SQR1000 licence and download files not read (hosts blocked); the LBGR 1:300 000 class map and ALKIS Bodenschätzung make it secondary.
7. No citable kWh/kWp for vertical bifacial east–west systems found; the Fraunhofer figures are kWp/ha ranges only. Heggelbach's 1266–1285 kWh/kWp is a southern-German site and should not be used for Brandenburg.
8. Laub et al. Table S2 (per-type, per-RSR estimates) and the Zenodo dataset (10.5281/zenodo.5716091) not read; reconcile the C3-cereal statements (15 % vs 50 % RSR).
9. DIN SPEC 91434 → DIN norm: draft expected Q4 2027, final end 2028–mid 2029 (per DIN via Niedersachsen); thresholds may change.
10. Whether a Schlag/Feldblock geometry can stand in for "machinery access" needs a defined metric (size, compactness, width) — none of the sources defines one; DIN SPEC §5.2.4 *Bearbeitbarkeit* is qualitative.
11. The 10 APV-coded Teilflächen / 1 AL-APV Feldblock could be used as a reality check (where Agri-PV exists today) — not explored.
12. LAVES-hosted DIN SPEC copy bears a customer watermark; obtain sela's own free copy from DIN Media before citing page numbers in the product.

## Facts possibly worth remembering (all learned in this research, 2026-12-06)
- DIN SPEC 91434:2021-05 is a free download from DIN Media (not paid).
- Brandenburg publishes field-level crop data (anonymised Antragsdaten 2026), Feldblockkataster 2027 (with Agri-PV categories) and GLÖZ-2 Moor Kulisse as open data under dl-de/by-2-0 (© MLEUV) on data.geobasis-bb.de/geofachdaten/Landwirtschaft/.
- Open ALKIS NAS extracts for Brandenburg contain AX_Bodenschaetzung with Acker-/Grünlandzahl.
- gesetze-im-internet.de, gdk.gdi-de.org and inspire-geoportal.ec.europa.eu were unreachable from this environment; buzer.de and bundesnetzagentur.de were reachable.
