import { baselineAuditFallback } from '../data/baselineFallback.js';

const getApiBaseUrl = () => {
  const configured = import.meta.env?.VITE_API_BASE_URL;
  return configured ? configured.replace(/\/+$/, '') : '';
};

/**
 * Fetches the audit overview and findings from the backend API.
 * Falls back cleanly to the unverified baseline snapshot if the API is offline.
 */
export async function fetchAuditOverview({ signal } = {}) {
  const baseUrl = getApiBaseUrl();
  const endpoint = `${baseUrl}/api/audit`;

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });

    if (!response.ok) {
      throw new Error(`API responded with HTTP ${response.status}`);
    }

    const data = await response.json();
    return {
      data,
      source: 'api',
      error: null,
    };
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error;
    }

    return {
      data: baselineAuditFallback,
      source: 'fallback',
      error: error?.message || 'Unable to reach the audit API.',
    };
  }
}
