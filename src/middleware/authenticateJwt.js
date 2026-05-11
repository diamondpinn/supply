// src/middleware/authenticateJwt.js
const jwt = require("jsonwebtoken");
const ApiError = require("./apiError");

const JWT_SECRET = process.env.JWT_SECRET || "change‑me‑in‑production";

function authenticateJwt(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new ApiError("Missing Authorization header", 401));
  }

  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // attach user info to the request if downstream code needs it
    req.user = payload;
    next();
  } catch (err) {
    return next(new ApiError("Invalid or expired token", 401));
  }
}

module.exports = authenticateJwt;
