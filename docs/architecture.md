# System Architecture — Flipkart Accessibility Audit

## 1. Architectural Goals

- **Independent Services:** `frontend/` and `backend/` manage their own dependencies, configs, and scripts with zero cross-imports.
- **Evidence Integrity:** All API payloads and dashboard states explicitly distinguish the initial observed Lighthouse score (`71/100`), preliminary unverified observations (`F-001`), passed limited-scope manual checks (`F-002`, `F-003`), and pending finding slots (`F-004`, `F-005`).
- **Accessibility by Default:** The dashboard itself models WCAG 2.2 Level AA best practices (semantic landmarks, skip link, accessible SVG labels, keyboard-friendly `<details>` disclosures, high-contrast tokens, `prefers-reduced-motion`).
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
│       ├── components/         # Semantic, accessible UI components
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

- **Landmarks:** `<header>`, `<main id="main-content" tabIndex={-1}>`, labeled `<section aria-labelledby="...">`, and `<footer>`.
- **Skip Link:** Keyboard-accessible "Skip to main content" link at the top of the document.
- **Score Gauge:** SVG wrapped in `role="img"` with a complete `aria-label` describing the score (`71 out of 100`), rating band (`Needs Improvement`), and observation status (`initial observed result`).
- **Color Independence:** Lighthouse score bands always pair color swatches with numeric ranges and text labels.
- **Native Disclosures:** Finding evidence templates use semantic `<details>` / `<summary>` elements for built-in keyboard navigation and screen reader state announcements.
- **Graceful Degradation:** If the backend is stopped while viewing the frontend, a polite live-region notice explains the offline fallback state and offers a "Retry connection" button without hiding the baseline data.
- **Reduced Motion:** Transitions are disabled under `@media (prefers-reduced-motion: reduce)`.

---

## 6. Future Evolution Path

When real audit evidence is collected:
1. Replace the `pending` records in `backend/src/data/auditData.js` (or swap the data layer for a database / JSON archive loaded by a repository module) without changing the REST contract.
2. Mirror finalized findings and raw tool metadata in `docs/audit-report.md`.
3. Update `frontend/src/data/baselineFallback.js` only if offline snapshots are still desired.
4. Expand `tests/frontend/` with Playwright + `@axe-core/playwright` end-to-end browser checks against the running dashboard (checking computed color contrast and live viewport reflow).
