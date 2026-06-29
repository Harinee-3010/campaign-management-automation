# Campaign Management — Automation Suite

A professional end-to-end test suite for the Campaign Management application, built with **Playwright (JavaScript)** using the **Page Object Model (POM)** pattern. Covers UI workflows, input validation, lifecycle state transitions, and direct API assertions.

---

## Tech Stack

| Tool | Purpose |
|---|---|
| [Playwright](https://playwright.dev/) | Browser automation and API testing |
| Node.js | Runtime environment |
| Page Object Model | Selector/logic separation for maintainability |

---

## Project Structure

```
campaign-automation/
├── pages/
│   └── CreateCampaignPage.js       # Form locators and interaction methods (POM layer)
├── tests/
│   ├── api/
│   │   └── campaignApi.spec.js     # API reset, filtering, and network-layer assertions
│   └── ui/
│       ├── createCampaign.spec.js  # Field entry rules and audience estimate validation
│       └── launchCampaign.spec.js  # Campaign lifecycle and state transition checks
├── playwright.config.js            # Base URL, timeouts, and global runner settings
├── package.json                    # Project manifest and dependency declarations
└── package-lock.json               # Locked dependency versions
```

---

## Prerequisites

- **Node.js** v18 or later
- The Campaign Management app running locally on `http://localhost:3000`

Start the app before running any tests:

```bash
npm start
```

---

## Setup

Install Node dependencies:

```bash
npm install
```

Install Playwright browser binaries:

```bash
npx playwright install --with-deps
```

---

## Running the Tests

Run the full suite in headless mode:

```bash
npx playwright test
```

Run a specific spec file:

```bash
npx playwright test tests/ui/createCampaign.spec.js
npx playwright test tests/ui/launchCampaign.spec.js
npx playwright test tests/api/campaignApi.spec.js
```

Run in headed mode (visible browser):

```bash
npx playwright test --headed
```

Open the interactive HTML report after a run:

```bash
npx playwright show-report
```

---

## Scenarios Covered

### API Layer (`tests/api/campaignApi.spec.js`)

- **Data reset** — calls `POST /api/test-controls/reset` before specs execute to restore all seeded campaigns to a known clean state, ensuring full repeatability.
- **Channel filtering** — sends `GET /api/campaigns?channel=SMS` and asserts the response payload contains only SMS campaigns with no cross-channel leakage.

### UI — Campaign Creation (`tests/ui/createCampaign.spec.js`)

- **Audience estimate accuracy** — selects each audience segment from the dropdown and asserts the UI renders the correct recipient count (e.g., `trial-users` → `1,840`).
- **Name length boundary enforcement** — submits names below 3 characters and above 80 characters and confirms validation errors fire rather than allowing silent failures.
- **Message length boundary enforcement** — validates that messages shorter than 10 or longer than 240 characters are rejected before submission.
- **Successful campaign creation** — completes a full form submission with valid inputs and confirms the new campaign appears in the campaign list as a `Draft`.

### UI — Campaign Launch (`tests/ui/launchCampaign.spec.js`)

- **Draft → Queued state transition** — triggers a launch action on a `Draft` campaign and asserts the status badge updates to `Queued` in the UI.
- **Non-launchable state guard** — verifies that campaigns already in `Sent`, `Queued`, or `Failed` states do not expose an active launch control.

---

## Seeded Test Data

These campaigns are restored on every `POST /api/test-controls/reset` call:

| ID | Name | Channel | Audience | Status |
|---|---|---|---|---|
| `cmp-1001` | Dormant Buyer SMS Winback | SMS | Dormant users | Draft |
| `cmp-1002` | Trial Upgrade Email | Email | Trial users | Scheduled |
| `cmp-1003` | Premium Push Onboarding | Push | Premium customers | Sent |

Audience segment counts used in assertions:

| Segment | ID | Expected Count |
|---|---|---|
| Trial users | `trial-users` | 1,840 |
| Dormant users | `dormant-users` | 1,240 |
| Premium customers | `premium-users` | 620 |
| All opted-in users | `all-users` | 4,100 |

---

## Defects & Suspicious Behavior Found

No defects were identified during the current test run. All implemented scenarios passed against the seeded data and business rules defined in the spec.

---

## Assumptions Made

- The local app at `http://localhost:3000` is the only target environment; no staging or auth configuration is required for this submission.
- `POST /api/test-controls/reset` with an empty body always returns the identical seeded dataset, making it a reliable global before-each hook.
- Audience counts in the spec (`1840`, `1240`, etc.) are static seed values that do not change between resets.
- The `Queued` status transition happens synchronously enough after a launch action that a standard Playwright `waitForSelector` with default timeout is sufficient — no polling loop is needed.
- No authentication layer exists in the current app version; all tests run as an unauthenticated user.

---

## What I Would Add Next

- **Scheduled campaign validation** — assert that submitting a schedule with a past date/time is rejected, and that a valid future datetime is accepted end-to-end.
- **Provider failure simulation** — use the `launchFailures` reset payload to trigger a `provider_timeout` on `cmp-1001` and assert the campaign moves to `Failed` with an appropriate UI error state.
- **Cross-browser coverage** — extend `playwright.config.js` to run the smoke suite across Firefox and WebKit in addition to Chromium.
- **CI pipeline** — add a GitHub Actions workflow that runs the full suite headlessly on every pull request, with the Playwright HTML report uploaded as an artifact.
- **Visual regression** — integrate snapshot comparisons for the campaign list and form to catch unintended layout regressions across releases.
- **Negative API contract tests** — assert correct `4xx` status codes and error response shapes for malformed payloads (missing required fields, invalid channel values, etc.).

---

## Forward-Looking Test Strategy: Multi-Tenant Onboarding & RBAC

### Risk Areas to Prioritize First

**Tenant data isolation** is the highest-risk surface. A bug here doesn't just break a feature — it exposes one customer's data to another. This takes top priority before anything else ships.

**Invite token single-use enforcement** is second. If a token can be reused or shared, unauthorized accounts can be created silently.

**Role-based action gating** (what an `Owner`, `Admin`, and `Member` can and cannot do) is third — both for security correctness and UX clarity.

### Test Distribution Across Layers

**API tests (majority of RBAC and isolation coverage)**

These checks are faster, more stable, and don't depend on UI rendering — ideal for permission boundaries:

- `GET /api/campaigns/{teamB_id}` with a Team A bearer token → expect `403 Forbidden`
- `POST /api/campaigns/{id}/launch` with a `Member` role token → expect `403 Forbidden`
- `POST /api/invites/{token}/accept` called twice with the same token → expect `410 Gone` or `400` on second use
- Full CRUD permission matrix for each role across every endpoint

**UI end-to-end tests (critical user journeys only)**

Reserve browser tests for the flows a human would actually complete:

- Owner completes team creation wizard and lands on an empty, isolated dashboard
- Admin sends an invite; invited user clicks the link, registers, and lands in the correct workspace
- Member logs in and confirms Launch buttons are absent or disabled on the campaign list — not just hidden via CSS but truly non-interactive

**Unit / service tests (pure logic)**

- Invite token expiry calculation (e.g., 48-hour window) — no browser or HTTP needed
- Role hierarchy comparison logic — test the function directly, not through the API
- Tenant ID scoping on database query builders — verify the `WHERE tenant_id = ?` clause is always injected

### Rationale

Pushing isolation and permission checks to the API layer keeps them fast and runnable on every commit without browser overhead. UI tests are reserved for the complete onboarding journey because that's where the integration of all layers (auth, routing, role visibility) shows up as a single user experience — and where bugs are most visible to real users.