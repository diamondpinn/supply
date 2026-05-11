/**
 * src/models/Product.js
 * ---------------------------
 * Represents a single SKU that lives in a specific warehouse.
 * Fields used by the reports:
 *   • price          – unit cost (Number)
 *   • quantity       – current on‑hand units (Number)
 *   • reorderLevel   – safety‑stock trigger (Number)
 *   • warehouseId    – ObjectId reference to a Warehouse document
 *
 * Additional fields (name, sku, description…) are optional but useful
 * when you later build the UI.
 *
 * Indexes:
 *   • warehouseId  – fast grouping for inventory‑summary
 *   • quantity + reorderLevel – fast low‑stock filter
 */
const mongoose = require("mongoose");
const { Schema } = mongoose;

const ProductSchema = new Schema(
  {
    name: { type: String, required: true },
    sku: { type: String, unique: true, trim: true },
    description: { type: String },

    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 0 },
    reorderLevel: { type: Number, required: true, min: 0 },

    // Reference to a Warehouse collection (you may already have a model called Warehouse)
    warehouseId: {
      type: Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
      index: true, // <-- important for `$group` on warehouseId
    },
  },
  { timestamps: true },
);

/* Compound index that makes the low‑stock query fast:
   We want an index that covers both fields used in the $expr compare.
   MongoDB can use a single-field index on `quantity` and then
   evaluate the `$lte` against `reorderLevel` without a full scan. */
ProductSchema.index({ quantity: 1, reorderLevel: 1 });

module.exports = mongoose.model("Product", ProductSchema);
