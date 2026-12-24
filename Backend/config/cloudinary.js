const cloudinary = require("cloudinary");
const config = require("./env");

cloudinary.config({
  cloud_name: config.cloudinary.cloudinaryName,
  api_key: config.cloudinary.cloudinaryKey,
  api_secret: config.cloudinary.cloudinarySecret,
  secure: true,
});

module.exports = cloudinary;
