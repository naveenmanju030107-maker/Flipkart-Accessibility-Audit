import crypto from 'node:crypto';
import { Router } from 'express';
import { extractBearerToken, requireAuth, requireRepository } from '../middleware/authMiddleware.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function deriveDisplayName(email) {
  const local = email.split('@')[0] || 'Reviewer';
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
    .slice(0, 80);
}

/**
 * Creates simulated authentication router backed by persistent capstone_sessions table.
 *
 * NOTE: Internship capstone auth simulation only — not production IAM or password hashing.
 */
export function createAuthRouter({ getRepository, sessionTtlHours = 24 }) {
  const router = Router();
  router.use(requireRepository(getRepository));

  // POST /api/auth/login
  router.post('/login', async (req, res, next) => {
    try {
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const requestedName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

      if (!email || !EMAIL_PATTERN.test(email)) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Enter a valid email address to start a demo session.',
        });
      }

      if (password.trim().length < 6) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Enter a demo passphrase with at least 6 characters.',
        });
      }

      const token = crypto.randomBytes(24).toString('hex');
      const expiresAt = new Date(Date.now() + Math.max(1, sessionTtlHours) * 60 * 60 * 1000);
      const user = {
        email,
        name: requestedName ? requestedName.slice(0, 80) : deriveDisplayName(email),
        role: 'reviewer',
      };

      const session = await req.capstoneRepo.createSession({ token, user, expiresAt });

      return res.status(200).json({
        token: session.token,
        user: session.user,
        expiresAt: session.expiresAt,
        simulated: true,
        notice: 'Simulated demo session stored in PostgreSQL (not production IAM).',
      });
    } catch (err) {
      return next(err);
    }
  });

  // GET /api/auth/me
  router.get('/me', requireAuth, (req, res) => {
    res.status(200).json({
      user: req.sessionUser,
      simulated: true,
    });
  });

  // POST /api/auth/logout
  router.post('/logout', async (req, res, next) => {
    try {
      const token = extractBearerToken(req);
      if (token) {
        await req.capstoneRepo.deleteSession(token);
      }
      return res.status(200).json({
        status: 'logged_out',
        message: 'Demo session ended.',
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
