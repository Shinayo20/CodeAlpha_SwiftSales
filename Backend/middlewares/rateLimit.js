const { rateLimit } = require("express-rate-limit");

const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, try again later" },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

// use AFTER validateschema so req.body is clean
const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10, // 10 requests per email per hour
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.body.email,
  message: { message: "Too many requests for this email, try again later" },
});

module.exports = rateLimiter;
module.exports.authLimiter = authLimiter;
module.exports.emailLimiter = emailLimiter;
