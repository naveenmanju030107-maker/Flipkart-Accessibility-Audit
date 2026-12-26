import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../../backend/src/app.js';

let server;
let baseUrl;

before(async () => {
  const app = createApp({ corsOrigins: ['http://localhost:5173'] });
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
});

describe('Backend API', () => {
  it('GET / returns API service metadata and endpoint index', async () => {
    const response = await fetch(`${baseUrl}/`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.service, 'Flipkart Accessibility Audit API');
    assert.equal(body.endpoints.health, '/api/health');
    assert.equal(body.endpoints.findings, '/api/audit/findings');
  });

  it('GET /api/health returns healthy status payload', async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'flipkart-accessibility-audit-api');
    assert.equal(typeof body.timestamp, 'string');
    assert.equal(typeof body.uptimeSeconds, 'number');
  });

  it('GET /api/audit returns target URL, initial observed 71/100 score, 1 preliminary observation, 2 passed limited-scope checks, and 2 pending findings', async () => {
    const response = await fetch(`${baseUrl}/api/audit`);
    assert.equal(response.status, 200);
    const body = await response.json();

    assert.equal(body.targetUrl, 'https://www.flipkart.com/');
    assert.equal(body.baselineScore.score, 71);
    assert.equal(body.baselineScore.maxScore, 100);
    assert.equal(body.baselineScore.isInitialObservedResult, true);
    assert.equal(body.counts.total, 5);
    assert.equal(body.counts.preliminary, 1);
    assert.equal(body.counts.passed, 2);
    assert.equal(body.counts.pending, 2);
    assert.equal(body.counts.documented, 0);
    assert.equal(body.findings.length, 5);
    assert.equal(
      body.findings.some((item) => item.id === 'F-006'),
      false
    );

    const scan = body.automatedBaselineScan;
    assert.equal(scan.tool, 'axe DevTools 4.142.1');
    assert.equal(scan.engine, 'axe-core 4.14.1');
    assert.equal(scan.scanDate, '2026-12-26');
    assert.equal(scan.browser, 'Brave 1.101.68 (Chromium 159.0.8154.113)');
    assert.equal(scan.targetUrl, 'https://www.flipkart.com/');
    assert.equal(scan.isPreliminary, true);
    assert.deepEqual(scan.counts, {
      totalAutomatedIssues: 32,
      critical: 15,
      serious: 16,
      moderate: 1,
      minor: 0,
      guidedIssues: 0,
      manualIssues: 0,
    });
    assert.equal(scan.limitations.length, 3);

    const f001 = body.findings.find((item) => item.id === 'F-001');
    assert.equal(f001.status, 'preliminary');
    assert.equal(f001.severity, null);
    assert.match(f001.wcagCriterion, /1\.4\.10 Reflow/i);
    assert.equal(f001.verificationStatus, 'pending_element_identification');
    assert.equal(f001.evidenceAttachments.length, 0);

    assert.equal(f001.observedEvidence.type, 'manual_measurement');
    assert.equal(f001.observedEvidence.recordedDate, '2026-12-26');
    assert.equal(f001.observedEvidence.browser, 'Brave 1.101.68 (Chromium 159.0.8154.113)');
    assert.equal(f001.observedEvidence.viewportMeasurements.length, 3);

    const [zoom400, viewport320, followUp400] = f001.observedEvidence.viewportMeasurements;
    assert.equal(zoom400.windowWidth, 202);
    assert.equal(zoom400.clientWidth, 202);
    assert.equal(zoom400.scrollWidth, 306);
    assert.equal(zoom400.overflowPx, 104);
    assert.equal(viewport320.windowWidth, 320);
    assert.equal(viewport320.height, 640);
    assert.equal(viewport320.clientWidth, 320);
    assert.equal(viewport320.scrollWidth, 359);
    assert.equal(viewport320.overflowPx, 39);
    assert.equal(followUp400.windowWidth, 320);
    assert.equal(followUp400.height, 640);
    assert.equal(followUp400.clientWidth, 320);
    assert.equal(followUp400.scrollWidth, 320);
    assert.equal(followUp400.overflowPx, 0);

    assert.equal(f001.observedEvidence.candidateElements.length, 2);
    const [candidate, secondCandidate] = f001.observedEvidence.candidateElements;
    assert.equal(candidate.className, 'OmE16y');
    assert.equal(candidate.widthPx, 255);
    assert.equal(candidate.rightPx, 359);
    assert.equal(candidate.isConfirmedCause, false);
    assert.match(candidate.description, /600001 \/ Select delivery location/i);
    assert.match(candidate.visualObservation, /not visibly clipped/i);

    assert.equal(secondCandidate.className, 'CTTtEa');
    assert.equal(secondCandidate.rightPx, 359);
    assert.equal(secondCandidate.isConfirmedCause, false);

    const followUp = f001.observedEvidence.followUpInvestigation;
    assert.equal(followUp.recordedDate, '2026-12-26');
    assert.equal(followUp.windowInnerWidth, 320);
    assert.equal(followUp.clientWidth, 320);
    assert.equal(followUp.scrollWidth, 359);
    assert.equal(followUp.bodyScrollWidth, 359);
    assert.equal(followUp.overflowPx, 39);
    assert.equal(followUp.findings.length, 7);
    assert.ok(followUp.findings.some((line) => line.includes('five ancestors')));
    assert.ok(followUp.findings.some((line) => line.includes('body scrollWidth 359px')));
    assert.ok(
      followUp.findings.some((line) =>
        line.includes('left 104px, right 359px, width 255px')
      )
    );
    assert.ok(
      followUp.findings.some((line) => line.includes('not yet conclusively established'))
    );
    assert.ok(followUp.findings.some((line) => line.includes('banner carousel could be swiped horizontally')));
    assert.ok(followUp.findings.some((line) => line.includes('no new scrollWidth measurement or screenshot')));
    assert.ok(followUp.findings.some((line) => line.includes('calculated horizontal overflow 0px')));
    assert.ok(followUp.findings.some((line) => line.includes('inconsistent')));
    assert.match(f001.observedEvidence.candidateElementNote, /NOT identified as the confirmed cause/i);

    const f002 = body.findings.find((item) => item.id === 'F-002');
    assert.equal(f002.status, 'passed');
    assert.equal(f002.severity, null);
    assert.equal(f002.wcagCriterion, null);
    assert.equal(f002.verificationStatus, 'manual_test_passed_limited_scope');
    assert.equal(f002.observedEvidence.type, 'manual_keyboard_test');
    assert.equal(f002.observedEvidence.recordedDate, '2026-12-26');
    assert.equal(f002.observedEvidence.checks.length, 7);
    assert.match(f002.observedEvidence.scope, /not the entire Flipkart website/i);

    const f003 = body.findings.find((item) => item.id === 'F-003');
    assert.equal(f003.status, 'passed');
    assert.equal(f003.severity, null);
    assert.equal(f003.wcagCriterion, null);
    assert.equal(f003.verificationStatus, 'manual_test_passed_limited_scope');
    assert.equal(f003.observedEvidence.type, 'manual_screen_reader_test');
    assert.equal(f003.observedEvidence.recordedDate, '2026-12-26');
    assert.equal(f003.observedEvidence.assistiveTechnology, 'Windows Narrator');
    assert.equal(f003.observedEvidence.checks.length, 7);
    assert.match(f003.observedEvidence.scope, /does not claim the entire Flipkart website/i);
    assert.ok(f003.observedEvidence.checks.some((c) => c.includes('"Link, Cart, Cart"')));

    const f004 = body.findings.find((item) => item.id === 'F-004');
    assert.equal(f004.status, 'pending');
    assert.equal(f004.severity, null);
    assert.match(f004.wcagCriterion, /1\.4\.3 Contrast/i);
    assert.equal(f004.verificationStatus, 'pending_contrast_measurement');
    assert.equal(f004.observedEvidence.type, 'manual_visual_check');
    assert.match(
      f004.observedEvidence.statusNote,
      /does not claim the entire Flipkart website fails WCAG/i
    );
    assert.equal(f004.observedEvidence.checks.length, 4);
    assert.equal(f004.observedEvidence.contrastMeasurements.length, 3);

    const [loginContrast, secondContrast, searchContrast] =
      f004.observedEvidence.contrastMeasurements;
    assert.equal(loginContrast.element, 'Login link');
    assert.equal(loginContrast.foreground, '#2874F0');
    assert.equal(loginContrast.background, '#FFFFFF');
    assert.equal(loginContrast.fontSize, '16px');
    assert.equal(loginContrast.contrastRatio, '4.33:1');
    assert.equal(loginContrast.result, 'Below the AA threshold');

    assert.equal(secondContrast.foreground, '#333333');
    assert.equal(secondContrast.background, null);
    assert.equal(secondContrast.fontSize, '24px');
    assert.equal(secondContrast.fontWeight, 'Extra Bold');
    assert.equal(secondContrast.contrastRatio, '12.63:1');
    assert.equal(secondContrast.result, 'Meets the large-text AA threshold');
    assert.match(secondContrast.notes, /not captured/i);

    assert.equal(searchContrast.element, 'Flipkart Search input (provisional)');
    assert.equal(searchContrast.foreground, 'rgb(61, 61, 61) (#3D3D3D)');
    assert.match(searchContrast.background, /#FFFFFF.*provisional/i);
    assert.equal(searchContrast.fontSize, null);
    assert.equal(searchContrast.contrastRatio, '~11.1:1 (provisional)');
    assert.equal(searchContrast.threshold, '4.5:1 (WCAG 1.4.3 normal text)');
    assert.match(searchContrast.notes, /computed background color was not captured/i);
    assert.equal(f004.evidenceAttachments.length, 0);

    const f005 = body.findings.find((item) => item.id === 'F-005');
    assert.equal(f005.status, 'pending');
    assert.equal(f005.severity, null);
    assert.match(f005.wcagCriterion, /1\.1\.1 Non-text Content/i);
    assert.equal(f005.verificationStatus, 'pending_empty_alt_purpose_review');
    assert.equal(f005.observedEvidence.type, 'manual_image_alt_check');
    assert.equal(f005.observedEvidence.recordedDate, '2026-12-26');
    assert.equal(f005.observedEvidence.browser, 'Brave 1.101.68 (Chromium 159.0.8154.113)');
    assert.deepEqual(f005.observedEvidence.metrics, {
      totalImages: 75,
      imagesWithAltText: 71,
      missingAltAttributes: 0,
      emptyAltAttributes: 4,
    });
    assert.deepEqual(f005.observedEvidence.sampleAltValues, ['Flipkart', 'Chevron']);
    assert.equal(f005.observedEvidence.emptyAltInspection.length, 5);
    assert.ok(f005.observedEvidence.emptyAltInspection.some((n) => n.includes('24×24 promotional')));
    assert.ok(f005.observedEvidence.emptyAltInspection.some((n) => n.includes('40×40 product')));
    assert.ok(
      f005.observedEvidence.emptyAltInspection.some((n) =>
        n.includes('could not be visually identified or reliably matched to their page context')
      )
    );

    const missingScan = f005.observedEvidence.additionalMissingAltScan;
    assert.equal(missingScan.recordedDate, '2026-12-26');
    assert.equal(missingScan.browser, 'Brave 1.101.68 (Chromium 159.0.8154.113)');
    assert.equal(missingScan.pageUrl, 'https://www.flipkart.com/');
    assert.equal(
      missingScan.imageSourceBaseUrl,
      'https://static-assets-web.flixcart.com/apex-static/images/svgs/L1Nav/'
    );
    assert.deepEqual(missingScan.metrics, {
      totalImages: 90,
      imagesWithAltText: 76,
      missingAltAttributes: 14,
      emptyAltAttributes: 0,
    });
    assert.equal(missingScan.observations.length, 14);
    assert.equal(missingScan.observations[0].source, 'all.svg');
    assert.equal(missingScan.observations[0].parentLink, 'Not established');
    assert.equal(missingScan.observations[5].source, 'home-final.svg');
    assert.equal(missingScan.observations[5].size, '150×150');
    assert.equal(missingScan.observations[13].source, 'auto-new.svg');
    assert.equal(missingScan.observations[13].nearbyText, '2 Wheeleers');
    assert.equal(missingScan.duplicateObservations.length, 1);
    assert.equal(missingScan.duplicateObservations[0].source, 'toy.svg');
    assert.equal(missingScan.duplicateObservations[0].matchesObservationNumber, 8);
    assert.equal(missingScan.limitations.length, 3);
    assert.equal(f005.evidenceAttachments.length, 0);
  });

  it('GET /api/audit/findings returns all 5 finding slots by default', async () => {
    const response = await fetch(`${baseUrl}/api/audit/findings`);
    assert.equal(response.status, 200);
    const body = await response.json();

    assert.equal(body.filter, 'all');
    assert.equal(body.findings.length, 5);
    assert.equal(body.targetUrl, 'https://www.flipkart.com/');
  });

  it('GET /api/audit/findings supports valid status filters', async () => {
    const prelimRes = await fetch(`${baseUrl}/api/audit/findings?status=preliminary`);
    assert.equal(prelimRes.status, 200);
    const prelimBody = await prelimRes.json();
    assert.equal(prelimBody.filter, 'preliminary');
    assert.equal(prelimBody.findings.length, 1);
    assert.equal(prelimBody.findings[0].id, 'F-001');

    const passedRes = await fetch(`${baseUrl}/api/audit/findings?status=passed`);
    assert.equal(passedRes.status, 200);
    const passedBody = await passedRes.json();
    assert.equal(passedBody.filter, 'passed');
    assert.equal(passedBody.findings.length, 2);
    assert.deepEqual(
      passedBody.findings.map((f) => f.id),
      ['F-002', 'F-003']
    );

    const pendingRes = await fetch(`${baseUrl}/api/audit/findings?status=pending`);
    assert.equal(pendingRes.status, 200);
    const pendingBody = await pendingRes.json();
    assert.equal(pendingBody.filter, 'pending');
    assert.equal(pendingBody.findings.length, 2);

    const docRes = await fetch(`${baseUrl}/api/audit/findings?status=documented`);
    assert.equal(docRes.status, 200);
    const docBody = await docRes.json();
    assert.equal(docBody.filter, 'documented');
    assert.equal(docBody.findings.length, 0);
  });

  it('GET /api/audit/findings rejects invalid status query with 400', async () => {
    const response = await fetch(`${baseUrl}/api/audit/findings?status=unknown`);
    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.error, 'Bad Request');
  });

  it('GET /api/audit/findings/:id returns matching finding or 404', async () => {
    const okRes = await fetch(`${baseUrl}/api/audit/findings/f-001`);
    assert.equal(okRes.status, 200);
    const finding = await okRes.json();
    assert.equal(finding.id, 'F-001');
    assert.equal(finding.status, 'preliminary');

    const missRes = await fetch(`${baseUrl}/api/audit/findings/F-999`);
    assert.equal(missRes.status, 404);
    const missBody = await missRes.json();
    assert.equal(missBody.error, 'Not Found');
  });

  it('returns 404 JSON for unknown routes', async () => {
    const response = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(response.status, 404);
    const body = await response.json();
    assert.equal(body.error, 'Not Found');
  });

  it('sets CORS header for allowed origin', async () => {
    const response = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  });
});
