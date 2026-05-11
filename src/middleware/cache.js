// src/middleware/cache.js
const Redis = require("ioredis");
const redis = new Redis(); // defaults to localhost:6379 – adjust via REDIS_URL env var if needed

/**
 * @param {number} ttlSeconds – how long the cached value lives
 * Returns an Express middleware that tries to serve from cache.
 * If cache miss → proceeds to next handler, then stores the response.
 */
function cache(ttlSeconds) {
  return async (req, res, next) => {
    const cacheKey = `report:${req.originalUrl}`; // unique per endpoint + querystring

    const cached = await redis.get(cacheKey);
    if (cached) {
      // cached data is stored as JSON string
      res.setHeader("X-Cache", "HIT");
      return res.status(200).json(JSON.parse(cached));
    }

    // *** wrap res.json to capture the payload ***
    const originalJson = res.json.bind(res);
    res.json = async (payload) => {
      // store ONLY successful responses (status 2xx)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        await redis.setex(cacheKey, ttlSeconds, JSON.stringify(payload));
        res.setHeader("X-Cache", "MISS");
      }
      return originalJson(payload);
    };
    next();
  };
}

module.exports = cache;
