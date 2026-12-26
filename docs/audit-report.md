# Flipkart Accessibility Audit Report

> **Status:** In Progress — Baseline Score Recorded, 1 Preliminary Observation (`F-001`), 2 Passed Limited-Scope Checks (`F-002`, `F-003`), 2 Findings Pending Evidence  
> **Target Website:** <https://www.flipkart.com/>  
> **Evaluation Benchmark:** WCAG 2.2 Level AA (planned)

---

## 1. Executive Summary

This report tracks the accessibility evaluation of the public Flipkart website (`https://www.flipkart.com/`). It separates verified measurements, preliminary observations awaiting final verification, and slots still pending evidence.

| Metric | Recorded Value | Status |
| --- | --- | --- |
| Target URL | `https://www.flipkart.com/` | Confirmed |
| Lighthouse Accessibility Score | **71 / 100** | Observed initial result |
| Lighthouse Rating Band | Needs Improvement (50–89) | Derived from score |
| Live `axe DevTools` Automated Overview | **32** total (`15` Critical, `16` Serious, `1` Moderate, `0` Minor, `0` Guided, `0` Manual) | Preliminary aggregate evidence only (no element-level breakdown available) |
| Preliminary Observations | 1 of 5 (`F-001`) | Manual overflow measured; pending overflowing element ID & exception review |
| Passed Manual Checks (Limited Scope) | 2 of 5 (`F-002`, `F-003`) | No issue observed in tested flows only |
| Pending Evidence Slots | 2 of 5 (`F-004`, `F-005`) | `F-004` two sample contrast measurements and one provisional Search input observation recorded (broader verification pending); `F-005` two separate image alt scans recorded (earlier 75-image / 4 empty-alt; newer 90-image / 14 missing-alt SVGs; pending verification) |
| Confirmed / Documented Defects | 0 of 5 | None confirmed yet |

> **Transparency Notice:** The Lighthouse Accessibility score of **71/100** is recorded as an observed initial result. A live **axe DevTools `4.142.1` / `axe-core 4.14.1`** scan on `2026-12-26` reported **32 aggregate automated issues** (`15` Critical, `16` Serious, `1` Moderate, `0` Minor, `0` Guided, `0` Manual) as **preliminary evidence only**; detailed rule names, selectors, and element-level evidence were unavailable behind a premium upgrade prompt, so none are invented, classified as confirmed WCAG failures, or added as an `F-006` finding. For **F-001** (`2026-12-26`), three separate observations are recorded: (1) earlier `202px` viewport measurement (`104px` horizontal overflow), (2) earlier `320 × 640` CSS px measurement (`39px` horizontal overflow), and (3) latest `400%` browser zoom follow-up at a `320 × 640` CSS px viewport (`documentElement.scrollWidth = 320`, `clientWidth = 320`, `0px` horizontal overflow); **F-001** remains **preliminary** because the exact overflowing element/root cause and **WCAG 2.2 SC 1.4.10** applicability still need review. **F-002** (manual keyboard test) and **F-003** (manual Windows Narrator screen-reader test) passed with no issue observed, strictly limited to the **tested flows only** (not claiming full-site accessibility across the entire Flipkart website). **F-004** (color contrast: two sample measurements recorded on `2026-12-26` — Login link `4.33:1` below `4.5:1` AA normal-text threshold; second element `12.63:1` meets `3:1` AA large-text threshold with text identity/background not captured — plus a provisional Search input observation `#3D3D3D` on visually observed `#FFFFFF`, `~11.1:1` provisional because computed background was not captured; kept pending for broader verification without claiming the entire site fails WCAG) and **F-005** (image alt text: two separate scans kept distinct — earlier `75`-image scan with `4` empty-alt images whose context was unconfirmed, and newer `90`-image scan with `76` non-empty alt, `14` missing-alt L1Nav SVGs, `0` empty alt, and repeated `toy.svg` logged as a duplicate) remain **Pending / Preliminary** — further manual inspection and measurement are recommended. Automated `axe-core` unit tests in this repository cover our project's frontend dashboard UI only.

---

## 2. Baseline Measurement Details

