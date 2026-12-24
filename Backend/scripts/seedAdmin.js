const mongoose = require("mongoose");
const User = require("../models/User");
const config = require("../config/env");

(async function seedAdmin() {
  const { ADMIN_NAME = "Admin", ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  try {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first");
    }
    const email = ADMIN_EMAIL.toLowerCase();
    await mongoose.connect(config.mongoUri);
    if (await User.findOne({ email })) {
      console.log("Admin already exists");
    } else {
      await User.create({
        name: ADMIN_NAME,
        email,
        password: ADMIN_PASSWORD,
        isVerified: true,
        role: "admin",
      });
      console.log("Admin created!");
    }
  } catch (err) {
    console.log(`Unable to create admin: ${err}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
