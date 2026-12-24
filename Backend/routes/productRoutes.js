const express = require("express");
const { createProduct, updateProduct, deleteProduct, listProducts, listCategories, getProduct, listAllProducts, getProductAdmin } = require("../controllers/productController");
const validateSchema = require("../middlewares/validateSchema");
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const { imagesUpload, optionalImagesUpload } = require("../middlewares/uploadMiddleware");
const { idParams } = require("../validators/commonValidators");
const { createProductSchema, updateProductSchema, listProductQuerySchema, adminListProductQuerySchema } = require("../validators/productValidators");

const router = express.Router();

// public. Fixed paths must stay above "/:id" or "categories" would be read as an id.
router.get("/categories", listCategories);
router.get("/", validateSchema(listProductQuerySchema, "query"), listProducts);

// admin: the list that includes hidden products
router.get("/admin/all", protect, restrictTo("admin"), validateSchema(adminListProductQuerySchema, "query"), listAllProducts);
router.get('/admin/:id', protect, restrictTo('admin'), validateSchema(idParams, 'params'), getProductAdmin);

router.get("/:id", validateSchema(idParams, "params"), getProduct);

// admin. Multer runs before validation because multipart bodies are only
// readable after multer has parsed them.
router.post("/", protect, restrictTo("admin"), imagesUpload, validateSchema(createProductSchema), createProduct);

router.patch("/:id", protect, restrictTo("admin"), validateSchema(idParams, "params"), optionalImagesUpload, validateSchema(updateProductSchema), updateProduct);

router.delete("/:id", protect, restrictTo("admin"), validateSchema(idParams, "params"), deleteProduct);

module.exports = router;
