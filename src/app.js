/**
 * src/app.js
 * -------------------------------------------------
 * 1️⃣  Create the Express app
 * 2️⃣  Register global middleware (CORS, JSON, logger)
 * 3️⃣  Mount the Reports router under /api/reports
 * 4️⃣  Register error‑handling middleware
 * 5️⃣  Export the ready‑to‑use `app` instance
 * -------------------------------------------------
 */

require("dotenv").config(); // load .env (JWT_SECRET, etc.)

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

// -----------------------------------------------------------------
// 1️⃣  Instantiate Express
// -----------------------------------------------------------------
const app = express();

// -----------------------------------------------------------------
// 2️⃣  Global middleware
// -----------------------------------------------------------------
app.use(cors()); // allow cross‑origin requests
app.use(express.json()); // parse JSON bodies
app.use(morgan("dev")); // request logging (dev mode)

// -----------------------------------------------------------------
// 3️⃣  Authentication middleware (optional)
// -----------------------------------------------------------------
// If the rest of the project already uses a JWT guard you can
// replace the import path below with the shared one.
// const authenticateJwt = require("./middleware/authenticateJwt");

// Uncomment the line below to protect *all* report endpoints.
// If you prefer to protect only some of them, comment this out
// and add the middleware directly in src/routes/report.routes.js.
//app.use("/api/reports", authenticateJwt);

// -----------------------------------------------------------------
// 4️⃣  Mount the Reports router
// -----------------------------------------------------------------
const reportRoutes = require("./routes/report.routes");
app.use("/api/reports", reportRoutes);

const errorHandler = require("./src/middleware/errorHandler");
// ... after app.use('/api/reports', reportRoutes);
app.use(errorHandler);

// -----------------------------------------------------------------
// 5️⃣  Health‑check endpoint (nice for Docker/K8s probes)
// -----------------------------------------------------------------
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date() });
});

// -----------------------------------------------------------------
// 6️⃣  Centralised error‑handling middleware
// -----------------------------------------------------------------
const errorHandler = require("./middleware/errorHandler");
app.use(errorHandler);

// -----------------------------------------------------------------
// 7️⃣  Export the app – used by server.js and by Jest tests
// -----------------------------------------------------------------
module.exports = app;
