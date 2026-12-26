import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../frontend/src/App.jsx';
import { baselineAuditFallback } from '../../frontend/src/data/baselineFallback.js';
import { runAxeAudit } from './axeHelper.js';

describe('Flipkart Accessibility Audit Dashboard', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => baselineAuditFallback,
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('has zero detectable axe-core accessibility violations', async () => {
    const { container } = render(<App />);
    await screen.findByText('API Connected');

    const results = await runAxeAudit(container);
    expect(results.violations).toEqual([]);
  });

  it('renders semantic landmarks, skip link, and target website URL', async () => {
    render(<App />);
    await screen.findByText('API Connected');

    expect(screen.getByRole('link', { name: /skip to main content/i })).toHaveAttribute(
      'href',
      '#main-content'
    );
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: /flipkart accessibility audit/i })
    ).toBeInTheDocument();

    const targetLinks = screen.getAllByRole('link', { name: /https:\/\/www\.flipkart\.com\//i });
    expect(targetLinks.length).toBeGreaterThanOrEqual(1);
    expect(targetLinks[0]).toHaveAttribute('href', 'https://www.flipkart.com/');
  });

  it('displays Lighthouse score 71/100 as an initial observed result', async () => {
    render(<App />);
    await screen.findByText('API Connected');

    expect(
      screen.getByRole('img', {
        name: /lighthouse accessibility score: 71 out of 100.*initial observed result/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/observed initial result/i)).toBeInTheDocument();
  });

  it('displays F-001 preliminary, F-002 & F-003 passed (limited scope), F-004 & F-005 pending, and supports accessible filtering', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('API Connected');

    const findingsList = screen.getByRole('list', { name: /audit findings list/i });
    expect(within(findingsList).getAllByRole('article')).toHaveLength(5);
    expect(within(findingsList).getAllByText('Preliminary Observation')).toHaveLength(1);
    expect(within(findingsList).getAllByText('Passed (Limited Scope)')).toHaveLength(2);
    expect(within(findingsList).getAllByText('Pending Evidence')).toHaveLength(2);
    expect(within(findingsList).getByText(/1\.4\.10 Reflow/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /preliminary/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^passed\s*2$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /pending evidence/i })).toBeInTheDocument();

    const preliminaryFilter = screen.getByRole('button', { name: /preliminary/i });
    await user.click(preliminaryFilter);
    expect(preliminaryFilter).toHaveAttribute('aria-pressed', 'true');
    const filteredList = screen.getByRole('list', { name: /audit findings list/i });
    expect(within(filteredList).getAllByRole('article')).toHaveLength(1);

    // Expand F-001 details and verify actual manual viewport measurements render accessibly
    const f001Toggle = within(filteredList).getByText(
      /view observation & measurement details for f-001/i
    );
    await user.click(f001Toggle);
    expect(within(filteredList).getAllByText(/Brave 1\.101\.68/i).length).toBeGreaterThanOrEqual(1);
    expect(within(filteredList).getAllByText(/2026-12-26/).length).toBeGreaterThanOrEqual(1);

    const evidenceTable = within(filteredList).getByRole('table', {
      name: /manual viewport overflow measurements/i,
    });
    expect(within(evidenceTable).getAllByText('202')).toHaveLength(2);
    expect(within(evidenceTable).getByText('306')).toBeInTheDocument();
    expect(within(evidenceTable).getByText('104')).toBeInTheDocument();
    expect(within(evidenceTable).getAllByText('320 × 640')).toHaveLength(2);
    expect(within(evidenceTable).getByText('359')).toBeInTheDocument();
    expect(within(evidenceTable).getByText('39')).toBeInTheDocument();
    expect(within(evidenceTable).getByText('0')).toBeInTheDocument();
    expect(
      within(filteredList).getByText(/600001 \/ Select delivery location/i)
    ).toBeInTheDocument();
    expect(within(filteredList).getByText('OmE16y')).toBeInTheDocument();
    expect(within(filteredList).getByText('CTTtEa')).toBeInTheDocument();
    expect(within(filteredList).getAllByText(/255px/i).length).toBeGreaterThanOrEqual(2);
    expect(within(filteredList).getAllByText(/359px/i).length).toBeGreaterThanOrEqual(2);
    expect(
      within(filteredList).getAllByText(/five ancestors all at width 320px/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(within(filteredList).getByText(/body scrollWidth 359px/i)).toBeInTheDocument();
    expect(
      within(filteredList).getByText(/left 104px, right 359px, width 255px/i)
    ).toBeInTheDocument();
    expect(
      within(filteredList).getByText(/not yet conclusively established/i)
    ).toBeInTheDocument();
    expect(
      within(filteredList).getByText(/banner carousel could be swiped horizontally/i)
    ).toBeInTheDocument();
    expect(within(filteredList).getByText(/observations remain inconsistent/i)).toBeInTheDocument();
    expect(
      within(filteredList).getByText(/NOT identified as the confirmed cause/i)
    ).toBeInTheDocument();

    const expandedAxe = await runAxeAudit(filteredList);
    expect(expandedAxe.violations).toEqual([]);

    // Filter to Passed and expand F-002 (keyboard) and F-003 (Windows Narrator) results
    const passedFilter = screen.getByRole('button', { name: /^passed\s*2$/i });
    await user.click(passedFilter);
    expect(passedFilter).toHaveAttribute('aria-pressed', 'true');
    const passedList = screen.getByRole('list', { name: /audit findings list/i });
    expect(within(passedList).getAllByRole('article')).toHaveLength(2);
    await user.click(
      within(passedList).getByText(/view manual keyboard test results for f-002/i)
    );
    expect(
      within(passedList).getByText(/Shift \+ Tab moved focus backward correctly/i)
    ).toBeInTheDocument();
    await user.click(
      within(passedList).getByText(/view manual screen-reader test results for f-003/i)
    );
    expect(within(passedList).getAllByText(/Windows Narrator/i).length).toBeGreaterThanOrEqual(1);
    expect(within(passedList).getByText(/"Link, Cart, Cart"/)).toBeInTheDocument();
    expect(
      within(passedList).getByText(/mobile number input was announced with its label/i)
    ).toBeInTheDocument();
    expect(
      within(passedList).getAllByText(/entire Flipkart website/i).length
    ).toBeGreaterThanOrEqual(2);
    const passedAxe = await runAxeAudit(passedList);
    expect(passedAxe.violations).toEqual([]);

    // Filter to Pending Evidence and verify F-004 visual check notes remain pending (not passed)
    const pendingFilter = screen.getByRole('button', { name: /pending evidence/i });
    await user.click(pendingFilter);
    expect(pendingFilter).toHaveAttribute('aria-pressed', 'true');
    const pendingList = screen.getByRole('list', { name: /audit findings list/i });
    expect(within(pendingList).getAllByRole('article')).toHaveLength(2);
    await user.click(
      within(pendingList).getByText(/view visual check notes & pending measurement steps for f-004/i)
    );
    expect(
      within(pendingList).getByText(
        /Header text \(Login, Cart, Become a Seller, More\) appeared readable/i
      )
    ).toBeInTheDocument();
    const contrastTable = within(pendingList).getByRole('table', {
      name: /manual color contrast measurements recorded for sampled text elements/i,
    });
    expect(within(contrastTable).getByText('Login link')).toBeInTheDocument();
    expect(within(contrastTable).getByText('#2874F0')).toBeInTheDocument();
    expect(within(contrastTable).getByText('#FFFFFF')).toBeInTheDocument();
    expect(within(contrastTable).getByText('4.33:1')).toBeInTheDocument();
    expect(within(contrastTable).getByText('Below the AA threshold')).toBeInTheDocument();
    expect(within(contrastTable).getByText('#333333')).toBeInTheDocument();
    expect(within(contrastTable).getAllByText('Not captured')).toHaveLength(2);
    expect(within(contrastTable).getByText('12.63:1')).toBeInTheDocument();
    expect(within(contrastTable).getByText('Meets the large-text AA threshold')).toBeInTheDocument();
    expect(
      within(contrastTable).getByText('Flipkart Search input (provisional)')
    ).toBeInTheDocument();
    expect(
      within(contrastTable).getByText('rgb(61, 61, 61) (#3D3D3D)')
    ).toBeInTheDocument();
    expect(
      within(contrastTable).getByText(/#FFFFFF \(provisional/i)
    ).toBeInTheDocument();
    expect(within(contrastTable).getByText('~11.1:1 (provisional)')).toBeInTheDocument();
    await user.click(
      within(pendingList).getByText(/view image alt-text observations for f-005/i)
    );
    const altTable = within(pendingList).getByRole('table', {
      name: /manual image alternative text observation counts/i,
    });
    expect(within(altTable).getByText('75')).toBeInTheDocument();
    expect(within(altTable).getByText('71')).toBeInTheDocument();
    expect(within(altTable).getByText('0')).toBeInTheDocument();
    expect(within(altTable).getByText('4')).toBeInTheDocument();
    expect(within(pendingList).getByText(/"Flipkart", "Chevron"/)).toBeInTheDocument();
    expect(within(pendingList).getByText(/Two images are 24×24 promotional assets/i)).toBeInTheDocument();
    expect(within(pendingList).getByText(/Two images are 40×40 product images/i)).toBeInTheDocument();
    expect(
      within(pendingList).getByText(
        /Limitation: the four empty-alt images could not be visually identified or reliably matched to their page context/i
      )
    ).toBeInTheDocument();
    expect(
      within(pendingList).getByText(/decorative or meaningful have NOT been confirmed/i)
    ).toBeInTheDocument();
    const missingAltCountsTable = within(pendingList).getByRole('table', {
      name: /separate newer 90-image scan summary counts/i,
    });
    expect(within(missingAltCountsTable).getByText('90')).toBeInTheDocument();
    expect(within(missingAltCountsTable).getByText('76')).toBeInTheDocument();
    expect(within(missingAltCountsTable).getByText('14')).toBeInTheDocument();

    const missingAltTable = within(pendingList).getByRole('table', {
      name: /preliminary missing-alt svg image observations from separate 90-image scan/i,
    });
    expect(within(missingAltTable).getAllByRole('row')).toHaveLength(15); // header + 14 rows
    expect(within(missingAltTable).getByText('all.svg')).toBeInTheDocument();
    expect(within(missingAltTable).getByText('home-final.svg')).toBeInTheDocument();
    expect(within(missingAltTable).getByText('auto-new.svg')).toBeInTheDocument();
    expect(within(missingAltTable).getByText('2 Wheeleers')).toBeInTheDocument();
    expect(
      within(pendingList).getByText(/Duplicate Observation \(Not Counted as Extra Unique Asset\)/i)
    ).toBeInTheDocument();
    expect(
      within(pendingList).getByText(/not classify these icons as decorative solely because nearby visible text exists/i)
    ).toBeInTheDocument();

    const pendingAxe = await runAxeAudit(pendingList);
    expect(pendingAxe.violations).toEqual([]);

    const documentedFilter = screen.getByRole('button', { name: /documented/i });
    await user.click(documentedFilter);
    expect(documentedFilter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/no findings match this filter yet/i)).toBeInTheDocument();

    const showAllButton = screen.getByRole('button', { name: /show all finding slots/i });
    await user.click(showAllButton);
    expect(screen.getAllByRole('article')).toHaveLength(5);
  });

  it('falls back gracefully when the backend API is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network unavailable')));

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Offline Baseline')).toBeInTheDocument();
    });
    expect(screen.getByText(/running with local baseline snapshot/i)).toBeInTheDocument();
  });

  it('displays the updated transparency notice reflecting completed manual viewport testing', async () => {
    render(<App />);
    await screen.findByText('API Connected');

    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByText(/earlier 202px viewport measurement \(104px horizontal overflow\)/i)).toBeInTheDocument();
    expect(
      within(footer).getByText(/earlier 320 × 640 CSS px measurement \(39px horizontal overflow\)/i)
    ).toBeInTheDocument();
    expect(
      within(footer).getByText(/latest 400% browser zoom follow-up at a 320 × 640 CSS px viewport \(documentElement\.scrollWidth = 320, clientWidth = 320, 0px horizontal overflow\)/i)
    ).toBeInTheDocument();
    expect(within(footer).getByText(/2026-12-26/)).toBeInTheDocument();
    expect(within(footer).getByText(/exact overflowing element\/root cause and WCAG 1\.4\.10 applicability/i)).toBeInTheDocument();
    expect(footer.textContent).not.toMatch(/400% zoom \(104 px overflow\)/i);
    expect(within(footer).getByText(/F-002 \(keyboard\) and F-003 \(Windows Narrator\)/i)).toBeInTheDocument();
    expect(within(footer).getByText(/not covering the entire Flipkart website/i)).toBeInTheDocument();
    expect(
      within(footer).getByText(/provisional Search input observation \(#3D3D3D on visually observed #FFFFFF, ~11\.1:1 provisional/i)
    ).toBeInTheDocument();
    expect(
      within(footer).getByText(
        /F-005 \(image alt text\) keeps two separate 2026-12-26 scans distinct/i
      )
    ).toBeInTheDocument();
    expect(
      within(footer).getByText(/newer 90-image scan \(76 non-empty alt, 14 missing-alt L1Nav SVGs/i)
    ).toBeInTheDocument();
    expect(
      within(footer).getByText(
        /axe DevTools 4\.142\.1 \(axe-core 4\.14\.1\) scan on 2026-12-26 reported 32 aggregate automated issues/i
      )
    ).toBeInTheDocument();
    expect(
      within(footer).getByText(/apply only to this dashboard UI/i)
    ).toBeInTheDocument();
    expect(footer.textContent).not.toMatch(/awaiting 400% zoom/i);
  });

  it('displays the live axe DevTools preliminary aggregate scan overview without creating F-006', async () => {
    render(<App />);
    await screen.findByText('API Connected');

    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /Live Automated Scan Overview \(axe DevTools 4\.142\.1 \/ axe-core 4\.14\.1\)/i,
      })
    ).toBeInTheDocument();

    const scanMetrics = screen.getByLabelText(/axe DevTools aggregate issue counts/i);
    expect(within(scanMetrics).getByText('32')).toBeInTheDocument();
    expect(within(scanMetrics).getByText('15')).toBeInTheDocument();
    expect(within(scanMetrics).getByText('16')).toBeInTheDocument();
    expect(within(scanMetrics).getByText('1')).toBeInTheDocument();

    expect(
      screen.getByText(/free axe DevTools extension overview displayed aggregate counts only/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Overview Recorded (Aggregate Only)')).toBeInTheDocument();
    expect(screen.queryByText('F-006')).not.toBeInTheDocument();
  });
});
