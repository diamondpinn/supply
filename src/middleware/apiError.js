// src/middleware/apiError.js
class ApiError extends Error {
  /**
   * @param {string} message Human‑readable message
   * @param {number} statusCode HTTP status code (default 500)
   */
  constructor(message, statusCode = 500) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
