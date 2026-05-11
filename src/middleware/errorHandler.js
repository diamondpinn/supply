// src/middleware/errorHandler.js
const ApiError = require("./apiError");

/**
 * Global error‑handling middleware – must be the *last* app.use()
 */
function errorHandler(err, _req, res, _next) {
  const status = err instanceof ApiError ? err.statusCode : 500;

  const payload = {
    success: false,
    message: err.message || "Internal Server Error",
  };

  // Show stack trace only in development
  if (process.env.NODE_ENV === "development") {
    payload.stack = err.stack;
  }

  res.status(status).json(payload);
}

module.exports = errorHandler;
