// The scenario comparison at phone and desktop width: the page never scrolls
// sideways, the wide table scrolls inside its own region with the dimension
// column in view, every bar label is readable in full, and paper gets every
// scenario (CLAUDE.md §4.2: never one scenario without its alternatives).

import { expect, test, type Page } from "@playwright/test";
import { scenarioTokens } from "../../lib/design/tokens";
import { getSampleUnitId } from "./helpers";

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 800 };

const pageOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

for (const viewport of [PHONE, DESKTOP]) {
  test.describe(`scenario comparison at ${viewport.width} px`, () => {
    test.use({ viewport });

    test.beforeEach(async ({ page, request, baseURL }) => {
      await page.goto(`/unit/${await getSampleUnitId(request, baseURL!)}/compare`);
      await page.getByRole("table").waitFor();
    });

    test("the page does not overflow sideways", async ({ page }) => {
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
    });

    test("every bar label is shown in full, clear of its bar", async ({ page }) => {
      const labels = page.locator(".scenario-bars-label");
      await expect(labels).toHaveText(Object.values(scenarioTokens).map((t) => t.labelDe));
      const rows = await labels.evaluateAll((els) =>
        els.map((el) => {
          // The text's own extent, not the box's: a box can be narrower than what it draws.
          const text = document.createRange();
          text.selectNodeContents(el);
          const bar = el.nextElementSibling!.getBoundingClientRect();
          return { label: el.textContent, left: text.getBoundingClientRect().left, right: text.getBoundingClientRect().right, barLeft: bar.left, barRight: bar.right };
        }),
      );
      for (const row of rows) {
        expect(row.left, `${row.label} starts on the page`).toBeGreaterThanOrEqual(0);
        expect(row.right, `${row.label} ends before its bar`).toBeLessThanOrEqual(row.barLeft);
        expect(row.barRight, `${row.label}'s bar ends on the page`).toBeLessThanOrEqual(viewport.width);
      }
    });
  });
}

test.describe("scenario comparison table on a phone", () => {
  test.use({ viewport: PHONE });

  test("scrolls in its own region by keyboard, with the dimension column pinned", async ({ page, request, baseURL }) => {
    await page.goto(`/unit/${await getSampleUnitId(request, baseURL!)}/compare`);
    const region = page.getByRole("region", { name: "Szenarienvergleich als Tabelle" });
    const dimension = region.getByRole("rowheader").first();
    const lastScenario = region.getByRole("columnheader").last();
    const before = (await dimension.boundingBox())!;

    await region.focus();
    await expect(region).toBeFocused();
    await expect(lastScenario).not.toBeInViewport();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);

    await region.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
    await expect(lastScenario).toBeInViewport({ ratio: 0.99 });
    const after = (await dimension.boundingBox())!;
    expect(after.x).toBeCloseTo(before.x, 0);
    // Pinned, and with room left beside it for a scenario.
    expect(after.x + after.width).toBeLessThan(PHONE.width / 2);
    expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
  });
});

test("the printed comparison shows every scenario", async ({ page, request, baseURL }) => {
  // A4 portrait at 96 dpi, less 1 cm margins.
  await page.setViewportSize({ width: 718, height: 1047 });
  await page.emulateMedia({ media: "print" });
  await page.goto(`/unit/${await getSampleUnitId(request, baseURL!)}/compare`);
  const table = page.getByRole("table");
  await expect(table.getByRole("columnheader")).toHaveCount(1 + 6);
  const box = (await table.boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(718);
  // Nothing around the table cuts it off.
  expect(await table.evaluate((el) => getComputedStyle(el.parentElement!).overflowX)).toBe("visible");
});

// Every other page with tables, at phone width.
test.describe("pages with tables on a phone", () => {
  test.use({ viewport: PHONE });

  const cellIds = async (request: import("@playwright/test").APIRequestContext, baseURL: string, count: number) => {
    const { features } = await (await request.get(`${baseURL}/api/units?pilotRegion=fixture-region`)).json();
    return features.slice(0, count).map((f: { id: string }) => f.id).join(",");
  };

  for (const { name, path, tables } of [
    { name: "cells side by side", path: (ids: string) => `/compare?ids=${ids}&scenario=develop_pv`, tables: 1 },
    { name: "site of several cells", path: (ids: string) => `/site?ids=${ids}`, tables: 2 },
    { name: "method", path: () => "/method", tables: 2 },
  ]) {
    test(`${name}: tables scroll in their own region, never the page`, async ({ page, request, baseURL }) => {
      await page.goto(path(await cellIds(request, baseURL!, 4)));
      const scrollers = page.locator(".table-scroll");
      expect(await scrollers.count()).toBeGreaterThanOrEqual(tables);
      await expect(page.locator("table")).toHaveCount(await scrollers.count());
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0);

      // Real cells carry screen-reader confidence words in every column, which the
      // fixture has not; they once escaped the scroller and widened the page.
      await page.evaluate(() => {
        for (const table of document.querySelectorAll("table")) {
          table.style.minWidth = "1200px";
          const words = document.createElement("span");
          words.className = "visually-hidden";
          words.textContent = "Konfidenz: hoch";
          table.querySelector("tr")!.lastElementChild!.append(words);
        }
      });
      expect(await pageOverflow(page), "with wide tables and hidden words").toBeLessThanOrEqual(0);
      for (const scroller of await scrollers.all()) {
        await expect(scroller).toHaveRole("region");
        await expect(scroller).toHaveAccessibleName(/\S/);
        await scroller.focus();
        await expect(scroller).toBeFocused();
      }
    });
  }
});
