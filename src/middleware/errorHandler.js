const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Server error";

  //Duplicate key (unique index) from MongoDB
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

  // Hide internal details for unexpected errors in production
  if (statusCode === 500 && process.env.NODE_ENV === "production") {
    message = "Something went wrong";
  }

  res.status(statusCode).json({ success: false, message });
};

module.exports = errorHandler;
