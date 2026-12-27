# System Architecture — Flipkart Accessibility Audit

## 1. Architectural Goals

- **Independent Services:** `frontend/` and `backend/` manage their own dependencies, configs, and scripts with zero cross-imports.
- **Evidence Integrity:** All API payloads and dashboard states explicitly distinguish the initial observed Lighthouse score (`71/100`), preliminary unverified observations (`F-001`), passed limited-scope manual checks (`F-002`, `F-003`), and pending finding slots (`F-004`, `F-005`).
- **Accessibility by Default:** The dashboard itself models WCAG 2.1/2.2 Level AA best practices using native semantic HTML5 first (landmarks including primary `<nav>` and `<aside>` sidebar, skip link, `<article>` cards, native `<dialog>` modals with focus trapping and `Escape` dismissal, `<form>`/`<fieldset>`/`<legend>` controls with accessible validation, semantic `<table>` captions and scopes, high-contrast tokens, and `prefers-reduced-motion`).
- **Low-Friction Testing:** Backend API tests rely on Node's built-in `node:test` runner and `node:assert/strict`. Frontend tests use Vitest, React Testing Library, `jsdom`, and `axe-core`.

---

## 2. High-Level Diagram

```mermaid
flowchart LR
    Browser["User Browser"] --> FE["Frontend (React + Vite :5173)"]
    FE -->|"GET /api/audit (via Vite proxy or VITE_API_BASE_URL)"| BE["Backend (Node.js + Express :5000)"]
    FE -.->|"Fallback baseline snapshot if API offline"| LocalData["baselineFallback.js"]
    BE --> Routes["Express Routers (/api/health, /api/audit)"]
    Routes --> Data["auditData.js (Initial Score 71/100 + 1 Preliminary, 2 Passed Limited Scope, 2 Pending; axe Overview Recorded)"]
```

---

## 3. Directory Structure

```text
Flipkart Accessibility Audit/
├── frontend/                   # Independent React + Vite web application
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js          # Dev server + /api proxy to localhost:5000
│   ├── vitest.config.js        # Runs tests located in ../tests/frontend
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── components/         # Semantic HTML5 & accessible UI components
│       │   ├── SkipLink.jsx
│       │   ├── Header.jsx              # Site <header> + primary <nav> + mobile sidebar toggle
│       │   ├── Sidebar.jsx             # <aside> navigation, F-001–F-005 quick links, tool triggers
│       │   ├── AuditOverview.jsx       # Overview <section>, KPI summary lists, scan <article>
│       │   ├── ScoreCard.jsx           # <figure>/<figcaption> accessible Lighthouse gauge
│       │   ├── FindingsSection.jsx     # Search/status <form> with <fieldset>/<legend> + finding list
│       │   ├── FindingCard.jsx         # Independent <article> card + <details> + semantic <table>
│       │   ├── MethodologySection.jsx  # Audit workflow <section> & ordered checklist <article>
│       │   ├── AccessibleModal.jsx     # Native <dialog> modal (focus trap, Escape, restore focus)
│       │   ├── PolicyModal.jsx         # Evidence integrity policy modal dialog
│       │   ├── VerificationNoteModal.jsx # Local draft note form modal with accessible validation
│       │   └── Footer.jsx              # Site <footer> & transparency notice
│       ├── data/               # Local baseline fallback (no invented issues)
│       ├── services/           # Fetch wrapper for backend REST API
│       └── styles/             # Design tokens & responsive WCAG-conscious CSS
├── backend/                    # Independent Node.js + Express REST API
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js              # Express app factory (exported for tests)
│       ├── server.js           # HTTP server bootstrap & graceful shutdown
│       ├── config/             # Environment variable parsing
│       ├── data/               # Structured audit record, 1 preliminary finding, 2 limited-scope passes, 2 pending findings
│       ├── middleware/         # 404 & centralized error handlers
│       └── routes/             # /api/health and /api/audit endpoints
├── docs/                       # Project documentation & audit report
│   ├── architecture.md
│   └── audit-report.md
├── tests/                      # Automated test suites
│   ├── README.md
│   ├── backend/
│   │   └── api.test.js         # Integration tests for Express API endpoints
│   └── frontend/
│       ├── axeHelper.js        # Shared axe-core runner helper for jsdom tests
│       ├── setup.js            # Testing Library matchers & cleanup hook
│       └── accessibility.test.jsx # Automated WCAG + semantic/ARIA tests
├── .gitignore
└── README.md
```

---

## 4. Backend API Contract

