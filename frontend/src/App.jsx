import { useCallback, useEffect, useState } from 'react';
import SkipLink from './components/SkipLink.jsx';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import AuditOverview from './components/AuditOverview.jsx';
import FindingsSection from './components/FindingsSection.jsx';
import MethodologySection from './components/MethodologySection.jsx';
import CatalogSection from './components/CatalogSection.jsx';
import Footer from './components/Footer.jsx';
import PolicyModal from './components/PolicyModal.jsx';
import VerificationNoteModal from './components/VerificationNoteModal.jsx';
import { baselineAuditFallback } from './data/baselineFallback.js';
import { fetchAuditOverview } from './services/auditApi.js';

export default function App() {
  const [audit, setAudit] = useState(baselineAuditFallback);
  const [dataSource, setDataSource] = useState('fallback');
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null);

  const loadAudit = useCallback(async (signal) => {
    setIsLoading(true);
    setApiError(null);
    try {
      const result = await fetchAuditOverview({ signal });
      setAudit(result.data);
      setDataSource(result.source);
      setApiError(result.error);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setDataSource('fallback');
        setApiError(err?.message || 'Unable to load audit data from API.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadAudit(controller.signal);
    return () => controller.abort();
  }, [loadAudit]);

  return (
    <div className="app-shell">
      <SkipLink />

      <Header
        projectName={audit.projectName}
        targetUrl={audit.targetUrl}
        dataSource={dataSource}
        isLoading={isLoading}
        onRetry={() => loadAudit()}
        activeSection={activeSection}
        onNavigate={setActiveSection}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
        onOpenPolicy={() => setActiveModal('policy')}
      />

      <div className="workspace-layout">
        <Sidebar
          findings={audit.findings}
          activeSection={activeSection}
          isOpen={isSidebarOpen}
          onNavigate={setActiveSection}
          onOpenPolicy={() => setActiveModal('policy')}
          onOpenNote={() => setActiveModal('note')}
          onCloseMobile={() => setIsSidebarOpen(false)}
        />

        <main id="main-content" className="main-content" tabIndex={-1}>
          <div className="content-container">
            {!isLoading && dataSource === 'fallback' && (
              <div
                className="notice-banner"
                role="status"
                aria-live="polite"
                aria-label="API connection status notice"
              >
                <p className="notice-text">
                  <strong>Running with local baseline snapshot.</strong>{' '}
                  The backend API was not reachable ({apiError || 'offline'}). Start the Express server in{' '}
                  <code className="mono">backend/</code> to retrieve live audit records from{' '}
                  <code className="mono">/api/audit</code>.
                </p>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => loadAudit()}
                >
                  Retry connection
                </button>
              </div>
            )}

            <AuditOverview audit={audit} dataSource={dataSource} />
            <FindingsSection findings={audit.findings} counts={audit.counts} />
            <MethodologySection methods={audit.plannedMethods} />
            <CatalogSection />
          </div>
        </main>
      </div>

      <Footer targetUrl={audit.targetUrl} />

      <PolicyModal
        isOpen={activeModal === 'policy'}
        onClose={() => setActiveModal(null)}
        audit={audit}
      />
      <VerificationNoteModal
        isOpen={activeModal === 'note'}
        onClose={() => setActiveModal(null)}
        findings={audit.findings}
      />
    </div>
  );
}
