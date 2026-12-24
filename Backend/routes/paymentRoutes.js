const express = require("express");
const { initializePayment, verifyPayment } = require("../controllers/paymentController");
const validateSchema = require("../middlewares/validateSchema");
const { protect } = require("../middlewares/authMiddleware");
const { initializeSchema, referenceParams } = require("../validators/paymentValidators");

const router = express.Router();

//The webhook need raw body that's why it is mounted in app.js

router.use(protect);

router.post("/initialize", validateSchema(initializeSchema), initializePayment);
router.get("/verify/:reference", validateSchema(referenceParams, "params"), verifyPayment);

module.exports = router;
