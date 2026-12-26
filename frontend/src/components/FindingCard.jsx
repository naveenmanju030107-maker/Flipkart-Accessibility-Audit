const STATUS_BADGE_MAP = {
  preliminary: { label: 'Preliminary Observation', className: 'badge-preliminary' },
  passed: { label: 'Passed (Limited Scope)', className: 'badge-passed' },
  pending: { label: 'Pending Evidence', className: 'badge-pending' },
  documented: { label: 'Documented', className: 'badge-documented' },
};

const VERIFICATION_STATUS_LABEL = {
  not_started: 'Not started',
  needs_320px_verification: 'Needs 400% zoom / 320 CSS px verification (not a confirmed violation)',
  pending_element_identification:
    'Preliminary — pending exact overflowing element identification and WCAG 1.4.10 exception review',
  manual_test_passed_limited_scope:
    'Passed manual test — no issue observed in the tested flows only (limited scope)',
  pending_contrast_measurement:
    'Pending — two sample contrast measurements and one provisional Search input observation (~11.1:1, computed background not captured) recorded; broader verification pending',
  pending_empty_alt_verification:
    'Preliminary / Pending — 4 empty-alt images must be manually verified and meaningful alt text reviewed (not marked passed)',
  pending_empty_alt_purpose_review:
    'Pending verification — 4 empty-alt images could not be visually identified or matched to page context; further manual inspection recommended (not classified as decorative, meaningful, a failure, or passed)',
  verified: 'Verified with evidence',
};

