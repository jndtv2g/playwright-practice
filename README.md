# Playwright: Automation Exercise

[![Playwright Tests](https://github.com/jndtv2g/playwright-practice/actions/workflows/playwright.yml/badge.svg)](https://github.com/jndtv2g/playwright-practice/actions/workflows/playwright.yml)

End-to-end tests for [Automation Exercise](https://automationexercise.com), a practice e-commerce site, written in TypeScript with [Playwright](https://playwright.dev). The suite covers all 26 of the site's [published test cases](https://automationexercise.com/test_cases).

## Getting started

Requires Node.js 20 or later.

```bash
npm ci
npx playwright install
npm test
```

| Command | What it does |
| --- | --- |
| `npm test` | Run everything in Chromium |
| `npm run test:smoke` | Run the critical paths only (`@smoke`) in Chromium |
| `npm run test:all` | Run everything in all five browser projects |
| `npm run test:ui` | Open Playwright's UI mode |
| `npm run report` | Open the last HTML report |
| `npm run typecheck` | Type-check the project |

The browser projects are `chromium`, `firefox`, `webkit`, `mobile-chrome` (Pixel 5) and `mobile-safari` (iPhone 13). Pick one with `npx playwright test --project=firefox`.

## Coverage

Test names start with the number of the published test case they automate.

| Spec | Test cases |
| --- | --- |
| [Register](tests/Register.spec.ts) | TC01 register and delete account, TC05 existing email |
| [SignIn](tests/SignIn.spec.ts) | TC02 valid login, TC03 wrong password, TC04 logout |
| [ContactUs](tests/ContactUs.spec.ts) | TC06 contact form with file upload |
| [Homepage](tests/Homepage.spec.ts) | TC07 test cases page, TC10 subscription, TC22 recommended items, TC25 and TC26 scrolling |
| [ProductDetailPage](tests/ProductDetailPage.spec.ts) | TC08 product details, TC21 product review |
| [ProductListingPage](tests/ProductListingPage.spec.ts) | TC09 search, TC18 categories, TC19 brands |
| [Cart](tests/Cart.spec.ts) | TC11 subscription, TC12 add products, TC13 quantity, TC17 remove product, TC20 cart kept after login |
| [Checkout](tests/Checkout.spec.ts) | TC14, TC15 and TC16 place an order, TC23 address details, TC24 invoice download |

## Project structure

```text
fixtures/    Injects page objects and test users into tests
pages/       Page objects; BasePage holds the shared navigation bar and footer
test-data/   Files used by the tests
tests/       Specs, one per area of the site
utils/       Constants, test user factory and account API client
```

## Design notes

- **Every test is independent.** Each one gets its own generated user, so tests run in parallel and in any order, and no credentials are stored in the repo.
- **Accounts clean up after themselves.** Tests that only need an existing account create it through the site's API. The fixture deletes the account afterwards, even if the test fails.
- **Ads are blocked.** They cover buttons and rewrite page text, which makes tests flaky.
- **The load on the site is kept low.** It is a small public server that answers "queue full" when busy, so product photos are blocked and only two tests run at a time.
- **Outages are visible.** Failed tests are retried twice and reported as flaky if they then pass. Tests that met the "queue full" page are labelled `site overloaded` in the report.
