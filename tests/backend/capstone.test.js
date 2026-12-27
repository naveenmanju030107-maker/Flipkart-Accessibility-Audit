import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../../backend/src/app.js';
import { createInMemoryCapstoneRepository } from '../../backend/src/data/capstoneRepository.js';

let server;
let baseUrl;
let noDbServer;
let noDbBaseUrl;

before(async () => {
  // Primary test server uses explicit injected in-memory repository double
  const repo = createInMemoryCapstoneRepository({ seed: true });
  const app = createApp({
    corsOrigins: ['http://localhost:5173', 'https://flipkart-accessibility-audit.vercel.app'],
    capstoneRepository: repo,
  });
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });

  // Secondary server with NO DATABASE_URL to verify explicit HTTP 503 behavior
  const noDbApp = createApp({
    corsOrigins: ['http://localhost:5173'],
    databaseUrl: '',
  });
  await new Promise((resolve) => {
    noDbServer = noDbApp.listen(0, () => {
      noDbBaseUrl = `http://127.0.0.1:${noDbServer.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  await Promise.all([
    new Promise((resolve) => server.close(resolve)),
    new Promise((resolve) => noDbServer.close(resolve)),
  ]);
});

describe('Task 6 Capstone API (Auth + CRUD + DB Safeguards)', () => {
  it('returns explicit HTTP 503 on /api/items and /api/auth when DATABASE_URL is missing', async () => {
    const itemsRes = await fetch(`${noDbBaseUrl}/api/items`);
    assert.equal(itemsRes.status, 503);
    const itemsBody = await itemsRes.json();
    assert.equal(itemsBody.error, 'Service Unavailable');
    assert.match(itemsBody.message, /DATABASE_URL/i);

    const authRes = await fetch(`${noDbBaseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: 'password123' }),
    });
    assert.equal(authRes.status, 503);

    // Existing health and audit endpoints remain 200 OK even without DATABASE_URL
    const healthRes = await fetch(`${noDbBaseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const auditRes = await fetch(`${noDbBaseUrl}/api/audit`);
    assert.equal(auditRes.status, 200);
  });

  it('supports CORS preflight for PUT/DELETE and Authorization header', async () => {
    const res = await fetch(`${baseUrl}/api/items`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://flipkart-accessibility-audit.vercel.app',
        'Access-Control-Request-Method': 'PUT',
        'Access-Control-Request-Headers': 'Content-Type, Authorization',
      },
    });
    assert.equal(res.status, 204);
    assert.equal(
      res.headers.get('access-control-allow-origin'),
      'https://flipkart-accessibility-audit.vercel.app'
    );
    assert.match(res.headers.get('access-control-allow-methods') || '', /PUT/);
    assert.match(res.headers.get('access-control-allow-methods') || '', /DELETE/);
    assert.match(res.headers.get('access-control-allow-headers') || '', /Authorization/i);
  });

  it('rejects unauthenticated mutations with HTTP 401', async () => {
    const createRes = await fetch(`${baseUrl}/api/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Blocked Item', category: 'Test', price: 10 }),
    });
    assert.equal(createRes.status, 401);

    const updateRes = await fetch(`${baseUrl}/api/items/1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Updated' }),
    });
    assert.equal(updateRes.status, 401);

    const deleteRes = await fetch(`${baseUrl}/api/items/1`, { method: 'DELETE' });
    assert.equal(deleteRes.status, 401);
  });

  it('validates login input, executes full auth + CRUD lifecycle, and revokes token on logout', async () => {
    // Invalid login
    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: '123' }),
    });
    assert.equal(badLogin.status, 400);

    // Valid demo login
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Asha Rao',
        email: 'asha@example.com',
        password: 'demo-password',
      }),
    });
    assert.equal(loginRes.status, 200);
    const session = await loginRes.json();
    assert.equal(typeof session.token, 'string');
    assert.equal(session.user.name, 'Asha Rao');
    assert.equal(session.simulated, true);

    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.token}`,
    };

    // GET /api/auth/me
    const meRes = await fetch(`${baseUrl}/api/auth/me`, { headers: authHeaders });
    assert.equal(meRes.status, 200);
    assert.equal((await meRes.json()).user.email, 'asha@example.com');

    // GET /api/items (seeded)
    const listRes = await fetch(`${baseUrl}/api/items`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.count, 4);
    assert.equal(listBody.storage, 'in-memory-test-double');

    // Validation error on POST
    const badCreate = await fetch(`${baseUrl}/api/items`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ name: 'X', category: '', price: -1 }),
    });
    assert.equal(badCreate.status, 400);

    // CREATE
    const createRes = await fetch(`${baseUrl}/api/items`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        name: 'Colorimeter Probe',
        category: 'Hardware',
        price: 75.5,
        description: 'Portable luminance probe for contrast checks.',
        inStock: true,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.name, 'Colorimeter Probe');
    assert.equal(created.createdBy, 'asha@example.com');

    // FILTER + SORT
    const filteredRes = await fetch(`${baseUrl}/api/items?category=Hardware&sort=price-asc`);
    assert.equal(filteredRes.status, 200);
    const filteredBody = await filteredRes.json();
    assert.equal(filteredBody.count, 2);
    assert.ok(filteredBody.items[0].price <= filteredBody.items[1].price);

    // UPDATE
    const updateRes = await fetch(`${baseUrl}/api/items/${created.id}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ price: 69.99, inStock: false }),
    });
    assert.equal(updateRes.status, 200);
    const updated = await updateRes.json();
    assert.equal(updated.price, 69.99);
    assert.equal(updated.inStock, false);
    assert.equal(updated.name, 'Colorimeter Probe');

    // DELETE
    const deleteRes = await fetch(`${baseUrl}/api/items/${created.id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    assert.equal(deleteRes.status, 200);

    // 404 after delete
    const missingRes = await fetch(`${baseUrl}/api/items/${created.id}`);
    assert.equal(missingRes.status, 404);

    // LOGOUT revokes token
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: authHeaders,
    });
    assert.equal(logoutRes.status, 200);

    const revokedMe = await fetch(`${baseUrl}/api/auth/me`, { headers: authHeaders });
    assert.equal(revokedMe.status, 401);
  });
});
