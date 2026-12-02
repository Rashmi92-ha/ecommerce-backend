const rateLimit = require("express-rate-limit");

const isProd = process.env.NODE_ENV === "production";

const createLimiter = (limit, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });

// General limit for the whole API
exports.apiLimiter = createLimiter(
  isProd ? 300 : 1000,
  "Too many requests, please try again later",
);

// Stricter limit for login and register (stops password guessing)
exports.authLimiter = createLimiter(
  isProd ? 10 : 100,
  "Too many attempts, please try again after 15 minutes",
);
