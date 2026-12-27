# HTML5 Structural Validation Evidence Report

**Project:** Flipkart Accessibility Audit Dashboard  
**Report Date:** 2026-12-27  
**Repository Commit Audited:** `8c4d714c6890b8358094234b6fd231cdf393c772` (`main`)  
**Target Audited Website (subject of audit data):** `https://www.flipkart.com/`  
**Scope of This Report:** Local HTML5 & ARIA structural validation of the **project's own dashboard build and rendered output** — **not** the live Flipkart storefront.

---

## 1. Official W3C Nu HTML Checker Status

| Field | Status / Detail |
| --- | --- |
| **Validator** | W3C Nu HTML Checker (`https://validator.w3.org/nu/?out=json`) |
| **Validation Status** | **BLOCKED — NOT PASSED (External Service Outage)** |
| **External Context** | Official W3C Nu HTML Checker is currently unavailable due to the publicly reported December 2026 security incident. |
| **Observed Response** | Automated `POST` requests to `https://validator.w3.org/nu/?out=json` returned **HTTP `403`** (`ERROR: The request could not be satisfied`, HTML error page). |
| **Offline `vnu-jar` Status** | Not executed — Java runtime is not installed in this environment (`java -version` exited with `-1`). |
| **W3C Pass Claim** | **None.** Official W3C Nu validation has **not** passed and remains pending restoration of the W3C service or a local Java + `vnu-jar` environment. |

---

## 2. Local HTML5 & ARIA Structural Validation (Executed)

**Method:** Automated DOM/HTML5 structural inspection using `jsdom` against:
1. The production-built shell `frontend/dist/index.html`
2. Full React SSR (`renderToStaticMarkup`) output injected into `frontend/dist/index.html` for:
   - Default dashboard view (`rendered-dashboard.html`)
   - Dashboard with open `PolicyModal` (`rendered-with-policy-modal.html`)
   - Dashboard with open `VerificationNoteModal` (`rendered-with-note-modal.html`)

### 2.1 Summary Results

| Artifact Validated | Size (bytes) | Unique `id`s | IDREFs Checked | Form Controls | Data Tables | Explicit `role`s | Errors | Warnings |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `frontend/dist/index.html` (production shell) | 627 | 1 | 0 | 0 | 0 | 0 | **0** | **0** |
| `rendered-dashboard.html` (full dashboard DOM) | 49,139 | 30 | 17 | 1 | 5 | 2 | **0** | **0** |
| `rendered-with-policy-modal.html` (app + `PolicyModal`) | 51,140 | 32 | 19 | 1 | 5 | 2 | **0** | **0** |
| `rendered-with-note-modal.html` (app + `VerificationNoteModal`) | 53,126 | 44 | 31 | 7 | 5 | 2 | **0** | **0** |

*Note:* The production shell (`frontend/dist/index.html`) contains `<!doctype html>`, `<html lang="en">`, `<meta charset="UTF-8" />`, `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`, `<meta name="description" ... />`, `<title>Flipkart Accessibility Audit Dashboard</title>`, the built CSS/JS bundles (`index-BjqYFwkR.css`, `index-BQaZHXAO.js`), and `<div id="root"></div>`.

*Note on checker refinement:* During this validation pass, the local script initially flagged two false positives that were inspected and confirmed non-defects without modifying any application code:
1. The brand-mark `<svg>` inside `Header.jsx` lacks an inline `aria-hidden="true"` attribute, but sits inside `<span class="brand-mark" aria-hidden="true">`, so it is correctly excluded from the accessibility tree via inheritance. The script was updated to check `svg.closest('[aria-hidden="true"]')`.
2. Text matching `"F-006"` appeared only in negation disclaimers (`"NOT recorded as an F-006 finding"`, `"none are invented or recorded as an F-006 finding"`). Verified zero `#finding-F-006` elements and zero `<option value="F-006">` options exist.

---

## 3. Semantic HTML5 Element Inventory

Counts verified in the rendered HTML output:

| Element | Dashboard | + `PolicyModal` | + `VerificationNoteModal` |
| --- | ---: | ---: | ---: |
| `<header>` (1 page-level + 4 scoped) | 5 | 5 | 5 |
| `<nav>` (1 primary + 2 sidebar) | 3 | 3 | 3 |
| `<aside>` (sidebar navigation) | 1 | 1 | 1 |
| `<main>` | 1 | 1 | 1 |
| `<section>` | 4 | 4 | 4 |
| `<article>` | 8 | 8 | 8 |
| `<figure>` / `<figcaption>` | 1 / 1 | 1 / 1 | 1 / 1 |
| `<footer>` (1 page-level) | 1 | 1 | 1 |
| `<dialog>` | 0 | 1 | 1 |
| `<form>` | 1 | 1 | 2 |
| `<fieldset>` / `<legend>` | 2 / 2 | 2 / 2 | 4 / 4 |
| `<table>` / `<caption>` | 5 / 5 | 5 / 5 | 5 / 5 |
| `<details>` / `<summary>` | 5 / 5 | 5 / 5 | 5 / 5 |
| `<dl>` | 11 | 12 | 11 |

---

## 4. Detailed Check Verification

