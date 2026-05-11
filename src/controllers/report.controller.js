/**
 * src/controllers/report.controller.js
 * -------------------------------------------------
 * Express controllers – thin wrappers around the service layer.
 *
 * Each controller:
 *   1️⃣ receives the request,
 *   2️⃣ forwards the call to a service method,
 *   3️⃣ returns JSON shaped like:
 *        { success: true, data: … }
 *
 * If an error bubbles up it is either passed to a global
 * error‑handling middleware (if one exists) or turned into a
 * generic 500 JSON response.
 * -------------------------------------------------
 */

const reportService = require("../services/report.service");
// Optional – you can throw ApiError inside the controller if you need custom status codes
// const ApiError = require('../middleware/apiError');

/**
 * Wrap an async route‑handler and guarantee a uniform JSON response.
 *
 * @param {(req: import('express').Request,
 *         res: import('express').Response) => Promise<any>} fn
 * @returns {(req: import('express').Request,
 *           res: import('express').Response,
 *           next: import('express').NextFunction) => void}
 */
const asyncHandler = (fn) => async (req, res, next) => {
  try {
    const data = await fn(req, res);
    res.status(200).json({ success: true, data });
  } catch (err) {
    // If a global error middleware is registered, forward the error.
    if (typeof next === "function") return next(err);
    // Fallback – unexpected server error.
    res.status(500).json({ success: false, message: err.message });
  }
};

/* -----------------------------------------------------------------
 * 1️⃣  Inventory Summary – no query parameters
 * ----------------------------------------------------------------- */
exports.getInventorySummary = asyncHandler(() =>
  reportService.getInventorySummary(),
);

/* -----------------------------------------------------------------
 * 2️⃣  Low‑Stock – supports pagination (page & limit)
 * ----------------------------------------------------------------- */
exports.getLowStockReport = asyncHandler((req) => {
  // Parse query strings, fall back to sane defaults, and ensure >0.
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 100);
  return reportService.getLowStock({ page, limit });
});

/* -----------------------------------------------------------------
 * 3️⃣  Purchase‑Order Summary – no query parameters
 * ----------------------------------------------------------------- */
exports.getPOReport = asyncHandler(() => reportService.getPurchaseOrderStats());

/* -----------------------------------------------------------------
 * 4️⃣  Transfer Activity – no query parameters
 * ----------------------------------------------------------------- */
exports.getTransferReport = asyncHandler(() =>
  reportService.getTransferStats(),
);

/* -----------------------------------------------------------------
 * 5️⃣  Shipment Performance – no query parameters
 * ----------------------------------------------------------------- */
exports.getShipmentReport = asyncHandler(() =>
  reportService.getShipmentStats(),
);

/* -----------------------------------------------------------------
 * 6️⃣  Supplier Performance – optional date‑range
 *    Query params: startDate & endDate (ISO‑8601 strings)
 * ----------------------------------------------------------------- */
exports.getSupplierPerformance = asyncHandler((req) => {
  const { startDate, endDate } = req.query;
  return reportService.getSupplierStats({ startDate, endDate });
});
