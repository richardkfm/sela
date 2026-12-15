// Agri-PV on the parcel page (agripv-v1; docs/domain/decision-memo-agripv.md
// G2–G6): the Agri-PV Prüfhinweise, the Feldblöcke, the crops reported in
// 2026 with their shade response, and the Bodenschätzung — facts with their
// sources, never a score. Every rule and every sentence comes from
// lib/scoring/agripv-rules.ts.

import { SourceAttribution } from "@/components/SourceAttribution";
import type { SourceRow } from "@/lib/db/queries/criteria";
import {
  BAUGB_35_AGRIPV_DE,
  CROP_CAVEAT_DE,
  DFBK_CATEGORY_DE,
  LAUB_2022,
  SOIL_QUALITY_NOTE_DE,
  soilQualityDe,
  type AgripvCellFact,
  type AgripvFlag,
  type CropFact,
  type FieldBlockOverlap,
} from "@/lib/scoring/agripv-rules";
import { formatShareDe } from "@/lib/scoring/protection-flags";

const HECTARES = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });

const small = { margin: 0, color: "var(--text-secondary)", fontSize: "0.8rem" } as const;
const subheading = { fontSize: "0.95rem", fontWeight: 600, margin: "0.4rem 0 0" } as const;

export function AgripvFacts({
  fact,
  flags,
  fieldBlocks,
  crops,
  sources,
}: {
  /** Null where the region has no Agri-PV facts (no Feldblockkataster for its Land). */
  fact: AgripvCellFact | null;
  flags: readonly AgripvFlag[];
  fieldBlocks: readonly FieldBlockOverlap[];
  crops: readonly CropFact[];
  sources: ReadonlyMap<string, SourceRow>;
}) {
  const source = (id: string | null | undefined, fallback: string) => {
    const row = id ? sources.get(id) : undefined;
    return row ? <SourceAttribution source={row} /> : fallback;
  };
  const shownBlocks = fieldBlocks.filter((b) => b.share >= 0.01);

  return (
    <section aria-labelledby="agripv-heading" style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
      <h2 id="agripv-heading" style={{ fontSize: "1.05rem", fontWeight: 600, margin: "0.5rem 0 0" }}>
        Agri-PV · Landwirtschaft auf dieser Fläche
      </h2>
      {fact === null ? (
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          Für diese Region sind Feldblockkataster, Agrarantrag und Bodenschätzung noch nicht eingelesen. Agri-PV ist
          hier deshalb wie Freiflächen-PV eingeordnet, nach der Bodenbedeckung.
        </p>
      ) : (
        <>
          <h3 style={subheading}>Prüfhinweise nur für Agri-PV</h3>
          {flags.length === 0 ? (
            <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              Keiner: Die Fläche liegt nicht in der GLÖZ-2-Moorkulisse, und auf ihr trifft kein Dauergrünland mit einem
              Natura-2000-Gebiet oder einem kartierten FFH-Lebensraumtyp zusammen (Anteile unter 1 % nicht gezählt).
              Die Prüfhinweise zu Schutzgebieten oben gelten auch für Agri-PV.
            </p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {flags.map((flag) => (
                <li key={flag.kind} className="flag-note">
                  <span aria-hidden className="flag-glyph">§</span>
                  <span>{flag.textDe}</span>
                </li>
              ))}
            </ul>
          )}
          <p style={small}>
            Die Hinweise nennen Bedingungen, an die das EEG die Förderung von Agri-PV als besondere Solaranlage knüpft.
            Sie ändern die Einordnung nicht und ersetzen keine Prüfung.
            {fact.moorSource && <> Moorkulisse: {source(fact.moorSource, "MLUK, GLÖZ-2-Moorkulisse")}</>}
          </p>

          <h3 style={subheading}>Feldblöcke</h3>
          {shownBlocks.length === 0 ? (
            <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              Kein Feldblock des Feldblockkatasters auf dieser Fläche (Anteile unter 1 % nicht gezählt).
            </p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: "1.2rem", display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.9rem" }}>
              {shownBlocks.map((b) => (
                <li key={b.fieldBlockId}>
                  <strong style={{ fontWeight: 600 }}>{DFBK_CATEGORY_DE[b.category] ?? b.category}</strong> –{" "}
                  {formatShareDe(b.share)} der Zelle; Feldblock {b.fieldBlockId}, insgesamt{" "}
                  <span className="tabular-nums">{HECTARES.format(b.fieldBlockHa)} ha</span>
                </li>
              ))}
            </ul>
          )}
          <p style={small}>
            Feldblöcke sind die landwirtschaftlichen Referenzparzellen der Agrarförderung, gültig für {shownBlocks[0]?.validityYear ?? 2027}.{" "}
            {BAUGB_35_AGRIPV_DE} Quelle: {source(fact.fieldBlockSource, "MLEUV, Feldblockkataster")}
          </p>

          <h3 style={subheading}>Angebaut 2026</h3>
          {crops.length === 0 ? (
            <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              Im Agrarantrag 2026 ist hier keine Kultur gemeldet (Anteile unter 1 % nicht gezählt).
            </p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: "1.2rem", display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.9rem" }}>
              {crops.map((c) => (
                <li key={c.cropCode}>{c.textDe}</li>
              ))}
            </ul>
          )}
          <p style={small}>
            {CROP_CAVEAT_DE} Schattentoleranz nach {LAUB_2022}. Quelle: {source(crops[0]?.sourceId ?? "mleuv-bb-antragsdaten", "MLEUV, Agrarantrag 2026")}
          </p>

          <h3 style={subheading}>Bodenschätzung</h3>
          <p style={{ margin: 0, fontSize: "0.9rem" }}>
            {soilQualityDe(fact) ?? "Für diese Fläche liegt keine Bodenschätzung vor (Wald, Siedlung, Wasser oder nicht geschätzt)."}
          </p>
          <p style={small}>
            {SOIL_QUALITY_NOTE_DE} Quelle: {source(fact.soilSource ?? "lgb-bb-alkis-bodenschaetzung", "GeoBasis-DE/LGB, ALKIS")}
          </p>
        </>
      )}
    </section>
  );
}
