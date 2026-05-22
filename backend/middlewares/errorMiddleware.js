/*
 * Global Error Handling Middleware
 * --------------------------------
 * Captures any error that bubbles through the request pipeline and returns a
 * consistent JSON payload. It also logs the error stack for debugging purposes.
 */

module.exports = (err, req, res, next) => {
  // If response headers have already been sent, delegate to Express default handler
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Log error details to the console for developers (remove in production if desired)
  console.error(`❗️ ${statusCode} - ${message}`);
  if (err.stack) console.error(err.stack);

  res.status(statusCode).json({
    success: false,
    message,
    // Provide stack trace only in development mode for security reasons
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};
