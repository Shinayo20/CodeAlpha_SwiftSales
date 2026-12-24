const bcrypt = require("bcryptjs");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");
// prettier-ignore
const {signAccessToken, createRefreshToken, hashToken, baseCookieOptions, refreshCookieOptions} =  
require("../utils/tokens");
// prettier-ignore
const { hashCode, sendVerificationCode, CODE_TTL_MS } = require('../utils/sendEmailCode');

const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 60 * 1000;

const toSafeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  photoUrl: user.photoUrl,
});

const sendAuth = async (res, user, status = 200) => {
  const refreshToken = await createRefreshToken(user._id);
  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
  res
    .status(status)
    .json({ token: signAccessToken(user._id), user: toSafeUser(user) });
};

const DUMMY_HASH = bcrypt.hashSync("timing-safe-dummy", 12);

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  let user = await User.findOne({ email }).select("+verifyExpires");

  if (user && user.isVerified) {
    throw new AppError("Email already registered", 409);
  }

  if (user) {
    // signed up but never verified: update details, send a new code
    user.name = name;
    user.password = password;
  } else {
    user = new User({ name, email, password, role: "customer" });
  }

  const sentRecently =
    user?.verifyExpires &&
    user?.verifyExpires.getTime() - Date.now() >
      CODE_TTL_MS - RESEND_COOLDOWN_MS;

  if (sentRecently) {
    throw new AppError("Please wait a moment before trying", 429);
  }

  await sendVerificationCode(user);

  res.status(200).json({ message: "Code sent. Check your email." });
});

const verify = asyncHandler(async (req, res) => {
  const { email, code } = req.body;

  //count this try first allow 5 at most
  const user = await User.findOneAndUpdate(
    {
      email,
      isVerified: false,
      verifyExpires: { $gt: new Date() },
      attempts: { $lt: MAX_ATTEMPTS },
    },
    { $inc: { attempts: 1 } },
  ).select("+verifyToken");

  if (!user || user.verifyToken !== hashCode(code)) {
    throw new AppError("Invalid or expired code", 400);
  }

  await User.updateOne(
    { _id: user._id },
    {
      $set: { isVerified: true },
      $unset: { verifyToken: 1, verifyExpires: 1, attempts: 1 },
    },
  );

  await sendAuth(res, user); // verified keep them logged in
});

const resend = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email, isVerified: false }).select(
    "+verifyExpires",
  );

  //code sent less than a minute ago? skip silently
  const sentRecently =
    user?.verifyExpires &&
    user?.verifyExpires.getTime() - Date.now() >
      CODE_TTL_MS - RESEND_COOLDOWN_MS;

  if (user && !sentRecently) await sendVerificationCode(user);

  //same reply whether or not email exists
  res.json({ message: "A new activation code has been sent" });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");

  const ok = user
    ? await user.comparePassword(password)
    : await bcrypt.compare(password, DUMMY_HASH);

  if (!user || !ok) throw new AppError("Invalid email or password", 401);
  if (!user.isActive) throw new AppError("Account disabled", 401);
  if (!user.isVerified) throw new AppError("Please verify your email", 403);

  await sendAuth(res, user);
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    throw new AppError("No refresh token", 401);
  }

  // clear the cookie, optionally delete the stored token, then reject
  const reject = async (message, doc) => {
    if (doc) await doc.deleteOne();
    res.clearCookie("refreshToken", baseCookieOptions);
    throw new AppError(message, 401);
  };

  const stored = await RefreshToken.findOne({ tokenHash: hashToken(token) });

  if (!stored) {
    return await reject("Invalid refresh token");
  }

  if (stored.expiresAt.getTime() < Date.now()) {
    return await reject("Refresh token expired", stored);
  }

  const user = await User.findById(stored.user);

  if (!user) {
    return await reject("User no longer exists", stored);
  }

  if (!user.isActive) {
    return await reject("Account disabled", stored);
  }

  if (!user.isVerified) {
    return await reject("Please verify your email", stored);
  }

  await stored.deleteOne();

  await sendAuth(res, user);
});

const logout = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;

  if (token) {
    await RefreshToken.deleteOne({ tokenHash: hashToken(token) });
  }

  res.clearCookie("refreshToken", baseCookieOptions);
  res.json({ message: "Logged out" });
});

const logoutAll = asyncHandler(async (req, res) => {
  await RefreshToken.deleteMany({ user: req.user._id });
  res.clearCookie("refreshToken", baseCookieOptions);
  res.json({ message: "Logged out of all device" });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: toSafeUser(req.user) });
});
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password");

  if (!(await user.comparePassword(currentPassword))) {
    throw new AppError("Invalid password", 400);
  }

  user.password = newPassword;
  await user.save();

  await RefreshToken.deleteMany({ user: user._id });
  await sendAuth(res, user);
});

//prettier-ignore
module.exports = { register, resend, verify, login, refresh, logout, logoutAll, me, changePassword }
