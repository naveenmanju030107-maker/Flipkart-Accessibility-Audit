import { useState } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CapstonePanel from '../../frontend/src/components/CapstonePanel.jsx';
import AuthModal from '../../frontend/src/components/AuthModal.jsx';
import { runAxeAudit } from './axeHelper.js';

function Harness({ initialSession = null }) {
  const [session, setSession] = useState(initialSession);
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <>
      <CapstonePanel
        session={session}
        onOpenAuth={() => setAuthOpen(true)}
        onSessionCleared={() => setSession(null)}
      />
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={(s) => setSession(s)}
      />
    </>
  );
}

describe('Task 6 — Capstone Auth & CRUD Workspace UI', () => {
  beforeEach(() => {
    const store = new Map();
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
        clear: () => store.clear(),
      },
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('supports login, create, edit, delete, logout, and passes axe-core', async () => {
    let items = [
      {
        id: 1,
        name: 'Keyboard Checklist',
        category: 'Testing Tools',
        price: 19,
        description: 'Focus & Tab guide.',
        inStock: true,
      },
    ];
    let nextId = 2;

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, init = {}) => {
        const method = (init.method || 'GET').toUpperCase();
        const path = String(url);

        if (path.endsWith('/api/auth/login') && method === 'POST') {
          const body = JSON.parse(init.body);
          return {
            ok: true,
            status: 200,
            json: async () => ({
              token: 'tok-demo-123',
              user: { email: body.email, name: body.name || 'Reviewer', role: 'reviewer' },
              expiresAt: new Date(Date.now() + 3600_000).toISOString(),
            }),
          };
        }
        if (path.endsWith('/api/auth/logout') && method === 'POST') {
          return { ok: true, status: 200, json: async () => ({ status: 'logged_out' }) };
        }
        if (path.includes('/api/items') && method === 'GET') {
          return { ok: true, status: 200, json: async () => ({ storage: 'postgres', items }) };
        }
        if (path.endsWith('/api/items') && method === 'POST') {
          const body = JSON.parse(init.body);
          const created = { id: nextId++, ...body };
          items = [created, ...items];
          return { ok: true, status: 201, json: async () => created };
        }
        if (path.match(/\/api\/items\/\d+$/) && method === 'PUT') {
          const id = Number(path.split('/').pop());
          const body = JSON.parse(init.body);
          items = items.map((item) => (item.id === id ? { ...item, ...body } : item));
          return { ok: true, status: 200, json: async () => items.find((i) => i.id === id) };
        }
        if (path.match(/\/api\/items\/\d+$/) && method === 'DELETE') {
          const id = Number(path.split('/').pop());
          items = items.filter((item) => item.id !== id);
          return { ok: true, status: 200, json: async () => ({ status: 'deleted', id }) };
        }
        return { ok: false, status: 404, json: async () => ({ message: 'Not found' }) };
      })
    );

    const user = userEvent.setup();
    const { container } = render(<Harness />);

    expect(await screen.findByText('Keyboard Checklist')).toBeInTheDocument();
    expect(screen.getByText('Read-Only Guest')).toBeInTheDocument();

    const guestAxe = await runAxeAudit(container);
    expect(guestAxe.violations).toEqual([]);

    // Open AuthModal and validate required fields
    await user.click(screen.getByRole('button', { name: /sign in \(demo\)/i }));
    const dialog = screen.getByRole('dialog', { name: /sign in — demo reviewer session/i });
    await user.click(within(dialog).getByRole('button', { name: /start demo session/i }));
    expect(within(dialog).getAllByRole('alert').length).toBeGreaterThanOrEqual(2);

    // Valid sign-in
    await user.type(within(dialog).getByLabelText(/display name/i), 'Asha Rao');
    await user.type(within(dialog).getByLabelText(/^email/i), 'asha@example.com');
    await user.type(within(dialog).getByLabelText(/demo passphrase/i), 'secret123');
    await user.click(within(dialog).getByRole('button', { name: /start demo session/i }));

    expect(await screen.findByText('Signed In (Demo)')).toBeInTheDocument();
    expect(screen.getByText('Asha Rao')).toBeInTheDocument();

    // CREATE
    await user.type(screen.getByLabelText(/item name/i), 'Luminance Meter');
    await user.type(screen.getByLabelText(/price \(usd\)/i), '45.5');
    await user.click(screen.getByRole('button', { name: /create item/i }));
    expect(await screen.findByText('Luminance Meter')).toBeInTheDocument();

    // EDIT
    const newCard = screen.getByText('Luminance Meter').closest('article');
    await user.click(within(newCard).getByRole('button', { name: /^edit$/i }));
    const nameInput = screen.getByLabelText(/item name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Luminance Meter Pro');
    await user.click(screen.getByRole('button', { name: /save changes/i }));
    expect(await screen.findByText('Luminance Meter Pro')).toBeInTheDocument();

    const signedInAxe = await runAxeAudit(container);
    expect(signedInAxe.violations).toEqual([]);

    // DELETE with confirmation
    const updatedCard = screen.getByText('Luminance Meter Pro').closest('article');
    await user.click(within(updatedCard).getByRole('button', { name: /^delete$/i }));
    await user.click(within(updatedCard).getByRole('button', { name: /confirm delete/i }));
    await waitFor(() => {
      expect(screen.queryByText('Luminance Meter Pro')).not.toBeInTheDocument();
    });

    // LOGOUT
    await user.click(screen.getByRole('button', { name: /sign out/i }));
    expect(await screen.findByText('Read-Only Guest')).toBeInTheDocument();
  });

  it('shows clear 503 error banner without empty-state copy when DATABASE_URL is unset', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({
          error: 'Service Unavailable',
          message: 'Persistent database is not configured. Set DATABASE_URL.',
        }),
      })
    );

    render(<Harness />);

    const banner = await screen.findByLabelText(/capstone api error/i);
    expect(banner).toHaveTextContent(/database not configured \(http 503\)/i);
    expect(screen.queryByText(/no capstone items found/i)).not.toBeInTheDocument();
  });
});