function EvidenceContent({ evidence, hasPreliminary }) {
  if (
    evidence &&
    typeof evidence === 'object' &&
    Array.isArray(evidence.viewportMeasurements)
  ) {
    return (
      <div className="evidence-measurements">
        <p className="evidence-meta">
          <strong>Browser:</strong> {evidence.browser}
          {evidence.assistiveTechnology ? (
            <>
              {' '}
              · <strong>Assistive technology:</strong> {evidence.assistiveTechnology}
            </>
          ) : null}{' '}
          · <strong>Date:</strong> {evidence.recordedDate}
        </p>
        <div className="table-scroll">
          <table className="evidence-table">
            <caption className="sr-only">
              Manual viewport overflow measurements recorded for this preliminary finding
            </caption>
            <thead>
              <tr>
                <th scope="col">Test case</th>
                <th scope="col">Window (px)</th>
                <th scope="col">clientWidth (px)</th>
                <th scope="col">scrollWidth (px)</th>
                <th scope="col">Overflow (px)</th>
                <th scope="col">Tester observation</th>
              </tr>
            </thead>
            <tbody>
              {evidence.viewportMeasurements.map((row) => (
                <tr key={row.testCase}>
                  <th scope="row">{row.testCase}</th>
                  <td className="mono">
                    {row.height ? `${row.windowWidth} × ${row.height}` : `${row.windowWidth}`}
                  </td>
                  <td className="mono">{row.clientWidth}</td>
                  <td className="mono">{row.scrollWidth}</td>
                  <td className="mono">{row.overflowPx}</td>
                  <td>{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {Array.isArray(evidence.candidateElements) &&
          evidence.candidateElements.length > 0 && (
            <div className="preliminary-callout">
              <p className="evidence-meta">
                <strong>Candidate Elements Observed (Not Confirmed Cause):</strong>
              </p>
              <ul className="observation-list">
                {evidence.candidateElements.map((item) => (
                  <li key={item.className}>
                    {item.description} (class <code className="mono">{item.className}</code>
                    {item.widthPx !== null && item.widthPx !== undefined ? (
                      <>
                        , width <span className="mono">{item.widthPx}px</span>
                      </>
                    ) : null}
                    , right position <span className="mono">{item.rightPx}px</span>).{' '}
                    {item.visualObservation}
                  </li>
                ))}
              </ul>
              {evidence.followUpInvestigation &&
                Array.isArray(evidence.followUpInvestigation.findings) && (
                  <>
                    <p className="evidence-meta">
                      <strong>
                        Follow-up Investigation ({evidence.followUpInvestigation.recordedDate},{' '}
                        {evidence.followUpInvestigation.viewport}):
                      </strong>
                    </p>
                    <ul className="observation-list">
                      {evidence.followUpInvestigation.findings.map((note, index) => (
                        <li key={`followup-${index}`}>{note}</li>
                      ))}
                    </ul>
                  </>
                )}
              {evidence.candidateElementNote && (
                <p className="evidence-meta">{evidence.candidateElementNote}</p>
              )}
            </div>
          )}
        <p className="evidence-footnote">
          No screenshots, confirmed root-cause DOM element, or severity rating have been attached yet.
        </p>
      </div>
    );
  }

  if (evidence && typeof evidence === 'object' && Array.isArray(evidence.checks)) {
    const isVisualPending = evidence.type === 'manual_visual_check';
    return (
      <div className="evidence-measurements">
        <p className="evidence-meta">
          {evidence.browser ? (
            <>
              <strong>Browser:</strong> {evidence.browser}
              {evidence.assistiveTechnology ? (
                <>
                  {' '}
                  · <strong>Assistive technology:</strong> {evidence.assistiveTechnology}
                </>
              ) : null}{' '}
              ·{' '}
            </>
          ) : null}
          <strong>Date:</strong> {evidence.recordedDate}
        </p>
        {isVisualPending ? (
          <div className="preliminary-callout">
            <p className="evidence-meta">
              <strong>Note:</strong> {evidence.statusNote}
            </p>
          </div>
        ) : (
          <div className="passed-callout">
            <p className="evidence-meta">
              <strong>Outcome:</strong> {evidence.outcome}
            </p>
            <p className="evidence-meta">
              <strong>Scope limitation:</strong> {evidence.scope}
            </p>
          </div>
        )}
        <ul className="observation-list">
          {evidence.checks.map((check, index) => (
            <li key={`check-${index}`}>{check}</li>
          ))}
        </ul>
        {Array.isArray(evidence.contrastMeasurements) &&
          evidence.contrastMeasurements.length > 0 && (
            <div className="table-scroll">
              <table className="evidence-table">
                <caption className="sr-only">
                  Manual color contrast measurements recorded for sampled text elements
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Element</th>
                    <th scope="col">Foreground</th>
                    <th scope="col">Background</th>
                    <th scope="col">Font</th>
                    <th scope="col">Ratio</th>
                    <th scope="col">Threshold</th>
                    <th scope="col">Result</th>
                    <th scope="col">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {evidence.contrastMeasurements.map((row) => (
                    <tr key={row.element}>
                      <th scope="row">{row.element}</th>
                      <td className="mono">{row.foreground}</td>
                      <td className="mono">{row.background || 'Not captured'}</td>
                      <td>
                        {row.fontSize || 'Not captured'}
                        {row.fontWeight ? `, ${row.fontWeight}` : ''}
                      </td>
                      <td className="mono">{row.contrastRatio}</td>
                      <td>{row.threshold}</td>
                      <td>{row.result}</td>
                      <td>{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    );
  }

  if (
    evidence &&
    typeof evidence === 'object' &&
    evidence.type === 'manual_image_alt_check' &&
    evidence.metrics
  ) {
    const {
      totalImages,
      imagesWithAltText,
      missingAltAttributes,
      emptyAltAttributes,
    } = evidence.metrics;
    return (
      <div className="evidence-measurements">
        <p className="evidence-meta">
          <strong>Browser:</strong> {evidence.browser} · <strong>Date:</strong>{' '}
          {evidence.recordedDate}
        </p>
        <div className="preliminary-callout">
          <p className="evidence-meta">
            <strong>Note:</strong> {evidence.statusNote}
          </p>
        </div>
        <p className="evidence-meta">
          <strong>Earlier 75-image scan:</strong>
        </p>
        <div className="table-scroll">
          <table className="evidence-table">
            <caption className="sr-only">
              Manual image alternative text observation counts
            </caption>
            <thead>
              <tr>
                <th scope="col">Metric</th>
                <th scope="col">Observed Count</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Total images</th>
                <td className="mono">{totalImages}</td>
              </tr>
              <tr>
                <th scope="row">Images with alt text</th>
                <td className="mono">{imagesWithAltText}</td>
              </tr>
              <tr>
                <th scope="row">Missing alt attributes</th>
                <td className="mono">{missingAltAttributes}</td>
              </tr>
              <tr>
                <th scope="row">Empty alt attributes (&quot;&quot;)</th>
                <td className="mono">{emptyAltAttributes}</td>
              </tr>
            </tbody>
          </table>
        </div>
        {Array.isArray(evidence.sampleAltValues) && evidence.sampleAltValues.length > 0 && (
          <p className="evidence-meta">
            <strong>Sample alt values (verbatim):</strong>{' '}
            {evidence.sampleAltValues.map((value) => `"${value}"`).join(', ')}
          </p>
        )}
        {Array.isArray(evidence.emptyAltInspection) &&
          evidence.emptyAltInspection.length > 0 && (
            <div>
              <p className="evidence-meta">
                <strong>Empty-alt inspection notes (earlier 75-image scan):</strong>
              </p>
              <ul className="observation-list">
                {evidence.emptyAltInspection.map((note, index) => (
                  <li key={`empty-alt-${index}`}>{note}</li>
                ))}
              </ul>
            </div>
          )}
        {evidence.additionalMissingAltScan && (
          <div className="evidence-measurements">
            <p className="evidence-meta">
              <strong>{evidence.additionalMissingAltScan.scanLabel}</strong> (
              {evidence.additionalMissingAltScan.recordedDate} ·{' '}
              {evidence.additionalMissingAltScan.browser})
            </p>
            <p className="evidence-meta">
              <strong>Base URL:</strong>{' '}
              <code className="mono">{evidence.additionalMissingAltScan.imageSourceBaseUrl}</code>
            </p>
            <div className="table-scroll">
              <table className="evidence-table">
                <caption className="sr-only">
                  Separate newer 90-image scan summary counts
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Metric</th>
                    <th scope="col">Observed Count</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Total images</th>
                    <td className="mono">
                      {evidence.additionalMissingAltScan.metrics.totalImages}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Images with non-empty alt text</th>
                    <td className="mono">
                      {evidence.additionalMissingAltScan.metrics.imagesWithAltText}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Missing alt attributes</th>
                    <td className="mono">
                      {evidence.additionalMissingAltScan.metrics.missingAltAttributes}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Empty alt attributes (&quot;&quot;)</th>
                    <td className="mono">
                      {evidence.additionalMissingAltScan.metrics.emptyAltAttributes}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="table-scroll">
              <table className="evidence-table">
                <caption className="sr-only">
                  Preliminary missing-alt SVG image observations from separate 90-image scan
                </caption>
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Image source</th>
                    <th scope="col">Size</th>
                    <th scope="col">Alt</th>
                    <th scope="col">Parent link</th>
                    <th scope="col">Nearby text</th>
                  </tr>
                </thead>
                <tbody>
                  {evidence.additionalMissingAltScan.observations.map((row) => (
                    <tr key={`missing-alt-${row.number}`}>
                      <th scope="row">{row.number}</th>
                      <td className="mono">{row.source}</td>
                      <td className="mono">{row.size}</td>
                      <td>{row.altStatus}</td>
                      <td className="mono">{row.parentLink}</td>
                      <td>{row.nearbyText}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {Array.isArray(evidence.additionalMissingAltScan.duplicateObservations) &&
              evidence.additionalMissingAltScan.duplicateObservations.length > 0 && (
                <div className="preliminary-callout">
                  <p className="evidence-meta">
                    <strong>Duplicate Observation (Not Counted as Extra Unique Asset):</strong>
                  </p>
                  <ul className="observation-list">
                    {evidence.additionalMissingAltScan.duplicateObservations.map((dup) => (
                      <li key={`dup-${dup.source}-${dup.matchesObservationNumber}`}>
                        <code className="mono">{dup.source}</code> (matches #
                        {dup.matchesObservationNumber}): {dup.note}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            {Array.isArray(evidence.additionalMissingAltScan.limitations) &&
              evidence.additionalMissingAltScan.limitations.length > 0 && (
                <div>
                  <p className="evidence-meta">
                    <strong>Scan Limitations:</strong>
                  </p>
                  <ul className="observation-list">
                    {evidence.additionalMissingAltScan.limitations.map((item, index) => (
                      <li key={`scan-lim-${index}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
          </div>
        )}
      </div>
    );
  }

  if (typeof evidence === 'string' && evidence.trim()) {
    return evidence;
  }

  return hasPreliminary
    ? 'Pending verification at 400% zoom / 320 CSS px viewport. No screenshots, DOM snippets, or confirmed test results are attached yet.'
    : 'No evidence captured yet. Attach DOM snippet, screenshot, or tool output during live testing.';
}

export default function FindingCard({ finding }) {
  const statusMeta = STATUS_BADGE_MAP[finding.status] || STATUS_BADGE_MAP.pending;
  const hasPreliminary = Boolean(finding.preliminaryObservation);
  const isPassed = finding.status === 'passed';

  return (
    <article className="card finding-card" aria-labelledby={`finding-title-${finding.id}`}>
      <div className="finding-header">
        <div className="finding-title-group">
          <span className="finding-id mono">{finding.id}</span>
          <h3 id={`finding-title-${finding.id}`} className="finding-title">
            {finding.title}
          </h3>
        </div>

        <span className={`status-badge ${statusMeta.className}`}>
          {statusMeta.label}
        </span>
      </div>

      <p className="finding-summary">{finding.summary}</p>

      <dl className="finding-meta-grid">
        <div>
          <dt>WCAG Criterion</dt>
          <dd>
            {finding.wcagCriterion ||
              (isPassed ? 'No WCAG failure observed (passed manual check)' : 'Pending evidence')}
          </dd>
        </div>
        <div>
          <dt>Severity / Impact</dt>
          <dd>
            {finding.severity ||
              (isPassed ? 'None — no defect observed' : 'Not yet assessed — pending verification')}
          </dd>
        </div>
        <div>
          <dt>Affected Page / Flow</dt>
          <dd>{finding.affectedPage || 'To be recorded'}</dd>
        </div>
      </dl>

      <details className="finding-details">
        <summary className="finding-details-summary">
          {hasPreliminary
            ? `View observation & measurement details for ${finding.id}`
            : isPassed
              ? finding.observedEvidence?.type === 'manual_screen_reader_test'
                ? `View manual screen-reader test results for ${finding.id}`
                : `View manual keyboard test results for ${finding.id}`
              : finding.observedEvidence?.type === 'manual_visual_check'
                ? `View visual check notes & pending measurement steps for ${finding.id}`
                : finding.observedEvidence?.type === 'manual_image_alt_check'
                  ? `View image alt-text observations for ${finding.id}`
                  : `View evidence template for ${finding.id}`}
        </summary>
        <div className="finding-details-body">
          <dl className="details-list">
            {hasPreliminary && (
              <div className="preliminary-callout">
                <dt>Reported Preliminary Observation (Unverified)</dt>
                <dd>
                  <ul className="observation-list">
                    <li>
                      <strong>Source:</strong> {finding.preliminaryObservation.source}
                    </li>
                    <li>
                      <strong>Normal zoom (100%):</strong>{' '}
                      {finding.preliminaryObservation.normalZoomBehavior}
                    </li>
                    <li>
                      <strong>Zoomed behavior:</strong>{' '}
                      {finding.preliminaryObservation.zoomedBehavior}
                    </li>
                    <li>
                      <strong>Verification status note:</strong>{' '}
                      {finding.preliminaryObservation.verificationAttempt}
                    </li>
                  </ul>
                </dd>
              </div>
            )}
            <div>
              <dt>Manual Test Evidence</dt>
              <dd>
                <EvidenceContent
                  evidence={finding.observedEvidence}
                  hasPreliminary={hasPreliminary}
                />
              </dd>
            </div>
            <div>
              <dt>Reproduction &amp; Verification Steps</dt>
              <dd>
                {finding.reproductionSteps && finding.reproductionSteps.length > 0 ? (
                  <ol className="steps-list">
                    {finding.reproductionSteps.map((step, index) => (
                      <li key={`${finding.id}-step-${index}`}>{step}</li>
                    ))}
                  </ol>
                ) : (
                  'Pending actual audit testing.'
                )}
              </dd>
            </div>
            <div>
              <dt>Recommended Remediation</dt>
              <dd>
                {finding.recommendedFix ||
                  'To be drafted once the defect is verified with evidence.'}
              </dd>
            </div>
            <div>
              <dt>Verification Status</dt>
              <dd>
                {VERIFICATION_STATUS_LABEL[finding.verificationStatus] ||
                  finding.verificationStatus}
              </dd>
            </div>
          </dl>
        </div>
      </details>
    </article>
  );
}
