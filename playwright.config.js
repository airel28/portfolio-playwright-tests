// @ts-check
const { defineConfig, devices } = require("@playwright/test");

// Run against your local files by default.
// To test the live site instead:  $env:BASE_URL="https://airelmaesalazar.netlify.app"; npx playwright test
const BASE_URL = process.env.BASE_URL || "http://localhost:4173";

module.exports = defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 2, // more than 2 browsers at once overloads this laptop and tests time out
  retries: process.env.CI ? 1 : 0, // retry once on CI only
  reporter: [["list"], ["html", { open: "never" }]],

  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",        // record a step-by-step trace when a test is retried
    screenshot: "only-on-failure",  // save a screenshot as evidence when a test fails
  },

  // The same tests run on two "devices": a desktop browser and a phone.
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],

  // Starts a small local web server for your site before the tests run.
  // Skipped when BASE_URL points at the live site.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npx http-server . -p 4173 -c-1 --silent",
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
      },
});
