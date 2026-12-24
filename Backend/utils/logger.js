const pino = require("pino");
const config = require("../config/env");

const isProd = config.nodeEnv === "production";

const logger = pino({
  level: isProd ? "info" : "debug",
  redact: [
    "req.headers.cookie",
    "req.headers.authorization",
    "res.headers['set-cookie']",
  ],
  transport: isProd ? undefined : { target: "pino-pretty" },
});

module.exports = logger;