| Method | Endpoint | Description | Success Code |
| --- | --- | --- | --- |
| `GET` | `/` | Service banner and endpoint directory | `200 OK` |
| `GET` | `/api/health` | Health check returning status, service name, timestamp, and uptime | `200 OK` |
| `GET` | `/api/audit` | Full audit metadata, initial observed Lighthouse score (`71/100`), counts, and all 5 findings | `200 OK` |
| `GET` | `/api/audit/findings` | Findings array with optional `?status=preliminary\|passed\|pending\|documented` query filter | `200 OK` |
| `GET` | `/api/audit/findings/:id` | Single finding record by ID (e.g., `F-001`); returns `404` if unknown | `200 OK` |

### Error Handling
- Unknown routes return HTTP `404` JSON `{ "error": "Not Found", "message": "..." }`.
- Invalid status filters on `/api/audit/findings?status=...` return HTTP `400` JSON.
- Unhandled errors are caught by `errorHandler.js` without leaking stack traces.

### Security Hygiene
- `helmet` sets safe HTTP response headers.
- `x-powered-by` is disabled.
- CORS restricts browser origins via `CORS_ORIGIN` and allows read-only `GET` requests.
- JSON body size limit set to `100kb`.

---

## 5. Frontend Design & Accessibility Decisions

- **Semantic HTML5 Landmarks & Structure:**
  - Single page-level `<header class="site-header">` with `<h1>`, target URL, API live-status indicator, mobile sidebar toggle (`aria-expanded` / `aria-controls`), and primary `<nav aria-label="Primary navigation">` (`aria-current="location"`).
  - `<aside id="dashboard-sidebar" aria-label="Audit sidebar navigation">` grouping section links, quick links to `#finding-F-001`–`#finding-F-005` (no `F-006`), and tool action buttons.
  - Single `<main id="main-content" tabIndex={-1}>` containing logically grouped `<section aria-labelledby="...">` regions (`#overview`, `#findings`, `#methodology`).
  - Independent `<article>` cards for the Scope & Evidence Summary, Live Automated Scan Overview, Audit Workflow, Empty Filter State, and each finding (`F-001`–`F-005`).
  - Single page-level `<footer class="site-footer">` containing the project attribution and transparency notice.
  - Strict heading hierarchy (`<h1>` → `<h2>` → `<h3>`) with zero skipped levels.
  - Inline offline API notice uses `<div role="status" aria-live="polite">` inside `<main>` (avoiding nested `<aside>` landmark overrides).
- **Skip Link:** Keyboard-accessible "Skip to main content" link at the top of the document targeting `#main-content`.
- **Accessible Forms & Validation:**
  - `FindingsSection` wraps search and status filter controls in a `<form aria-label="Search and filter audit findings" noValidate>` with two `<fieldset>` + `<legend>` groups, a labeled `<input type="search">` (`#finding-search`), character/pattern validation, `aria-invalid`, `aria-describedby` linking hint + `role="alert"` errors, a `Clear search` button, and `aria-pressed` filter buttons.
  - `VerificationNoteModal` provides a local-only draft preview form (`noValidate`) with two `<fieldset>` + `<legend>` groups (`Target & reviewer details`, `Observation note`), explicit `<label htmlFor="...">` bindings, appropriate input types (`select`, `text`, `email`, `url`, `date`, `textarea`), native `required`/`minLength`/`maxLength` attributes, `aria-invalid`, `aria-describedby`, `role="alert"` inline errors, focus moved to the first invalid control on submit, and a `role="status"` confirmation banner (never modifies `F-001`–`F-005` or sends data to the backend).
- **Accessible Modal Dialogs (`AccessibleModal.jsx`):**
  - Built on native HTML5 `<dialog>` (no redundant `role="dialog"`).
  - Omits `<header>`/`<footer>` inside `<dialog>` so browsers and `axe-core` do not expose duplicate `banner` or `contentinfo` landmarks.
  - Moves focus inside on open, traps `Tab`/`Shift+Tab` inside the dialog, closes on `Escape` (`onCancel` + `onKeyDown`) or backdrop click, and restores focus to the triggering element on close.
  - Uses `showModal()` with an `open` attribute fallback for `jsdom` environments.
- **Data Tables & Disclosures:** Finding evidence tables use semantic `<table>`, `<caption class="sr-only">`, `<th scope="col">`, and `<th scope="row">`. Evidence panels use native `<details>` / `<summary>` disclosures for built-in keyboard and screen-reader state handling.
- **Score Gauge & Color Independence:** Lighthouse score SVG is wrapped in `role="img"` with a complete `aria-label` (`71 out of 100`, `Needs Improvement`, `initial observed result`). Score bands always pair color swatches with numeric ranges and text labels. Input borders use `--border-strong: #5d6b80` for strong non-text contrast.
- **Graceful Degradation & Reduced Motion:** If the backend API is unreachable, a polite `role="status"` notice explains the offline baseline snapshot and offers a "Retry connection" button. CSS transitions are disabled under `@media (prefers-reduced-motion: reduce)`.

