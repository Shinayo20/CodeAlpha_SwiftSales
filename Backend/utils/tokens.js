const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const config = require("../config/env");
const RefreshToken = require("../models/RefreshToken");

const isProd = config.nodeEnv === "production";

const signAccessToken = (userId) => {
  return jwt.sign({ id: userId.toString() }, config.jwt.accessToken, {
    expiresIn: config.jwt.accessExpires,
  });
};

const signRefreshToken = (userId) => {
  return jwt.sign({ id: userId.toString() }, config.jwt.refreshToken, {
    expiresIn: config.jwt.refreshExpires,
    jwtid: crypto.randomUUID(),
  });
};

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const createRefreshToken = async (userId) => {
  const token = signRefreshToken(userId);
  const { exp } = jwt.decode(token);

  await RefreshToken.create({
    user: userId,
    tokenHash: hashToken(token),
    expiresAt: new Date(exp * 1000),
  });

  return token;
};

const baseCookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  path: "/api/auth",
};

const refreshCookieOptions = {
  ...baseCookieOptions,
  maxAge: 60 * 60 * 1000,
};

module.exports = {
  signAccessToken,
  signRefreshToken,
  createRefreshToken,
  hashToken,
  baseCookieOptions,
  refreshCookieOptions,
};
