// @ts-check
const { test, expect } = require("@playwright/test");

// Runs before every test: open the home page fresh.
test.beforeEach(async ({ page }) => {
  // Wait for the HTML, not every outside file (Google Fonts can be slow).
  await page.goto("/", { waitUntil: "domcontentloaded" });
});

// ───────────── Smoke tests: does the page load correctly? ─────────────
test.describe("Page load", () => {
  test("TC-PF-001 page has the correct title and main heading", async ({ page }) => {
    await expect(page).toHaveTitle(/Airel Mae Salazar/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("I find the bugs");
  });

  test("TC-PF-002 page loads with no JavaScript errors", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.reload({ waitUntil: "domcontentloaded" });
    expect(errors).toEqual([]);
  });

  test("TC-PF-003 footer shows the current year", async ({ page }) => {
    const year = String(new Date().getFullYear());
    await expect(page.locator("#year")).toHaveText(year);
  });
});

// ───────────── Navigation ─────────────
test.describe("Navigation", () => {
  test("TC-PF-004 each nav link scrolls to its section", async ({ page, isMobile }) => {
    test.skip(isMobile, "The nav menu is hidden on small screens by design");

    const nav = page.getByRole("navigation", { name: "Primary" });
    const links = ["What I do", "Samples", "About", "Experience", "Contact"];

    for (const name of links) {
      const link = nav.getByRole("link", { name });
      const target = await link.getAttribute("href"); // e.g. "#about"
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${target}$`));
      await expect(page.locator(String(target))).toBeInViewport();
    }
  });

  test("TC-PF-005 résumé link points to a PDF that exists", async ({ page, request }) => {
    const href = await page.getByRole("link", { name: /Full résumé/ }).getAttribute("href");
    const response = await request.get(String(href));
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("pdf");
  });

  test("TC-PF-006 email link opens a new email to the right address", async ({ page }) => {
    await expect(page.locator("a.big-link")).toHaveAttribute("href", /^mailto:.+@.+/);
  });
});

// ───────────── Dark mode toggle ─────────────
test.describe("Theme toggle", () => {
  test("TC-PF-007 toggle switches the theme and remembers it after reload", async ({ page }) => {
    const html = page.locator("html");
    const toggle = page.getByRole("button", { name: "Toggle dark mode" });

    await toggle.click();
    const first = await html.getAttribute("data-theme");
    expect(["light", "dark"]).toContain(first);

    await toggle.click();
    const second = await html.getAttribute("data-theme");
    expect(second).not.toBe(first); // it really switched

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(html).toHaveAttribute("data-theme", String(second)); // and it was remembered
  });
});

// ───────────── Sample work tabs ─────────────
test.describe("Sample work tabs", () => {
  test("TC-PF-008 Test cases tab is selected by default", async ({ page }) => {
    await expect(page.getByRole("tab", { name: "Test cases" })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#panel-cases")).toBeVisible();
    await expect(page.locator("#panel-bugs")).toBeHidden();
  });

  test("TC-PF-009 clicking Bug reports shows the bug reports panel", async ({ page }) => {
    await page.getByRole("tab", { name: "Bug reports" }).click();
    await expect(page.getByRole("tab", { name: "Bug reports" })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#panel-bugs")).toBeVisible();
    await expect(page.locator("#panel-cases")).toBeHidden();
  });

  test("TC-PF-010 arrow keys move between tabs (keyboard accessibility)", async ({ page, isMobile }) => {
    test.skip(isMobile, "Phones have no arrow keys");

    await page.getByRole("tab", { name: "Test cases" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Bug reports" })).toBeFocused();
    await expect(page.locator("#panel-bugs")).toBeVisible();

    await page.keyboard.press("ArrowRight"); // wraps around to the first tab
    await expect(page.getByRole("tab", { name: "Test cases" })).toBeFocused();
  });

  test("TC-PF-011 a collapsed test case expands when clicked", async ({ page }) => {
    const testCase = page.locator("details.case").filter({ hasText: "TC-LOGIN-002" });
    await expect(testCase).not.toHaveAttribute("open");
    await testCase.locator("summary").click();
    await expect(testCase).toHaveAttribute("open", "");
  });
});

// ───────────── Responsive layout ─────────────
test.describe("Layout", () => {
  test("TC-PF-012 page does not scroll sideways", async ({ page }) => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
