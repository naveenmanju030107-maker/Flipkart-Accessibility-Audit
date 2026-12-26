import { useMemo, useState } from 'react';
import FindingCard from './FindingCard.jsx';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'preliminary', label: 'Preliminary' },
  { id: 'passed', label: 'Passed' },
  { id: 'pending', label: 'Pending Evidence' },
  { id: 'documented', label: 'Documented' },
];

export default function FindingsSection({ findings, counts }) {
  const [activeFilter, setActiveFilter] = useState('all');

  const visibleFindings = useMemo(() => {
    if (activeFilter === 'all') return findings;
    return findings.filter((item) => item.status === activeFilter);
  }, [findings, activeFilter]);

  const getCountForFilter = (filterId) => {
    if (filterId === 'all') return counts.total;
    if (filterId === 'preliminary') return counts.preliminary ?? 0;
    if (filterId === 'passed') return counts.passed ?? 0;
    if (filterId === 'pending') return counts.pending;
    return counts.documented;
  };

  return (
    <section className="section" aria-labelledby="findings-heading">
      <div className="section-header section-header-row">
        <div>
          <h2 id="findings-heading" className="section-title">
            Detailed Audit Findings
          </h2>
          <p className="section-description">
            F-001 remains preliminary after manual viewport testing; F-002 (keyboard) and F-003 (Windows Narrator) passed manual checks limited to the tested flows; F-004 (color contrast — sample measurements &amp; provisional Search input observation, broader verification pending) and F-005 (image alt review — separate 75-image and 90-image scans pending verification) remain pending.
          </p>
        </div>

        <div
          className="filter-group"
          role="group"
          aria-label="Filter findings by status"
        >
          {FILTER_OPTIONS.map((option) => {
            const isSelected = activeFilter === option.id;
            const count = getCountForFilter(option.id);
            return (
              <button
                key={option.id}
                type="button"
                className={`filter-btn ${isSelected ? 'filter-btn-active' : ''}`}
                aria-pressed={isSelected}
                onClick={() => setActiveFilter(option.id)}
              >
                {option.label}
                <span className="filter-count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visibleFindings.length} of {counts.total} findings for filter {activeFilter}.
      </p>

      {visibleFindings.length === 0 ? (
        <div className="card empty-state">
          <h3 className="card-title">No findings match this filter yet</h3>
          <p className="section-description">
            No confirmed WCAG defects have been documented yet. {counts.preliminary ?? 0} preliminary observation, {counts.passed ?? 0} passed limited-scope manual checks, and {counts.pending} finding slots pending further verification from{' '}
            <span className="mono">https://www.flipkart.com/</span>.
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setActiveFilter('all')}
          >
            Show all finding slots
          </button>
        </div>
      ) : (
        <ul className="findings-list" aria-label="Audit findings list">
          {visibleFindings.map((finding) => (
            <li key={finding.id}>
              <FindingCard finding={finding} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