| Field | Value |
| --- | --- |
| Tool | Google Lighthouse (Accessibility category) |
| Score | `71 / 100` (observed initial result) |
| Capture Timestamp | _Pending — record exact date/time and timezone_ |
| Browser & Version | _Pending — record Chrome/Chromium version for Lighthouse capture_ |
| Device / Viewport Profile | _Pending — record Mobile or Desktop throttling profile_ |
| Tested Page Path | `https://www.flipkart.com/` (exact post-redirect URL to verify) |
| Raw Report Artifact | _Pending — attach exported `.lhr.json` (gitignored if large) or summary table_ |

### 2.1 Live Automated Scan Overview — `axe DevTools` (Preliminary Evidence)

| Field | Value |
| --- | --- |
| Scan Date | `2026-12-26` |
| Browser | Brave `1.101.68` / Chromium `159.0.8154.113` |
| Tool / Engine | `axe DevTools 4.142.1` / `axe-core 4.14.1` |
| Target URL | `https://www.flipkart.com/` |
| Classification | Automated preliminary evidence (aggregate overview only — **not** an `F-006` finding) |

| Category | Observed Count |
| --- | --- |
| **Total Automated Issues** | **`32`** |
| Critical | `15` |
| Serious | `16` |
| Moderate | `1` |
| Minor | `0` |
| Guided Issues | `0` |
| Manual Issues | `0` |

**Important Limitations:**
- The free `axe DevTools` extension overview displayed **aggregate counts only**.
- Detailed issue names, affected CSS selectors, and element-level evidence were **unavailable** because the detailed breakdown prompted for a premium upgrade.
- **No issue names, rule IDs, or selectors have been invented.**
- These `32` automated issues are **not** classified as `32` confirmed WCAG failures and are **not** recorded as an `F-006` finding.

---

## 3. Planned Audit Methodology

1. **Lighthouse Baseline Audit** — *Initial score recorded (71/100); archive full report metadata.*
2. **Automated `axe-core` Scan** — *Overview recorded (aggregate only).* Live `axe DevTools 4.142.1` (`axe-core 4.14.1`) overview on `https://www.flipkart.com/` (`2026-12-26`) reported `32` automated issues (`15` Critical, `16` Serious, `1` Moderate, `0` Minor, `0` Guided, `0` Manual); detailed rule/selector breakdown was gated behind a premium upgrade prompt.
3. **Keyboard-Only Navigation & Focus Testing** — *Tested flows passed (limited scope).* Manual check recorded under `F-002` on `2026-12-26` found no keyboard issues on the tested homepage and login flow only. Other site flows (search results, product details, cart, checkout, modals) remain untested.
4. **Screen Reader Verification** — *Tested flows passed (limited scope).* Manual Windows Narrator check recorded under `F-003` on `2026-12-26` found no issue in the tested homepage, sample product content, and login mobile number input announcements. Remaining flows require separate testing before making full-site claims.
5. **Color Contrast, Zoom & Reflow Checks** — *In progress.* Manual zoom/viewport overflow measurements recorded for `F-001` on `2026-12-26`; two sample contrast measurements (Login link `4.33:1`; second element `12.63:1` with text identity/background not captured) and one provisional Search input observation (`#3D3D3D` on visually confirmed `#FFFFFF`, `~11.1:1` provisional, computed background not captured) recorded under `F-004`. Overflowing element ID, exception review, computed background capture, and broader contrast verification remain pending.

---

## 4. Detailed Audit Findings

### Finding F-001 — Potential Content Reflow / Horizontal Overflow Concern (Preliminary)
- **Status:** Preliminary observation — **NOT a confirmed WCAG violation**
- **Candidate WCAG Criterion:** **WCAG 2.2 Success Criterion 1.4.10 — Reflow (Level AA)** *(not yet confirmed)*
  - *Criterion summary:* Content must be presented without loss of information or functionality, and without requiring scrolling in two dimensions, at a width equivalent to **320 CSS pixels** for vertical scrolling content (equivalent to a 1280 CSS px desktop viewport zoomed to **400%**) or a height equivalent to **256 CSS pixels** for horizontal scrolling content.
  - *Standard exceptions to verify:* Parts of content requiring a two-dimensional layout for usage or meaning (e.g., complex data tables, images, maps, diagrams, video, games, or toolbars).
