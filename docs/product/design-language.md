# sela design language

**Version band:** `0.1.x` (planning) · **Status:** first draft · **Last updated:** 2026-10-10 (§3 where you are, the link is the view; §4.2b the overview below the cell zoom; §7b exports) — taken under the owner's instruction of 2026-10-10, pending confirmation in review

This document exists so that "it has to look good" is a standard someone can be held to, rather than a matter of taste re-argued in every session. Deviating from it triggers the confirmation gate in `CLAUDE.md` §3.

---

## 1. Register

**sela reads as a data publication, not as software.** The reference point is a newspaper graphics desk — Financial Times, NZZ, ZEIT Online, NYT graphics — where the visual craft exists to make an argument legible, and every mark on the page is carrying information.

This is a working requirement, not vanity. sela's outputs are projected in council chambers, screenshotted by journalists, pasted into planning documents, and shared by citizens' initiatives. The presentation is part of whether the argument is taken seriously.

Three words to design against: **serious, spare, confident.**

## 2. Anti-patterns

Named explicitly, because "modern" does not enforce itself and every implementer drifts toward a different default.

**Not desktop GIS.** No bevelled panels, no dense toolbars of small icons, no layer trees dominating the viewport, no default QGIS/ArcGIS output styling, no grey-on-grey chrome competing with the map. If it looks like a specialist tool, the public audience is lost before reading anything.

**Not a crypto or fintech dashboard.** No neon-on-black, no glassmorphism, no gradient blobs, no glow or bloom, no 3D or metallic marks, no animated counters, no dark theme chosen for drama. This register signals speculation — precisely the wrong association for a tool about public land.

**Not SaaS marketing.** No stock photography of wind turbines at golden hour, no rounded-pill everything, no illustration that carries no information, no unearned superlatives in the interface copy.

**Not decorative charting.** No dual axes, no rainbow ramps, no pie charts of more than two parts, no 3D bars, no chart junk. See §6.

## 2a. The one exception: literal 3D in the parcel preview

*Added 2026-09-23 with the project owner's confirmation — ADR-0006.*

§2's ban on 3D marks stands everywhere except one screen, the **3D parcel preview**, and there only under all of these rules:

- **Literal, never encoded.** 3D is allowed for things that physically stand at that height — terrain, a turbine, a module table. **No value sela computes is ever drawn as height**: no extruded scores, no columns, no "3D hex maps". Verdicts stay flat, coloured and patterned exactly as in 2D.
- **True scale.** Terrain exaggeration 1. Models at the dimensions the panel names. If the reader cannot check a size against a number on screen, the model is wrong.
- **Stated dimensions.** Every size that is an assumption is labelled *illustrativ* beside the view; every distance that is a rule carries its citation, its wording and its limits.
- **An architect's model, not a render.** Matte, neutral, unpainted materials; soft even light; no reflections, bloom, glow, sky gradients or golden hour. The sky is the ground colour.
- **Say what is missing.** Where a view could be read as more than it is — the eye-level view omits buildings and vegetation — the caveat sits next to the control, in words.
- **Motion is optional.** A turning rotor is illustration only; it is off under `prefers-reduced-motion` and can be switched off.
- **Never the entry point.** The preview is reached from a selected unit and its one accent action leads to the scenario comparison.

The explorer remains a plan view: pitch is locked at 0 there.

## 3. Layout and restraint

