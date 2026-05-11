/**
 * src/models/PurchaseOrder.js
 * ---------------------------
 * One purchase order placed with a supplier.
 * Fields used by the reports:
 *   • status       – e.g. 'draft','pending','approved','delivered','cancelled'
 *   • totalAmount  – sum of line‑item amounts (Number)
 *   • supplierId   – ObjectId reference to a Supplier document
 *   • createdAt    – when the PO was opened (auto‑added by timestamps)
 *   • deliveredAt – when the PO was marked delivered (null while pending)
 *
 * Indexes:
 *   • status      – grouping for PO‑summary & supplier‑performance
 *   • supplierId  – grouping for supplier‑performance
 *   • createdAt   – useful for date‑range filtering
 */
const mongoose = require("mongoose");
const { Schema } = mongoose;

const PurchaseOrderSchema = new Schema(
  {
    // Human‑readable reference / PO number (optional but handy)
    poNumber: { type: String, unique: true, trim: true },

    // Reference to a Supplier collection (you may already have a Supplier model)
    supplierId: {
      type: Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
      index: true, // fast grouping per supplier
    },

    status: {
      type: String,
      enum: ["draft", "pending", "approved", "delivered", "cancelled"],
      required: true,
      index: true, // fast grouping for the PO summary
    },

    totalAmount: { type: Number, required: true, min: 0 },

    // When the PO was actually delivered – set only when status === 'delivered'
    deliveredAt: { type: Date },

    // Optional: an array of line items (product, qty, unit price)
    // Not required for the analytics but useful for later features
    items: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: { type: Number, required: true, min: 1 },
        unitPrice: { type: Number, required: true, min: 0 },
      },
    ],
  },
  { timestamps: true }, // creates createdAt & updatedAt automatically
);

/* Indexes that complement the aggregation pipelines */
PurchaseOrderSchema.index({ status: 1 });
PurchaseOrderSchema.index({ supplierId: 1 });
PurchaseOrderSchema.index({ createdAt: 1 }); // for date filtering in supplier‑performance

module.exports = mongoose.model("PurchaseOrder", PurchaseOrderSchema);
