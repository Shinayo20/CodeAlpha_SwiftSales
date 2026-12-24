const config = require("../config/env");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");

const protect = asyncHandler(async (req, res, next) => {
  const headers = req.headers.authorization;

  if (!headers || !headers.startsWith("Bearer ")) {
    throw new AppError("Please log in", 401); // unauthorize
  }

  const token = headers.split(" ")[1];

  let payload;

  try {
    payload = jwt.verify(token, config.jwt.accessToken);
  } catch {
    throw new AppError("Invalid or expired token", 401); // unauthorize
  }

  const user = await User.findById(payload.id);

  if (!user || !user.isActive)
    throw new AppError(
      "User is no longer available, please create an account",
      401,
    );

  req.user = user;

  next();
});

const restrictTo =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError("You do not have permission to do this", 403)); //Forbidden)
    }
    next();
  };

module.exports = { protect, restrictTo };
