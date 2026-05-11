const express = require("express");
const router = express.Router();
const reportController = require("../controllers/report.controller");
const authenticateJwt = require("../middleware/authenticateJwt");

const cache = require("../middleware/cache");

// Cache for 120 seconds (2 minutes)
router.get(
  "/inventory-summary",
  cache(120),
  reportController.getInventorySummary,
);
router.get(
  "/supplier-performance",
  cache(180),
  reportController.getSupplierPerformance,
);

// Protect *all* report endpoints – you can also protect selectively
router.use(authenticateJwt);

router.get("/inventory-summary", reportController.getInventorySummary);
router.get("/low-stock", reportController.getLowStockReport);
router.get("/purchase-orders", reportController.getPOReport);
router.get("/transfers", reportController.getTransferReport);
router.get("/shipments", reportController.getShipmentReport);
router.get("/supplier-performance", reportController.getSupplierPerformance);

module.exports = router;
