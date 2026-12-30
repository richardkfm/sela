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
