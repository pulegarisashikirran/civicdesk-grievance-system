# Testing and Continuous Integration

CivicDesk uses three local test commands covering the C suite, combined browser JavaScript/API tests, and Playwright browser end-to-end tests. The latest user-verified local run reported 39 C tests, 51 JavaScript/API tests and 5 E2E tests passing (95 total); counts can change as tests are added.

## Test layers

| Layer | Test file / command | What it checks |
|---|---|---|
| C | `test_civicdesk.c` | Data structures, priority behavior, AVL rotations and randomized AVL and sorting stress checks, a 10,000-complaint system integration stress test, queue reuse after draining and oversized-file rejection, search/sort logic, undo, validation and file persistence |
| Browser JavaScript | `tests/civicdesk.test.cjs` | Browser-side structures and algorithms, dashboard metrics, validation and accessibility helpers |
| REST API | `tests/api.test.cjs` | HTTP routes, input validation, status lifecycle, SQLite schema and persistence, legacy JSON migration, schema-version upgrades, SQLite backup/restore, origin/Host protections, write rate limiting, strict field validation, registration/login/logout, password hashing, session revocation, citizen ownership, officer assignment boundaries, admin assignment controls, concurrent ID allocation, malformed and oversized requests |
| Browser end-to-end | `tests/e2e/civicdesk.spec.cjs` | Real dashboard workflows, metric changes, refresh persistence, import/export, authenticated citizen registration, role-aware dashboard controls, admin staff assignment and audit workflows, complaint actor attribution, dashboard-to-REST-API persistence, and a narrow mobile viewport |

CI runs all test layers on pushes and pull requests. The suite is extended as reliability and browser scenarios are added; use the commands below to get the exact current counts for the checked-out revision.

## C tests (Windows PowerShell)

From the repository root:

```powershell
gcc -std=c99 -Wall -Wextra -pedantic -O2 -o test_civicdesk.exe test_civicdesk.c util.c status_list.c complaint.c bst.c queues.c undo_stack.c search_sort.c sample_data.c grievance_system.c
.\test_civicdesk.exe
```

## JavaScript unit tests

Node.js 22.5 or newer is required for the built-in `node:sqlite` module:

```powershell
npm.cmd test
# Equivalent direct command:
node --test tests/civicdesk.test.cjs tests/api.test.cjs
```

## Start the optional REST API

From the repository root, run this in a separate PowerShell window:

```powershell
$env:CIVICDESK_ADMIN_EMAIL = "admin@example.test"
$env:CIVICDESK_ADMIN_PASSWORD = "Use-A-Unique-Password-123"
node api/server.cjs
```

The local service listens at `http://127.0.0.1:4174`. It uses SQLite and requires the initial administrator environment variables above. Quick health check:

```powershell
Invoke-RestMethod http://127.0.0.1:4174/api/health
```

The API stores its data in the ignored SQLite database `api/data/civicdesk.sqlite`. If the earlier `api/data/complaints.json` file exists and the database does not, it is migrated on first startup. See [API.md](API.md) for details, example requests and database backup/restore commands. The API also serves the browser dashboard from the same origin. Selecting **Connect API** switches dashboard complaint operations to the REST backend; the C console remains independent.

## Playwright browser tests (Windows PowerShell)

Install the test dependency and Chromium once:

```powershell
npm.cmd install
npx.cmd playwright install chromium
```

Run the browser suite:

```powershell
npm.cmd run test:e2e
# Or run Playwright directly:
npx.cmd playwright test
```

Install project dependencies once with `npm.cmd install`; this installs the Playwright test runner declared in `package.json`. The `.cmd` launchers work around PowerShell environments that block the `.ps1` wrappers. They do not require changing the machine's execution policy.

On macOS/Linux or in a shell where the standard npm launchers are available, use `npm` and `npx` instead.

## GitHub Actions

Workflow: [`.github/workflows/c-ci.yml`](../.github/workflows/c-ci.yml)

The workflow has three independent jobs:

1. **Build and test:** compiles the C test suite and application, then runs C, browser JavaScript and REST API tests.
2. **Memory safety:** builds and runs the full C test suite—including the 10,000-complaint stress case—with AddressSanitizer and UndefinedBehaviorSanitizer.
3. **Browser end-to-end:** installs Playwright and Chromium, then runs the browser workflows.

A passing CI run verifies the checked-in revision on the GitHub runner. Local test results should still be run after pulling changes to verify the developer's own environment.
