import ScoreCard from './ScoreCard.jsx';

export default function AuditOverview({ audit, dataSource }) {
  const {
    targetUrl,
    standard,
    baselineScore,
    automatedBaselineScan,
    counts,
    evidencePolicy,
  } = audit;

  return (
    <section className="section" aria-labelledby="overview-heading">
      <div className="section-header">
        <h2 id="overview-heading" className="section-title">
          Audit Overview
        </h2>
        <p className="section-description">
          Structured baseline and evidence tracking for the public Flipkart storefront.
        </p>
      </div>

      <div className="overview-grid">
        <ScoreCard baselineScore={baselineScore} />

        <div className="card summary-card">
          <h3 className="card-title">Scope &amp; Evidence Status</h3>
          <dl className="metadata-list">
            <div className="metadata-row">
              <dt>Audited Website</dt>
              <dd>
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono inline-link"
                >
                  {targetUrl}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </dd>
            </div>

            <div className="metadata-row">
              <dt>Evaluation Benchmark</dt>
              <dd>{standard}</dd>
            </div>

            <div className="metadata-row">
              <dt>Audit Phase</dt>
              <dd>Baseline recorded — F-001 preliminary, F-002 &amp; F-003 passed manual tests (limited scope), F-004 &amp; F-005 pending verification</dd>
            </div>

            <div className="metadata-row">
              <dt>Data Source</dt>
              <dd>
                {dataSource === 'api'
                  ? 'Express API (/api/audit)'
                  : 'Local baseline snapshot (API unreachable)'}
              </dd>
            </div>
          </dl>

          <div className="kpi-grid" aria-label="Finding counts summary">
            <div className="kpi-box">
              <span className="kpi-value">{counts.total}</span>
              <span className="kpi-label">Planned Slots</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-value">{counts.preliminary ?? 0}</span>
              <span className="kpi-label">Preliminary</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-value">{counts.passed ?? 0}</span>
              <span className="kpi-label">Passed (Tested)</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-value">{counts.pending}</span>
              <span className="kpi-label">Pending Evidence</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-value">{counts.documented}</span>
              <span className="kpi-label">Confirmed Defects</span>
            </div>
          </div>

          <div className="callout-note">
            <strong className="callout-title">Evidence Integrity Policy:</strong>{' '}
            <span>{evidencePolicy}</span>
          </div>
        </div>
      </div>

      {automatedBaselineScan && (
        <div
          className="card automated-scan-card"
          aria-labelledby="automated-scan-heading"
        >
          <div className="score-card-header">
            <div>
              <h3 id="automated-scan-heading" className="card-title">
                Live Automated Scan Overview ({automatedBaselineScan.tool} /{' '}
                {automatedBaselineScan.engine})
              </h3>
              <p className="card-subtitle">
                Scanned <span className="mono">{automatedBaselineScan.targetUrl}</span> on{' '}
                {automatedBaselineScan.scanDate} · {automatedBaselineScan.browser}
              </p>
            </div>
            <span className="status-badge badge-preliminary">
              Preliminary Aggregate Evidence
            </span>
          </div>

          <div
            className="scan-metrics-grid"
            aria-label="axe DevTools aggregate issue counts"
          >
            <div className="kpi-box">
              <span className="kpi-value">
                {automatedBaselineScan.counts.totalAutomatedIssues}
              </span>
              <span className="kpi-label">Total Automated</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-value">{automatedBaselineScan.counts.critical}</span>
              <span className="kpi-label">Critical</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-value">{automatedBaselineScan.counts.serious}</span>
              <span className="kpi-label">Serious</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-value">{automatedBaselineScan.counts.moderate}</span>
              <span className="kpi-label">Moderate</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-value">{automatedBaselineScan.counts.minor}</span>
              <span className="kpi-label">Minor</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-value">
                {automatedBaselineScan.counts.guidedIssues}
              </span>
              <span className="kpi-label">Guided</span>
            </div>
            <div className="kpi-box">
              <span className="kpi-value">
                {automatedBaselineScan.counts.manualIssues}
              </span>
              <span className="kpi-label">Manual</span>
            </div>
          </div>

          <div className="preliminary-callout">
            <p className="evidence-meta">
              <strong>Important Limitations:</strong>
            </p>
            <ul className="observation-list">
              {automatedBaselineScan.limitations.map((note, index) => (
                <li key={`scan-limit-${index}`}>{note}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
