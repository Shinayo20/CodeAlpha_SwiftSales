const mongoose = require("mongoose");
const config = require("./config/env");
const dbConnect = require("./config/dbConnect");
const logger = require("./utils/logger");
const app = require("./app");

let server;
let isShuttingdown = false;

const start = async () => {
  await dbConnect();
  server = app.listen(config.port, "0.0.0.0", (err) => {
    if (err) throw err;
    logger.info(`Server running on ${config.port} ${config.nodeEnv}`);
  });
};

const shutdown = (signal, exitCode = 0) => {
  if (isShuttingdown) return;
  isShuttingdown = true;

  logger.info(`${signal} received, shutting down...`);

  setTimeout(() => {
    logger.error("Shutdown timed out, forcing exit...");
    process.exit(1);
  }, 25000).unref();

  if (!server) process.exit(exitCode);

  server.close(async (err) => {
    if (err) {
      logger.error({ err }, "Error closing server");
      exitCode = 1;
    }

    try {
      await mongoose.connection.close();
    } catch (dbErr) {
      logger.error({ err: dbErr }, "Unable to close database connection");
      exitCode = 1;
    }

    process.exit(exitCode);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));

process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on("uncaughtException", (err) => {
  logger.error({ err }, "uncaughtException");
  shutdown("uncaughtException", 1);
});

process.on("unhandledRejection", (err) => {
  logger.error({ err }, "unhandledRejection");
  shutdown("unhandledRejection", 1);
});

start().catch((err) => {
  logger.error({ err }, "Error starting server");
  process.exit(1);
});