- **Map-first.** The map is the primary surface, not a widget inside a dashboard. Panels overlay or dock beside it; they do not surround it.
- **Chrome is quiet.** Controls recede until needed. The interface should look near-empty on first load, with the map and one clear entry point.
- **Data is the only thing allowed to be loud.** Saturation, weight, and contrast are budgeted for information. If a UI element is competing with a data mark for attention, the UI element is wrong.
- **Generous whitespace, tight information.** Space between groups; no space wasted inside them. Density is fine where it is legible — sparse is not the same as shallow.
- **One accent action per screen.** The primary action is obvious; everything else is secondary or tertiary.
- **Map surfaces:** the map fills the screen; panels float over it, paper-white with a hairline edge and a short, soft shadow — enough to lift them off a busy basemap, never glass. On the explorer the basemap is further muted so the data leads; the legend doubles as the first table view (counts per class, one shared axis).
- **Where you are, always** *(added 2026-10-10, ADR-0012)*: the panel names the region as Land › Landkreis, each a link; the Länder are buttons, the Landkreise of a Land one select; the synthetic fixture is a tertiary link, never beside the real regions as if it were one. Every page below the map carries the same trail (Land › Landkreis › Gemeinde › this page) and "back to the map" returns to the same region and cell.
- **The link is the view** *(added 2026-10-10)*: region, technology, map position, the selected cell and the cells chosen together live in the URL, so a view can be pasted into an e-mail or a council paper and opens the same way for the next reader. A "Link kopieren" button says so; nothing else about sharing is added to the chrome.
- **Showing less is a filter on the paint, never on the count** *(added 2026-10-10)*: "nur Zellen ohne Ausschluss", "nur ohne Prüfhinweis" hide cells; the legend's numbers stay the region's, and the panel says so beside the switches.

## 4. Colour

### 4.1 The rule
The basemap is **desaturated**, so that data carries all colour. Colour is assigned by **meaning**, fixed permanently, never by rank, never for decoration, and never recycled when a filter changes what is on screen.

### 4.2 Semantic palette

Scenario and technology colours, validated as a categorical set (method and evidence in §4.3):

| Role | Meaning | Light | Dark | Secondary encoding |
|---|---|---|---|---|
| **Status quo** | The land as it is today — the baseline | `#6f6e6a` neutral | `#8b8a85` neutral | Plain fill, no pattern |
| **Solar PV** | `develop` — ground-mounted | `#eda100` amber | `#c98500` amber | 45° hatch |
| **Agrivoltaics** | `develop` — dual use | `#eda100` amber | `#c98500` amber | 45° **cross**hatch — same hue as PV, because it *is* PV; the crosshatch carries the dual use |
| **Onshore wind** | `develop` — wind | `#2a78d6` blue | `#3987e5` blue | 135° hatch |
| **Preserve** | Keep what is already there | `#008300` green | `#008300` green | Solid fill |
| **Restore** | Actively improve it | `#e87ba4` magenta | `#d55181` magenta | Stipple |

Two decisions worth their reasoning:

- **`status quo` is neutral, not absent.** It is the reference every other scenario is measured against, so it is a deliberate grey — the role a neutral midpoint plays in a diverging scale — not a lack of colour.
- **`restore` is not a second green.** The intuitive choice is teal beside conservation green, and it was rejected on measurement: green and teal fail the normal-vision separation floor in dark mode (ΔE 11.9, floor 15). The product reason points the same way — preserving and restoring are *different actions*, and users must never confuse "leave it alone" with "intervene to improve it". Magenta reads as regeneration and is unmistakable beside green.

### 4.2a Verdict classes on the map

Suitability verdicts are not scenarios, so they have their own small set, defined once in
`lib/map/verdict-style.ts` and shared by the map, its legend and the 3D preview. Each class
carries a pattern or a lightness step as well as its colour, and the legend names what it means,
not only what it is called.

**Real regions** (`real-pv-v1`, decided 2026-09-28): a classification, never a score.

| Class | Meaning | Light | Encoding |
|---|---|---|---|
| *ohne Einschränkung* | land-cover tier *vorgesehen*, not excluded — none of the checked reasons speaks against it; **not** "geeignet" | the technology's colour | the technology's hatch |
| *eingeschränkt* | land-cover tier *eingeschränkt* (e.g. grassland), not excluded | the technology's colour, half-way to white | plain |
| *nicht vorgesehen* | a land-cover class the method does not consider — forest, water, settlement, wetland (ADR-0009) | `#b3b0a8` | stipple |
| *ausgeschlossen* | a hard constraint — for PV, a Naturschutzgebiet or the Nationalpark | `#8a8a8a` | horizontal hatch |
| *nicht bewertet* | no verdict for this technology | `#eeece6` | plain, lightest |

