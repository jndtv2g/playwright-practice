# Playwright: Automation Exercise

[![Playwright Tests](https://github.com/jndtv2g/playwright-practice/actions/workflows/playwright.yml/badge.svg)](https://github.com/jndtv2g/playwright-practice/actions/workflows/playwright.yml)

UI and API tests for [Automation Exercise](https://automationexercise.com), a practice e-commerce site, written in TypeScript with [Playwright](https://playwright.dev). The suite covers all 26 of the site's [published UI test cases](https://automationexercise.com/test_cases) and all 14 of its [published API cases](https://automationexercise.com/api_list).

## Getting started

Requires Node.js 20 or later.

```bash
npm ci
npx playwright install
npm test
```

| Command | What it does |
| --- | --- |
| `npm test` | Run all UI tests in Chromium |
| `npm run test:api` | Run the API tests, which need no browser |
| `npm run test:smoke` | Run the critical paths only (`@smoke`) in Chromium |
| `npm run test:all` | Run the API tests, and the UI tests in all five browser projects |
| `npm run test:ui` | Open Playwright's UI mode |
| `npm run report` | Open the last HTML report |
| `npm run typecheck` | Type-check the project |

The browser projects are `chromium`, `firefox`, `webkit`, `mobile-chrome` (Pixel 5) and `mobile-safari` (iPhone 13). Pick one with `npx playwright test --project=firefox`.

## Coverage

Test names start with the number of the published case they automate: `TC` for UI, `API` for API.

### UI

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

### API

| Spec | API cases |
| --- | --- |
| [Products](tests/api/Products.spec.ts) | API01 list products, API02 unsupported method, API05 search, API06 search without a term |
| [Brands](tests/api/Brands.spec.ts) | API03 list brands, API04 unsupported method |
| [Login](tests/api/Login.spec.ts) | API07 valid login, API08 missing email, API09 unsupported method, API10 unknown user |
| [Account](tests/api/Account.spec.ts) | API11 create, API12 delete, API13 update, API14 get by email |

## Project structure

```text
fixtures/    Injects page objects and test users into tests
pages/       Page objects; BasePage holds the shared navigation bar and footer
test-data/   Files used by the tests
tests/       UI specs, one per area of the site
tests/api/   API specs, one per resource
utils/       Constants, test user factory and API clients
```

## Design notes

- **Every test is independent.** Each one gets its own generated user, so tests run in parallel and in any order, and no credentials are stored in the repo.
- **Accounts clean up after themselves.** Tests that only need an existing account create it through the site's API. The fixture deletes the account afterwards, even if the test fails.
- **API tests check the body, not just the status.** The API answers HTTP 200 even for errors and puts the real code in `responseCode`, so a status check alone would always pass.
- **Ads are blocked.** They cover buttons and rewrite page text, which makes tests flaky.
- **The load on the site is kept low.** It is a small public server that answers "queue full" when busy, so product photos are blocked and only two tests run at a time.
- **Outages are visible.** Failed tests are retried twice and reported as flaky if they then pass. Tests that met the "queue full" page are labelled `site overloaded` in the report.
