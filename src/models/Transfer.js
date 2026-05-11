/**
 * src/models/Transfer.js
 * ---------------------------
 * Represents a movement of stock from one warehouse to another.
 * Fields used by the reports:
 *   • status                – 'completed','pending','cancelled'
 *   • originWarehouse       – ObjectId ref to Warehouse
 *   • destinationWarehouse – ObjectId ref to Warehouse
 *
 * Indexes:
 *   • status – fast grouping for transfer‑activity report
 */
const mongoose = require("mongoose");
const { Schema } = mongoose;

const TransferSchema = new Schema(
  {
    originWarehouse: {
      type: Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },
    destinationWarehouse: {
      type: Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },

    status: {
      type: String,
      enum: ["completed", "pending", "cancelled"],
      required: true,
      index: true, // used by the aggregation
    },

    // Optional: description of why the transfer occurred
    notes: { type: String },

    // Optional: list of items moved (product, qty)
    items: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
  },
  { timestamps: true },
);

/* Indexes */
TransferSchema.index({ status: 1 });

module.exports = mongoose.model("Transfer", TransferSchema);
