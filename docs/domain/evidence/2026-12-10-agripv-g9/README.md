# Evidence — G9 verifications for Agri-PV, 2026-12-10

The verifications `docs/domain/decision-memo-agripv.md` G9 made a condition for Phase B: a
licence note for the ALKIS *Bodenschätzung* specifically, and the laws re-read at
gesetze-im-internet.de instead of a private consolidation. The text below is the research log as it
was reported on 2026-12-10, every quote copied from the fetched page. Downloaded files were not
committed. Two results changed sela's wording: § 3 Nr. 34a EEG cites § 11 GAPKondV, not "GLÖZ 2";
and §§ 37 and 48 EEG have a letter f. Both were corrected in the memo and in
`lib/scoring/agripv-rules.ts`.

Still open from G9: sela's own copy of DIN SPEC 91434:2021-05 from DIN Media (the owner will
obtain it); the areal completeness of the Bodenschätzung, measured on the Uckermark in
`docs/data/sources.md` §2.16.

---

All pages below were retrieved on 2026-12-10 with curl through the proxy. Every quote was copied from the fetched text.

## A — Brandenburg ALKIS licence, including Bodenschätzung

**A1. Directory banner.** https://data.geobasis-bb.de/geobasis/daten/alkis/Vektordaten/nas/ returned 200.
- Quote: "Lizenzinformationen: Diese Daten stehen unter der Datenlizenz Deutschland Namensnennung 2.0, Bereitsteller: GeoBasis-DE / LGB. Stichtag 01.10.2026 (Aktualisierung vierteljährlich)". Each zip, including alkis_um.zip (276M, dated 2026-10-01), is labelled "Bestandsdatenauszug ohne Eigentümer".
- The page links to the Geobroker product `aProductName=ALKIS-Daten` and to Geoportal metadata record fileid `6de36219-3e68-489e-8ebc-632e5ffb6dc9`.

**A2. Geobroker product page.** https://geobroker.geobasis-bb.de/index.php?aProductName=ALKIS-Daten returned 200.
- Description: "…Objektbereiche wie Flurstücke, Gebäude, Flächen der tatsächlichen Nutzung, Flächen der Bodenschätzung und Eigentümer… Die Daten werden über automatisierte Verfahren oder Selbstentnahme kostenfrei bereitgestellt. Für Eigentümerdaten ist ein berechtigtes Interesse nachzuweisen."
- "Beschränkungen des öffentlichen Zugangs andere Beschränkungen: Die Daten können gemäß der AGNB der LGB ( https://geobasis-bb.de/lgb/de/agnb ) genutzt werden. dl-by-de/2.0 , Quelle: © GeoBasis-DE/LGB, dl-de/by-2-0"
- Verdict: a product-specific licence statement, and the product description explicitly includes Bodenschätzung.

**A3. Metadata record.** https://geoportal.brandenburg.de/gs-json/xml?fileid=6de36219-3e68-489e-8ebc-632e5ffb6dc9 returned 200. The GDI-DE catalogue (gdk.gdi-de.org CSW GetRecordById, same id) returned an identical record.
- Title: "Amtliches Liegenschaftskatasterinformationssystem (ALKIS-Daten)"; dateStamp 2025-03-06T08:07:34.
- useConstraints = otherRestrictions, with otherConstraints:
  - "Die Daten können gemäß der AGNB der LGB (https://geobasis-bb.de/lgb/de/agnb) genutzt werden."
  - `{"id":"dl-by-de/2.0","name":"Datenlizenz Deutschland - Namensnennung - Version 2.0","url":"https://www.govdata.de/dl-de/by-2-0","quelle":"Quelle: © GeoBasis-DE/LGB, dl-de/by-2-0"}`
- accessConstraints = otherRestrictions, with "Es gelten keine Zugriffsbeschränkungen" (INSPIRE noLimitations).
- The abstract lists "Flächen der Bodenschätzung", the same wording as the Geobroker page.
- Verdict: this is the dataset-specific licence record. The record has no useLimitation element.

**A4. LGB AGNB.** https://geobasis-bb.de/lgb/de/agnb/ returned 200 ("Stand: 20.03.2026").
- 6.1: "Die Nutzung von sowohl entgeltfrei wie auch entgeltpflichtig bereitgestellten Geobasisdaten ist vorbehaltlich abweichender Regelungen nach Nr. 6.3 für alle derzeit bekannten sowie für alle zukünftig bekannten Zwecke kommerzieller und nicht kommerzieller Nutzung entgeltfrei unter der „Datenlizenz Deutschland – Namensnennung - Version 2.0" erlaubt." The required attribution is "© GeoBasis-DE/LGB (Jahr), dl-de/by-2-0, Daten geändert".
- 6.3: the only exception is owner data: "Die „Datenlizenz Deutschland – Namensnennung - Version 2.0" gilt nicht für die Nutzung der personenbezogenen Daten."
- 2.4: "Daten des Liegenschaftskatasters dürfen weder vom Kunden noch von einem Dritten als amtliche Auszüge aus dem Liegenschaftskataster verwendet werden. Es ist ein deutlicher Hinweis anzubringen, dass die betreffende Darstellung auf der Grundlage des Liegenschaftskatasters basiert, kein amtlicher Nachweis ist…"
- The words "Bodenschätzung" and "Finanz…" do not appear anywhere in the AGNB.