### HTML Validation & Automated Verification Status
- **Online W3C Nu HTML Checker (`https://validator.w3.org/nu/?out=json`):** Automated POST requests from this environment returned **HTTP 403** from AWS CloudFront (`"ERROR: The request could not be satisfied"`), and Java is not installed locally to run `vnu-jar`. Manual submission of `frontend/dist/index.html` and the rendered DOM in a browser at <https://validator.w3.org/nu/> remains pending.
- **Local HTML5 & ARIA Structural Verification (via `jsdom`):** Checked `frontend/dist/index.html` plus SSR-rendered snapshots of the full dashboard, dashboard + open `PolicyModal`, and dashboard + open `VerificationNoteModal`. Result: **0 errors, 0 warnings** (doctype, `lang`, meta tags, unique IDs, valid `aria-labelledby`/`aria-describedby`/`aria-controls`/`for` references, labeled controls, explicit button `type`, no redundant ARIA roles, table captions/scopes, accessible `<dialog>` names, no `<header>`/`<footer>` inside `<dialog>`, no nested interactive elements, single `<h1>`, strict heading order, single `<main>` and top-level `<header>`).
- **Automated Tests & Build:**
  - Data parity (`auditData.js` vs `baselineFallback.js`): **EXACT MATCH**.
  - Backend API tests (`node:test`): **9/9 passed**.
  - Frontend tests (`vitest` + Testing Library + `axe-core`): **11/11 passed**, **0 `axe-core` violations** (default dashboard, expanded `F-001`–`F-005` cards, open `PolicyModal`, open `VerificationNoteModal`, and validated `VerificationNoteModal`).
  - Frontend production build (`vite build`): **Passed** (`dist/` generated in `1.61s`).

---

## 6. Responsive Design Tokens & Mobile-First CSS Architecture (Task 4)

Implemented on branch `task-04-responsive-css` in `frontend/src/styles/global.css` without altering Task 1–3 semantic HTML5, ARIA attributes, components (`Header.jsx`, `App.jsx`), or audit findings (`F-001`–`F-005`).

### 6.1 Design Token System (`:root`)
- **Typography:** Fluid scale (`--text-xs` through `--text-2xl`, `--text-kpi`, `--text-score`), font families (`--font-sans`, `--font-mono`), weights (`--weight-normal` to `--weight-extrabold`), line heights, and letter spacing.
- **Spacing & Layout:** Consistent scale (`--space-1` = `0.25rem` through `--space-12` = `3rem`), container/workspace widths (`--container-max`, `--workspace-max`, `--content-max`, `--sidebar-width`, `--prose-max`).
- **Radii:** `--radius-xs`, `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-xl`, `--radius-pill`.
- **Elevation, Glassmorphism & Motion:** Soft layered shadows (`--shadow-xs`, `--shadow-card`, `--shadow-card-hover`, `--shadow-modal`), translucent glass surfaces (`--glass-bg`, `--glass-bg-strong`, `--glass-border`, `--glass-blur: 14px`) with solid `@supports not (backdrop-filter: blur(1px))` fallback, and easing/transition tokens (`--ease-out`, `--transition-fast`, `--transition-base`, `--transition-slow`).
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` resets `scroll-behavior`, collapses transition/animation durations, and disables hover transforms.

### 6.2 Light & Dark Theme Support (No Interactive Toggle)
- **Light theme (default):** `:root` and explicit `:root[data-theme='light']` (`color-scheme: light`).
- **Dark theme:** Automatic OS preference via `@media (prefers-color-scheme: dark)` scoped to `:root:not([data-theme='light'])`, plus explicit `:root[data-theme='dark']` override (`color-scheme: dark`).
- All color literals were tokenized across surfaces, glass layers, borders (`--border-strong`: `#55647a` light / `#7d91b5` dark), inks, accents (`--accent-contrast` maintains high contrast on solid buttons/badges in both themes), score bands, status pills, callouts, and form validation states.

