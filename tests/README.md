# Testing Guide

Automated tests are grouped separately from application source code while keeping `frontend/` and `backend/` independent.

## 1. Backend API Tests (`tests/backend/api.test.js`)

Uses Node.js's built-in test runner (`node:test`) and `node:assert/strict` with zero additional dependencies.

**Run:**
```powershell
cd backend
npm test
```

**Coverage:**
- `GET /` service directory metadata
- `GET /api/health` health status payload
- `GET /api/audit` target URL (`https://www.flipkart.com/`), initial observed Lighthouse score (`71/100`), and 5 pending findings with no fabricated evidence
- `GET /api/audit/findings` default list, valid `?status=` filters, and `400` on invalid filters
- `GET /api/audit/findings/:id` case-insensitive lookup and `404` handling
- Unknown route `404` JSON error handling
- CORS header verification for configured frontend origins

## 2. Frontend Accessibility Tests (`tests/frontend/`)

Uses Vitest, React Testing Library, `jsdom`, and `axe-core`, executed through `frontend/vitest.config.js`.

**Run:**
```powershell
cd frontend
npm test
```

**Coverage:**
- Automated `axe-core` scan of the rendered dashboard (with `color-contrast` disabled in `jsdom` because `jsdom` does not compute visual layout/paint styles)
- Semantic landmarks (`banner`, `main`, `contentinfo`), heading hierarchy, and skip-to-content link
- Display of `https://www.flipkart.com/` and `71/100` observed initial Lighthouse score
- Display and keyboard/button filtering of the five pending audit finding slots
- Graceful offline fallback when the backend API is unreachable

> **Note:** For full WCAG 2.2 AA verification including computed color contrast, focus outlines, zoom/reflow, and screen reader behavior, pair these automated tests with real-browser checks (e.g., Playwright + `@axe-core/playwright`, Chrome DevTools, NVDA/VoiceOver).