- **Severity / Impact:** _Not yet assessed — pending element identification and exception review_
- **Affected Page / Element:** `https://www.flipkart.com/` — _exact overflowing element/section pending identification_
- **Manual Test Evidence (`2026-12-26`):**
  - **Browser:** Brave `1.101.68` (Chromium `159.0.8154.113`)
  - **Earlier 100% / 200% zoom note:** Page appeared normal at 100% zoom; some right-side content appeared cut off at 200% browser zoom.

| Test Case | Window Width (CSS px) | Height (CSS px) | `clientWidth` (px) | `scrollWidth` (px) | `overflowPx` | Tester Observation |
| --- | --- | --- | --- | --- | --- | --- |
| **400% browser zoom** | `202` | _Not recorded_ | `202` | `306` | **`104`** | Tester did not notice visible clipping or a horizontal scrollbar. *(Note: 202 CSS px is narrower than the 320 CSS px WCAG 1.4.10 benchmark width.)* |
| **320 × 640 CSS viewport** | `320` | `640` | `320` | `359` | **`39`** | Initial check: content visible, horizontal swiping required to view right side. Follow-up visual check: page appeared visually normal with no obvious horizontal movement noticed. |
| **400% zoom follow-up (`320 × 640` CSS px)** | `320` | `640` | `320` | `320` | **`0`** | Separate follow-up check (`2026-12-26`): no document-level horizontal overflow observed during this specific check. Earlier `39px` overflow measurement preserved separately as historical evidence. |

- **Additional Manual Inspection — Candidate Elements & Parent-Chain Check (`2026-12-26`, `320px` CSS viewport, Brave `1.101.68` / Chromium `159.0.8154.113`):**
  - `documentElement.clientWidth`: **`320`** · `window.innerWidth`: **`320`** · `documentElement.scrollWidth`: **`359`** · document-level horizontal overflow: **`39px`**.
  - Observed candidate element: delivery-location section displaying `"600001 / Select delivery location"`, class `"OmE16y"`, width **`255px`**, right position **`359px`** (visually confirmed not visibly clipped; page appeared visually normal and no obvious horizontal movement was noticed).
  - Initial candidate scan returned several elements with right edge **`359px`**, including **`.OmE16y`** and **`.CTTtEa`**.
  - Subsequent parent-chain inspection of **`.OmE16y`** reported its element and **five ancestors** all at width **`320px`** and right edge **`320px`**, with `overflowX: visible`.
  - **Nested .OmE16y / body scrollWidth inspection (`2026-12-26`, `320px` viewport, Brave `1.101.68` / Chromium `159.0.8154.113`):**
    - Document `clientWidth`: **`320px`** · Document `scrollWidth`: **`359px`** · Horizontal overflow: **`39px`** · Body `scrollWidth`: **`359px`**.
    - A nested **`.OmE16y`** element was observed at **left `104px`**, **right `359px`**, **width `255px`** inside a parent container **`320px`** wide.
    - The nested element's exact relationship to the document overflow and root cause are **not yet conclusively established**.
  - **Manual Follow-Up Visual Observation (`2026-12-26`, `320 × 640` CSS px viewport in Brave):**
    - The Flipkart page displayed normally.
    - The banner carousel could be swiped horizontally to view the next slide (not classified as a page-level accessibility failure).
    - Other page content did not visibly require horizontal swiping.
    - *Limitation:* Manual visual observation only — no new `scrollWidth` measurement or screenshot was captured. Earlier `39px` overflow measurement (`320px` `clientWidth`, `359px` `scrollWidth`) is preserved separately above as historical evidence.
  - **Separate Follow-Up Measurement (`2026-12-26`, Brave `1.101.68` / Chromium `159.0.8154.113`, `400%` zoom, `320 × 640` CSS px):**
    - `document.documentElement.clientWidth`: **`320`** · `clientHeight`: **`640`** · `scrollWidth`: **`320`** · calculated horizontal overflow: **`0px`**.
    - *Interpretation:* No document-level horizontal overflow was observed during this specific follow-up check. Earlier `39px` overflow measurement (`320px` `clientWidth`, `359px` `scrollWidth`) is preserved separately and not assumed invalid.
  - **Important:** The exact overflowing element and root cause remain **unconfirmed** — these observations are **inconsistent** and need further investigation. Neither `.OmE16y` nor `.CTTtEa` is identified as the confirmed cause, and no confirmed **WCAG 2.2 SC 1.4.10** failure is claimed.

