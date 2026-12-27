import AccessibleModal from './AccessibleModal.jsx';

export default function PolicyModal({ isOpen, onClose, audit }) {
  const { targetUrl, standard, baselineScore, evidencePolicy, automatedBaselineScan } = audit;

  return (
    <AccessibleModal
      isOpen={isOpen}
      titleId="policy-modal-title"
      descriptionId="policy-modal-desc"
      title="Evidence Integrity Policy & Scope"
      description="How recorded measurements, preliminary observations, and pending checks are separated."
      onClose={onClose}
    >
      <dl className="details-list">
        <div>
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
        <div>
          <dt>Evaluation Benchmark</dt>
          <dd>{standard}</dd>
        </div>
        <div>
          <dt>Initial Baseline Score</dt>
          <dd>
            {baselineScore.tool} {baselineScore.category}:{' '}
            <strong>
              {baselineScore.score} / {baselineScore.maxScore}
            </strong>{' '}
            ({baselineScore.resultType})
          </dd>
        </div>
        <div>
          <dt>Evidence Integrity Policy</dt>
          <dd>{evidencePolicy}</dd>
        </div>
        {automatedBaselineScan && (
          <div>
            <dt>Automated Scan Limitations ({automatedBaselineScan.tool})</dt>
            <dd>
              <ul className="observation-list">
                {automatedBaselineScan.limitations.map((item, index) => (
                  <li key={`policy-scan-limit-${index}`}>{item}</li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>

      <div className="modal-footer">
        <button type="button" className="btn-primary" onClick={onClose}>
          Close dialog
        </button>
      </div>
    </AccessibleModal>
  );
}
