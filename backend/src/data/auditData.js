/**
 * Audit record for the Flipkart Accessibility Audit project.
 *
 * IMPORTANT:
 * - Only verified initial input and explicitly reported manual observations
 *   are recorded here.
 * - F-001 records manual horizontal overflow / reflow test measurements as a
 *   PRELIMINARY observation only (not a confirmed WCAG violation). Severity,
 *   screenshots, and exact overflowing element remain pending identification
 *   and exception review under candidate WCAG 2.2 SC 1.4.10.
 * - F-002 records passed manual keyboard testing limited to the tested
 *   homepage and login flow (no WCAG failure or defect recorded).
 * - F-003 records passed manual Windows Narrator screen-reader testing limited
 *   to the tested flows (no WCAG failure or defect recorded).
 * - F-004 records completed manual visual readability checks, two manual
 *   contrast measurements from 2026-12-26 (Login link: 4.33:1, below 4.5:1 AA
 *   normal-text threshold; second element: 12.63:1, meets 3:1 AA large-text
 *   threshold, text identity/background not captured), and a provisional
 *   Search input contrast observation (#3D3D3D on visually observed #FFFFFF,
 *   ~11.1:1 provisional — computed background not captured). Kept "pending"
 *   for broader verification — does not mark F-004 passed/failed or claim the
 *   entire website fails WCAG.
 * - F-005 records manual image alternative-text observations (75 images, 71
 *   with alt text, 0 missing, 4 empty alt="") under candidate WCAG 2.2 SC
 *   1.1.1, but remains in "pending" status until the 4 empty-alt images are
 *   manually verified and meaningful image alt text is reviewed. Do not
 *   populate findings with fabricated or assumed defects.
 */

export const auditMetadata = {
  projectName: 'Flipkart Accessibility Audit',
  targetUrl: 'https://www.flipkart.com/',
  standard: 'WCAG 2.2 Level AA (planned evaluation benchmark)',
  status: 'in_progress',
  baselineScore: {
    tool: 'Google Lighthouse',
    category: 'Accessibility',
    score: 71,
    maxScore: 100,
    rating: 'Needs Improvement',
    resultType: 'Observed initial result',
    isInitialObservedResult: true,
    notes:
      'Recorded as the initial observed Lighthouse Accessibility score. Full Lighthouse JSON report, viewport/throttling configuration, and capture timestamp should be attached when evidence is archived.',
  },
  automatedBaselineScan: {
    tool: 'axe DevTools 4.142.1',
    engine: 'axe-core 4.14.1',
    scanDate: '2026-12-26',
    browser: 'Brave 1.101.68 (Chromium 159.0.8154.113)',
    targetUrl: 'https://www.flipkart.com/',
    resultType: 'Automated preliminary evidence (aggregate overview only)',
    isPreliminary: true,
    counts: {
      totalAutomatedIssues: 32,
      critical: 15,
      serious: 16,
      moderate: 1,
      minor: 0,
      guidedIssues: 0,
      manualIssues: 0,
    },
    limitations: [
      'The free axe DevTools extension overview displayed aggregate counts only.',
      'Detailed issue names, affected selectors, and element-level evidence were unavailable because the detailed breakdown prompted for a premium upgrade.',
      'These 32 automated issues are recorded strictly as preliminary aggregate evidence — NOT classified as 32 confirmed WCAG failures and NOT recorded as an F-006 finding.',
    ],
  },
  evidencePolicy:
    'No accessibility defects are confirmed until reproducible evidence (screenshots, DOM snippets, tool output, or assistive-technology verification) is collected. Preliminary observations are tracked separately from confirmed findings.',
  plannedMethods: [
    { id: 'lighthouse', name: 'Lighthouse baseline audit', status: 'initial_recorded' },
    { id: 'axe-core', name: 'Automated axe-core ruleset scan (axe DevTools overview only)', status: 'overview_recorded' },
    { id: 'keyboard', name: 'Keyboard-only navigation & focus review (homepage & login flow)', status: 'limited_passed' },
    { id: 'screen-reader', name: 'Screen reader announcement review (Windows Narrator, tested flows)', status: 'limited_passed' },
    { id: 'contrast-zoom', name: 'Color contrast, zoom & reflow verification', status: 'in_progress' },
  ],
};

