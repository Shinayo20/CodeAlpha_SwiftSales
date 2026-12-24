const multer = require("multer");
const AppError = require("../utils/AppError");

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGES = 5;

// Step 1: multer reads the upload into memory and applies the basic limits
const multerImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: MAX_IMAGES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED.includes(file.mimetype)) {
      return cb(new AppError("Only JPEG, PNG or WebP images are allowed", 415));
    }
    cb(null, true);
  },
}).array("images", MAX_IMAGES);

// Step 2: check the first bytes of the file, because mimetype can be faked
const isImageReal = (buf) => {
  if (!buf || buf.length < 12) return false;

  const jpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png = buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const webp =
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP";

  return jpeg || png || webp;
};

// Step 3: the middleware you put on the route.
// required: true  -> at least one image must be sent (creating a product)
// required: false -> images are optional (updating a product). A plain JSON
//                    request has no files at all and passes straight through.
const buildUpload =
  ({ required }) =>
  (req, res, next) => {
    multerImages(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        const message =
          err.code === "LIMIT_FILE_SIZE"
            ? "Each image must be 2MB or less"
            : `You can upload at most ${MAX_IMAGES} images (field name: images)`;
        return next(new AppError(message, 400));
      }
      if (err) return next(err);

      if (!req.files || req.files.length === 0) {
        if (required) {
          return next(
            new AppError("No images uploaded (field name: images)", 400),
          );
        }
        return next();
      }

      if (!req.files.every((file) => isImageReal(file.buffer))) {
        return next(
          new AppError("One or more files are not valid images", 415),
        );
      }

      next();
    });
  };

module.exports = {
  imagesUpload: buildUpload({ required: true }),
  optionalImagesUpload: buildUpload({ required: false }),
};
