const express = require("express");
const { register, resend, verify, login, refresh, logout, logoutAll, me, changePassword } = require('../controllers/authController');
const validateSchema = require("../middlewares/validateSchema");
const { authLimiter, emailLimiter } = require("../middlewares/rateLimit");
const { registerSchema, loginSchema, changePasswordSchema, verifySchema, resendSchema } = require('../validators/authValidators');
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/register", authLimiter, validateSchema(registerSchema), emailLimiter, register);
router.post("/resend", authLimiter, validateSchema(resendSchema), emailLimiter, resend);
router.post("/verify", authLimiter, validateSchema(verifySchema), emailLimiter, verify);
router.post("/login", authLimiter, validateSchema(loginSchema), login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.post("/logout-all", protect, logoutAll);

router.get("/me", protect, me);

router.patch('/change-password', protect, validateSchema(changePasswordSchema), changePassword);

module.exports = router;