### 6.3 Mobile-First Breakpoints & Overflow Prevention
- **Base (`320px+`):** Single-column grid, collapsed mobile sidebar toggled by `#sidebar-toggle`, stacked overview/KPI/metadata cards, wrapping status badges, `overflow-x: clip` (preserving `position: sticky`), and internally scrollable `.table-scroll` wrappers around wide evidence tables.
- **`@media (min-width: 768px)`:** Side-by-side `.score-body`, 2-column `.metadata-row`, auto-fit KPI/scan grids, 3-column `.finding-meta-grid`, aligned search clear button, single-line `.status-badge`.
- **`@media (min-width: 1024px)`:** Persistent sticky sidebar (`--sidebar-width: 268px`), `#sidebar-toggle` hidden, 12-column `.overview-grid` (stacked full-width cards for balanced readability) and single 5-column `.kpi-grid` row.
- **`@media (min-width: 1280px)`:** Side-by-side `.overview-grid` (`score-card` span 5, `summary-card` span 7) with generous spacing.
- **`@media (min-width: 1440px)`:** Expanded workspace tokens (`--container-max: 1320px`, `--workspace-max: 1480px`, `--content-max: 1120px`, `--sidebar-width: 280px`) and card padding.

### 6.4 Headless Chrome Responsive & Theme Verification
Verified against the production build (`vite preview` on `dist/`) using headless Chrome CDP:
- **`320 × 800` (Light & OS Dark):** `clientWidth=320`, `scrollWidth=320`, **`0px` overflow**; mobile sidebar collapsed (`display: none`), toggle visible (`display: flex`). Expanded `F-001`–`F-005` evidence tables all scroll internally (`226–243px` container vs `560–893px` table width) with **`0px` viewport overflow**.
- **`768 × 900` (Light):** `clientWidth=753`, `scrollWidth=753`, **`0px` overflow**.
- **`1024 × 900` (Light):** `clientWidth=1009`, `scrollWidth=1009`, **`0px` overflow**; persistent sidebar visible (`display: block`), toggle hidden (`display: none`).
- **`1440 × 900` (Light, OS Dark, `data-theme="dark"`, `data-theme="light"` over OS Dark):** `clientWidth=1425`, `scrollWidth=1425`, **`0px` overflow**; computed colors and `blur(14px)` glassmorphism confirmed across both automatic OS and explicit attribute overrides.

---

## 7. Dynamic JavaScript DOM Logic & RESTful API Client (Task 5)

Implemented on branch `task-05-api-dom-logic` (branched from `task-04-responsive-css`) as a **standalone Demo REST API Catalog Sandbox** powered by FakeStoreAPI (`https://fakestoreapi.com`). It is explicitly labeled in the UI and docs as demo data — **not** live Flipkart product data and **not** part of audit findings `F-001`–`F-005` (no `F-006`).

### 7.1 Modular JavaScript Architecture
- **`frontend/src/services/api.js`:** Framework-agnostic ES6+ REST client using `async`/`await` `fetch` against `/products` and `/products/categories`, runtime schema normalization (`normalizeProduct`, unsafe image URL scheme filtering), `AbortController` timeout + external abort forwarding, and structured `ApiClientError` (`network`, `timeout`, `http`, `validation`, `abort`).
- **`frontend/src/services/app.js`:** Framework-agnostic ES6+ application logic covering real-time search (`title`, `category`, `description`), category filtering, sorting (`default`, `price-asc`, `price-desc`, `alpha-asc`, `alpha-desc`), cart CRUD & subtotal summary (`addToCart`, `updateCartQuantity`, `removeFromCart`, `clearCart`, `getCartSummary`), and safe `localStorage` persistence with TTL product caching (15 min), cart & preference restoration, and recovery from corrupted JSON, invalid entries, or unavailable/quota-exceeded storage.
- **`frontend/src/components/CatalogSection.jsx`:** Accessible React UI mounting the sandbox below `MethodologySection`, with loading skeletons (`aria-busy="true"`), real-time search input, roving-`tabIndex` keyboard category tabs (`role="tablist"`, `ArrowLeft`/`ArrowRight`/`Home`/`End`), sort selector, persistent cart panel, polite `aria-live` announcements, and an assertive error banner (`role="status" aria-live="assertive" aria-atomic="true"`) with **Retry** and stale-cache fallback.

### 7.2 Verification Results (Task 5)
- **Data parity (`auditData.js` vs `baselineFallback.js`):** `EXACT MATCH`.
- **Backend API tests (`node:test`):** **`9/9` passed**.
- **Frontend tests (`vitest` + Testing Library + `axe-core`):** **`24/24` passed** (`11/11` existing `accessibility.test.jsx` + `13/13` new `catalog.test.jsx`, **`0` `axe-core` violations**).
- **Production build (`vite build`):** Passed in `1.52s` (`dist/index.html` `0.63 kB`, `index-YSu-zQ-7.css` `38.29 kB`, `index-Bz_PZO1C.js` `236.38 kB`).

