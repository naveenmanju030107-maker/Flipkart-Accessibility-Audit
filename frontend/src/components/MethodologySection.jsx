const METHOD_STATUS_LABEL = {
  initial_recorded: 'Initial Score Recorded',
  overview_recorded: 'Overview Recorded (Aggregate Only)',
  limited_passed: 'Tested Flows Passed',
  in_progress: 'In Progress',
  pending: 'Pending',
  complete: 'Complete',
};

export default function MethodologySection({ methods = [] }) {
  return (
    <section className="section" aria-labelledby="methodology-heading">
      <div className="section-header">
        <h2 id="methodology-heading" className="section-title">
          Audit Workflow &amp; Planned Checks
        </h2>
        <p className="section-description">
          Combining automated diagnostics with manual assistive-technology testing before finalizing any defect report.
        </p>
      </div>

      <div className="card methodology-card">
        <ol className="methodology-list">
          {methods.map((method, index) => {
            const isRecorded =
              method.status === 'initial_recorded' ||
              method.status === 'complete' ||
              method.status === 'limited_passed';
            return (
              <li key={method.id} className="methodology-item">
                <span
                  className={`step-marker ${isRecorded ? 'step-recorded' : 'step-pending'}`}
                  aria-hidden="true"
                >
                  {isRecorded ? '✓' : index + 1}
                </span>
                <div className="methodology-content">
                  <span className="methodology-name">{method.name}</span>
                  <span
                    className={`status-badge ${
                      method.status === 'limited_passed'
                        ? 'badge-passed'
                        : isRecorded
                          ? 'badge-initial'
                          : method.status === 'in_progress' ||
                              method.status === 'overview_recorded'
                            ? 'badge-preliminary'
                            : 'badge-pending'
                    }`}
                  >
                    {METHOD_STATUS_LABEL[method.status] || method.status}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
