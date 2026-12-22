// Scenario comparison (roadmap §5.1) — the centrepiece: all scenarios on
// identical outcome dimensions, deltas against status_quo, always with a
// reachable table view (design-language.md §9: a table view reachable from
// every chart). Two kinds of rows share the table: the illustrative
// placeholders (MethodNote) and the cited outcome methods of
// ADR-0008, whose every number reaches its inputs and sources below the table.

import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfidenceMark } from "@/components/ConfidenceMark";
import { MethodNote } from "@/components/MethodNote";
import { NotApplicableBadge } from "@/components/NotApplicableBadge";
import { NotModelledBadge } from "@/components/NotModelledBadge";
import { PrintButton } from "@/components/PrintButton";
import { PrintFooter } from "@/components/PrintFooter";
import { SourceAttribution } from "@/components/SourceAttribution";
import { listCriterionDefinitions, listSources } from "@/lib/db/queries/criteria";
import { getSpatialUnitById } from "@/lib/db/queries/spatial-units";
import { listHabitatOverlapsForUnits, regionHasHabitatData } from "@/lib/db/queries/habitat";
import { habitatFacts, habitatSummaryDe, summariseHabitat } from "@/lib/scoring/habitat";
import { listOutcomeInputsForUnit, listOutcomesForUnit, type OutcomeInputRow } from "@/lib/db/queries/outcomes";
import { listRestoreOptionsForUnits, type RestoreOptionUnitRow } from "@/lib/db/queries/restore-options";
import { RESTORE_OPTIONS, RESTORE_STATUS_DE, restoreContextOf, type RestoreContext } from "@/lib/scoring/restore/options";
import { RestoreOptionDetails } from "@/components/RestoreOptionDetails";
import { pilotRegionInfo } from "@/lib/pilot-region";
import { PageShell, regionCrumbs } from "@/components/PageShell";
import { municipalitiesForUnits } from "@/lib/db/queries/municipalities";
import { scenarioTokenCssVar, scenarioTokens } from "@/lib/design/tokens";
import { formatCriterionValue } from "@/lib/scoring/format-value";
import { CURRENT_METHOD_VERSION } from "@/lib/scoring/method-version";
import { CITED_OUTCOME_METHODS } from "@/lib/scoring/nature";
import { AGRIPV_YIELD_KAT1 } from "@/lib/scoring/energy/agripv-yield";
import { PV_ANNUAL_YIELD } from "@/lib/scoring/energy/pv-yield";
import {
  DIMENSION_LABEL_DE,
  buildComparisonLines,
  comparisonColumns,
  comparisonMethodVersions,
  restoreOptionsIn,
  type OutcomeCell,
} from "@/lib/scoring/outcome-display";
import { SCENARIOS, type Scenario } from "@/lib/scoring/types";

// Reads live scored data — see app/(map)/page.tsx's dynamic export for why.
export const dynamic = "force-dynamic";

const CELL_STYLE = { padding: "0.4rem 0.6rem", borderBottom: "1px solid var(--surface-1)", verticalAlign: "top" } as const;

function Cell({ cell }: { cell: OutcomeCell | undefined }) {
  if (!cell || cell.kind === "not_modelled") return <NotModelledBadge />;
  if (cell.kind === "not_applicable") return <NotApplicableBadge reasonDe={cell.reasonDe} />;
  return (
    <>
      <span style={{ whiteSpace: "nowrap" }}>{cell.valueText}</span> <ConfidenceMark confidence={cell.confidence} compact />
      {cell.centralText && (
        <span style={{ display: "block", fontSize: "0.8rem", color: "var(--text-secondary)" }}>{cell.centralText}</span>
      )}
      {cell.deltaText && (
        <span style={{ display: "block", fontSize: "0.8rem", color: "var(--text-secondary)" }}>{cell.deltaText}</span>
      )}
    </>
  );
}

const SCENARIO_TOKEN_KEY: Record<Scenario, keyof typeof scenarioTokens> = {
  status_quo: "statusQuo",
  develop_pv: "solarPv",
  develop_agripv: "agriPv",
  develop_wind: "onshoreWind",
  preserve: "preserve",
  restore: "restore",
};