*Note on Task 5 test environment:* `catalog.test.jsx` installs an in-memory `localStorage` shim on `window.localStorage` because Node 26 emits an experimental warning and leaves `localStorage` unavailable unless `--localstorage-file` is provided; `app.js` also degrades safely when `localStorage` is absent or throws.

---

## 8. Production Capstone Architecture & Isolated Preview Strategy (Task 6)

Implemented on branch `task-06-production-capstone` (branched from `task-05-api-dom-logic`) for the RabTech Academy Full Stack Web Development Internship capstone. Preserves all Task 1–5 functionality and read-only audit records (`F-001`–`F-005`, no `F-006`).

### 8.1 Database Schema (Neon PostgreSQL via `pg` + `DATABASE_URL`)
- **`backend/src/db/pool.js`:** Lazy singleton `pg.Pool` with SSL enabled for Neon connections (disabled automatically for `localhost` / `127.0.0.1` / `sslmode=disable`).
- **`backend/src/db/schema.sql` & `seed.js` (`npm run db:init`):** Idempotent schema creating:
  - `capstone_items` (`id`, `name`, `category`, `price`, `description`, `in_stock`, `created_by`, `created_at`, `updated_at`)
  - `capstone_sessions` (`token`, `user_email`, `user_name`, `user_role`, `created_at`, `expires_at`)
- **Explicit Fail-Closed Behavior:** When `DATABASE_URL` is not configured, `/api/auth/*` and `/api/items/*` return explicit **HTTP `503 Service Unavailable`** rather than silently falling back to ephemeral Render RAM. Existing `/api/health` and `/api/audit` routes remain `200 OK` without a database. Offline automated tests explicitly inject `createInMemoryCapstoneRepository()`.

### 8.2 Task 6 REST API Endpoints
| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Public | Starts a simulated demo session stored in `capstone_sessions` (opaque 48-char hex token) |
| `GET` | `/api/auth/me` | Bearer token | Verifies active session and returns demo user |
| `POST` | `/api/auth/logout` | Optional Bearer | Revokes session token from PostgreSQL |
| `GET` | `/api/items` | Public | Lists capstone items (`?search=`, `?category=`, `?sort=`) |
| `GET` | `/api/items/:id` | Public | Retrieves a single capstone item or `404` |
| `POST` | `/api/items` | Bearer token | Creates a validated capstone item (`201 Created`) |
| `PUT` | `/api/items/:id` | Bearer token | Updates an existing capstone item (`200 OK` / `404`) |
| `DELETE` | `/api/items/:id` | Bearer token | Deletes a capstone item (`200 OK` / `404`) |

### 8.3 Auth & Deployment Limitations (Disclosed)
- Authentication is a **simulated internship demo session** (no real password database, bcrypt registration, email verification, or RBAC IAM). Cross-origin Vercel↔Render tokens are kept in `localStorage` for simplicity (production IAM would use `HttpOnly; Secure; SameSite=None` cookies or OAuth/OIDC).
- Neon free tier auto-suspends after 5 min idle and wakes automatically (~hundreds of ms). Render free tier cold-starts after inactivity (~10–15s wake time observed live on `2026-12-27`).

### 8.4 Isolated Preview Deployment Strategy
Existing Task 5 production deployments remain untouched:
- **Production Frontend (Vercel, Task 5):** <https://flipkart-accessibility-audit.vercel.app/> *(verified HTTP `200 OK`, `512ms`)*
- **Production Backend (Render, Task 5):** <https://flipkart-accessibility-backend.onrender.com> *(verified `/`, `/api/health`, `/api/audit` HTTP `200 OK`)*
- **Task 6 Preview Isolation:** Use `render.preview.yaml` to create a *separate* Render preview service tracking `task-06-production-capstone` with a dedicated Neon **`task-06-preview`** branch `DATABASE_URL`, and configure `VITE_API_BASE_URL` on Vercel's **Preview** environment only (`frontend/vercel.json` handles SPA rewrites and basic security headers).

---

## 9. Future Evolution Path

When real audit evidence is collected:
1. Replace the `pending` records in `backend/src/data/auditData.js` (or swap the data layer for a database / JSON archive loaded by a repository module) without changing the REST contract.
2. Mirror finalized findings and raw tool metadata in `docs/audit-report.md`.
3. Update `frontend/src/data/baselineFallback.js` only if offline snapshots are still desired.
4. Expand `tests/frontend/` with Playwright + `@axe-core/playwright` end-to-end browser checks against the running dashboard (checking computed color contrast and live viewport reflow).