- **Verification Status:** Preliminary — pending identification of the exact overflowing DOM element/section and verification of whether any WCAG 1.4.10 exception applies.
- **Reproduction & Verification Steps:**
  1. Open `https://www.flipkart.com/` in Brave `1.101.68` (Chromium `159.0.8154.113`) at normal zoom (100%) and observe that layout appears normal.
  2. Zoom browser to 400% (recorded window/`clientWidth`: `202` CSS px) and measure `scrollWidth` (observed: `306` px, `overflowPx`: `104`; no visible clipping or horizontal scrollbar noticed).
  3. Open Responsive viewport mode at `320 × 640` CSS px (`clientWidth`: `320` px) and measure `scrollWidth` (observed: `359` px, `overflowPx`: `39`); swipe horizontally to view content extending to the right.
  4. **Pending verification:** Inspect the DOM to identify the exact overflowing element/section, verify whether any WCAG 1.4.10 2D-layout exception applies, attach screenshot evidence, and assess severity.
- **Screenshots / Attachments:** _None attached yet._
- **Recommended Remediation:** _Pending element identification and exception review. If confirmed outside WCAG 1.4.10 exceptions, adjust responsive sizing/wrapping so `scrollWidth` matches `clientWidth` (`320` CSS px) with no horizontal swiping required._

### Finding F-002 — Keyboard Navigation & Focus Check (Homepage & Login Flow — Passed)
- **Status:** Passed manual test — **no issue observed in the tested flows** *(not a WCAG failure)*
- **Date / Browser:** `2026-12-26` — Brave `1.101.68` (Chromium `159.0.8154.113`)
- **Scope Limitation:** Applies **only** to the tested **homepage (`https://www.flipkart.com/`) and login flow**, **not** the entire Flipkart website.
- **WCAG Failure / Severity:** None — no defect observed in the tested flows.
- **Observed Results (manual keyboard testing):**
  - Visible keyboard focus indicator when pressing `Tab`.
  - Focus order moved normally through the tested page.
  - Search box was reachable and usable with keyboard typing and `Enter`.
  - Login control was reachable and `Enter` opened the separate login page.
  - Login input received keyboard focus.
  - `Shift + Tab` moved focus backward correctly.
  - All available controls on the tested login page were confirmed reachable by keyboard.
- **Next Steps / Note:** No remediation required for the tested flows. Keyboard testing on additional flows (search results, product detail pages, cart, checkout, popups/modals) is still pending before making any full-site keyboard claim.

### Finding F-003 — Screen Reader Announcement Check (Windows Narrator — Passed, Tested Flows)
- **Status:** Passed manual screen-reader test — **no issue observed in the tested flows only** *(not a WCAG failure)*
- **Date / Browser:** `2026-12-26` — Brave `1.101.68` (Chromium `159.0.8154.113`)
- **Assistive Technology:** Windows Narrator
- **Scope Limitation:** Applies **only** to the tested homepage controls, sample product name/price announcements, and login page mobile number input — does **not** claim the entire Flipkart website is screen-reader accessible.
- **WCAG Failure / Severity:** None — no defect observed in the tested flows.
- **Observed Results (manual Windows Narrator testing):**
  1. Flipkart page content was announced by Narrator.
  2. Search control was announced as `"Search"`.
  3. Login control was announced as `"Link, Login"`.
  4. Cart control was announced as `"Link, Cart, Cart"`.
  5. Product name was announced.
  6. Product name and price were announced.
  7. Login page mobile number input was announced with its label.
- **Next Steps / Note:** No remediation required for the tested flows. Additional testing with Windows Narrator (and NVDA/VoiceOver) across filters, search results, cart updates, checkout, error messages, and modals is still needed to evaluate full-site screen-reader accessibility.

