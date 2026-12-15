"use client";

// The selected unit, in one card: all three technologies side by side (never
// one in isolation — CLAUDE.md §4.2), each with its "why" (flow F2), the
// Prüfhinweise that apply (ADR-0009), and the way on. The one accent action is
// the scenario comparison, because comparison is the product
// (design-language.md §3: "one accent action per screen"); the 3D preview and
// the evidence are secondary.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TechnologySwatch } from "@/components/TechnologySwitch";
import { TECHNOLOGY_LABEL_DE, VERDICT_LABEL_DE } from "@/lib/map/verdict-style";
import type { PilotRegionKind } from "@/lib/pilot-region";
import { NO_LIMITING_CRITERION_DE, REASON_LEAD_DE, isClassified, type LandCoverReading } from "@/lib/scoring/verdict-text";
import { TECHNOLOGIES, type SuitabilityVerdict, type Technology } from "@/lib/scoring/types";

interface Summary {
  id: string;
  kind: "hex_grid" | "flurstueck";
  areaHa: number | null;
  methodVersion: string;
  verdicts: (SuitabilityVerdict & {
    reason: { id: string; nameDe: string; kind: "decided_by" | "limited_by" } | null;
  })[];
  landCover: LandCoverReading | null;
  flags: string[];
  agripvFlags?: string[];
  municipality: { ags: string; name: string } | null;
  habitat: string | null;
}

type SummaryVerdict = Summary["verdicts"][number];

/**
 * Why a technology has no verdict on this unit. In a real region wind has no
 * source for its resource, so it is only ever *excluded* — outside a protected
 * area there is no row at all. Saying so keeps all three technologies in view
 * (CLAUDE.md §4.2) instead of silently dropping one.
 */
function unscoredReason(technology: Technology, regionKind: PilotRegionKind): string {
  if (regionKind === "real" && technology === "wind") return "Keine Quelle für die Windressource – nur Ausschlüsse geprüft";
  return "Für diese Technologie liegt keine Bewertung vor";
}

const AREA_FORMAT = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1, minimumFractionDigits: 1 });

export function SelectionPanel({
  id,
  technology,
  regionKind,
  inGroup,
  onToggleGroup,
  onClose,
}: {
  id: string;
  technology: Technology;
  regionKind: PilotRegionKind;
  /** Whether this cell is among the cells chosen together (roadmap Step 5). */
  inGroup: boolean;
  onToggleGroup: () => void;
  onClose: () => void;
}) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [failed, setFailed] = useState(false);
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/unit/${id}/summary`)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: Summary) => !cancelled && setSummary(data))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Move focus to the card so a keyboard or screen-reader user lands on what they just selected.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="panel explorer-selection" aria-labelledby="selection-heading">
      <div className="selection-head">
        <div>
          <p className="overline">Ausgewählte Fläche</p>
          <h2 id="selection-heading" ref={headingRef} tabIndex={-1}>
            Fläche <span className="tabular-nums">{id.slice(0, 8)}</span>
          </h2>
          <p className="muted selection-meta">
            {summary?.kind === "flurstueck" ? "Flurstück" : "Rastereinheit"}
            {summary?.municipality && <> · {summary.municipality.name}</>}
            {summary?.areaHa != null && (
              <>
                {" · "}
                <span className="tabular-nums">{AREA_FORMAT.format(summary.areaHa)}&nbsp;ha</span>
              </>
            )}
          </p>
        </div>
        <button type="button" className="btn btn-quiet" onClick={onClose} aria-label="Auswahl aufheben">
          ✕
        </button>
      </div>

      <h3 className="overline">{regionKind === "real" ? "Einordnung je Technologie" : "Eignung je Technologie · illustrativ"}</h3>
      {failed && <p>Die Angaben zu dieser Fläche konnten nicht geladen werden.</p>}
      {!summary && !failed && <p className="muted">Lädt …</p>}
      {summary && (
        <ul className="verdict-list">
          {TECHNOLOGIES.map((tech) => {
            const verdict: SummaryVerdict | undefined = summary.verdicts.find((v) => v.technology === tech);
            return (
              <li key={tech} aria-current={tech === technology ? "true" : undefined}>
                <TechnologySwatch technology={tech} />
                <div>
                  <div className="verdict-line">
                    <span>{TECHNOLOGY_LABEL_DE[tech]}</span>
                    <strong>{VERDICT_LABEL_DE[verdict?.verdict ?? "unscored"]}</strong>
                    {verdict?.score != null && <span className="muted tabular-nums">{verdict.score.toFixed(2)}</span>}
                  </div>
                  {verdict?.reason && (
                    <div className="verdict-reason muted">
                      {REASON_LEAD_DE[verdict.verdict]}{" "}
                      <Link href={`/criterion/${verdict.reason.id}`}>{verdict.reason.nameDe}</Link>
                      {isClassified(verdict.verdict) && verdict.reason.kind === "decided_by" && verdict.verdict !== "excluded" && summary.landCover && (
                        <> – {summary.landCover.classDe}</>
                      )}
                    </div>
                  )}
                  {verdict && verdict.score !== null && !verdict.reason && (
                    <div className="verdict-reason muted">{NO_LIMITING_CRITERION_DE}</div>
                  )}
                  {verdict && verdict.score !== null && summary.landCover?.tier === "eingeschraenkt" && (
                    <div className="verdict-reason muted">Bodenbedeckung eingeschränkt: {summary.landCover.classDe}</div>
                  )}
                  {!verdict && <div className="verdict-reason muted">{unscoredReason(tech, regionKind)}</div>}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {summary && summary.flags.length > 0 && (
        <>
          <h3 className="overline">Prüfhinweise · Schutzgebiete</h3>
          <ul className="flag-list">
            {summary.flags.map((flag) => (
              <li key={flag} className="flag-note">
                <span aria-hidden className="flag-glyph">§</span>
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {summary && (summary.agripvFlags?.length ?? 0) > 0 && (
        <>
          <h3 className="overline">Prüfhinweise · nur Agri-PV</h3>
          <ul className="flag-list">
            {summary.agripvFlags?.map((flag) => (
              <li key={flag} className="flag-note">
                <span aria-hidden className="flag-glyph">§</span>
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {summary?.habitat && (
        <>
          <h3 className="overline">Naturkapital</h3>
          <p className="explorer-note muted" style={{ marginTop: 0 }}>
            {summary.habitat}.
          </p>
        </>
      )}

      <div className="selection-actions">
        <Link className="btn btn-primary" href={`/unit/${id}/compare`}>
          Szenarien vergleichen →
        </Link>
        <div className="selection-secondary">
          <Link className="btn" href={`/unit/${id}/preview?technology=${technology}`}>
            3D-Vorschau
          </Link>
          <Link className="btn" href={`/unit/${id}`}>
            Begründung
          </Link>
          <button type="button" className="btn" aria-pressed={inGroup} onClick={onToggleGroup}>
            {inGroup ? "Aus mehreren Zellen entfernen" : "Zu mehreren Zellen hinzufügen"}
          </button>
        </div>
      </div>
      {summary && (
        <p className="explorer-note muted">
          Methode <span className="tabular-nums">{summary.methodVersion}</span> ·{" "}
          {regionKind === "real"
            ? "veröffentlichte Regeln, echte Messwerte, keine Planungs- oder Genehmigungsaussage."
            : "Beispiel-Gewichtung, keine Aussage über eine Genehmigung."}
        </p>
      )}
    </section>
  );
}