export const auditFindings = [
  {
    id: 'F-001',
    slotNumber: 1,
    title: 'Potential Content Reflow / Horizontal Overflow Concern (Preliminary)',
    status: 'preliminary',
    severity: null,
    wcagCriterion: '1.4.10 Reflow (candidate — not yet confirmed)',
    wcagLevel: 'AA',
    category: 'Zoom & Reflow',
    affectedPage:
      'https://www.flipkart.com/ (exact overflowing element/section pending identification)',
    summary:
      'Manually observed horizontal overflow / reflow concern under candidate WCAG 2.2 SC 1.4.10. At a 320 × 640 CSS px viewport (Brave 1.101.68, 2026-12-26), scrollWidth measured 359 px (39 px overflow) and initially required horizontal swiping to view content on the right; a later follow-up check appeared visually normal with no obvious horizontal movement. The 39 px overflow measurement remains recorded, and status remains preliminary with the exact overflowing element and root cause unconfirmed.',
    observedEvidence: {
      type: 'manual_measurement',
      recordedDate: '2026-12-26',
      browser: 'Brave 1.101.68 (Chromium 159.0.8154.113)',
      viewportMeasurements: [
        {
          testCase: '400% browser zoom',
          windowWidth: 202,
          height: null,
          clientWidth: 202,
          scrollWidth: 306,
          overflowPx: 104,
          notes:
            'Tester did not notice visible clipping or a horizontal scrollbar. Note: window width (202 CSS px) is narrower than the 320 CSS px WCAG 1.4.10 benchmark width.',
        },
        {
          testCase: '320 × 640 CSS viewport',
          windowWidth: 320,
          height: 640,
          clientWidth: 320,
          scrollWidth: 359,
          overflowPx: 39,
          notes:
            'Initial check noted content was visible but required swiping horizontally to view content on the right. Follow-up inspection observed the page appeared visually normal with no obvious horizontal movement noticed.',
        },
        {
          testCase: '400% zoom follow-up (320 × 640 CSS px)',
          windowWidth: 320,
          height: 640,
          clientWidth: 320,
          scrollWidth: 320,
          overflowPx: 0,
          notes:
            'No document-level horizontal overflow was observed during this specific follow-up check (2026-12-26, Brave 1.101.68 / Chromium 159.0.8154.113). Earlier 39px overflow measurement is preserved separately as historical evidence.',
        },
      ],
      candidateElements: [
        {
          description: 'Delivery-location section displaying "600001 / Select delivery location"',
          className: 'OmE16y',
          widthPx: 255,
          rightPx: 359,
          visualObservation:
            'Visually confirmed not visibly clipped; page appeared visually normal and no obvious horizontal movement was noticed. A subsequent parent-chain inspection reported .OmE16y and five ancestors all at width 320px and right edge 320px with overflowX: visible.',
          isConfirmedCause: false,
        },
        {
          description: 'Additional candidate element reported in initial 320px scan',
          className: 'CTTtEa',
          widthPx: null,
          rightPx: 359,
          visualObservation:
            'Returned in the initial candidate scan at right edge 359px; not yet inspected for root cause.',
          isConfirmedCause: false,
        },
      ],
      followUpInvestigation: {
        recordedDate: '2026-12-26',
        browser: 'Brave 1.101.68 (Chromium 159.0.8154.113)',
        viewport: '320px CSS viewport (Flipkart homepage)',
        windowInnerWidth: 320,
        clientWidth: 320,
        scrollWidth: 359,
        bodyScrollWidth: 359,
        overflowPx: 39,
        findings: [
          'Initial candidate scan returned several elements with right edge 359px, including .OmE16y and .CTTtEa.',
          'Subsequent parent-chain inspection of .OmE16y reported its element and five ancestors all at width 320px and right edge 320px, with overflowX: visible.',
          'Nested .OmE16y / body scrollWidth inspection (2026-12-26, Brave 1.101.68 / Chromium 159.0.8154.113, 320px viewport): document clientWidth 320px, document scrollWidth 359px (39px horizontal overflow), and body scrollWidth 359px.',
          'A nested .OmE16y element was observed at left 104px, right 359px, width 255px inside a parent container measuring 320px wide.',
          'The nested element\'s exact relationship to the document overflow and root cause are not yet conclusively established; observations remain inconsistent and need further investigation.',
          'Manual follow-up visual observation (2026-12-26, 320 × 640 CSS px viewport in Brave): page displayed normally; banner carousel could be swiped horizontally to view the next slide; other page content did not visibly require horizontal swiping. Visual observation only — no new scrollWidth measurement or screenshot was captured, and the carousel interaction is not classified as a page-level accessibility failure.',
          'Separate follow-up measurement (2026-12-26, Brave 1.101.68 / Chromium 159.0.8154.113, 400% zoom, 320 × 640 CSS px): documentElement.clientWidth 320, clientHeight 640, scrollWidth 320, calculated horizontal overflow 0px. Interpretation: no document-level horizontal overflow was observed during this specific follow-up check. Earlier 39px overflow measurement is preserved separately and not assumed invalid.',
        ],
      },
      candidateElementNote:
        'Candidate elements only (.OmE16y, .CTTtEa) — NOT identified as the confirmed cause of overflow or a confirmed WCAG 1.4.10 failure.',
    },
    preliminaryObservation: {
      source: 'Manual browser testing',
      reportedUrl: 'https://www.flipkart.com/',
      normalZoomBehavior: 'Page appeared normal at 100% zoom.',
      zoomedBehavior:
        'An earlier check reported some right-side content appearing cut off at 200% zoom. Three separate 2026-12-26 measurements were subsequently recorded: (1) 104px horizontal overflow at a 202px viewport width; (2) 39px horizontal overflow at a 320 × 640 CSS px viewport; and (3) a latest 400% browser zoom follow-up at a 320 × 640 CSS px viewport with documentElement.scrollWidth = 320, clientWidth = 320, and 0px horizontal overflow. These observations remain separate. F-001 is preliminary pending identification of the exact overflowing element/root cause and review of WCAG 1.4.10 applicability.',
      verificationAttempt:
        'Manual viewport measurements recorded in Brave 1.101.68 (Chromium 159.0.8154.113) on 2026-12-26. Still pending identification of the exact overflowing DOM element/section and verification of whether any WCAG 1.4.10 two-dimensional layout exception applies.',
    },
    reproductionSteps: [
      'Open https://www.flipkart.com/ in Brave 1.101.68 (Chromium 159.0.8154.113) at normal zoom (100%) and observe that layout appears normal.',
      'Zoom browser to 400% (recorded window/clientWidth: 202 CSS px) and measure scrollWidth (observed: 306 px, overflowPx: 104; no visible clipping or horizontal scrollbar noticed).',
      'Open Responsive viewport mode at 320 × 640 CSS px (clientWidth: 320 px) and measure scrollWidth (observed: 359 px, overflowPx: 39); swipe horizontally to view content extending to the right.',
      'Pending verification: inspect the DOM to identify the exact overflowing element/section, verify whether any WCAG 1.4.10 exception applies (e.g., data table, map, diagram, video, game, or toolbar), attach screenshot evidence, and assess severity.',
    ],
    recommendedFix:
      'Pending element identification and exception review. Once the exact overflowing element is identified (and confirmed not exempt under WCAG 1.4.10), update its responsive sizing/wrapping so scrollWidth matches clientWidth (320 CSS px) without horizontal swiping.',
    verificationStatus: 'pending_element_identification',
    evidenceAttachments: [],
  },
  {
    id: 'F-002',
    slotNumber: 2,
    title: 'Keyboard Navigation & Focus Check (Homepage & Login Flow — Passed)',
    status: 'passed',
    severity: null,
    wcagCriterion: null,
    wcagLevel: null,
    category: 'Keyboard Accessibility',
    affectedPage:
      'https://www.flipkart.com/ homepage and login flow only (does not cover the entire website)',
    summary:
      'Passed manual keyboard test — no issue observed in the tested homepage and login flow (Brave 1.101.68, 2026-12-26). Tab focus was visible, focus order was normal, search and login flows worked with keyboard, Shift + Tab moved backward, and all available controls on the tested login page were keyboard reachable. Limited to the tested flows only, not the entire Flipkart website.',
    observedEvidence: {
      type: 'manual_keyboard_test',
      recordedDate: '2026-12-26',
      browser: 'Brave 1.101.68 (Chromium 159.0.8154.113)',
      scope:
        'Tested homepage (https://www.flipkart.com/) and login flow only — not the entire Flipkart website.',
      outcome: 'Passed manual test — no issue observed in the tested flows.',
      checks: [
        'Visible keyboard focus indicator observed when pressing Tab.',
        'Focus order moved normally through the tested page.',
        'Search box was reachable and usable with keyboard typing and Enter.',
        'Login control was reachable and Enter opened the separate login page.',
        'Login input received keyboard focus.',
        'Shift + Tab moved focus backward correctly.',
        'All available controls on the tested login page were confirmed reachable by keyboard.',
      ],
    },
    preliminaryObservation: null,
    reproductionSteps: [
      'Open https://www.flipkart.com/ in Brave 1.101.68 (Chromium 159.0.8154.113).',
      'Press Tab to step forward through homepage controls and verify visible focus indicator and normal focus order.',
      'Focus the search box, type a query, and press Enter to confirm keyboard usability.',
      'Tab to the login control and press Enter to open the separate login page; confirm the login input receives focus.',
      'Press Shift + Tab to confirm focus moves backward properly and verify all available controls on the login page are reachable by keyboard.',
    ],
    recommendedFix:
      'No remediation required for the tested homepage and login flow (no issue observed). Expand testing to remaining site flows (search results, product details, cart, checkout, modals) to evaluate full-site keyboard accessibility.',
    verificationStatus: 'manual_test_passed_limited_scope',
    evidenceAttachments: [],
  },
  {
    id: 'F-003',
    slotNumber: 3,
    title: 'Screen Reader Announcement Check (Windows Narrator — Passed, Tested Flows)',
    status: 'passed',
    severity: null,
    wcagCriterion: null,
    wcagLevel: null,
    category: 'Screen Reader Compatibility',
    affectedPage:
      'Tested Flipkart homepage, product content, and login page mobile number input only (does not cover the entire website)',
    summary:
      'Passed manual Windows Narrator test — no issue observed in the tested flows (Brave 1.101.68, 2026-12-26). Page content, Search, Login, Cart, product name, product price, and login mobile number input label were announced. Limited to the tested flows only — does not claim the entire Flipkart website is screen-reader accessible.',
    observedEvidence: {
      type: 'manual_screen_reader_test',
      recordedDate: '2026-12-26',
      browser: 'Brave 1.101.68 (Chromium 159.0.8154.113)',
      assistiveTechnology: 'Windows Narrator',
      scope:
        'Tested homepage controls, sample product name/price announcements, and login page mobile number input only — does not claim the entire Flipkart website is screen-reader accessible.',
      outcome: 'Passed manual screen-reader test — no issue observed in the tested flows.',
      checks: [
        'Flipkart page content was announced by Windows Narrator.',
        'Search control was announced as "Search".',
        'Login control was announced as "Link, Login".',
        'Cart control was announced as "Link, Cart, Cart".',
        'Product name was announced.',
        'Product name and price were announced.',
        'Login page mobile number input was announced with its label.',
      ],
    },
    preliminaryObservation: null,
    reproductionSteps: [
      'Enable Windows Narrator and open https://www.flipkart.com/ in Brave 1.101.68 (Chromium 159.0.8154.113).',
      'Navigate through the homepage and listen for page content, Search, Login, and Cart control announcements.',
      'Navigate to product content and verify product name and price announcements.',
      'Open the login page and focus the mobile number input to verify its label is announced.',
    ],
    recommendedFix:
      'No remediation required for the tested flows (no defect recorded). Expand Windows Narrator (and additional screen reader) testing to remaining site flows (filters, search results, cart updates, checkout, error messages, and modals) before making full-site claims.',
    verificationStatus: 'manual_test_passed_limited_scope',
    evidenceAttachments: [],
  },
  {
    id: 'F-004',
    slotNumber: 4,
    title: 'Color Contrast Review (Sample Measurements & Provisional Observation — Pending)',
    status: 'pending',
    severity: null,
    wcagCriterion: '1.4.3 Contrast (Minimum) (candidate — broader verification pending)',
    wcagLevel: 'AA',
    category: 'Color & Contrast',
    affectedPage:
      'https://www.flipkart.com/ homepage (search input, header/Login link, sample product text) and login page (input, placeholder, button text)',
    summary:
      'Two manual contrast measurements and one provisional observation recorded: Login link (#2874F0 on #FFFFFF, 16px) measured 4.33:1 (below the 4.5:1 WCAG 1.4.3 AA normal-text threshold); second text element (#333333, 24px Extra Bold; text identity and background not captured) measured 12.63:1 (meets 3:1 AA large-text threshold); Flipkart Search input (rgb(61, 61, 61) / #3D3D3D on visually confirmed white #FFFFFF; computed background not captured) calculated at approximately 11.1:1 (provisional). Kept pending for broader verification — not marked passed or failed.',
    observedEvidence: {
      type: 'manual_visual_check',
      recordedDate: '2026-12-26',
      statusNote:
        'Sample manual contrast measurements and one provisional Search input observation recorded alongside qualitative readability checks. Login link (4.33:1) is below the 4.5:1 AA normal-text threshold; the second element (12.63:1) meets the 3:1 AA large-text threshold (text identity and background not captured); Search input background (#FFFFFF) and calculated contrast ratio (~11.1:1) are provisional because the computed background value was not captured. Kept pending — not marked passed or failed, and does not claim the entire Flipkart website fails WCAG.',
      checks: [
        'Search text appeared readable.',
        'Header text (Login, Cart, Become a Seller, More) appeared readable.',
        'Product names, prices, and discounts appeared readable.',
        'Login page input, placeholder, and button text appeared readable.',
      ],
      contrastMeasurements: [
        {
          element: 'Login link',
          foreground: '#2874F0',
          background: '#FFFFFF',
          fontSize: '16px',
          fontWeight: null,
          contrastRatio: '4.33:1',
          threshold: '4.5:1 (WCAG 1.4.3 normal text)',
          result: 'Below the AA threshold',
          notes: 'Measured manually on 2026-12-26.',
        },
        {
          element: 'Second selected text element',
          foreground: '#333333',
          background: null,
          fontSize: '24px',
          fontWeight: 'Extra Bold',
          contrastRatio: '12.63:1',
          threshold: '3:1 (WCAG 1.4.3 large text)',
          result: 'Meets the large-text AA threshold',
          notes: 'Exact text identity and background color were not captured.',
        },
        {
          element: 'Flipkart Search input (provisional)',
          foreground: 'rgb(61, 61, 61) (#3D3D3D)',
          background: '#FFFFFF (provisional — visually confirmed white)',
          fontSize: null,
          fontWeight: null,
          contrastRatio: '~11.1:1 (provisional)',
          threshold: '4.5:1 (WCAG 1.4.3 normal text)',
          result: 'Provisional — preliminary evidence only',
          notes:
            'Background (#FFFFFF) was visually confirmed by manual observation; computed background color was not captured, so both the background and ~11.1:1 contrast ratio are provisional.',
        },
      ],
    },
    preliminaryObservation: null,
    reproductionSteps: [
      'Open https://www.flipkart.com/ and visually review search text, header links (Login, Cart, Become a Seller, More), product names, prices, and discounts.',
      'Open the login page and visually review input, placeholder, and button text.',
      'Inspect the Login link (16px) in DevTools and record foreground (#2874F0), background (#FFFFFF), and contrast ratio (4.33:1 — below the 4.5:1 WCAG 1.4.3 AA normal-text threshold).',
      'Inspect the second selected text element (24px, Extra Bold, foreground #333333) and record contrast ratio (12.63:1 — meets the 3:1 AA large-text threshold; exact text identity and background color were not captured).',
      'Inspect the Flipkart Search input text color (rgb(61, 61, 61) / #3D3D3D) against the visually observed white (#FFFFFF) background; record the calculated ~11.1:1 ratio as provisional pending capture of the computed background color.',
      'Pending broader verification: capture computed background colors where missing and measure additional key text elements across homepage, search, product detail, and login flows before making any site-wide determination.',
    ],
    recommendedFix:
      'For the Login link (#2874F0 on #FFFFFF, 16px, 4.33:1), consider darkening the text color slightly to reach at least 4.5:1 if confirmed as normal text during broader review. Capture the computed background color for the Search input and continue measuring additional text elements across Flipkart before assigning site-wide severity or status.',
    verificationStatus: 'pending_contrast_measurement',
    evidenceAttachments: [],
  },
  {
    id: 'F-005',
    slotNumber: 5,
    title: 'Image Alternative Text Review (Pending Empty-Alt Verification)',
    status: 'pending',
    severity: null,
    wcagCriterion: '1.1.1 Non-text Content (candidate — not yet confirmed)',
    wcagLevel: 'A',
    category: 'Images & Alt Text',
    affectedPage: 'https://www.flipkart.com/ — <img> elements observed during manual inspection',
    summary:
      'Two separate manual image alt-text scans recorded on 2026-12-26 (Brave 1.101.68 / Chromium 159.0.8154.113), kept distinct because they may reflect different page states: (1) earlier 75-image scan (71 with alt text, 0 missing, 4 empty alt="" — two 24×24 promotional assets and two 40×40 product images, not matched to page context), and (2) separate newer 90-image scan (76 non-empty alt, 14 missing alt L1Nav SVG observations, 0 empty alt; repeated toy.svg output logged as a duplicate). Remains pending verification without classifying icons as decorative based on nearby text.',
    observedEvidence: {
      type: 'manual_image_alt_check',
      recordedDate: '2026-12-26',
      browser: 'Brave 1.101.68 (Chromium 159.0.8154.113)',
      statusNote:
        'Preliminary/pending — NOT marked as passed and NOT classified as a confirmed accessibility failure. Earlier 75-image scan (4 empty-alt) and separate newer 90-image scan (14 missing-alt) are kept distinct because they may represent different page states. Icons are not classified as decorative solely because nearby visible text exists.',
      metrics: {
        totalImages: 75,
        imagesWithAltText: 71,
        missingAltAttributes: 0,
        emptyAltAttributes: 4,
      },
      sampleAltValues: ['Flipkart', 'Chevron'],
      emptyAltInspection: [
        '4 empty-alt (alt="") images were inspected.',
        'Two images are 24×24 promotional assets.',
        'Two images are 40×40 product images.',
        'Limitation: the four empty-alt images could not be visually identified or reliably matched to their page context during manual inspection.',
        'Their exact purpose and whether they are decorative or meaningful have NOT been confirmed.',
      ],
      additionalMissingAltScan: {
        scanLabel: 'Separate newer 90-image scan (missing-alt L1Nav SVG observations)',
        recordedDate: '2026-12-26',
        browser: 'Brave 1.101.68 (Chromium 159.0.8154.113)',
        pageUrl: 'https://www.flipkart.com/',
        imageSourceBaseUrl:
          'https://static-assets-web.flixcart.com/apex-static/images/svgs/L1Nav/',
        metrics: {
          totalImages: 90,
          imagesWithAltText: 76,
          missingAltAttributes: 14,
          emptyAltAttributes: 0,
        },
        observations: [
          {
            number: 1,
            source: 'all.svg',
            size: '36×36',
            altStatus: 'Missing',
            parentLink: 'Not established',
            nearbyText: 'For You',
          },
          {
            number: 2,
            source: 'fashion.svg',
            size: '32×32',
            altStatus: 'Missing',
            parentLink: '/ss-26-base-inline-at-store',
            nearbyText: 'Fashion',
          },
          {
            number: 3,
            source: 'mobiles.svg',
            size: '32×32',
            altStatus: 'Missing',
            parentLink: '/mobile-phones-store',
            nearbyText: 'Mobiles',
          },
          {
            number: 4,
            source: 'electronics.svg',
            size: '32×32',
            altStatus: 'Missing',
            parentLink: '/new-elec-clp-march-at-store',
            nearbyText: 'Electronics',
          },
          {
            number: 5,
            source: 'beauty.svg',
            size: '32×32',
            altStatus: 'Missing',
            parentLink: '/bpc-bau-new-inline-at-store',
            nearbyText: 'Beauty',
          },
          {
            number: 6,
            source: 'home-final.svg',
            size: '150×150',
            altStatus: 'Missing',
            parentLink: '/mahahome-at-store',
            nearbyText: 'Home',
          },
          {
            number: 7,
            source: 'tv.svg',
            size: '32×32',
            altStatus: 'Missing',
            parentLink: '/tv-and-appliances-inline-ab-at-store',
            nearbyText: 'Appliances',
          },
          {
            number: 8,
            source: 'toy.svg',
            size: '32×32',
            altStatus: 'Missing',
            parentLink: '/toysbc-new26-inline-at-store',
            nearbyText: 'Toys, baby care',
          },
          {
            number: 9,
            source: 'food.svg',
            size: '32×32',
            altStatus: 'Missing',
            parentLink: '/fnhc-2025-new-at-store',
            nearbyText: 'Food and healthcare',
          },
          {
            number: 10,
            source: 'auto-acc.svg',
            size: '32×32',
            altStatus: 'Missing',
            parentLink: '/aa-2025-new-at-store',
            nearbyText: 'Auto accessories',
          },
          {
            number: 11,
            source: 'sport.svg',
            size: '32×32',
            altStatus: 'Missing',
            parentLink: '/sf-inline-2025-at-store',
            nearbyText: 'Sports & fitness',
          },
          {
            number: 12,
            source: 'furniture.svg',
            size: '32×32',
            altStatus: 'Missing',
            parentLink: '/india-ka-furniture-studio-inlines-at-store',
            nearbyText: 'Furniture',
          },
          {
            number: 13,
            source: 'books.svg',
            size: '32×32',
            altStatus: 'Missing',
            parentLink: '/books-at-store',
            nearbyText: 'Books',
          },
          {
            number: 14,
            source: 'auto-new.svg',
            size: '32×32',
            altStatus: 'Missing',
            parentLink: '/twowheelers-at-store',
            nearbyText: '2 Wheeleers',
          },
        ],
        duplicateObservations: [
          {
            source: 'toy.svg',
            matchesObservationNumber: 8,
            note: 'A repeated toy.svg output was submitted during inspection and appeared identical to the earlier Toys observation (#8). Recorded separately as a duplicate — not counted as a confirmed additional unique image.',
          },
        ],
        limitations: [
          'Kept separate from the earlier 75-image scan (4 empty-alt) because the two scans may represent different page states.',
          'Observations are preliminary inspection evidence; not all entries were independently reverified, and no missing metadata has been invented.',
          'Do not classify these icons as decorative solely because nearby visible text exists.',
        ],
      },
    },
    preliminaryObservation: null,
    reproductionSteps: [
      'Open https://www.flipkart.com/ in Brave 1.101.68 (Chromium 159.0.8154.113) at normal (100%) zoom.',
      'Earlier 75-image scan: inspect <img> elements (75 total, 71 with alt text, 0 missing alt, 4 empty alt="" — two 24×24 promotional assets and two 40×40 product images; could not be visually identified or reliably matched to page context).',
      'Separate newer 90-image scan: inspect <img> elements (90 total, 76 non-empty alt, 14 missing alt L1Nav SVGs, 0 empty alt). Note repeated toy.svg output as a duplicate of observation #8 rather than an extra unique asset.',
      'Pending verification: match the 4 empty-alt images from the earlier scan to their rendered page context, independently verify the 14 missing-alt SVG observations (including whether each link/icon needs alt="" or descriptive alt text without assuming decorative status from nearby text), and review non-empty alt text before assigning pass/fail or severity.',
    ],
    recommendedFix:
      'Further manual inspection recommended for both scans: locate the 4 empty-alt images from the earlier 75-image scan in page context, and independently review the 14 missing-alt L1Nav SVG elements from the 90-image scan (without assuming icons are decorative solely due to nearby text). Do not classify as confirmed defects or claim WCAG compliance until verified.',
    verificationStatus: 'pending_empty_alt_purpose_review',
    evidenceAttachments: [],
  },
];

export const getAuditSummaryCounts = (findings = auditFindings) => {
  const total = findings.length;
  const preliminary = findings.filter((item) => item.status === 'preliminary').length;
  const passed = findings.filter((item) => item.status === 'passed').length;
  const pending = findings.filter((item) => item.status === 'pending').length;
  const documented = findings.filter((item) => item.status === 'documented').length;

  return { total, preliminary, passed, pending, documented };
};
