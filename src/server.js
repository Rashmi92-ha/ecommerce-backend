require("dotenv").config({ quiet: true });
const checkEnv = require("./config/env");
checkEnv();

const mongoose = require("mongoose");
const app = require("./app");
const connectDB = require("./config/db");
const logger = require("./utils/logger");

const PORT = process.env.PORT || 5000;
let server;

connectDB().then(() => {
  server = app.listen(PORT, () => {
    logger.info(`Server running on http://localhost:${PORT}`);
  });
});

// Stop accepting requests, close the database, then exit
const shutdown = (signal) => {
  logger.info(`${signal} received, shutting down`);
  if (!server) return process.exit(0);
  server.close(async () => {
    await mongoose.connection.close();
    process.exit(0);
  });
};
process.on("SIGTERM", () => shutdown("SIGTERM")); // sent by hosts like Render
process.on("SIGINT", () => shutdown("SIGINT")); // Ctrl + C

// Errors nobody handled: log them, then exit (a host will restart the app)
const fail = (label) => (err) => {
  logger.error(`${label}: ${err && err.stack ? err.stack : err}`);
  setTimeout(() => process.exit(1), 500); // short delay so the log line is written
};
process.on("unhandledRejection", fail("Unhandled rejection"));
process.on("uncaughtException", fail("Uncaught exception"));
