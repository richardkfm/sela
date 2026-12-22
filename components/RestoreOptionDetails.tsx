// The cited texts of one restoration option (decision-memo-restore.md R5, R6;
// decision-memo-restore-options.md §2–§6): target state, time-to-effect bands,
// context and what is not modelled — each with where it was read. Text only,
// never a number sela computed (R6: "never a number of years computed by sela").

import type { RestoreOption } from "@/lib/scoring/restore/options";

const LIST = { margin: "0.15rem 0 0", paddingLeft: "1.2rem" } as const;
const HEAD = { margin: "0.4rem 0 0", fontSize: "0.85rem", fontWeight: 600 } as const;
const SOURCE = { color: "var(--text-secondary)", fontSize: "0.8rem" } as const;

/** `landAgs`: the cell's Land, so a text about another Land's data is left out; without it (method page) all are shown. */
export function RestoreOptionDetails({ option, landAgs }: { option: RestoreOption; landAgs?: string | null }) {
  const context = option.context.filter((c) => !landAgs || !c.onlyLandAgs || c.onlyLandAgs === landAgs);
  return (
    <div style={{ fontSize: "0.85rem" }}>
      <p style={{ margin: "0.2rem 0 0" }}>
        <strong style={{ fontWeight: 600 }}>{option.target.topicDe}:</strong> {option.target.textDe}{" "}
        <span style={SOURCE}>({option.target.sourceDe})</span>
      </p>
      {option.timeBands.length > 0 && (
        <>
          <p style={HEAD}>Zeit bis zur Wirkung – belegte Bänder, keine Berechnung</p>
          <ul style={LIST}>
            {option.timeBands.map((b) => (
              <li key={`${b.topicDe}:${b.textDe}`}>
                {b.topicDe}: {b.textDe} <span style={SOURCE}>({b.sourceDe})</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {context.length > 0 && (
        <>
          <p style={HEAD}>Dazu gehört</p>
          <ul style={LIST}>
            {context.map((c) => (
              <li key={`${c.topicDe}:${c.textDe}`}>
                {c.topicDe}: {c.textDe} <span style={SOURCE}>({c.sourceDe})</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {option.notModelled.length > 0 && (
        <>
          <p style={HEAD}>Noch nicht modelliert</p>
          <ul style={LIST}>
            {option.notModelled.map((n) => (
              <li key={n.topicDe}>
                {n.topicDe}: {n.reasonDe}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
