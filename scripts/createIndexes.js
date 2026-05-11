/**
 * scripts/createIndexes.js
 * -------------------------------------------------
 * One‑off helper that connects to the MongoDB instance
 * (using the same MONGO_URI you put in .env) and creates
 * the indexes required by the Reports module.
 *
 * Run it once (or whenever you add a new index):
 *
 *   npm run create-indexes
 *
 * -------------------------------------------------
 */

require("dotenv").config(); // loads .env → MONGO_URI, etc.
const mongoose = require("mongoose");

const DB_URI = process.env.MONGO_URI || "mongodb://localhost:27017/supply-demo";

async function createIndexes() {
  try {
    // -----------------------------------------------------------------
    // 1️⃣  Connect to MongoDB
    // -----------------------------------------------------------------
    await mongoose.connect(DB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");

    const db = mongoose.connection.db; // low‑level driver object

    // -----------------------------------------------------------------
    // 2️⃣  Create each index – `createIndex` is idempotent
    // -----------------------------------------------------------------
    // Products
    await db.collection("products").createIndex({ warehouseId: 1 });
    await db
      .collection("products")
      .createIndex({ quantity: 1, reorderLevel: 1 });

    // PurchaseOrders
    await db.collection("purchaseorders").createIndex({ status: 1 });
    await db.collection("purchaseorders").createIndex({ supplierId: 1 });
    await db.collection("purchaseorders").createIndex({ createdAt: 1 });

    // Transfers
    await db.collection("transfers").createIndex({ status: 1 });

    // Shipments
    await db.collection("shipments").createIndex({ status: 1 });

    console.log("✅ All indexes created (or already existed)");

    // -----------------------------------------------------------------
    // 3️⃣  Graceful shutdown
    // -----------------------------------------------------------------
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB – script finished");
    process.exit(0);
  } catch (err) {
    console.error("❌ Index creation failed:", err);
    process.exit(1);
  }
}

// Execute the async function
createIndexes();
