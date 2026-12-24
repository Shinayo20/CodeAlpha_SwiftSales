const mongoose = require("mongoose");
const config = require("./env");
const logger = require("../utils/logger");

const dbConnect = async () => {
  try {
    await mongoose.connect(config.mongoUri);
    logger.info("MongoDB connected");
  } catch (error) {
    logger.error(`Failed to connect: ${error}`);
    process.exit(1);
  }
};

module.exports = dbConnect;