### Finding F-004 — Color Contrast Review (Sample Measurements & Provisional Observation — Pending)
- **Status:** Pending — broader verification required *(not marked passed or failed; does **not** claim the entire Flipkart website fails WCAG)*
- **Candidate WCAG Criterion:** **WCAG 2.2 Success Criterion 1.4.3 — Contrast (Minimum, Level AA)**
- **Severity / Impact:** _Not yet assessed — pending broader verification_
- **Affected Page / Elements:** `https://www.flipkart.com/` homepage (search input, header/`Login` link, sample product text) and login page (input, placeholder, button text)
- **Manual Visual Readability Checks Completed (`2026-12-26`):**
  - Search text appeared readable.
  - Header text (`Login`, `Cart`, `Become a Seller`, `More`) appeared readable.
  - Product names, prices, and discounts appeared readable.
  - Login page input, placeholder, and button text appeared readable.
- **Manual Contrast Measurements & Provisional Observation (`2026-12-26`):**

| Element | Foreground | Background | Font | Contrast Ratio | WCAG 1.4.3 Threshold | Result | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Login link** | `#2874F0` | `#FFFFFF` | `16px` | **`4.33:1`** | `4.5:1` (normal text) | **Below the AA threshold** | Measured manually on `2026-12-26`. |
| **Second selected text element** | `#333333` | _Not captured_ | `24px`, Extra Bold | **`12.63:1`** | `3:1` (large text) | **Meets the large-text AA threshold** | Exact text identity and background color were not captured. |
| **Flipkart Search input (provisional)** | `rgb(61, 61, 61)` (`#3D3D3D`) | `#FFFFFF` *(provisional — visually confirmed white)* | _Not captured_ | **`~11.1:1`** *(provisional)* | `4.5:1` (normal text) | **Provisional — preliminary evidence only** | Background (`#FFFFFF`) was visually confirmed by manual observation; computed background color was not captured, so both background and contrast ratio are provisional. |

- **Verification Status:** Pending (`pending_contrast_measurement`) — two sample measurements and one provisional Search input observation recorded; broader testing (including capturing computed background colors) is required before any site-wide determination.
- **Next Steps:** Capture computed background color for the Search input, measure additional text elements (with complete foreground/background pairs) across homepage, search, product detail, and login flows, and review whether darkening the Login link color (`#2874F0` on `#FFFFFF`) to meet `4.5:1` is warranted.

### Finding F-005 — Image Alternative Text Review (Pending Empty-Alt Verification)
- **Status:** Preliminary / Pending — **NOT marked as passed** *(manual verification of 4 empty-alt images required; no WCAG compliance claimed)*
- **Candidate WCAG Criterion:** **WCAG 2.2 Success Criterion 1.1.1 — Non-text Content (Level A)** *(not yet confirmed)*
- **Date / Browser:** `2026-12-26` — Brave `1.101.68` / Chromium `159.0.8154.113`
- **Severity / Impact:** _Not yet assessed — pending verification of the 4 empty-alt images_
- **Affected Page / Scope:** `https://www.flipkart.com/` — `<img>` elements observed during manual inspection
- **Observed Results (`2026-12-26`):**

| Metric | Observed Count |
| --- | --- |
| Total `<img>` elements | `75` |
| Images with `alt` text | `71` |
| Missing `alt` attributes | `0` |
| Empty `alt` attributes (`alt=""`) | `4` |

- **Observed `alt` text examples (verbatim):** `"Flipkart"`, `"Chevron"`
- **Empty-Alt Image Inspection Notes (`2026-12-26`):**
  - 4 empty-alt (`alt=""`) images were inspected.
  - Two images are **24×24 promotional assets**.
  - Two images are **40×40 product images**.
  - **Limitation:** The four empty-alt images could **not** be visually identified or reliably matched to their page context during manual inspection.
  - Their exact purpose and whether they are **decorative or meaningful** have **NOT** been confirmed.
  - **Not classified as accessibility failures**, and no WCAG compliance is claimed.
- **Verification Status:** Preliminary / Pending — further manual inspection is recommended to match the four empty-alt images from the earlier 75-image scan to their page context, independently verify the 14 missing-alt L1Nav SVG observations from the separate 90-image scan (without classifying icons as decorative solely due to nearby text), and review meaningful non-empty `alt` text before assigning pass/fail or severity.

