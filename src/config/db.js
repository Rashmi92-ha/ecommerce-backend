const mongoose = require("mongoose");
const logger = require("../utils/logger");

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing");
    }

    const dns = require("node:dns").promises;

    const checkMongoDNS = async () => {
      const uri = process.env.MONGO_URI;
      const hostname = new URL(uri).hostname;

      logger.info(`Checking MongoDB DNS for: ${hostname}`);

      const records = await dns.resolveSrv(`_mongodb._tcp.${hostname}`);

      logger.info("MongoDB SRV records resolved", { records });
    };
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
    });

    logger.info(`MongoDB connected: ${conn.connection.host}`);

    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB disconnected");
    });

    mongoose.connection.on("error", (err) => {
      logger.error("MongoDB connection error", {
        message: err.message,
      });
    });

    return conn;
  } catch (error) {
    logger.error("MongoDB connection failed", {
      name: error.name,
      message: error.message,
      cause: error.cause?.message,
    });

    throw error;
  }
};

module.exports = connectDB;
