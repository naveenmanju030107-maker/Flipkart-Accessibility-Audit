export function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist.`,
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;
  const isServerError = statusCode >= 500;

  if (isServerError && process.env.NODE_ENV !== 'test') {
    console.error('[Error]', err.message);
  }

  res.status(statusCode).json({
    error: isServerError ? 'Internal Server Error' : err.name || 'Request Error',
    message: isServerError ? 'An unexpected server error occurred.' : err.message,
  });
}
