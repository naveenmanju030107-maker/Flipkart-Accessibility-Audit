# Flipkart Accessibility Audit

A maintainable full-stack project foundation for auditing and tracking the accessibility of the public Flipkart website (<https://www.flipkart.com/>).

> **Current Audit Status**
> - **Observed Initial Lighthouse Accessibility Score:** `71 / 100` *(Needs Improvement — initial observed result)*
> - **Preliminary Observation (`F-001`):** Three separate `2026-12-26` observations are recorded (Brave `1.101.68` / Chromium `159.0.8154.113`): (1) earlier `202px` viewport measurement (`104px` horizontal overflow), (2) earlier `320 × 640` CSS px measurement (`39px` horizontal overflow), and (3) latest `400%` browser zoom follow-up at a `320 × 640` CSS px viewport (`documentElement.scrollWidth = 320`, `clientWidth = 320`, `0px` horizontal overflow). **F-001** remains **preliminary** because the exact overflowing element/root cause and **WCAG 2.2 SC 1.4.10** applicability still need review.
> - **Passed Manual Checks (`F-002`, `F-003` — Limited Scope):** Collected on `2026-12-26` (Brave `1.101.68` / Chromium `159.0.8154.113`):
>   - `F-002` (Keyboard): **no issue observed** in the tested homepage and login flow (visible `Tab` focus, normal focus order, keyboard-usable search and login, working `Shift + Tab`, and keyboard-reachable login controls).
>   - `F-003` (Windows Narrator): **no issue observed** in the tested flows (page content, `"Search"`, `"Link, Login"`, `"Link, Cart, Cart"`, product name/price, and login mobile number input label announced).
>   - Both apply **only** to the tested flows — not claiming full-site keyboard or screen-reader accessibility.
> - **Pending Finding Slots (`F-004`, `F-005`):**
>   - `F-004` (Color Contrast): two manual contrast measurements recorded on `2026-12-26` alongside qualitative readability checks — **Login link** (`#2874F0` on `#FFFFFF`, `16px`): **`4.33:1`** *(below the `4.5:1` WCAG 1.4.3 AA normal-text threshold)*; **second selected text element** (`#333333`, `24px` Extra Bold; exact text identity and background color not captured): **`12.63:1`** *(meets the `3:1` AA large-text threshold)* — plus a **provisional Search input observation** (`rgb(61, 61, 61)` / `#3D3D3D` on visually confirmed `#FFFFFF`, calculated approximately **`11.1:1`**, provisional because computed background color was not captured). Kept **pending** (`pending_contrast_measurement`, `severity: null`) for broader verification — not marked passed or failed, and does not claim the entire Flipkart website fails WCAG.
>   - `F-005` (Image Alt Text): two separate `2026-12-26` scans (Brave `1.101.68` / Chromium `159.0.8154.113`) kept distinct because they may reflect different page states — (1) earlier `75`-image scan (`71` with alt, `0` missing, `4` empty `alt=""`: two `24×24` promotional assets and two `40×40` product images, could not be visually identified or reliably matched to page context; sample alt values: `"Flipkart"`, `"Chevron"`), and (2) newer `90`-image scan (`76` non-empty alt, `14` missing-alt L1Nav SVG observations, `0` empty alt; repeated `toy.svg` logged separately as a duplicate of #8). Kept **pending verification** (`pending_empty_alt_purpose_review`) without classifying icons as decorative solely due to nearby text.
>   - No accessibility defects, color values, contrast ratios, or screenshots have been invented.
> - **Live Automated Scan Overview (`axe DevTools`, Preliminary Evidence):** On `2026-12-26` (Brave `1.101.68` / Chromium `159.0.8154.113`), `axe DevTools 4.142.1` (`axe-core 4.14.1`) reported **`32` aggregate automated issues** on `https://www.flipkart.com/` (`15` Critical, `16` Serious, `1` Moderate, `0` Minor, `0` Guided, `0` Manual). Because the free extension displayed aggregate counts only and gated detailed issue names/selectors behind a premium upgrade prompt, no issue names or selectors have been invented, these are **not** classified as confirmed WCAG failures, and no `F-006` finding has been created.
> - **Testing Scope Note:** Automated `axe-core` unit tests in this repository cover this project's **frontend dashboard UI** only (separate from the live `axe DevTools` aggregate overview above).

---

## Project Structure

Frontend and backend are kept completely independent with separate `package.json` files and configurations:

```text
Flipkart Accessibility Audit/
├── frontend/          # React + Vite responsive accessibility audit dashboard
├── backend/           # Node.js + Express REST API (health & audit endpoints)
├── docs/              # Audit report and architecture documentation
│   ├── architecture.md
│   └── audit-report.md
├── tests/             # Backend API tests and frontend accessibility tests
│   ├── README.md
│   ├── backend/
│   └── frontend/
├── .gitignore
└── README.md
```

For full technical details, see [docs/architecture.md](docs/architecture.md) and [docs/audit-report.md](docs/audit-report.md).

---

## Key Features

### Frontend (`frontend/`)
- Clean, responsive enterprise layout using semantic HTML5 (`header`, primary `nav`, `aside` sidebar, `main`, `section`, `article`, `figure`/`figcaption`, `dialog`, `form`/`fieldset`/`legend`, `table`/`caption`, and `footer`) with a strict `h1` → `h2` → `h3` heading hierarchy and a skip-to-content link.
- Displays the audited URL (`https://www.flipkart.com/`), the initial observed Lighthouse Accessibility score (`71/100`), and the preliminary live `axe DevTools` aggregate overview (`32` issues, no `F-006`).
- Sidebar navigation provides section links, quick jumps to `F-001` through `F-005`, a mobile toggle (`aria-expanded` / `aria-controls`), and buttons opening native `<dialog>` modals (`PolicyModal` and `VerificationNoteModal`) with focus trapping, `Escape` dismissal, and focus restoration.
- Search and status filter `<form>` with `<fieldset>`/`<legend>` groups, live filtering (`All`, `Preliminary`, `Passed`, `Pending Evidence`, `Documented`), accessible search validation (`aria-invalid`, `aria-describedby`, `role="alert"`), and keyboard-accessible `<details>` evidence panels.
- Connects to the backend API (`/api/audit`) and degrades gracefully to a local baseline notice if the backend is offline.
- Designed with WCAG 2.1/2.2 AA contrast ratios, crisp `:focus-visible` outlines, and `prefers-reduced-motion` support.

### Backend (`backend/`)
- Express REST API with `helmet` security headers, configurable CORS, environment parsing (`dotenv`), and centralized JSON error handling.
- Endpoints:
  - `GET /api/health` — API health check
  - `GET /api/audit` — Full audit overview, baseline score (`71/100`), counts, and findings
  - `GET /api/audit/findings` — Findings list (supports `?status=preliminary`, `?status=passed`, `?status=pending`, or `?status=documented`)
  - `GET /api/audit/findings/:id` — Single finding lookup (e.g., `F-001`)

### Testing (`tests/`)
- **Backend API tests:** Built with Node's native `node:test` runner and `node:assert/strict` (zero extra test dependencies).
- **Frontend accessibility tests:** Configured with Vitest, React Testing Library, `jsdom`, and `axe-core` to validate **this dashboard UI's** semantic structure, keyboard interactions, and automated WCAG rules (not a live scan of `flipkart.com`).

---

## Prerequisites

- **Node.js** `>= 18.0.0` (LTS recommended — Node 20 or 22)
- **npm** `>= 9.0.0` (bundled with Node.js)

Verify your installation:

```powershell
node -v
npm -v
```

---

## Installation & Local Setup

### 1. Set up the Backend API

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

The API server runs at `http://localhost:5000`.
Verify it is healthy:
- Health check: `http://localhost:5000/api/health`
- Audit overview: `http://localhost:5000/api/audit`
- Findings list: `http://localhost:5000/api/audit/findings`

### 2. Set up the Frontend Dashboard

Open a second terminal window:

```powershell
cd frontend
npm install
npm run dev
```

The dashboard runs at `http://localhost:5173`. By default, Vite proxies `/api/*` requests to `http://localhost:5000`.

To point the frontend at a different API URL, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL`.

### 3. Build Frontend for Production

```powershell
cd frontend
npm run build
npm run preview
```

---

## Running Tests

### Backend API Tests

```powershell
cd backend
npm test
```

### Frontend Accessibility Tests

```powershell
cd frontend
npm test
```

See [tests/README.md](tests/README.md) for details on what each suite verifies and how to add new tests.

### Latest Verification Results
- **Data parity (`auditData.js` vs `baselineFallback.js`):** `EXACT MATCH`
- **Backend API tests (`node:test`):** `13/13` passed (`9/9` `api.test.js` + `4/4` `capstone.test.js`: HTTP `503` without `DATABASE_URL`, CORS preflight `PUT`/`DELETE`/`Authorization`, `401` guards, full auth + CRUD lifecycle, logout revocation)
- **Frontend tests (`vitest` + `axe-core`):** `26/26` total tests (`13/13` `catalog.test.jsx`, `2/2` `capstone.test.jsx`, `11/11` `accessibility.test.jsx` — note: full-page `VerificationNoteModal` double `axe-core` test can exceed Vitest's default `5s` timeout under parallel CPU load and passes with `--testTimeout=15000`; `0` `axe-core` violations)
- **Production build (`vite build`):** Passed (`dist/` built in `2.47s`, `index-Gf9nTe19.css` `40.48 kB`, `index--ayjL2H3.js` `254.54 kB`)
- **HTML validation (Task 3 record preserved):** Automated POST requests to <https://validator.w3.org/nu/?out=json> returned HTTP `403` (AWS CloudFront block; December 2026 outage documented in [docs/html-validation-report.md](docs/html-validation-report.md)) and Java is not installed locally for offline `vnu-jar`, so official W3C Nu validation remains **blocked / not passed**. Local `jsdom`-based HTML5 & ARIA structural checks passed with `0` errors and `0` warnings. See [docs/architecture.md](docs/architecture.md) for details.

### Task 5 — Demo REST API Catalog Sandbox (`task-05-api-dom-logic`)
- **Modules:** `frontend/src/services/api.js` (async/await FakeStoreAPI client, runtime validation, timeout/abort, structured `ApiClientError`), `frontend/src/services/app.js` (real-time search, category filtering, sorting, cart CRUD/totals, TTL `localStorage` cache & corruption recovery), and `frontend/src/components/CatalogSection.jsx` (accessible UI with loading skeletons, keyboard roving-`tabIndex` category tabs, persistent cart, assertive error banner + Retry).
- **Disclaimer:** Demo catalog data comes exclusively from `https://fakestoreapi.com` for Task 5 verification — it is **not** live Flipkart product data and does **not** alter `F-001`–`F-005` (no `F-006`).

### Task 6 — Production Capstone (RabTech Academy Internship, `task-06-production-capstone`)

```mermaid
flowchart LR
    U["Browser / Reviewer"] --> FE["Vercel Frontend (React + Vite)"]
    FE -->|"/api/audit, /api/health"| BE["Render Express API"]
    FE -->|"/api/auth, /api/items"| BE
    FE -->|"Demo Catalog (Task 5)"| FS["FakeStoreAPI"]
    BE --> AD["auditData.js (F-001 to F-005, read-only)"]
    BE --> DB[("Neon PostgreSQL (pg / DATABASE_URL)")]
```

- **Verified Live Deployments (Task 5 Production — Untouched by Task 6):**
  - Frontend (Vercel): <https://flipkart-accessibility-audit.vercel.app/> *(HTTP `200 OK`, verified `2026-12-27`)*
  - Backend (Render): <https://flipkart-accessibility-backend.onrender.com> *(`/`, `/api/health`, `/api/audit` HTTP `200 OK`, verified `2026-12-27`; cold-start wake ~13s)*
- **Task 6 Preview Isolation:** Separate Render preview service (`render.preview.yaml`) + Neon **`task-06-preview`** branch `DATABASE_URL` + Vercel **Preview** env var `VITE_API_BASE_URL` (SPA config in `frontend/vercel.json`).
- **Database Setup (Neon PostgreSQL):**
  1. Create a Neon project and copy its SSL `DATABASE_URL`.
  2. Set `DATABASE_URL` in `backend/.env` (or Render preview env vars).
  3. Run `cd backend && npm run db:init` to create `capstone_items` & `capstone_sessions` and seed starter items.
  4. Without `DATABASE_URL`, `/api/auth` and `/api/items` return explicit **HTTP `503`** (no silent Render in-memory primary store), while `/api/health` and `/api/audit` continue returning `200 OK`.
- **Auth Simulation Limitation:** `/api/auth/login` creates a simulated reviewer session stored in PostgreSQL (`capstone_sessions`) — **not** production IAM/password hashing. Cross-origin tokens are stored in `localStorage` for demo simplicity.

---

## Evidence Integrity Policy

- Only verified baseline inputs are recorded (`https://www.flipkart.com/` and the initial observed Lighthouse Accessibility score of **71/100**).
- Do not add fabricated accessibility defects, element selectors, or WCAG violations.
- When actual audit evidence is gathered, update `backend/src/data/auditData.js` and `docs/audit-report.md` together following the checklist in [docs/audit-report.md](docs/audit-report.md).
