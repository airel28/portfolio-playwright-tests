# Portfolio + automated tests

My QA portfolio site ([airelmaesalazar.netlify.app](https://airelmaesalazar.netlify.app)) and an end-to-end test suite I wrote for it with **Playwright**.

[![Playwright tests](https://github.com/airel28/portfolio-playwright-tests/actions/workflows/playwright.yml/badge.svg)](https://github.com/airel28/portfolio-playwright-tests/actions/workflows/playwright.yml)

## What's tested

| ID | Area | Check |
|---|---|---|
| TC-PF-001 | Page load | Correct page title and main heading |
| TC-PF-002 | Page load | No JavaScript errors on load |
| TC-PF-003 | Page load | Footer shows the current year |
| TC-PF-004 | Navigation | Each nav link scrolls to its section (desktop only: the nav is hidden on phones by design) |
| TC-PF-005 | Navigation | Résumé link returns a real PDF (HTTP 200, `application/pdf`) |
| TC-PF-006 | Navigation | Contact link is a valid `mailto:` link |
| TC-PF-007 | Theme | Dark-mode toggle switches theme and remembers it after reload |
| TC-PF-008 | Tabs | "Test cases" tab is selected by default |
| TC-PF-009 | Tabs | Clicking "Bug reports" shows the right panel |
| TC-PF-010 | Accessibility | Arrow keys move between tabs (desktop only) |
| TC-PF-011 | Tabs | A collapsed test case expands when clicked |
| TC-PF-012 | Layout | No sideways scrolling |

Every test runs on two devices: **Desktop Chrome** and a **Pixel 7** phone.

## How it runs

- **Locally:** Playwright starts a small web server for the site, then runs the tests.
- **On every push:** GitHub Actions ([workflow](.github/workflows/playwright.yml)) installs everything, runs the suite on a clean machine, and saves the HTML report as a downloadable artifact.
- **Against production:** the same tests can point at the live site with the `BASE_URL` setting.

## Run it yourself

```bash
npm install
npx playwright install chromium
npm test                 # run all tests
npx playwright test --ui # watch tests run step by step
npm run report           # open the HTML report
```

Test the live site instead of local files (PowerShell):

```powershell
$env:BASE_URL="https://airelmaesalazar.netlify.app"; npm test
```

## Tech

Playwright · JavaScript · GitHub Actions · Node.js
