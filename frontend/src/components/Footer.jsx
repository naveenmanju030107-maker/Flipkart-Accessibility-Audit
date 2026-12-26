export default function Footer({ targetUrl }) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p className="footer-primary">
          <strong>Flipkart Accessibility Audit</strong> — Maintainable full-stack audit foundation targeting{' '}
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mono inline-link"
          >
            {targetUrl}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
        <p className="footer-note">
          Transparency notice: 71/100 is recorded as an observed initial Lighthouse Accessibility score. A live axe DevTools 4.142.1 (axe-core 4.14.1) scan on 2026-12-26 reported 32 aggregate automated issues (15 Critical, 16 Serious, 1 Moderate, 0 Minor, 0 Guided, 0 Manual) as preliminary evidence only; detailed issue names and selectors were unavailable behind a premium upgrade prompt, so none are invented or recorded as an F-006 finding. For F-001 (2026-12-26), three separate observations are recorded: (1) earlier 202px viewport measurement (104px horizontal overflow), (2) earlier 320 × 640 CSS px measurement (39px horizontal overflow), and (3) latest 400% browser zoom follow-up at a 320 × 640 CSS px viewport (documentElement.scrollWidth = 320, clientWidth = 320, 0px horizontal overflow); F-001 remains preliminary because the exact overflowing element/root cause and WCAG 1.4.10 applicability still need review. F-002 (keyboard) and F-003 (Windows Narrator) passed manual testing limited to the tested flows only (no issue observed, not covering the entire Flipkart website). F-004 (color contrast) records two sample measurements from 2026-12-26 (Login link: 4.33:1, below the 4.5:1 AA normal-text threshold; second element: 12.63:1, meets the 3:1 AA large-text threshold, text identity and background color not captured) plus a provisional Search input observation (#3D3D3D on visually observed #FFFFFF, ~11.1:1 provisional, computed background not captured) and remains pending for broader verification without claiming the entire Flipkart website fails WCAG. F-005 (image alt text) keeps two separate 2026-12-26 scans distinct: earlier 75-image scan (71 with alt, 0 missing, 4 empty — two 24×24 promotional assets and two 40×40 product images, not matched to page context) and newer 90-image scan (76 non-empty alt, 14 missing-alt L1Nav SVGs, 0 empty alt; repeated toy.svg logged as a duplicate); remains pending verification without classifying icons as decorative based on nearby text. Automated axe-core unit tests in this repository apply only to this dashboard UI.
        </p>
      </div>
    </footer>
  );
}
