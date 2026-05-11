/**
 * server.js
 * -------------------------------------------------
 * 1️⃣  Import the app that was built in src/app.js
 * 2️⃣  Connect to MongoDB (using Mongoose)
 * 3️⃣  Start listening on the desired port
 * -------------------------------------------------
 */

require("dotenv").config(); // ensures .env is read before anything else

const http = require("http");
const mongoose = require("mongoose");
const app = require("./src/app"); // <-- the Express app we just exported

// -----------------------------------------------------------------
// 1️⃣  MongoDB connection
// -----------------------------------------------------------------
const DB_URI = process.env.MONGO_URI || "mongodb://localhost:27017/supply-demo";

mongoose
  .connect(DB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("🗄️  MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

// -----------------------------------------------------------------
// 2️⃣  Start the HTTP server
// -----------------------------------------------------------------
const PORT = process.env.PORT || 3001;

// Using http.createServer gives you easy access to server events
const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`🚀 Server listening at http://localhost:${PORT}`);
});