**A5. BbgGeoNutzV of 23.12.2019 (GVBl. II Nr. 2/2020) and its Anlage.** Linked from https://geobasis-bb.de/lgb/de/geodaten/open-data/; the PDFs are at https://bravors.brandenburg.de/fm/76/GVBl_II_02_2020.pdf and …-Anlage.pdf (both 200). The current version on https://bravors.brandenburg.de/verordnungen/bbggeonutzv shows the same § 3 text.
- § 3 (1): "Für die Nutzung der Geobasisinformationen nach § 1 einschließlich zugehöriger Metadaten und Datendienste gelten die … einheitlichen Lizenzbedingungen „Datenlizenz Deutschland - Namensnennung" in der jeweils geltenden Version."
- Anlage ("Stand 27.11.2019"), ALKIS row:
  - Produktteilmenge: "Flurstücke, Gebäude, Tatsächliche Nutzung, Bodenschätzung, Netzpunkte, Eigentümer (*) (*)nur bei Vorliegen eines berechtigten Interesses".
  - Vorkonfigurierter (landesweiter) Download: "Flurstücke, Gebäude, Tatsächliche Nutzung, Bodenschätzung, Netzpunkte" as "Vektordaten: NAS (landkreisweise)".
  - Shape is offered "außer Bodenschätzung, Netzpunkte"; this is a format limit, not a licence limit.
- Verdict: **this is the strongest source.** It is a binding ordinance that names Bodenschätzung as part of the free standard product, in exactly the per-Landkreis NAS form we use, and § 3 puts it under DL-DE/BY.

**A6. BbgVermG.** https://bravors.brandenburg.de/gesetze/bbgvermg returned 200; "zuletzt geändert durch Artikel 3 des Gesetzes vom 26. November 2026 … treten am 1. Januar 2027 in Kraft".
- § 10 (1): "Die Geobasisinformationen sind allen bereitzustellen."
- § 10 (2): "Digitale Geobasisinformationen sind nach Maßgabe der Rechtsverordnung nach Absatz 9 für die kommerzielle und nicht kommerzielle Nutzung entgeltfrei bereitzustellen, soweit durch besondere Rechtsvorschrift nichts anderes bestimmt ist oder vertragliche oder gesetzliche Rechte Dritter dem nicht entgegenstehen."
- The law does not mention Bodenschätzung. § 11 lists the cadastre content only in general terms.
- I found no restriction on Bodenschätzung in any source. The "Rechte Dritter" clause is the only theoretical opening, and A5 states the inclusion explicitly.

**Overall verdict for A:** cite A3 (metadata) plus A5 (BbgGeoNutzV Anlage) as the dataset-specific licence: DL-DE/BY-2.0, "© GeoBasis-DE/LGB", Bodenschätzung included. Also follow AGNB 2.4: label the output "kein amtlicher Nachweis".

## B — gesetze-im-internet.de

**Retrieval.** §3, §37 and BauGB §35 returned 200 on the first try. §48, §85c, the BauGB index and both full-text pages each failed at least once with "curl: (35) Recv failure: Connection reset by peer", then returned 200 on retry. No other site was used.

**Stand lines** (from the full-text pages):
- EEG (BJNR106610014.html): "Stand: Zuletzt geändert durch Art. 23 G v. 18.12.2025 I Nr. 347".
- BauGB (BJNR003410960.html): "Stand: Neugefasst durch Bek. v. 3.11.2017 I 3634 zuletzt geändert durch Art. 8 Abs. 2 G v. 23.7.2026 I Nr. 226".

**§ 3 Nr. 34a EEG:** "„Moorboden" jeder Boden, der die Voraussetzungen des § 11 Absatz 2 der GAP-Konditionalitäten-Verordnung erfüllt und der Erstellung der Gebietskulisse nach § 11 Absatz 3 der GAP-Konditionalitäten-Verordnung zugrunde gelegt werden kann,"
- The text does not contain the words "GLÖZ 2". It refers to § 11 GAPKondV ("Gebietskulisse" for "Feuchtgebiete und Moore", ≥7,5 % organic carbon …).

