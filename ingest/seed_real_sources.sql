-- The real datasets sela has actually fetched, with the exact
-- Quellenvermerk each publisher demands (docs/data/sources.md §3).
--
-- Idempotent: re-running updates the rows rather than failing, because a
-- publisher revising its required notice is a thing that happens and must be
-- correctable by re-running the seed, not by hand-editing a database.
--
-- `<Jahr>` is left as a placeholder and resolved at render time from
-- retrieved_at (lib/attribution.ts) — every licence here asks for the year of
-- last data retrieval, which for a pinned artefact is when sela fetched it and
-- does not change because the calendar did.
--
-- NOTE none of these rows makes anything publishable on its own. They satisfy
-- docs/data/sources.md §7 condition 4 (the notice exists and renders). Since
-- 2026-09-23 the real ingest (ingest/real/) writes criterion_value rows that
-- cite them; since 2026-10-10 for Brandenburg and Sachsen as a whole (ADR-0012).

INSERT INTO source (
  id, dataset, publisher, version, retrieved_at, licence, redistributable, url,
  attribution, attribution_url, change_notice_required
) VALUES
  (
    'bkg-clc5',
    'CORINE Land Cover 5 ha (CLC5), Stand 2018',
    'Bundesamt für Kartographie und Geodäsie (BKG)',
    'CLC5 2018, abgeleitet aus LBM-DE2018 (Neubearbeitung 2021)',
    DATE '2026-09-19',
    'dl-de/by-2-0',
    true,
    'https://daten.gdz.bkg.bund.de/produkte/dlm/clc5_2018/aktuell/clc5_2018.utm32s.shape.zip',
    -- The archive's own quellenvermerk_datenlizenz_deutschland.txt gives
    -- "© GeoBasis-DE / BKG <Jahr>"; BKG's catalogue record appends the licence
    -- label. Carrying both satisfies either reading — see sources.md §3.
    '© GeoBasis-DE / BKG <Jahr> dl-de/by-2-0',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  (
    'dwd-cdc-radiation',
    'Gridded annual sum of incoming shortwave radiation (global radiation) on the horizontal plain for Germany, Version V003',
    'Deutscher Wetterdienst, Climate Data Center (CDC)',
    'V003, Jahresraster 1991–2025',
    DATE '2026-09-19',
    'CC BY 4.0',
    true,
    'https://opendata.dwd.de/climate_environment/CDC/grids_germany/annual/radiation_global/',
    -- §7 DWD-Gesetz asks for the source note at the information used; the
    -- dataset's own citation lives in `dataset` above rather than being
    -- crammed into a footer line.
    'Quelle: Deutscher Wetterdienst',
    'https://www.dwd.de',
    true
  ),
  (
    'bkg-vg25',
    'Verwaltungsgebiete 1:25 000 (VG25), Produktstand 31.12.2025',
    'Bundesamt für Kartographie und Geodäsie (BKG)',
    'VG25, Produktstand 2025-12-31',
    DATE '2026-09-19',
    'CC BY 4.0',
    true,
    'https://daten.gdz.bkg.bund.de/produkte/vg/vg25_ebenen/aktuell/vg25.utm32s.gpkg.zip',
    -- Note: "© BKG", WITHOUT the "GeoBasis-DE /" prefix CLC5 uses, and CC BY
    -- 4.0 rather than dl-de/by-2-0. Same agency, same host, different notice.
    '© BKG <Jahr> CC BY 4.0, Datenquellen: https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_vg25.pdf',
    'https://creativecommons.org/licenses/by/4.0',
    true
  ),
  (
    'bkg-dgm200',
    'Digitales Geländemodell Gitterweite 200 m (DGM200), Stand 31.12.2019',
    'Bundesamt für Kartographie und Geodäsie (BKG)',
    'DGM200, abgeleitet aus DGM5; Brandenburg: Ausgangsdaten 2009–2017',
    DATE '2026-09-23',
    'dl-de/by-2-0',
    true,
    'https://daten.gdz.bkg.bund.de/produkte/dgm/dgm200/2020/dgm200.utm32s.geotiff.zip',
    -- From dgm200.pdf §"Nutzungsbestimmungen und Quellenvermerk" inside the
    -- archive (Stand 17.03.2021), which names dl-de/by-2-0 — the archive also
    -- ships an older geonutzv.pdf (2017); the dated documentation governs.
    -- A slope derived from the DEM is an alteration; lib/attribution.ts appends
    -- the change notice (change_notice_required = true).
    '© GeoBasis-DE / BKG <Jahr> dl-de/by-2-0',
    'https://www.bkg.bund.de',
    true
  ),
  (
    'lfu-bb-schutzgebiete',
    'Schutzgebiete in Brandenburg (WFS-LFU-SCHUTZG): NSG, Nationalpark, FFH, SPA, LSG, Biosphärenreservat',
    'Landesamt für Umwelt Brandenburg (LfU); Dienst: LGB',
    'WFS 2.0.0, abgerufen 2026-09-23; Digitalisierung 1:10 000, nicht rechtsverbindlich',
    DATE '2026-09-23',
    'dl-de/by-2-0',
    true,
    'https://inspire.brandenburg.de/services/schutzg_wfs',
    -- The service's own AccessConstraints: dl-de/by-2-0, "Als Bezeichnung des
    -- Bereitstellers ist „© Landesamt für Umwelt Brandenburg" anzugeben."
    '© Landesamt für Umwelt Brandenburg dl-de/by-2-0',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  (
    'lfulg-sn-schutzgebiete',
    'Schutzgebiete in Sachsen (LUIS-Download): NSG, Nationalpark, LSG, Biosphärenreservat (Stand 01.01.2026), FFH-Gebiete (Grundschutzverordnungen, Stand 06/2025), Vogelschutzgebiete (Meldestand 10/2006, Aktualisierung 12/2009)',
    'Sächsisches Landesamt für Umwelt, Landwirtschaft und Geologie (LfULG)',
    'Shapefiles vom LUIS-Download, abgerufen 2026-10-10; Grenzen folgen nicht zwingend Flurstücksgrenzen (Hinweis des LfULG)',
    DATE '2026-10-10',
    'dl-de/by-2-0',
    true,
    'https://luis.sachsen.de/natur/schutzgebiete.html',
    -- The GDI-DE record of the LfULG service serving the same data: dl-de/by-2-0,
    -- "Quelle: Sächsisches Landesamt für Umwelt, Landwirtschaft und Geologie";
    -- the archives' own note asks for "Herausgeber: Sächsisches Landesamt für
    -- Umwelt, Landwirtschaft und Geologie" on publication (sources.md §2.13).
    '© Sächsisches Landesamt für Umwelt, Landwirtschaft und Geologie (LfULG) dl-de/by-2-0',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  (
    'lbgr-bb-moorbodenkarte',
    'Moorbodenkarte Brandenburg (WFS-MBK): Bodentypen 2021, Kohlenstoffvorrat 2021',
    'Landesamt für Bergbau, Geologie und Rohstoffe Brandenburg (LBGR)',
    'WFS 2.0.0, abgerufen 2026-09-24; Metadaten überarbeitet 2023-07-18; modellierter Zustand 2021 aus einem 10-m-Raster',
    DATE '2026-09-24',
    'dl-de/by-2-0',
    true,
    'https://inspire.brandenburg.de/services/moorkarte_wfs',
    -- The service's own AccessConstraints: dl-de/by-2-0, "Als Bezeichnung des
    -- Bereitstellers ist „© Landesamt für Bergbau, Geologie und Rohstoffe
    -- Brandenburg" anzugeben"; the metadata record's example adds "(LBGR)".
    '© Landesamt für Bergbau, Geologie und Rohstoffe Brandenburg (LBGR) dl-de/by-2-0',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  (
    'lfu-bb-wasserhaushalt',
    'Wasserhaushaltsgrößen für das Land Brandenburg auf Elementarflächenbasis, Reihe 1991–2020 (ArcEGMO-PSCN)',
    'Landesamt für Umwelt Brandenburg (LfU); Datenhaltung: LGB',
    'wh_efl20_pscn, Stand der Daten 10.03.2023, Dokumentation 27.06.2025; Einsatzmaßstab ≤ 1:10 000',
    DATE '2026-09-24',
    'dl-de/by-2-0',
    true,
    'https://data.geobasis-bb.de/geofachdaten/Wasser/Wasserhaushalt/arcegmo_wh_91-20.zip',
    -- The documentation (§5) asks for "Erlaubnisvermerk sowie Quelle und Stand
    -- der Daten", so the data date is part of the notice.
    'Landesamt für Umwelt Brandenburg, Wasserhaushaltsgrößen 1991–2020 (ArcEGMO), Stand 10.03.2023, dl-de/by-2-0',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  (
    'lfu-bb-biotopkataster',
    'Kartierung von Biotopen, gesetzlich geschützten Biotopen (§ 30 BNatSchG i. V. m. § 18 BbgNatSchAG) und FFH-Lebensraumtypen im Land Brandenburg (Biotopkataster, BBK)',
    'Landesamt für Umwelt Brandenburg (LfU); Bereitstellung: LGB',
    'BBK-Gesamtdatenbestand, Stand 16.09.2026 (doku_bbk_20260916); Einsatzmaßstab 1:10 000 – 1:50 000',
    DATE '2026-12-10',
    'dl-de/by-2-0',
    true,
    'https://data.geobasis-bb.de/geofachdaten/Natur_und_Landschaft/Biotope_und_Lebensraumtypen/biotope_lrt.zip',
    -- Two licences are stated (docs/data/sources.md §2.12): dl-de/by-2-0 in the
    -- WFS capabilities and MetaVer, CC BY 4.0 in the archive's own
    -- documentation. Both ask for the provider's name and allow changed,
    -- public use; this notice names the provider, the dataset and its URL as
    -- the documentation's example does, under the licence the metadata states,
    -- until LfU answers which one governs.
    '© Landesamt für Umwelt Brandenburg <Jahr>, Biotopkataster Brandenburg, https://lfu.brandenburg.de, dl-de/by-2-0',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  -- Phase B (docs/domain/decision-memo-agripv.md, decided 2026-12-10). The
  -- three agricultural datasets ask for the same form "© <Ministerium>,
  -- dl_de/by-2-0, Daten geändert" (their documentation §5); sela changes them
  -- (cut to cells, aggregated). The notice below leaves the change out because
  -- change_notice_required makes every screen append "(Daten verändert)", as
  -- for the other sources; written twice it read as a mistake.
  (
    'mleuv-bb-dfbk',
    'Digitales Feldblockkataster des Landes Brandenburg (DFBK) — Feldblöcke (landwirtschaftliche Referenzparzellen)',
    'Ministerium für Land- und Ernährungswirtschaft, Umwelt und Verbraucherschutz Brandenburg (MLEUV); Bereitstellung: LGB',
    'Fachliche Gültigkeit 2027, Pflegestand 07.12.2026; GIS-Auflösung 2,4 m',
    DATE '2026-12-10',
    'dl-de/by-2-0',
    true,
    'https://data.geobasis-bb.de/geofachdaten/Landwirtschaft/dfbk.zip',
    '© MLEUV, dl-de/by-2-0 (Digitales Feldblockkataster Brandenburg 2027)',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  (
    'mleuv-bb-antragsdaten',
    'Anonymisierte GIS-InVeKoS-Antragsdaten „gemeldet“ des Landes Brandenburg (Agrarantrag)',
    'Ministerium für Land- und Ernährungswirtschaft, Umwelt und Verbraucherschutz Brandenburg (MLEUV); Bereitstellung: LGB',
    'Antragsjahr 2026, Pflegestand 07.10.2026; vom Antragsteller gemeldet, nicht verwaltungsseitig festgestellt',
    DATE '2026-12-10',
    'dl-de/by-2-0',
    true,
    'https://data.geobasis-bb.de/geofachdaten/Landwirtschaft/antrag.zip',
    '© MLEUV, dl-de/by-2-0 (Agrarantragsdaten Brandenburg 2026, anonymisiert)',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  (
    'mluk-bb-gloez2-moor',
    'Förderkulisse GLÖZ 2 Moor (Gebietskulisse nach § 11 GAP-Konditionalitäten-Verordnung) des Landes Brandenburg',
    'Ministerium für Landwirtschaft, Umwelt und Klimaschutz Brandenburg (MLUK, heute MLEUV); Grundlage: LBGR; Bereitstellung: LGB',
    'Stand 01.09.2022, Förderperiode 2023–2027; Erfassungsmaßstab 1:5 000 – 1:25 000',
    DATE '2026-12-10',
    'dl-de/by-2-0',
    true,
    'https://data.geobasis-bb.de/geofachdaten/Landwirtschaft/gloez2_moor.zip',
    '© MLUK, dl-de/by-2-0 (Förderkulisse GLÖZ 2 Moor Brandenburg)',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  (
    'lgb-bb-alkis-bodenschaetzung',
    'Amtliches Liegenschaftskatasterinformationssystem (ALKIS), Flächen der Bodenschätzung (AX_Bodenschaetzung), Bestandsdatenauszug ohne Eigentümer',
    'Landesvermessung und Geobasisinformation Brandenburg (LGB)',
    'Stichtag 01.10.2026 (vierteljährlich), NAS je Landkreis',
    DATE '2026-12-10',
    'dl-de/by-2-0',
    true,
    'https://data.geobasis-bb.de/geobasis/daten/alkis/Vektordaten/nas/',
    -- LGB AGNB Nr. 6.1 gives the notice; Nr. 2.4 asks that a derived
    -- presentation say it is no official extract — the interface says so
    -- wherever the Ackerzahl is shown (lib/scoring/agripv-rules.ts).
    '© GeoBasis-DE/LGB <Jahr>, dl-de/by-2-0 (ALKIS, Bodenschätzung) — kein amtlicher Nachweis aus dem Liegenschaftskataster',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  -- Phase C2 (docs/domain/decision-memo-restore-options.md, decided 2026-12-14;
  -- sources through the gate per decision-memo-restore.md R7, 2026-12-10). Both
  -- archives' documentation asks for "Daten des Landesamtes für Umwelt
  -- Brandenburg" or "Daten LfU BB" together with the Stand der Daten.
  (
    'lfu-bb-uesg',
    'Festgesetzte Überschwemmungsgebiete (§ 100 BbgWG) im Land Brandenburg',
    'Landesamt für Umwelt Brandenburg (LfU); Bereitstellung: LGB',
    'Fachlicher Stand August 2024 (Dokumentation 29.10.2024); Zielmaßstab 1:2 500; nur bereits festgesetzte Gebiete',
    DATE '2026-12-14',
    'dl-de/by-2-0',
    true,
    'https://data.geobasis-bb.de/geofachdaten/Wasser/Hochwasser/uesg.zip',
    'Daten des Landesamtes für Umwelt Brandenburg, Festgesetzte Überschwemmungsgebiete, Stand August 2024, dl-de/by-2-0',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  (
    'lfu-bb-auenboeden',
    'Ausprägung ausgewählter Funktionen von Böden in der Aue innerhalb der Kulisse der Hochwasserrisikogebiete (Brandenburg)',
    'Landesamt für Umwelt Brandenburg (LfU); Bereitstellung: LGB',
    'Fachlicher Stand 18.01.2019 (Dokumentation 22.03.2024); Kulisse: Hochwasserrisikogebiete 2019, „nur eine Teilsicht“ der Auenböden',
    DATE '2026-12-14',
    'dl-de/by-2-0',
    true,
    'https://data.geobasis-bb.de/geofachdaten/Boden/auenboeden.zip',
    'Daten des Landesamtes für Umwelt Brandenburg, Böden in der Aue, Stand 18.01.2019, dl-de/by-2-0',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  -- Phase C4 (decision-memo-restore.md R1–R3, R7, decided 2026-12-10; built on
  -- the owner's instruction of 2026-12-14). Each notice as its publisher asks:
  -- the LfU archive documentation, the LBGR service and metadata records (the
  -- erosion classes are resampled to 10 m, so a change notice is due; the
  -- screens append it from change_notice_required, so it is not in the text),
  -- and the LFB metadata record's Quellenvermerk.
  (
    'lfu-bb-moor-bfap',
    'Moorböden mit besonderer Funktionsausprägung aus Sicht des Bodenschutzes im Land Brandenburg',
    'Landesamt für Umwelt Brandenburg (LfU); Bereitstellung: LGB',
    'Fachlicher Stand 18.03.2022 (Dokumentation 04.04.2022); Teilmenge der Moorbodenkarte; Einsatzmaßstab 1:500 bis 1:3 000 000',
    DATE '2026-12-14',
    'dl-de/by-2-0',
    true,
    'https://data.geobasis-bb.de/geofachdaten/Boden/moor_bfap.zip',
    'Daten des Landesamtes für Umwelt Brandenburg, Moorböden mit besonderer Funktionsausprägung, Stand 18.03.2022, dl-de/by-2-0',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  (
    'lbgr-bb-erosion',
    'Bodenerosionsgefährdung Brandenburg: Gefährdungsstufen Wassererosion (RxKxSxL) und Winderosion (INSPIRE-WCS)',
    'Landesamt für Bergbau, Geologie und Rohstoffe Brandenburg (LBGR)',
    'Metadaten 2023-10-11; Wasser 5 m (DIN 19708), Wind 2 m (DIN 19706, Funk et al. 2023); von sela mit 10 m abgetastet',
    DATE '2026-12-14',
    'dl-de/by-2-0',
    true,
    'https://inspire.brandenburg.de/services/so_boerosion_wcs',
    '© Landesamt für Bergbau, Geologie und Rohstoffe Brandenburg (LBGR), dl-de/by-2-0',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  ),
  (
    -- Sachsen's peat map (decision-memo-sachsen-nature.md S1, decided 2026-12-22).
    'thuenen-kulisse-orgboeden',
    'Aktualisierte Kulisse organischer Böden in Deutschland (Version 1, 2023)',
    'Johann Heinrich von Thünen-Institut, Institut für Agrarklimaschutz',
    'Version 1 (Dateien vom 04.08.2023); für Sachsen aus BK50, SIMON und Bodenschätzung des LfULG, Maßstab 1:10 000 bis 1:50 000',
    DATE '2026-12-18',
    'CC BY 4.0',
    true,
    'https://doi.org/10.3220/DATA20230510130443-0',
    -- CC BY 4.0 §3(a): creators, title, licence, and that the data were changed.
    'Wittnebel, Frank, Tiemeyer (Thünen-Institut, 2023): Aktualisierte Kulisse organischer Böden in Deutschland, CC BY 4.0',
    'https://creativecommons.org/licenses/by/4.0/',
    true
  ),
  (
    'lfb-bb-waldflaechen',
    'Forstgrunddaten des Landes Brandenburg: Waldflächen (INSPIRE Existing Land Use)',
    'Landesbetrieb Forst Brandenburg (LFB)',
    'Datei vom 12.02.2026, Metadaten 28.10.2026; Maßstab 1:5 000; Waldflächen nach § 2 LWaldG und sonstige Betriebsflächen, nicht getrennt',
    DATE '2026-12-14',
    'dl-de/by-2-0',
    true,
    'https://www.brandenburg-forst.de/inspire/dls/ifgk_wld/ifgk_wld_25833.gml',
    'Landesbetrieb Forst Brandenburg, Forstgrunddaten: Waldflächen, dl-de/by-2-0',
    'https://www.govdata.de/dl-de/by-2-0',
    true
  )
ON CONFLICT (id) DO UPDATE SET
  dataset                = EXCLUDED.dataset,
  publisher              = EXCLUDED.publisher,
  version                = EXCLUDED.version,
  retrieved_at           = EXCLUDED.retrieved_at,
  licence                = EXCLUDED.licence,
  redistributable        = EXCLUDED.redistributable,
  url                    = EXCLUDED.url,
  attribution            = EXCLUDED.attribution,
  attribution_url        = EXCLUDED.attribution_url,
  change_notice_required = EXCLUDED.change_notice_required;