A cell with at least one *Prüfhinweis* gets a **dashed ink contour** from zoom 12 (§8), over
whatever its class — a line, so it never competes with the class fill and pattern. The legend
names it and adds "keine Planungs- oder Genehmigungsaussage".

**The name *vorgesehen* stays in the method, not on the map** (decided 2026-09-28): on a map of
real land it would read as "im Plan vorgesehen". Screens outside the method say *ohne Einschränkung*.

**The synthetic fixture** keeps the illustrative score: *geeignet* (the technology's colour and
hatch), *ungeeignet* (`#d8d5cc`, plain), *ausgeschlossen*, *nicht bewertet*. *Geeignet* and *ohne
Einschränkung* share an encoding; they never appear on the same map (`mapVerdictsFor`).

*Nicht vorgesehen* and *ausgeschlossen* are deliberately different: an exclusion cites a statute,
*nicht vorgesehen* cites sela's own classification. Merging them would make a classification
look like law (decided by the project owner, 2026-09-27). The stipple is also restore's scenario
encoding (§4.2); the two never share a surface, because verdict maps show no scenario fills.

**Several cells chosen together** (roadmap Step 5, decided under the owner's delegation
2026-09-28): an **ink wash (22 %) under a solid ink edge** — distinct from the single selection's
paper halo and from the dashed Prüfhinweis contour, and legible in greyscale because it is a
lightness change plus a line, not a hue. The list swatch repeats it.

**A *Gemeinde* found by search** is outlined with a solid ink line (2.25 px); the region boundary
stays dashed. One outline at a time.

### 4.2b The overview below the cell zoom

*Added 2026-10-10 under the owner's instruction to add both Länder (ADR-0012), pending
confirmation in review.*

A Land is a million 100 m cells; below zoom 11 the map shows **aggregated hexagons** instead —
1 km from zoom 8 to 10, 5 km at zoom 7 and below — each in the colour **and pattern of the most
frequent class of its cells**. The encoding is the cells' own (§4.2a), so nothing new has to be
learned, and the classes keep their meaning: an amber 5 km hexagon means "most of these cells are
*ohne Einschränkung*", never "this area is buildable".

Three rules keep that honest, because this is the most likely misreading on a projector:

- **The legend says what the hexagons are** whenever the map is below the cell zoom — one line,
  on a left rule like the method note: most frequent class per hexagon, share on hover, no cell
  visible here. The legend's counts stay the region's cell counts; a hexagon is never counted.