**§ 37 Abs. 1 Nr. 3 EEG:** "als besondere Solaranlagen, die im Fall der Buchstaben a bis e den Anforderungen entsprechen, die in einer Festlegung der Bundesnetzagentur nach § 85c an sie gestellt werden,
- a) auf Ackerflächen, die kein Moorboden sind, mit gleichzeitigem Nutzpflanzenanbau auf derselben Fläche,
- b) auf Flächen, die kein Moorboden sind, mit gleichzeitiger landwirtschaftlicher Nutzung in Form eines Anbaus von Dauerkulturen oder mehrjährigen Kulturen auf derselben Fläche,
- c) auf Grünland, das kein Moorboden ist, bei gleichzeitiger landwirtschaftlicher Nutzung als Dauergrünland, wenn das Grünland nicht in einem Natura 2000-Gebiet im Sinn des § 7 Absatz 1 Nummer 8 des Bundesnaturschutzgesetzes liegt und kein Lebensraumtyp ist, der in Anhang I der Richtlinie 92/43/EWG aufgeführt ist,
- d) auf Parkplatzflächen,
- e) auf Moorböden, die entwässert und landwirtschaftlich genutzt worden sind, wenn die Flächen mit der Errichtung der Solaranlage dauerhaft wiedervernässt werden, oder
- f) [künstliches / erheblich verändertes Gewässer nach § 3 Nr. 4/5 WHG]."

Note: there is a **letter f**, not only a–e.

**§ 48 Abs. 1 Satz 1 Nr. 5 EEG:** "eine besondere Solaranlage ist, die im Fall der Buchstaben a bis e den Anforderungen entspricht, die in einer Festlegung der Bundesnetzagentur nach § 85c an sie gestellt werden, und errichtet worden ist
- a) auf Ackerflächen, die kein Moorboden sind und nicht rechtsverbindlich als Naturschutzgebiet im Sinn des § 23 des Bundesnaturschutzgesetzes oder als Nationalpark im Sinn des § 24 des Bundesnaturschutzgesetzes festgesetzt worden sind, mit gleichzeitigem Nutzpflanzenanbau auf derselben Fläche,
- b) [the same exclusions] … mit gleichzeitiger landwirtschaftlicher Nutzung in Form eines Anbaus von Dauerkulturen oder mehrjährigen Kulturen auf derselben Fläche,
- c) auf Grünland bei gleichzeitiger landwirtschaftlicher Nutzung als Dauergrünland, wenn die Fläche kein Moorboden ist, nicht rechtsverbindlich als Naturschutzgebiet … oder als Nationalpark … festgesetzt worden ist, nicht in einem Natura 2000-Gebiet im Sinn des § 7 Absatz 1 Nummer 8 des Bundesnaturschutzgesetzes liegt und kein Lebensraumtyp ist, der in Anhang I der Richtlinie 92/43/EWG aufgeführt ist,"

Letters d–f follow, as in § 37.

**§ 48 Abs. 1b EEG (present):** "…erhöht sich für besondere Solaranlagen nach Absatz 1 Satz 1 Nummer 5 Buchstabe a bis c, die bei ausschließlich senkrecht ausgerichteten Solaranlagen insgesamt mit einer lichten Höhe von mindestens 0,80 Metern und sonst insgesamt mit einer lichten Höhe von mindestens 2,10 Metern aufgeständert sind, … um die Differenz zwischen dem … Höchstwert und dem anzulegenden Wert nach Absatz 1."

**§ 85c EEG:**
- (1): "Die Bundesnetzagentur bestimmt durch Festlegung nach § 29 des Energiewirtschaftsgesetzes die Anforderungen, die an die besonderen Solaranlagen nach § 37 Absatz 1 Nummer 3 Buchstabe a bis e und § 48 Absatz 1 Satz 1 Nummer 5 Buchstabe a bis e zu stellen sind."
- (2): for a, b and d, "die Festlegung der Bundesnetzagentur vom 1. Oktober 2021 auf Grund des § 15 der Innovationsausschreibungsverordnung … anzuwenden, bis eine abweichende Festlegung nach Absatz 1 … ergeht."
- (3): for c and e, the BNetzA sets the requirements "zum 1. Juli 2023 erstmalig".

**§ 35 Abs. 1 Nr. 9 BauGB:** "der Nutzung solarer Strahlungsenergie durch besondere Solaranlagen im Sinne des § 48 Absatz 1 Satz 1 Nummer 5 Buchstabe a, b oder c des Erneuerbare-Energien-Gesetzes dient, unter folgenden Voraussetzungen:
- a) das Vorhaben steht in einem räumlich-funktionalen Zusammenhang mit einem Betrieb nach Nummer 1 oder 2,
- b) die Grundfläche der besonderen Solaranlage überschreitet nicht 25 000 Quadratmeter und
- c) es wird je Hofstelle oder Betriebsstandort nur eine Anlage betrieben,"

**Verdict for B:** all six provisions are confirmed verbatim on the official federal site. Two corrections to our current wording:
1. § 3 Nr. 34a cites § 11 GAPKondV and does not name GLÖZ 2.
2. § 37 Abs. 1 Nr. 3 and § 48 Abs. 1 Nr. 5 both have a letter f (Gewässer). The BNetzA Festlegung under § 85c covers only a–e.

