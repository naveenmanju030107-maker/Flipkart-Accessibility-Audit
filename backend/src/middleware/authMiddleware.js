/**
 * Middleware factory for Task 6 simulated session auth and database availability checks.
 */

export function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const [scheme, token] = header.trim().split(/\s+/);
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token) return null;
  return token;
}

/**
 * Explicitly returns HTTP 503 when DATABASE_URL / repository is not configured
 * instead of silently falling back to ephemeral Render RAM.
 */
export function requireRepository(getRepository) {
  return (req, res, next) => {
    const repo = getRepository();
    if (!repo) {
      return res.status(503).json({
        error: 'Service Unavailable',
        message:
          'Persistent database is not configured. Set DATABASE_URL to a Neon PostgreSQL connection string to enable capstone auth and CRUD endpoints.',
      });
    }
    req.capstoneRepo = repo;
    return next();
  };
}

/**
 * Guards mutating endpoints by verifying the opaque session token in the repository.
 */
export function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Sign in using the demo reviewer session before modifying items.',
    });
  }

  req.capstoneRepo
    .getSession(token)
    .then((session) => {
      if (!session) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Session is invalid or expired. Please sign in again.',
        });
      }
      req.sessionToken = token;
      req.sessionUser = session.user;
      return next();
    })
    .catch(next);
}
