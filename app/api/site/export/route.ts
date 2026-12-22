// A site — cells chosen together — as a file for other tools (roadmap-
// planning-tool.md Phase 3; roadmap-agripv-restore.md Phase D):
// `/api/site/export?ids=a,b,c&format=geojson|csv|csv-ergebnisse`.
// GeoJSON carries each cell's polygon (EPSG:4326) with its classes, measured
// values, Prüfhinweise and restore findings, its cited outcomes under every
// scenario as `ergebnisse`, and the sources at the collection level. `csv`
// carries the cell columns, one row per cell; `csv-ergebnisse` the outcomes,
// one row per cell, scenario (restore: option) and metric. Every CSV row cites
// its sources.
// design-language.md §7's rule applies to files as to cards: an export that
// cannot cite itself does not render — a source without a notice is a 500,
// never a file with a gap.

import { AGRIPV_FARMLAND, FARMLAND_LABEL_DE, farmlandCategory } from "@/lib/scoring/agripv-rules";
import { NextResponse } from "next/server";
import { isCitable, renderAttribution } from "@/lib/attribution";
import { listUnitGeometries } from "@/lib/db/queries/unit-set";
import { CURRENT_METHOD_VERSION } from "@/lib/scoring/method-version";
import { CITED_OUTCOME_METHODS } from "@/lib/scoring/nature";
import { TECHNOLOGIES, type Technology } from "@/lib/scoring/types";
import { VERDICT_LABEL_DE } from "@/lib/scoring/verdict-text";
import { MAX_GROUP_CELLS, parseIds } from "@/lib/search/group";
import { loadUnitSet, sourcesUsed, type UnitReading } from "@/lib/site/unit-set";
import { outcomeRecords, outcomeSourceIds, restoreStatusColumns } from "@/lib/site/export";
import type { RestoreOptionUnitRow } from "@/lib/db/queries/restore-options";

export const runtime = "nodejs";

const ADVISORY_DE = "sela ist beratend: keine Planungs-, Eignungs- oder Genehmigungsaussage.";

function verdictLabel(reading: UnitReading, technology: Technology): string {
  const verdict = reading.verdicts.find((v) => v.technology === technology);
  return verdict ? VERDICT_LABEL_DE[verdict.verdict] : "nicht bewertet";
}

function value(reading: UnitReading, criterionId: string): number | null {
  return reading.values.get(criterionId)?.value ?? null;
}

function farmlandLabel(reading: UnitReading): string | null {
  const code = value(reading, AGRIPV_FARMLAND);
  return code === null ? null : FARMLAND_LABEL_DE[farmlandCategory(code)];
}

/** One cell's columns, the same for both formats. Units are in the column names so a number is never orphaned. */
function columns(reading: UnitReading, ags: string | null, findings: readonly RestoreOptionUnitRow[]) {
  return {
    id: reading.unit.id,
    gemeinde_ags: ags,
    gemeinde: reading.municipality?.name ?? null,
    flaeche_ha: Number(reading.unit.areaHa.toFixed(2)),
    ...Object.fromEntries(TECHNOLOGIES.map((t) => [`einordnung_${t}`, verdictLabel(reading, t)])),
    bodenbedeckung_clc5: value(reading, "pv_land_cover"),
    bodenbedeckung: reading.landCover?.classDe ?? null,
    bodenbedeckung_stufe: reading.landCover?.tier ?? null,
    globalstrahlung_kwh_m2_a: value(reading, "pv_irradiation_annual"),
    neigung_grad: value(reading, "pv_slope"),
    schutzgebiet_anteil_nsg_nationalpark: value(reading, "pv_protection_status"),
    pruefhinweise_anzahl: reading.flags.length,
    pruefhinweise: reading.flags.map((f) => f.shortDe).join(" | ") || null,
    // agripv-v1: the Feldblock category that classifies Agri-PV, and the Prüfhinweise for Agri-PV only.
    feldblock_kategorie_agripv: farmlandLabel(reading),
    pruefhinweise_agripv_anzahl: reading.agripvFlags.length,
    pruefhinweise_agripv: reading.agripvFlags.map((f) => f.shortDe).join(" | ") || null,
    moorboden_anteil: value(reading, "peat_share"),
    // Raised bog, which only Sachsen's peat map tells apart; empty elsewhere.
    hochmoor_anteil: value(reading, "peat_bog_share"),
    versickerung_mm_a: value(reading, "water_percolation"),
    // restore-options-v4 (ADR-0013): the finding per option, in catalogue order, never ranked.
    ...restoreStatusColumns(findings),
    methode: CURRENT_METHOD_VERSION,
  };
}

function csvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  const text = typeof v === "number" ? String(v).replace(".", ",") : String(v);
  return /[";\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const ids = parseIds(url.searchParams.get("ids") ?? undefined, MAX_GROUP_CELLS);
  const format = url.searchParams.get("format") ?? "geojson";
  if (!ids) return NextResponse.json({ error: `ids: 1 to ${MAX_GROUP_CELLS} unit ids, comma-separated` }, { status: 400 });
  if (format !== "geojson" && format !== "csv" && format !== "csv-ergebnisse") {
    return NextResponse.json({ error: "format must be geojson, csv or csv-ergebnisse" }, { status: 400 });
  }

  const [set, geometries] = await Promise.all([loadUnitSet(ids), listUnitGeometries(ids)]);
  if (set.units.length === 0) return NextResponse.json({ error: "no such units" }, { status: 404 });

  const sources = sourcesUsed(set);
  const uncitable = sources.filter((s) => !isCitable(s));
  if (uncitable.length > 0) {
    return NextResponse.json(
      { error: `export refused: no Quellenvermerk for ${uncitable.map((s) => s.id).join(", ")}` },
      { status: 500 },
    );
  }
  const notices = sources.map((s) => renderAttribution(s));
  const noticeById = new Map(sources.map((s) => [s.id, renderAttribution(s)]));
  const generatedAt = new Date().toISOString();
  const methodVersions = [CURRENT_METHOD_VERSION, ...CITED_OUTCOME_METHODS.map((c) => c.method.methodVersion)];
  const stem = `sela-flaeche-${set.units.length}-zellen`;
  const findingsOf = (id: string) => set.restoreFindings.filter((f) => f.spatialUnitId === id);
  const outcomesOf = (id: string) => set.outcomes.filter((o) => o.spatialUnitId === id);
  const citing = { quellen: notices.join("; "), hinweis: ADVISORY_DE, stand: generatedAt.slice(0, 10) };

  if (format === "csv" || format === "csv-ergebnisse") {
    const rows: Record<string, unknown>[] =
      format === "csv"
        ? set.units.map((reading) => ({
            ...columns(reading, geometries.get(reading.unit.id)?.ags ?? null, findingsOf(reading.unit.id)),
            ...citing,
          }))
        : set.units.flatMap((reading) => {
            // Each row cites the sources its value is computed from (its method's inputs on this cell).
            const noticeOf = (methodVersion: string) =>
              outcomeSourceIds(methodVersion, reading.values)
                .map((sourceId) => noticeById.get(sourceId))
                .filter((n): n is string => n !== undefined)
                .join("; ") || null;
            return outcomeRecords(outcomesOf(reading.unit.id)).map((record) => ({
              id: reading.unit.id,
              ...record,
              ...citing,
              quellen: noticeOf(record.methode),
            }));
          });
    // A region without cited outcomes (the fixture) still gets a file with its header and no rows.
    const header = rows[0] ? Object.keys(rows[0]) : ["id", "szenario", "kennzahl", "wert", ...Object.keys(citing)];
    const body = [header.join(";"), ...rows.map((row) => header.map((k) => csvCell(row[k])).join(";"))].join("\r\n");
    // A BOM so spreadsheet programs read the umlauts; semicolons, as German locales expect.
    return new Response(`﻿${body}\r\n`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${stem}${format === "csv" ? "" : "-ergebnisse"}.csv"`,
      },
    });
  }

  const collection = {
    type: "FeatureCollection",
    sela: {
      generatedAt,
      methodVersions,
      sources: sources.map((s) => ({ id: s.id, dataset: s.dataset, publisher: s.publisher, licence: s.licence, notice: renderAttribution(s), url: s.url })),
      note: ADVISORY_DE,
      crs: "EPSG:4326 (geometry); the cells are a 100 m hexagonal grid in EPSG:25832 (ADR-0001)",
    },
    features: set.units.map((reading) => {
      const geometry = geometries.get(reading.unit.id);
      return {
        type: "Feature",
        id: reading.unit.id,
        properties: {
          ...columns(reading, geometry?.ags ?? null, findingsOf(reading.unit.id)),
          ergebnisse: outcomeRecords(outcomesOf(reading.unit.id)),
        },
        geometry: geometry?.geometry ?? null,
      };
    }),
  };
  return new Response(JSON.stringify(collection), {
    headers: {
      "Content-Type": "application/geo+json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${stem}.geojson"`,
    },
  });
}
