// scripts/seedData.js
require("dotenv").config();
const mongoose = require("mongoose");

const DB_URI = process.env.MONGO_URI || "mongodb://localhost:27017/supply-demo";

const Product = require("../src/models/Product");
const PurchaseOrder = require("../src/models/PurchaseOrder");
const Transfer = require("../src/models/Transfer");
const Shipment = require("../src/models/Shipment");

async function seed() {
  try {
    await mongoose.connect(DB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");

    // ------------------- Clear existing data (optional) -------------------
    await Promise.all([
      Product.deleteMany({}),
      PurchaseOrder.deleteMany({}),
      Transfer.deleteMany({}),
      Shipment.deleteMany({}),
    ]);
    console.log("🧹 Old data removed");

    // ------------------- Warehouses (dummy ObjectIds) -------------------
    const whA = new mongoose.Types.ObjectId(); // warehouse A
    const whB = new mongoose.Types.ObjectId(); // warehouse B

    // ------------------- Products -------------------
    const products = await Product.insertMany([
      {
        name: "Widget‑A",
        sku: "WGT-A",
        price: 12.5,
        quantity: 200,
        reorderLevel: 30,
        warehouseId: whA,
      },
      {
        name: "Gadget‑B",
        sku: "GDT-B",
        price: 8.2,
        quantity: 8, // deliberately low to appear in low‑stock report
        reorderLevel: 20,
        warehouseId: whB,
      },
      {
        name: "Doohickey‑C",
        sku: "DHC-C",
        price: 4.99,
        quantity: 150,
        reorderLevel: 50,
        warehouseId: whA,
      },
    ]);
    console.log("📦 Inserted products");

    // ------------------- Suppliers (dummy ObjectIds) -------------------
    const supX = new mongoose.Types.ObjectId();
    const supY = new mongoose.Types.ObjectId();

    const now = new Date();

    // ------------------- Purchase Orders -------------------
    const purchaseOrders = await PurchaseOrder.insertMany([
      {
        poNumber: "PO‑001",
        supplierId: supX,
        status: "delivered",
        totalAmount: 1250,
        createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        deliveredAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      },
      {
        poNumber: "PO‑002",
        supplierId: supY,
        status: "pending",
        totalAmount: 560,
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        // deliveredAt: null (pending)
      },
    ]);
    console.log("📝 Inserted purchase orders");

    // ------------------- Transfers -------------------
    await Transfer.insertMany([
      {
        originWarehouse: whA,
        destinationWarehouse: whB,
        status: "completed",
      },
      {
        originWarehouse: whB,
        destinationWarehouse: whA,
        status: "pending",
      },
    ]);
    console.log("🚚 Inserted transfers");

    // ------------------- Shipments -------------------
    await Shipment.insertMany([
      {
        purchaseOrderId: purchaseOrders[0]._id,
        status: "delivered",
        expectedDate: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000),
        deliveryDate: new Date(now.getTime()), // delivered today
      },
      {
        purchaseOrderId: purchaseOrders[1]._id,
        status: "failed",
        expectedDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
        // deliveryDate: null
      },
    ]);
    console.log("📦 Inserted shipments");

    console.log("✅ Seeding complete 🎉");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding error:", err);
    process.exit(1);
  }
}

seed();
