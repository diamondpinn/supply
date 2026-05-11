/**
 * src/models/Shipment.js
 * ---------------------------
 * Tracks the outbound delivery of a PurchaseOrder.
 * Fields used by the reports:
 *   • status          – 'delivered','failed','in‑transit','pending'
 *   • purchaseOrderId – reference back to the PO that is being shipped
 *   • expectedDate    – ETA promised to the customer
 *   • deliveryDate    – actual date the goods arrived (null if not yet delivered)
 *
 * Indexes:
 *   • status – fast grouping for shipment‑performance report
 *   • purchaseOrderId – optional for future joins
 */
const mongoose = require("mongoose");
const { Schema } = mongoose;

const ShipmentSchema = new Schema(
  {
    purchaseOrderId: {
      type: Schema.Types.ObjectId,
      ref: "PurchaseOrder",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["delivered", "failed", "in-transit", "pending"],
      required: true,
      index: true, // grouping for shipment report
    },

    expectedDate: { type: Date },
    deliveryDate: { type: Date },

    // Optional fields for a richer UI
    carrier: { type: String },
    trackingNumber: { type: String },
    notes: { type: String },
  },
  { timestamps: true },
);

/* Indexes */
ShipmentSchema.index({ status: 1 });
ShipmentSchema.index({ purchaseOrderId: 1 });

module.exports = mongoose.model("Shipment", ShipmentSchema);
