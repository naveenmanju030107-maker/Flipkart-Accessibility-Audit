import { useCallback, useEffect, useState } from 'react';
import SkipLink from './components/SkipLink.jsx';
import Header from './components/Header.jsx';
import AuditOverview from './components/AuditOverview.jsx';
import FindingsSection from './components/FindingsSection.jsx';
import MethodologySection from './components/MethodologySection.jsx';
import Footer from './components/Footer.jsx';
import { baselineAuditFallback } from './data/baselineFallback.js';
import { fetchAuditOverview } from './services/auditApi.js';

export default function App() {
  const [audit, setAudit] = useState(baselineAuditFallback);
  const [dataSource, setDataSource] = useState('fallback');
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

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
      />

      <main id="main-content" className="main-content" tabIndex={-1}>
        <div className="container">
          {!isLoading && dataSource === 'fallback' && (
            <div className="notice-banner" role="status" aria-live="polite">
              <div>
                <strong>Running with local baseline snapshot.</strong>{' '}
                <span>
                  The backend API was not reachable ({apiError || 'offline'}). Start the Express server in{' '}
                  <code className="mono">backend/</code> to retrieve live audit records from{' '}
                  <code className="mono">/api/audit</code>.
                </span>
              </div>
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
        </div>
      </main>

      <Footer targetUrl={audit.targetUrl} />
    </div>
  );
}
