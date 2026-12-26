import { Router } from 'express';
import {
  auditFindings,
  auditMetadata,
  getAuditSummaryCounts,
} from '../data/auditData.js';

const router = Router();

/**
 * GET /api/audit
 * Returns full audit overview metadata, baseline Lighthouse score, and findings.
 */
router.get('/', (req, res) => {
  res.status(200).json({
    ...auditMetadata,
    counts: getAuditSummaryCounts(auditFindings),
    findings: auditFindings,
  });
});

/**
 * GET /api/audit/findings
 * Returns audit findings, optionally filtered by ?status=preliminary|passed|pending|documented.
 */
router.get('/findings', (req, res) => {
  const { status } = req.query;
  const allowedStatuses = new Set(['preliminary', 'passed', 'pending', 'documented']);

  if (status && !allowedStatuses.has(String(status).toLowerCase())) {
    return res.status(400).json({
      error: 'Bad Request',
      message:
        'Invalid status filter. Allowed values are "preliminary", "passed", "pending", or "documented".',
    });
  }

  const normalizedStatus = status ? String(status).toLowerCase() : null;
  const filtered = normalizedStatus
    ? auditFindings.filter((finding) => finding.status === normalizedStatus)
    : auditFindings;

  return res.status(200).json({
    targetUrl: auditMetadata.targetUrl,
    baselineScore: auditMetadata.baselineScore,
    filter: normalizedStatus || 'all',
    counts: getAuditSummaryCounts(auditFindings),
    findings: filtered,
  });
});

/**
 * GET /api/audit/findings/:id
 * Returns a single finding record by ID (e.g., F-001).
 */
router.get('/findings/:id', (req, res) => {
  const requestedId = req.params.id.toUpperCase();
  const finding = auditFindings.find((item) => item.id === requestedId);

  if (!finding) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Finding "${req.params.id}" was not found.`,
    });
  }

  return res.status(200).json(finding);
});

export default router;
