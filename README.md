# Playwright Test Automation Suite

A test automation framework using Playwright, TypeScript, and the Page Object Model. It covers E2E browser tests and backend API validations across three suites.

---

## What's in This Project

### 1. API Contract & Security Suite (`tests/api/`)
Runs before the browser tests to catch API-level issues early:
- Validates response shapes and field types against expected schemas
- Confirms sensitive fields (password hashes, salts, secret keys) never show up in public responses
- Tests endpoints with empty inputs, nulls, and wrong types

### 2. Sauce Demo UI E2E Suite (`tests/ui/saucedemo/`)
Browser tests for login, cart state, and checkout:
- Standard and error login paths, locked-out banners, missing field validation, logout
- Product prices and descriptions, detail page routing, A–Z and price sorting, cart badge syncing
- Subtotals, tax math, final totals, and order confirmation across the full checkout flow

### 3. Conduit UI E2E Suite (`tests/ui/conduit/`)
Tests against an Angular SPA where timing and shared state actually matter:
- Creates random `john_`-prefixed users to test profile updates (username, avatar, bio) and sign-out
- Full article lifecycle: create with tags, edit, comment, delete
- Social flows: follow an author from the Global Feed, confirm their posts appear in the personal feed, unfollow, confirm removal

---

## Design Decisions

**Page Object Model** — Selectors and page interactions are in page helper classes under `pages/`. Tests call action methods only, so UI changes don't require touching assertions.

**Single worker (`workers: 1`)** — The public sandboxes, especially Conduit, share global session state. Parallel runs caused session collisions and flaky failures. Sequential execution is slower but reliable.

**Clean code style** — No inline comments narrating obvious code, no decorative dividers. Standard TypeScript and Playwright's built-in auto-waiting locators throughout.

---

## Setup

Requires Node.js. Then:

```bash
npm install
npx playwright install chromium
```

## Running Tests

```bash
npm test                  # all 52 tests
npm run test:api          # API contract tests
npm run test:saucedemo    # Sauce Demo E2E
npm run test:conduit      # Conduit Angular SPA
npm run test:ui           # Playwright interactive UI mode
npm run test:report       # open last HTML report
```