### 4.1 Unique IDs & IDREF Integrity
- **Duplicate IDs:** `0` across all 4 validated documents (max 44 IDs with open `VerificationNoteModal`).
- **IDREF checks (`aria-labelledby`, `aria-describedby`, `aria-controls`, `label[for]`):** All `17` (dashboard), `19` (+ `PolicyModal`), and `31` (+ `VerificationNoteModal`) references resolve to an existing element ID.

### 4.2 Heading Hierarchy (Dashboard DOM)
Single `<h1>`, zero skipped levels:
- `h1`: Flipkart Accessibility Audit
  - `h2`: Sections
  - `h2`: Findings (5)
  - `h2`: Tools
  - `h2`: Audit Overview
    - `h3`: Google Lighthouse Accessibility
    - `h3`: Scope & Evidence Status
    - `h3`: Live Automated Scan Overview (axe DevTools 4.142.1 / axe-core 4.14.1)
  - `h2`: Detailed Audit Findings
    - `h3`: Potential Content Reflow / Horizontal Overflow Concern (Preliminary...)
    - `h3`: Keyboard Navigation & Focus Check (Homepage & Login Flow — Passed...)
    - `h3`: Screen Reader Announcement Check (Windows Narrator — Passed, Tested...)
    - `h3`: Color Contrast Review (Sample Measurements & Provisional Observation...)
    - `h3`: Image Alternative Text Review (Pending Empty-Alt Verification)
  - `h2`: Audit Workflow & Planned Checks

### 4.3 Form Controls & Labels
Every form control has an explicit `<label for="...">` matching its `id`:
- `finding-search` → `<input type="search">`
- `note-finding` → `<select>` (options: `F-001` through `F-005` only — no `F-006`)
- `note-reviewer` → `<input type="text">`
- `note-email` → `<input type="email">`
- `note-ref-url` → `<input type="url">`
- `note-date` → `<input type="date">`
- `note-summary` → `<textarea>`

All `<fieldset>` elements contain `<legend>` as their first child. All `<button>` elements specify an explicit `type` attribute and have non-empty accessible names.

### 4.4 Data Tables (All 5 Preserved Findings Evidence Tables)
Each `<table>` has a descriptive `<caption class="sr-only">` and `scope` attributes on every `<th>`:
1. *Manual viewport overflow measurements recorded for this preliminary finding* (`F-001`)
2. *Manual color contrast measurements recorded for sampled text elements* (`F-004`)
3. *Manual image alternative text observation counts* (`F-005`, earlier 75-image scan)
4. *Separate newer 90-image scan summary counts* (`F-005`, 90-image scan)
5. *Preliminary missing-alt SVG image observations from separate 90-image scan* (`F-005`, 14 SVG rows)

### 4.5 ARIA Attributes & Native Semantics
- **Explicit `role` attributes used (2 total in rendered DOM):**
  - `span[role="status"]` (live API connection indicator)
  - `div[role="img"]` (Lighthouse `71/100` SVG score gauge with descriptive `aria-label`)
- **Redundant ARIA roles on native semantic elements:** `0`.
- **Invalid ARIA role names:** `0`.
- **`<aside>` landmark role overrides:** `0`.
- **`<dialog>` elements:** Accessible name via `aria-labelledby`; zero nested `<header>` or `<footer>` elements (preventing duplicate `banner`/`contentinfo` landmarks).

### 4.6 Element Nesting & External Link Safety
- Invalid nested interactive elements (`<a>`/`<button>` inside `<a>`/`<button>`): `0`.
- Invalid block elements inside `<p>`: `0`.
- Invalid direct children inside `<ul>` / `<ol>`: `0`.
- Invalid direct children inside `<dl>`: `0`.
- Invalid nested `<header>`/`<footer>` inside `<header>`/`<footer>`: `0`.
- External `target="_blank"` links missing `rel="noopener"`: `0`.
- Visible `<svg>` elements lacking an accessible name or ancestor `aria-hidden="true"`: `0`.
- `<img>` elements missing `alt`: `0` (dashboard UI uses inline `<svg>`).

---

## 5. Preserved Prior Test & Build Evidence

No application code, audit data, or tests were modified during this validation report pass. Previously recorded results from commit `8c4d714c6890b8358094234b6fd231cdf393c772` remain preserved:
- **Data parity (`backend/src/data/auditData.js` vs `frontend/src/data/baselineFallback.js`):** `EXACT MATCH`
- **Backend API tests (`node:test`):** `9/9` passed
- **Frontend accessibility tests (`vitest` + Testing Library + `axe-core`):** `11/11` passed (`0` `axe-core` violations across dashboard, expanded `F-001`–`F-005`, open `PolicyModal`, and open/validated `VerificationNoteModal`)
- **Production build (`vite build`):** Passed (`dist/` generated in `1.61s`)
- **Audit findings preserved:** `F-001` (`preliminary`), `F-002` (`passed`, limited scope), `F-003` (`passed`, limited scope), `F-004` (`pending`), `F-005` (`pending`). **No `F-006` exists.**

---

## 6. Limitations & Follow-Up

- Local `jsdom`-based structural checks are **not** a substitute for the full W3C Nu HTML5 parser/conformance checker (`validator.nu`). For example, `jsdom` does not implement every HTML5 content-model constraint covered by the W3C Nu HTML Checker.
- Once the official W3C Nu HTML Checker returns to service (or Java + `vnu-jar` is installed locally), run validation against both `frontend/dist/index.html` and the live rendered DOM snapshot, and append the raw checker output to this report.