#### Separate Newer 90-Image Scan (`2026-12-26`, Missing-Alt L1Nav SVG Observations)

> *Kept separate from the earlier 75-image scan above because the two scans may represent different page states.*

- **Browser / Page:** Brave `1.101.68` / Chromium `159.0.8154.113` — `https://www.flipkart.com/`
- **Image source base URL:** `https://static-assets-web.flixcart.com/apex-static/images/svgs/L1Nav/`

| Metric | Observed Count |
| --- | --- |
| Total `<img>` elements | `90` |
| Images with non-empty `alt` text | `76` |
| Missing `alt` attributes | `14` |
| Empty `alt` attributes (`alt=""`) | `0` |

| # | Image source | Size | Alt | Parent link | Nearby text |
| --- | --- | --- | --- | --- | --- |
| 1 | `all.svg` | `36×36` | Missing | Not established | For You |
| 2 | `fashion.svg` | `32×32` | Missing | `/ss-26-base-inline-at-store` | Fashion |
| 3 | `mobiles.svg` | `32×32` | Missing | `/mobile-phones-store` | Mobiles |
| 4 | `electronics.svg` | `32×32` | Missing | `/new-elec-clp-march-at-store` | Electronics |
| 5 | `beauty.svg` | `32×32` | Missing | `/bpc-bau-new-inline-at-store` | Beauty |
| 6 | `home-final.svg` | `150×150` | Missing | `/mahahome-at-store` | Home |
| 7 | `tv.svg` | `32×32` | Missing | `/tv-and-appliances-inline-ab-at-store` | Appliances |
| 8 | `toy.svg` | `32×32` | Missing | `/toysbc-new26-inline-at-store` | Toys, baby care |
| 9 | `food.svg` | `32×32` | Missing | `/fnhc-2025-new-at-store` | Food and healthcare |
| 10 | `auto-acc.svg` | `32×32` | Missing | `/aa-2025-new-at-store` | Auto accessories |
| 11 | `sport.svg` | `32×32` | Missing | `/sf-inline-2025-at-store` | Sports & fitness |
| 12 | `furniture.svg` | `32×32` | Missing | `/india-ka-furniture-studio-inlines-at-store` | Furniture |
| 13 | `books.svg` | `32×32` | Missing | `/books-at-store` | Books |
| 14 | `auto-new.svg` | `32×32` | Missing | `/twowheelers-at-store` | 2 Wheeleers |

- **Duplicate Observation (not counted as an additional unique asset):** A repeated `toy.svg` output was submitted during inspection and appeared identical to observation **#8** (`Toys, baby care`).
- **Evidence Limitations:**
  - These observations are preliminary inspection evidence; not all entries were independently reverified, and no missing metadata has been invented.
  - Icons are **not** classified as decorative solely because nearby visible text exists.
- **Screenshots / Attachments:** _None attached yet._
- **Next Steps:** Perform further manual inspection to locate the four empty-alt images (two 24×24 promotional assets and two 40×40 product images) from the earlier 75-image scan in their rendered page context, independently verify the 14 missing-alt L1Nav SVG observations from the 90-image scan, and review sample non-empty `alt` texts (such as `"Chevron"` and product images) in context before assigning pass/fail or severity.

---

## 5. Evidence Archiving Checklist

Before changing any finding from **Preliminary** or **Pending** to **Documented / Confirmed**, ensure the following items are recorded:

- [ ] Exact URL and state of the page tested (logged-out/logged-in, desktop/mobile viewport).
- [ ] Date, browser version, and assistive technology (if applicable).
- [ ] Exact affected page section/component and minimal reproducible steps.
- [ ] Screenshot or sanitized DOM snippet showing the verified behavior (including 400% zoom / 320 CSS px check for reflow issues).
- [ ] Confirmed WCAG 2.2 Success Criterion and conformance level (A / AA), ruling out listed exceptions.
- [ ] Severity rating justified by user impact.
- [ ] Actionable remediation recommendation synced between `backend/src/data/auditData.js`, `frontend/src/data/baselineFallback.js`, and this report.
