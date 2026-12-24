const cloudinary = require("../config/cloudinary").v2;

const uploadToCloudinary = (buffer, folder = "products") => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder, resource_type: "image" }, (err, result) => {
        if (err) return reject(err);
        resolve({ url: result.secure_url, publicId: result.public_id });
      })
      .end(buffer);
  });
};

const deleteFromCloudinary = (publicId) =>
  cloudinary.uploader.destroy(publicId).catch(() => null);

module.exports = { uploadToCloudinary, deleteFromCloudinary };
