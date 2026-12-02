const mongoose = require("mongoose");
const logger = require("../utils/logger");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    logger.info(`MongoDB connected: ${conn.connection.host}`);

    // Problems after the first connection
    mongoose.connection.on("disconnected", () =>
      logger.warn("MongoDB disconnected"),
    );
    mongoose.connection.on("error", (err) =>
      logger.error(`MongoDB error: ${err.message}`),
    );
  } catch (error) {
    logger.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
