const PRIMARY_NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'automated-scan', label: 'Scan' },
  { id: 'findings', label: 'Findings' },
  { id: 'methodology', label: 'Workflow' },
  { id: 'demo-catalog', label: 'Demo Catalog' },
  { id: 'capstone-workspace', label: 'Capstone CRUD' },
];

export default function Header({
  projectName,
  targetUrl,
  dataSource,
  onRetry,
  isLoading,
  activeSection = 'overview',
  onNavigate,
  isSidebarOpen = false,
  onToggleSidebar,
  onOpenPolicy,
}) {
  const isConnected = dataSource === 'api';

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand-block">
          <button
            id="sidebar-toggle"
            type="button"
            className="btn-secondary sidebar-toggle-btn"
            aria-expanded={isSidebarOpen}
            aria-controls="dashboard-sidebar"
            onClick={onToggleSidebar}
          >
            {isSidebarOpen ? 'Hide menu' : 'Menu'}
          </button>

          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="7.5" r="1.3" fill="currentColor" stroke="none" />
              <path d="M7.5 11.2h9M12 11.2v4.3M9.8 18l2.2-2.5 2.2 2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div>
            <p className="eyebrow">Accessibility Engineering Workspace</p>
            <h1 className="site-title">{projectName}</h1>
          </div>
        </div>

        <div className="header-meta">
          <p className="target-pill">
            <span className="target-pill-label">Target</span>
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="target-link mono"
            >
              {targetUrl}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>

          <span className="connection-controls">
            <span
              className={`status-badge ${isConnected ? 'badge-connected' : 'badge-offline'}`}
              role="status"
              aria-live="polite"
            >
              <span className="status-dot" aria-hidden="true" />
              {isLoading
                ? 'Checking API...'
                : isConnected
                  ? 'API Connected'
                  : 'Offline Baseline'}
            </span>
            {!isConnected && !isLoading && (
              <button
                type="button"
                className="btn-secondary"
                onClick={onRetry}
              >
                Retry API
              </button>
            )}
          </span>
        </div>
      </div>

      <nav id="primary-nav" className="primary-nav" aria-label="Primary navigation">
        <div className="container primary-nav-inner">
          <ul className="primary-nav-list">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isCurrent = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`primary-nav-link ${isCurrent ? 'primary-nav-link-active' : ''}`}
                    aria-current={isCurrent ? 'location' : undefined}
                    onClick={() => onNavigate?.(item.id)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className="btn-link-nav"
            onClick={onOpenPolicy}
          >
            Evidence policy
          </button>
        </div>
      </nav>
    </header>
  );
}
