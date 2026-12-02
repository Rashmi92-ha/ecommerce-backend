const logger = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Server error";

  // Duplicate key (unique index)
  if (err.code === 11000) {
    statusCode = 409;
    message = "Duplicate value: " + Object.keys(err.keyValue).join(", ");
  }

  // Mongoose schema validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // Invalid ObjectId that reached Mongoose
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Malformed JSON or oversized body (from express.json)
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  }
  if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body too large";
  }

  // Log by severity (never log req.body: it may contain passwords)
  if (statusCode >= 500) {
    logger.error(
      `${req.method} ${req.originalUrl} - ${err.stack || err.message}`,
    );
  } else {
    logger.warn(`${req.method} ${req.originalUrl} ${statusCode} - ${message}`);
  }

  // Hide internal details for unexpected errors in production
  if (statusCode === 500 && process.env.NODE_ENV === "production") {
    message = "Something went wrong";
  }

  res.status(statusCode).json({ success: false, message });
};

module.exports = errorHandler;