- **Hovering a hexagon gives the share** ("5-km-Wabe · 2 480 Zellen · am häufigsten ohne
  Einschränkung (61 %)"); a tie between classes goes to the more restrictive one in the data.
- **Nothing is computed on a hexagon.** It is a display pyramid over the cells
  (`unit_overview`), not a unit; no outcome, no site, no export reads one.

From zoom 11 the cells themselves are drawn (as a texture of two to four pixels each) and from
zoom 12 they are addressable, as before. The sector view — a Landkreis with every cell visible —
is unchanged.

## 7b. Exports for other tools

*Added 2026-10-10.* A site (cells chosen together) downloads as GeoJSON (EPSG:4326 polygons,
every class, measured value and Prüfhinweis as properties, the sources and the advisory note at
the collection level) or as CSV (one row per cell, units in the column names, every row citing its
sources). §7's binding rule applies to files as to cards: an export that cannot cite itself does
not render.

*Amended 2026-12-17 (roadmap-agripv-restore.md Phase D).* The files carry what the screens show:

- **Restore findings** as one column per option, `renaturierung_<option>`, in catalogue order, in
  the screen's words (*Voraussetzung liegt vor*, *trifft nicht zu*, *nicht geprüft*). Never ranked.
- **Outcomes** under every scenario: in GeoJSON as `ergebnisse` per cell; as CSV in a separate
  long file, *Ergebnisse als CSV*, one row per cell, scenario (restore: option) and metric, with
  value, range ends, unit, confidence and method version. A range a method does not give is empty,
  never 0. *Noch nicht modelliert* and *trifft nicht zu* are rows with their status (and the
  screen's reason), so a file never reads as more complete than the screen.
- **Citation per row** in that long file: the notices of the sources its value is computed from
  (the method's input criteria on that cell), not every source of the site. Same rule, at the
  precision of the row; it also keeps a 100-cell file to a few megabytes.

### 4.3 Validation — measured, not asserted

The palette was checked with the data-visualisation validator across all pairs, in both modes:

| Mode | CVD separation | Normal-vision floor | Contrast vs. surface |
|---|---|---|---|
| Light | worst pair ΔE 13.0 (protan) · tritan 5.8 | worst pair ΔE 19.6 — **pass** (floor 15) | amber 2.11:1, magenta 2.62:1 — **below 3:1** |
| Dark | worst pair ΔE 6.9 (protan, green↔amber) | worst pair ΔE 19.3 — **pass** | all ≥ 3:1 — pass |

Two obligations follow directly, and they are not optional:

1. **Colour is never the sole encoding.** Dark-mode green↔amber sits at ΔE 6.9, inside the band that is only permissible with secondary encoding. The hatch/crosshatch/solid/stipple column in §4.2 is what makes the palette legal, not a stylistic flourish.
2. **Amber and magenta always carry a visible label or a table view** in light mode, since both fall below 3:1 against the light surface. They may not be used as the only carrier of a value.

**Greyscale printing — the constraint that colour cannot satisfy.** Municipal council packets are printed in black and white. Measured greyscale luminance of the light palette:

| Role | Approx. grey |
|---|---|
| Solar PV amber | 68% |
| Restore magenta | 61% |
| Onshore wind blue | 47% |
| Preserve green | 44% |
| Status quo grey | 43% |

Green, blue, and status-quo grey collapse to within 4 percentage points of each other. No hue selection fixes this — it is what monochrome conversion does. Therefore: **every scenario fill ships with its pattern from §4.2, and every printable export is verified in greyscale before it is called done.** A comparison that is unreadable when photocopied has failed at exactly the moment it mattered.

### 4.4 Magnitude
Suitability and outcome magnitudes use a **single-hue sequential ramp**, light → dark, in the hue of whatever it is measuring. Where a value is genuinely two-sided — better or worse than the status quo baseline — use a **diverging** scale with two opposed hues and a neutral grey midpoint. Never a rainbow. Every ramp states its direction in the legend.

### 4.5 Ground
Warm near-white in light mode, deep near-black in dark. Never pure `#ffffff` or `#000000` — both are harsher on a projector than they look on a monitor, and sela will be projected.

## 5. Typography

- **One modern grotesk** across the product. Strong hierarchy comes from weight and size, not from mixing families.
- **Tabular numerals everywhere numbers are compared.** Figures in a comparison must align on the decimal, or the comparison is harder to read than a paragraph.
- **Units are never orphaned.** A number is always adjacent to its unit and its reference period — `1.4 GWh/a`, not `1.4` with the unit in a distant header.
- **Copy is plain.** Short sentences, no jargon where a common word exists, German technical terms kept when they are the precise legal term. The audience includes people reading it for the first time in a council meeting.
- **Typeface licensing for public deployment is an open question** (§11). Do not treat any specific family as settled.

## 6. Charts and marks

- **One axis.** Never two y-scales on one chart. Two measures of different magnitude become two charts, small multiples, or an indexed comparison.
- **Thin marks, recessive grid.** Axes and gridlines are structural, not decorative — they must sit visually behind the data.
- **Selective direct labels.** Label what matters; never a number on every point.
- **A legend whenever two or more series are shown**, and direct labels as well when there are four or fewer.
- **Values wear text colour, not series colour.** The coloured mark beside a number carries the identity; the number itself stays in ink.
- **A table view is always reachable** from any chart. It is the accessibility fallback, the print fallback, and the honesty fallback.

## 7. The shareable scenario card

This is how sela travels, and it is designed as a product object rather than as marketing output.

**Format.** A fixed-aspect export generated from any comparison, in 1200×630 (link preview) and 1:1 (feed), plus a print-oriented variant for documents.

**Contents, in order:**
1. The parcel — where it is, in words a non-local can place, and its size.
2. The headline outcome — one comparison stated as a sentence, not a chart title.
3. The two or three criteria that drove it, with values and units.
4. A single small visual carrying the comparison — legible at feed scale, so no more than a handful of marks.
5. **A provenance footer** — data sources, method version, generation date, and the advisory disclaimer.

**The binding rule:** *a card that cannot cite itself must not render.* If provenance is missing for any displayed value, the export fails rather than shipping an uncited claim. This is what makes shareability compatible with transparency instead of opposed to it — the most viral object sela produces is also its most rigorous one.

**Legibility bar:** readable at 400px wide, and readable in greyscale.

## 7a. Printed comparisons (mvp.md F5)

The scenario comparison, the site summary and the side-by-side comparison print on white with
controls left off the page (`.no-print`). Every printed page carries a footer with the **date,
the method versions, every source's notice and the advisory note** (`components/PrintFooter.tsx`)
— the same rule as the card: a print that cannot cite itself does not render. Ranges stay ranges
in print; nothing is ranked.

## 8. Confidence and uncertainty

Design quality raises the duty of honesty: a polished chart makes people trust it more, so uncertainty must be visible *in* the polish, not in a footnote.

- **Every criterion carries a confidence level**, and low confidence is visible at the point where the value influences a headline number — not only on the evidence screen.
- **Defined vocabulary:** reduced fill opacity plus a hatched edge for low-confidence marks; an explicit marker glyph beside low-confidence values; ranges rather than point estimates where the data supports only a range.
- **"Not yet modelled" is a real state** with its own neutral treatment. It is never rendered as zero, and never silently omitted from a comparison.
- **"Does not apply" (*trifft nicht zu*) is a different state and must look different** (ADR-0008 §3). *Noch nicht modelliert* is a dashed outline badge — a gap in what sela knows. *Trifft nicht zu* is plain secondary text with its one-line reason beneath (e.g. *kein Moorboden in dieser Zelle*) — a statement about the land. Neither is ever zero.
- **A range is shown as a range** ("28 bis 47 t CO₂-Äq./ha·a"), written with *bis* so negative bounds stay legible, and the central value follows it in smaller secondary text ("Mittel 37"). The central value is never shown alone.
- **A change between ranged values is the change of their central values, and says so:** "Δ der Mittelwerte −26", beside both ranges. Subtracting the ranges end to end would double-count the uncertainty and is not shown (decided by the project owner, 2026-09-25).
- **In tables, confidence is the glyph alone** (● hoch, ◐ mittel, ○ niedrig) beside each value, with the words available to screen readers and decoded in the table caption; elsewhere the glyph carries its words.
- **Mapped biotopes are facts, not a score** (roadmap Step 4). The Biotopkataster's entries are shown as a plain list in neutral ink — no colour scale, no traffic light, no sum — in the Kataster's own words, with "nicht im Gelände überprüft" where a record rests on aerial imagery, and the caveat that a missing entry is not evidence of absence.
- **A *Prüfhinweis* is a condition to check, not an alarm** (ADR-0009). A protected area that does not exclude a cell — FFH, Vogelschutz, Landschaftsschutz, or a Naturschutzgebiet on less than half of it — is shown as a note in neutral ink on a hairline left rule, led by a § glyph: no warning hue, no icon that reads as "danger". Every note names the area, its share of the cell, the provision it cites and "nach den Übersichtsdaten des LfU", and never a permission outcome. Shares below 1 % of a cell are not shown.
- **A limiting criterion is named only when it stands out.** "Begrenzt am deutlichsten durch" names the criterion furthest — at least 0.1 on the 0–1 scale — below its best value in the region; otherwise the screen says that no criterion lies clearly behind (decision memo Q5). A near-constant regional penalty is never presented as the reason for every cell.
- **No false precision.** Significant figures reflect the input's actual resolution. A value derived from 100 m raster data is not displayed to the square metre.

## 9. Accessibility floor

Not a finishing task. sela is public-sector-facing in Germany, where BITV 2.0 (aligned with WCAG 2.2 AA) is the relevant standard.

- **Contrast:** 4.5:1 for body text, 3:1 for large text and meaningful UI boundaries. Where a data colour falls below 3:1 against its surface (§4.3), the relief rule applies — visible labels or the table view.
- **Never colour alone.** Pattern, label, or shape always accompanies hue. Already binding via §4.2.
- **Keyboard:** every map interaction has a keyboard path — parcel selection, layer switching, comparison. A map that only responds to a mouse excludes people the tool is explicitly for.
- **Focus states are visible and designed**, not the browser default suppressed for looks.
- **Motion:** honour `prefers-reduced-motion`; no animation carries information on its own.
- **Screen readers:** every chart has a text alternative and a table view; map features are reachable as a list.
- **Language:** the interface is German for the public-facing product; documentation is English. Content language is declared correctly for assistive technology.

## 10. Light and dark

**Light-first.** The primary contexts — projection in a meeting room, printing, embedding in a document, screenshots in an article — all favour light. Dark mode is supported and fully tokenised, never an automatic inversion: its colour steps are chosen and validated against the dark surface (§4.3), as separate work from the light palette.

Both modes are defined from the same **semantic tokens** (`--scenario-preserve`, `--surface-1`, `--text-secondary`), so a component is written once against roles and never against raw hex.

**Links** are blue in both modes and keep their underline, so colour is never the only thing marking a link (WCAG 1.4.1). Light mode uses the browser's own colours, made explicit as tokens; dark mode replaces them, because the browser's blue falls below 2:1 on the dark ground (decided by the project owner, 2026-09-25):

| Token | Light | Dark | Contrast in dark (ground · surface-1) |
|---|---|---|---|
| `--link` | `#0000ee` | `#8ab4f8` | 8.7:1 · 7.9:1 |
| `--link-visited` | `#551a8b` | `#c58af9` | 7.3:1 · 6.7:1 |

A component that styles its own links (a back link, a button, the map attribution) keeps doing so; these tokens apply only where it does not.

## 11. Open questions

| # | Question | Blocks |
|---|---|---|
| U8 | Basemap provider and its attribution and licensing terms — OSM-derived vector tiles vs. a commercial provider vs. an official German source. | The entire visual register, plus a legal attribution duty on every screen and every exported card |
| U9 | Wordmark, logo, and final public name — is "sela" the name it launches under? | Public identity, the card header, the domain |
| — | Typeface licensing for public deployment, including embedding in exported images. | Whether a chosen family is usable at all |

## 12. Checklist before shipping any interface work

- [ ] Does it match one of the anti-patterns in §2?
- [ ] Is every data colour semantic, fixed, and paired with a non-colour encoding?
- [ ] Do amber and magenta values carry a visible label in light mode?
- [ ] Is it readable in greyscale, verified by actually converting it?
- [ ] Do all comparable figures use tabular numerals and carry their units?
- [ ] Is low confidence visible where the number is, not only in the evidence view?
- [ ] Is there a keyboard path and a table view?
- [ ] Would a screenshot of this be publishable in an article without redesign?
- [ ] If it is 3D: is it literal, at true scale, with every assumed dimension labelled and every rule cited (§2a)?