export default async function CompareScenariosPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const unit = await getSpatialUnitById(id);
  if (!unit) notFound();

  const versions = comparisonMethodVersions(CURRENT_METHOD_VERSION);
  const [rows, inputs, restoreFindings, definitions, sources, habitat, hasHabitatData] = await Promise.all([
    listOutcomesForUnit(id, versions),
    listOutcomeInputsForUnit(id, versions),
    listRestoreOptionsForUnits([id]),
    listCriterionDefinitions(),
    listSources(),
    listHabitatOverlapsForUnits([id]),
    regionHasHabitatData(unit.pilotRegion),
  ]);
  const region = pilotRegionInfo(unit.pilotRegion);
  const municipality = (await municipalitiesForUnits([id])).get(id) ?? null;
  const crumbs = await regionCrumbs(unit.pilotRegion, { municipality, unitId: id });
  // ADR-0013 §5: restore as a group of the options that apply here, in
  // catalogue order; with findings but none applying, one column that says so.
  const outcomes = rows.map((r) => r.outcome);
  const columns = comparisonColumns(restoreOptionsIn(outcomes));
  const restoreColumns = columns.filter((c) => c.scenario === "restore");
  const grouped = restoreColumns.some((c) => c.restoreOption !== null);
  const noRestoreOption = !grouped && restoreFindings.length > 0;
  const lines = buildComparisonLines(outcomes, columns);
  const citedLines = lines.filter((l) => l.methodVersion !== null);
  const showsIllustrative = region.kind === "fixture" || lines.some((l) => l.methodVersion === null && columns.some((c) => l.cells[c.key]?.kind !== "not_modelled"));
  const optionName = new Map(RESTORE_OPTIONS.map((o) => [o.id, o.nameDe]));
  const headStyle = { textAlign: "left", padding: "0.4rem 0.6rem", borderBottom: "2px solid var(--text-secondary)" } as const;

  // The energy chart only earns its place when some scenario has energy
  // output; an empty chart would read as "no energy", which is not what
  // "not modelled" says. One measure only — the annual yield per hectare where
  // a cited method provides it (pv-yield-v1 for ground-mounted PV,
  // agripv-yield-v1 Kategorie I for Agri-PV; both MWh/ha·a), else the
  // illustrative placeholder — and
  // a range is drawn as a range, never as its central value alone (ADR-0008 §2).
  const modelledEnergy = rows.filter((r) => r.dimension === "energy" && r.outcome.status === "modelled");
  const citedYield = modelledEnergy.filter((r) => r.outcome.metric === PV_ANNUAL_YIELD || r.outcome.metric === AGRIPV_YIELD_KAT1);
  const energyRows = citedYield.length > 0 ? citedYield : modelledEnergy.filter((r) => r.outcome.metric === "energy");
  const energyByScenario = new Map(energyRows.map((r) => [r.scenario, r.outcome.value ?? 0]));
  const energyRangeByScenario = new Map(
    energyRows
      .filter((r) => r.outcome.valueLow !== null && r.outcome.valueHigh !== null)
      .map((r) => [r.scenario, [r.outcome.valueLow!, r.outcome.valueHigh!] as const]),
  );
  const energyMax = Math.max(1, ...energyByScenario.values(), ...[...energyRangeByScenario.values()].map(([, high]) => high));

  return (
    <PageShell
      crumbs={[...crumbs, { label: `Fläche ${id.slice(0, 8)}`, href: `/unit/${id}` }]}
      current="Szenarienvergleich"
      wide
      title={
        <>
          Szenarienvergleich — Fläche <span className="tabular-nums">{id.slice(0, 8)}</span>
        </>
      }
      lead={municipality ? `${municipality.name} · vier Zukünfte auf denselben Achsen` : "Vier Zukünfte auf denselben Achsen"}
      actions={<PrintButton />}
    >
      {showsIllustrative && <MethodNote kind={region.kind} authorityDe={region.land?.protectionAuthorityDe} />}
      {citedLines.length > 0 && <CitedMethodsNote othersNotModelled={!showsIllustrative} />}

      {/* Decorative headline visual — energy output per scenario. The table
          below is the authoritative, screen-reader- and keyboard-reachable
          view (design-language.md §9); this SVG adds nothing this page
          doesn't already say in text. Each bar carries its scenario's
          secondary encoding pattern, not colour alone (design-language.md
          §4.3 obligation 1) — this is exactly the fill the greyscale test
          (tests/e2e/greyscale.spec.ts) checks. */}
      {energyRows.length > 0 && (
      <svg aria-hidden viewBox="0 0 480 140" style={{ width: "100%", maxWidth: "32rem", height: "auto" }}>
        <defs>
          <pattern id="pat-hatch-45" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="7" stroke="white" strokeWidth="2.5" strokeOpacity="0.6" />
          </pattern>
          <pattern id="pat-hatch-135" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(135)">
            <line x1="0" y1="0" x2="0" y2="7" stroke="white" strokeWidth="2.5" strokeOpacity="0.6" />
          </pattern>
          <pattern id="pat-crosshatch-45" width="7" height="7" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="7" stroke="white" strokeWidth="2" strokeOpacity="0.6" transform="rotate(45 3.5 3.5)" />
            <line x1="0" y1="0" x2="0" y2="7" stroke="white" strokeWidth="2" strokeOpacity="0.6" transform="rotate(135 3.5 3.5)" />
          </pattern>
          <pattern id="pat-stipple" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="1.2" cy="1.2" r="1.1" fill="white" fillOpacity="0.65" />
          </pattern>
        </defs>
        {SCENARIOS.map((scenario, i) => {
          const value = energyByScenario.get(scenario) ?? 0;
          const barWidth = Math.max((value / energyMax) * 380, 1);
          const tokenKey = SCENARIO_TOKEN_KEY[scenario];
          const token = scenarioTokens[tokenKey];
          const y = i * 22 + 6;
          return (
            <g key={scenario}>
              <text x="0" y={y + 12} fontSize="11" fill="currentColor">
                {token.labelDe}
              </text>
              <rect x="90" y={y} width={barWidth} height="14" fill={`var(${scenarioTokenCssVar[tokenKey]})`} />
              {token.secondaryEncoding !== "none" && token.secondaryEncoding !== "solid" && (
                <rect x="90" y={y} width={barWidth} height="14" fill={`url(#pat-${token.secondaryEncoding})`} />
              )}
              {energyRangeByScenario.has(scenario) && (() => {
                const [low, high] = energyRangeByScenario.get(scenario)!;
                const x1 = 90 + (low / energyMax) * 380;
                const x2 = 90 + (high / energyMax) * 380;
                return (
                  <g stroke="currentColor" strokeWidth="1.5">
                    <line x1={x1} y1={y + 7} x2={x2} y2={y + 7} />
                    <line x1={x1} y1={y + 2} x2={x1} y2={y + 12} />
                    <line x1={x2} y1={y + 2} x2={x2} y2={y + 12} />
                  </g>
                );
              })()}
            </g>
          );
        })}
      </svg>
      )}

      {/* Pattern legend — decodes the chart's (and every fill elsewhere in
          the app's) secondary encodings for colourblind vision and
          greyscale print (design-language.md §4.3 obligation 1); also
          gives tests/e2e/greyscale.spec.ts a fixed-size, always-visible
          swatch per scenario to sample, since the energy chart's own bars
          are legitimately zero-width for scenarios with no energy output. */}
      <div aria-hidden style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        {SCENARIOS.map((scenario) => {
          const tokenKey = SCENARIO_TOKEN_KEY[scenario];
          const token = scenarioTokens[tokenKey];
          return (
            <div key={scenario} style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
              <span
                data-testid="scenario-swatch"
                data-scenario={scenario}
                data-encoding={token.secondaryEncoding}
                className={token.secondaryEncoding !== "none" ? `pattern-${token.secondaryEncoding}` : undefined}
                style={{
                  display: "inline-block",
                  width: "1.5rem",
                  height: "1.5rem",
                  borderRadius: "0.2rem",
                  backgroundColor: `var(${scenarioTokenCssVar[tokenKey]})`,
                }}
              />
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{token.labelDe}</span>
            </div>
          );
        })}
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", width: "100%", fontSize: "0.9rem" }}>
          <caption style={{ textAlign: "left", captionSide: "top", padding: "0 0 0.5rem", color: "var(--text-secondary)" }}>
            Alle Werte gegenüber dem Ist-Zustand (Δ). Konfidenz: ● hoch, ◐ mittel, ○ niedrig. Ein Bereich wird
            als Bereich gezeigt; was er bedeutet, steht bei der <Link href="/method#ergebnis-methoden">Methode</Link>.
          </caption>
          <thead>
            <tr>
              <th scope="col" rowSpan={grouped ? 2 : 1} style={headStyle}>
                Dimension
              </th>
              {SCENARIOS.map((scenario) =>
                scenario === "restore" && grouped ? (
                  <th key={scenario} scope="colgroup" colSpan={restoreColumns.length} style={{ ...headStyle, borderBottom: "1px solid var(--text-secondary)" }}>
                    {scenarioTokens[SCENARIO_TOKEN_KEY[scenario]].labelDe}
                    <span style={{ display: "block", fontSize: "0.75rem", fontWeight: 400, color: "var(--text-secondary)" }}>
                      Optionen in fester Reihenfolge, nicht nach Wirkung
                    </span>
                  </th>
                ) : (
                  <th key={scenario} scope="col" rowSpan={grouped ? 2 : 1} style={headStyle}>
                    {scenarioTokens[SCENARIO_TOKEN_KEY[scenario]].labelDe}
                  </th>
                ),
              )}
            </tr>
            {grouped && (
              <tr>
                {restoreColumns.map((c) => (
                  <th key={c.key} scope="col" style={{ ...headStyle, fontWeight: 600, fontSize: "0.85rem" }}>
                    {optionName.get(c.restoreOption!) ?? c.restoreOption}
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody>
            {lines.map((line, lineIndex) => (
              <tr key={`${line.dimension}/${line.metric}`}>
                <th scope="row" style={{ ...CELL_STYLE, textAlign: "left", fontWeight: 600 }}>
                  {line.metricLabelDe ? (
                    <>
                      <span style={{ display: "block", fontSize: "0.8rem", fontWeight: 400, color: "var(--text-secondary)" }}>
                        {DIMENSION_LABEL_DE[line.dimension]}
                      </span>
                      {line.metricLabelDe}
                    </>
                  ) : (
                    DIMENSION_LABEL_DE[line.dimension]
                  )}
                </th>
                {columns.map((column) => {
                  if (column.scenario === "restore" && noRestoreOption) {
                    // One statement for the whole column, on its first row: no option applies here.
                    return lineIndex === 0 ? (
                      <td key={column.key} rowSpan={lines.length} style={{ ...CELL_STYLE, fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                        Keine Renaturierungsoption für diese Fläche –{" "}
                        <a href="#restore-options-heading">warum</a>
                      </td>
                    ) : null;
                  }
                  return (
                    <td key={column.key} className="tabular-nums" style={CELL_STYLE}>
                      <Cell cell={line.cells[column.key]} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hasHabitatData && (
        <p style={{ margin: 0, fontSize: "0.9rem" }}>
          <strong style={{ fontWeight: 600 }}>Naturkapital</strong> wird nicht als Zahl verglichen, sondern als
          Kategorie gezeigt: {habitatSummaryDe(summariseHabitat(habitatFacts(habitat)))}.{" "}
          <Link href={`/unit/${id}#habitat-heading`}>Einzelheiten</Link>
        </p>
      )}

      {restoreFindings.length > 0 && <RestoreOptions findings={restoreFindings} context={restoreContextOf(unit.pilotRegion)} definitionNames={new Map(definitions.map((d) => [d.id, d.nameDe]))} sources={new Map(sources.map((s) => [s.id, s]))} />}

      {citedLines.length > 0 && (
        <Provenance
          lines={citedLines.map((l) => ({
            methodVersion: l.methodVersion!,
            metric: l.metric,
            labelDe: l.metricLabelDe!,
            statusQuo: l.cells.status_quo?.kind ?? "not_modelled",
          }))}
          inputs={inputs}
          definitionNames={new Map(definitions.map((d) => [d.id, d.nameDe]))}
          sources={new Map(sources.map((s) => [s.id, s]))}
        />
      )}
      <PrintFooter
        sources={sources.filter(
          (s) => inputs.some((i) => i.sourceId === s.id) || restoreFindings.some((f) => f.inputs.some((i) => i.sourceId === s.id)),
        )}
        methodVersions={versions}
      />
    </PageShell>
  );
}

function CitedMethodsNote({ othersNotModelled }: { othersNotModelled: boolean }) {
  return (
    <div
      role="note"
      style={{
        border: "1px solid var(--text-secondary)",
        borderRadius: "0.4rem",
        padding: "0.6rem 0.9rem",
        fontSize: "0.85rem",
        color: "var(--text-secondary)",
        background: "var(--surface-1)",
      }}
    >
      Energie-, Klima-, Wasser- und Flächennutzungswerte folgen zitierten Methoden (siehe{" "}
      <Link href="/method#ergebnis-methoden">Methode</Link>)
      {othersNotModelled ? "; die übrigen Dimensionen sind noch nicht modelliert." : "."} sela ersetzt keine
      Planungsentscheidung.
    </div>
  );
}

/**
 * "Woher kommen diese Zahlen?" — every cited metric on screen, its method,
 * and the criterion values it was computed from with their sources
 * (CLAUDE.md §4.1; ADR-0008 §4: outcome → input → criterion value → source).
 * Lists, not a table: the comparison table stays the page's one table.
 */
function Provenance({
  lines,
  inputs,
  definitionNames,
  sources,
}: {
  lines: readonly { methodVersion: string; metric: string; labelDe: string; statusQuo: OutcomeCell["kind"] }[];
  inputs: readonly OutcomeInputRow[];
  definitionNames: ReadonlyMap<string, string>;
  sources: ReadonlyMap<string, Parameters<typeof SourceAttribution>[0]["source"]>;
}) {
  const methodByVersion = new Map(CITED_OUTCOME_METHODS.map((c) => [c.method.methodVersion, c.method]));
  return (
    <section aria-labelledby="provenance-heading" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      <h2 id="provenance-heading" style={{ fontSize: "1.05rem", fontWeight: 600, margin: "0.5rem 0 0" }}>
        Woher kommen diese Zahlen?
      </h2>
      {lines.map((line) => {
        const method = methodByVersion.get(line.methodVersion)!;
        const info = method.metrics.find((m) => m.metric === line.metric);
        // The same criterion value feeds several scenarios; list it once.
        const used = new Map(
          inputs
            .filter((i) => i.methodVersion === line.methodVersion && i.metric === line.metric)
            .map((i) => [i.criterionValueId, i]),
        );
        const note =
          line.statusQuo === "not_applicable"
            ? null
            : (info?.cellNoteDe?.(
                inputs.filter((i) => i.methodVersion === line.methodVersion && i.metric === line.metric && i.scenario === "status_quo"),
                line.statusQuo === "value",
              ) ?? null);
        return (
          <div key={`${line.methodVersion}/${line.metric}`} style={{ fontSize: "0.9rem" }}>
            <h3 style={{ fontSize: "0.95rem", fontWeight: 600, margin: 0 }}>{line.labelDe}</h3>
            <p style={{ margin: "0.2rem 0", color: "var(--text-secondary)" }}>
              Methode: <Link href={`/method#${line.methodVersion}`}>{method.nameDe}</Link>{" "}
              (<span className="tabular-nums">{line.methodVersion}</span>)
              {info?.rangeDe && <> · Bereich: {info.rangeDe}</>}
            </p>
            {note && (
              <p style={{ margin: "0.2rem 0" }}>
                {line.statusQuo === "not_modelled" && <strong style={{ fontWeight: 600 }}>Warum noch nicht modelliert: </strong>}
                {note}
              </p>
            )}
            {used.size === 0 ? (
              <p style={{ margin: 0, color: "var(--text-secondary)" }}>Für diese Fläche ohne Eingangswerte.</p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                {[...used.values()].map((input) => {
                  const source = sources.get(input.sourceId);
                  return (
                    <li key={input.criterionValueId}>
                      <Link href={`/criterion/${input.criterionId}`}>{definitionNames.get(input.criterionId) ?? input.criterionId}</Link>
                      : <span className="tabular-nums">{formatCriterionValue(input.criterionId, input.value, input.unit)}</span>{" "}
                      <ConfidenceMark confidence={input.confidence} compact /> ·{" "}
                      <span style={{ fontSize: "0.8rem" }}>{source ? <SourceAttribution source={source} /> : input.sourceId}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </section>
  );
}

/**
 * "Welche Renaturierungsoptionen?" — every option of the catalogue, whether
 * this cell's land type allows it, by which rule, and the criterion values the
 * finding was read from with their sources (ADR-0013 §3). The reason is
 * re-derived from those stored values by the same rule that decided.
 */
function RestoreOptions({
  findings,
  context,
  definitionNames,
  sources,
}: {
  findings: readonly RestoreOptionUnitRow[];
  context: RestoreContext;
  definitionNames: ReadonlyMap<string, string>;
  sources: ReadonlyMap<string, Parameters<typeof SourceAttribution>[0]["source"]>;
}) {
  const byOption = new Map(findings.map((f) => [f.optionId, f]));
  return (
    <section aria-labelledby="restore-options-heading" style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      <h2 id="restore-options-heading" style={{ fontSize: "1.05rem", fontWeight: 600, margin: "0.5rem 0 0" }}>
        Welche Renaturierungsoptionen?
      </h2>
      <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-secondary)" }}>
        Eine Option wird aufgeführt, wo die Bodenart oder Nutzung, die sie voraussetzt, in dieser Zelle vorliegt. Ob
        sie hier erlaubt, gefördert, sinnvoll oder geplant ist, sagt sela nicht. Die Optionen stehen in fester
        Reihenfolge, nicht nach Wirkung; wo mehrere vorliegen, schließen sie einander nicht aus.
      </p>
      <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.9rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {RESTORE_OPTIONS.map((option) => {
          const finding = byOption.get(option.id);
          if (!finding) return null;
          const derived = option.find(
            finding.inputs.map((i) => ({ ...i, spatialUnitId: finding.spatialUnitId, methodVersion: finding.catalogueVersion, id: i.criterionValueId })),
            context,
          );
          const reasonDe = derived.status === finding.status ? derived.reasonDe : null;
          return (
            <li key={option.id}>
              <strong style={{ fontWeight: 600 }}>{option.nameDe}</strong>: {RESTORE_STATUS_DE[finding.status]}
              {reasonDe && <> – {reasonDe}</>}
              <span style={{ display: "block", color: "var(--text-secondary)" }}>
                Regel ({finding.catalogueVersion}): Voraussetzung liegt vor, {option.appliesWhereDe}
              </span>
              {finding.inputs.length > 0 && (
                <ul style={{ margin: "0.2rem 0 0", paddingLeft: "1.2rem" }}>
                  {finding.inputs.map((input) => {
                    const source = sources.get(input.sourceId);
                    return (
                      <li key={input.criterionValueId}>
                        <Link href={`/criterion/${input.criterionId}`}>{definitionNames.get(input.criterionId) ?? input.criterionId}</Link>
                        : <span className="tabular-nums">{formatCriterionValue(input.criterionId, input.value, input.unit)}</span>{" "}
                        <ConfidenceMark confidence={input.confidence} compact /> ·{" "}
                        <span style={{ fontSize: "0.8rem" }}>{source ? <SourceAttribution source={source} /> : input.sourceId}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
              {finding.status === "applies" && <RestoreOptionDetails option={option} landAgs={context.landAgs} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
