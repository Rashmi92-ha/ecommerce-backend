const winston = require("winston");

const { combine, timestamp, errors, json, colorize, printf } = winston.format;
const isProd = process.env.NODE_ENV === "production";

// Readable format for the terminal while developing
const devFormat = combine(
  colorize(),
  timestamp({ format: "HH:mm:ss" }),
  errors({ stack: true }),
  printf(
    ({ level, message, timestamp, stack }) =>
      `${timestamp} ${level}: ${stack || message}`,
  ),
);

const logger = winston.createLogger({
  level: isProd ? "http" : "debug",
  format: combine(timestamp(), errors({ stack: true }), json()),
  transports: [
    new winston.transports.Console({ format: isProd ? undefined : devFormat }),
  ],
});

// Log files only in development (hosts like Render collect console output)
if (!isProd) {
  logger.add(
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
  );
  logger.add(new winston.transports.File({ filename: "logs/combined.log" }));
}

module.exports = logger;
