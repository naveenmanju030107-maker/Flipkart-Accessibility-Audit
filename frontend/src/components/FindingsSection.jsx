import { useMemo, useState } from 'react';
import FindingCard from './FindingCard.jsx';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'preliminary', label: 'Preliminary' },
  { id: 'passed', label: 'Passed' },
  { id: 'pending', label: 'Pending Evidence' },
  { id: 'documented', label: 'Documented' },
];

const SAFE_SEARCH_PATTERN = /^[a-zA-Z0-9\s\-./:()&]*$/;

export default function FindingsSection({ findings, counts }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchError, setSearchError] = useState('');

  const visibleFindings = useMemo(() => {
    const statusFiltered =
      activeFilter === 'all'
        ? findings
        : findings.filter((item) => item.status === activeFilter);

    const normalizedQuery = searchQuery.trim().toLowerCase();
    if (!normalizedQuery) return statusFiltered;

    return statusFiltered.filter((item) => {
      const searchable = [
        item.id,
        item.title,
        item.summary,
        item.category || '',
        item.wcagCriterion || '',
        item.affectedPage || '',
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(normalizedQuery);
    });
  }, [findings, activeFilter, searchQuery]);

  const getCountForFilter = (filterId) => {
    if (filterId === 'all') return counts.total;
    if (filterId === 'preliminary') return counts.preliminary ?? 0;
    if (filterId === 'passed') return counts.passed ?? 0;
    if (filterId === 'pending') return counts.pending;
    return counts.documented;
  };

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchQuery(value);
    if (value.length > 80) {
      setSearchError('Search query must be 80 characters or fewer.');
    } else if (!SAFE_SEARCH_PATTERN.test(value)) {
      setSearchError('Use letters, numbers, spaces, or basic punctuation (- . / : ( ) &).');
    } else {
      setSearchError('');
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (!SAFE_SEARCH_PATTERN.test(searchQuery)) {
      setSearchError('Use letters, numbers, spaces, or basic punctuation (- . / : ( ) &).');
      return;
    }
    setSearchError('');
  };

  const handleResetFilters = () => {
    setActiveFilter('all');
    setSearchQuery('');
    setSearchError('');
  };

  const hasActiveSearch = searchQuery.trim().length > 0;

  return (
    <section id="findings" className="section" aria-labelledby="findings-heading">
      <header className="section-header">
        <h2 id="findings-heading" className="section-title">
          Detailed Audit Findings
        </h2>
        <p className="section-description">
          F-001 remains preliminary after manual viewport testing; F-002 (keyboard) and F-003 (Windows Narrator) passed manual checks limited to the tested flows; F-004 (color contrast — sample measurements &amp; provisional Search input observation, broader verification pending) and F-005 (image alt review — separate 75-image and 90-image scans pending verification) remain pending.
        </p>
      </header>

      <form
        className="card findings-controls-form"
        aria-label="Search and filter audit findings"
        onSubmit={handleSearchSubmit}
        noValidate
      >
        <fieldset className="form-fieldset controls-fieldset">
          <legend className="form-legend">Search findings</legend>
          <div className="search-row">
            <div className="search-input-group">
              <label htmlFor="finding-search" className="form-label">
                Search by ID, title, WCAG criterion, or summary
              </label>
              <input
                id="finding-search"
                name="query"
                type="search"
                className="form-control"
                maxLength={80}
                placeholder="e.g., F-001, reflow, contrast, alt"
                aria-invalid={searchError ? 'true' : undefined}
                aria-describedby={
                  searchError
                    ? 'finding-search-hint finding-search-error'
                    : 'finding-search-hint'
                }
                value={searchQuery}
                onChange={handleSearchChange}
              />
              <p id="finding-search-hint" className="form-help">
                Filters displayed finding cards live. Maximum 80 characters.
              </p>
              {searchError && (
                <p id="finding-search-error" className="form-error" role="alert">
                  {searchError}
                </p>
              )}
            </div>

            {hasActiveSearch && (
              <button
                type="button"
                className="btn-secondary search-clear-btn"
                onClick={() => {
                  setSearchQuery('');
                  setSearchError('');
                }}
              >
                Clear search
              </button>
            )}
          </div>
        </fieldset>

        <fieldset className="form-fieldset controls-fieldset">
          <legend className="form-legend">Filter by audit status</legend>
          <div className="filter-group">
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
        </fieldset>
      </form>

      <p className="sr-only" aria-live="polite">
        Showing {visibleFindings.length} of {counts.total} findings for filter {activeFilter}
        {hasActiveSearch ? ` matching "${searchQuery.trim()}"` : ''}.
      </p>

      {visibleFindings.length === 0 ? (
        <article className="card empty-state" role="status">
          <h3 className="card-title">No findings match this filter yet</h3>
          <p className="section-description">
            No confirmed WCAG defects have been documented yet. {counts.preliminary ?? 0} preliminary observation, {counts.passed ?? 0} passed limited-scope manual checks, and {counts.pending} finding slots pending further verification from{' '}
            <span className="mono">https://www.flipkart.com/</span>.
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleResetFilters}
          >
            Show all finding slots
          </button>
        </article>
      ) : (
        <ul className="findings-list" aria-label="Audit findings list">
          {visibleFindings.map((finding) => (
            <li key={finding.id} id={`finding-${finding.id}`}>
              <FindingCard finding={finding} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
