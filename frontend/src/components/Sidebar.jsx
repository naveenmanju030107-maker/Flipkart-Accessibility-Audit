const STATUS_SHORT_LABEL = {
  preliminary: 'Preliminary',
  passed: 'Passed',
  pending: 'Pending',
  documented: 'Documented',
};

const SECTION_LINKS = [
  { id: 'overview', label: 'Audit Overview' },
  { id: 'automated-scan', label: 'Automated Scan' },
  { id: 'findings', label: 'Detailed Findings' },
  { id: 'methodology', label: 'Audit Workflow' },
  { id: 'demo-catalog', label: 'Demo Catalog' },
  { id: 'capstone-workspace', label: 'Capstone CRUD' },
];

export default function Sidebar({
  findings = [],
  activeSection = 'overview',
  isOpen = false,
  onNavigate,
  onOpenPolicy,
  onOpenNote,
  onCloseMobile,
}) {
  const handleLinkClick = (sectionId) => {
    if (onNavigate) onNavigate(sectionId);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <aside
      id="dashboard-sidebar"
      className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}
      aria-label="Audit sidebar navigation"
    >
      <div className="sidebar-inner">
        <nav className="sidebar-group" aria-labelledby="sidebar-sections-heading">
          <h2 id="sidebar-sections-heading" className="sidebar-heading">
            Sections
          </h2>
          <ul className="sidebar-nav-list">
            {SECTION_LINKS.map((item) => {
              const isCurrent = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`sidebar-link ${isCurrent ? 'sidebar-link-active' : ''}`}
                    aria-current={isCurrent ? 'location' : undefined}
                    onClick={() => handleLinkClick(item.id)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <nav className="sidebar-group" aria-labelledby="sidebar-findings-heading">
          <h2 id="sidebar-findings-heading" className="sidebar-heading">
            Findings ({findings.length})
          </h2>
          <ul className="sidebar-nav-list">
            {findings.map((finding) => (
              <li key={finding.id}>
                <a
                  href={`#finding-${finding.id}`}
                  className="sidebar-finding-link"
                  onClick={() => handleLinkClick('findings')}
                >
                  <span className="mono sidebar-finding-id">{finding.id}</span>
                  <span className={`status-badge sidebar-status-pill badge-${finding.status}`}>
                    {STATUS_SHORT_LABEL[finding.status] || finding.status}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <section className="sidebar-group sidebar-actions" aria-labelledby="sidebar-tools-heading">
          <h2 id="sidebar-tools-heading" className="sidebar-heading">
            Tools
          </h2>
          <button
            type="button"
            className="btn-secondary sidebar-action-btn"
            onClick={() => {
              onOpenPolicy();
              if (onCloseMobile) onCloseMobile();
            }}
          >
            Evidence policy
          </button>
          <button
            type="button"
            className="btn-primary sidebar-action-btn"
            onClick={() => {
              onOpenNote();
              if (onCloseMobile) onCloseMobile();
            }}
          >
            Draft verification note
          </button>
        </section>
      </div>
    </aside>
  );
}
