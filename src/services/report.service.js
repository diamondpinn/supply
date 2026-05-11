/**
 * src/services/report.service.js
 * -------------------------------------------------
 * All heavy‑lifting (MongoDB aggregation) lives here.
 * The exported object must contain the exact names that the
 * controller references:
 *   - getInventorySummary
 *   - getLowStock
 *   - getPurchaseOrderStats
 *   - getTransferStats
 *   - getShipmentStats
 *   - getSupplierStats
 * -------------------------------------------------
 */

const Product = require("../models/Product");
const PurchaseOrder = require("../models/PurchaseOrder");
const Transfer = require("../models/Transfer");
const Shipment = require("../models/Shipment");

/* -----------------------------------------------------------------
 * 1️⃣  Inventory Summary – total stock value per warehouse
 * ----------------------------------------------------------------- */
async function getInventorySummary() {
  // Weighted sum: price × quantity
  return await Product.aggregate([
    {
      $group: {
        _id: "$warehouseId",
        totalStockValue: { $sum: { $multiply: ["$price", "$quantity"] } },
        totalItems: { $sum: "$quantity" },
      },
    },
  ]);
}

/* -----------------------------------------------------------------
 * 2️⃣  Low‑Stock – where quantity ≤ reorderLevel (paginated)
 * ----------------------------------------------------------------- */
async function getLowStock({ page = 1, limit = 100 } = {}) {
  const skip = (page - 1) * limit;

  const matchStage = {
    $expr: { $lte: ["$quantity", "$reorderLevel"] },
  };

  const items = await Product.find(matchStage)
    .select("name quantity reorderLevel warehouseId")
    .skip(skip)
    .limit(limit)
    .lean(); // plain objects, less memory

  const totalCount = await Product.countDocuments(matchStage);

  return {
    page,
    limit,
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    items,
  };
}

/* -----------------------------------------------------------------
 * 3️⃣  Purchase‑Order Summary – count & total value by status
 * ----------------------------------------------------------------- */
async function getPurchaseOrderStats() {
  return await PurchaseOrder.aggregate([
    {
      $group: {
        _id: "$status",
        totalOrders: { $sum: 1 },
        totalValue: { $sum: "$totalAmount" },
      },
    },
    { $sort: { _id: 1 } },
  ]);
}

/* -----------------------------------------------------------------
 * 4️⃣  Transfer Activity – count by status
 * ----------------------------------------------------------------- */
async function getTransferStats() {
  return await Transfer.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
}

/* -----------------------------------------------------------------
 * 5️⃣  Shipment Performance – count by status
 * ----------------------------------------------------------------- */
async function getShipmentStats() {
  return await Shipment.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
}

/* -----------------------------------------------------------------
 * 6️⃣  Supplier Performance – only delivered POs + avg lead‑time
 * ----------------------------------------------------------------- */
async function getSupplierStats({ startDate, endDate } = {}) {
  // Build a match stage that can optionally filter by a date range
  const matchStage = { status: "delivered" };

  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  return await PurchaseOrder.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: "$supplierId",
        orderCount: { $sum: 1 },
        // deliveredAt – createdAt = lead time in milliseconds
        avgLeadTimeMs: {
          $avg: { $subtract: ["$deliveredAt", "$createdAt"] },
        },
      },
    },
    {
      $project: {
        orderCount: 1,
        // Convert ms → days, round to two decimals
        avgLeadTimeDays: {
          $round: [{ $divide: ["$avgLeadTimeMs", 86400000] }, 2],
        },
      },
    },
    { $sort: { avgLeadTimeDays: 1 } }, // fastest suppliers first
  ]);
}

/* -----------------------------------------------------------------
 * Export the six functions with the exact names the controller uses.
 * ----------------------------------------------------------------- */
module.exports = {
  getInventorySummary,
  getLowStock,
  getPurchaseOrderStats,
  getTransferStats,
  getShipmentStats,
  getSupplierStats,
};
