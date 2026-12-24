const crypto = require("crypto");
const config = require("../config/env");
const AppError = require("./AppError");

const BASE_URL = "https://api.paystack.co";

const secretKey = () => {
  const key = config.paystack?.secretKey;
  if (!key) throw new AppError("Payments are not configured", 503);
  return key;
};

async function call(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${secretKey()}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(15_000),
    });
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError("Could not reach the payment provider", 504);
  }

  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.status) {
    throw new AppError(body?.message || "Payment provider error", 502);
  }
  return body.data;
}

// amount in kobo, which is how we store money everywhere
const initialize = ({ email, amount, reference, callbackUrl, metadata }) =>
  call("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email,
      amount,
      currency: "NGN",
      reference,
      callback_url: callbackUrl,
      metadata,
    }),
  });

const verify = (reference) =>
  call(`/transaction/verify/${encodeURIComponent(reference)}`);

/* Paystack signs the RAW request body with HMAC SHA512 using the secret key. If the body was parsed and re-serailised first (expre.json), the bytes change and the signature never matches. That is why the webhook route must receive the raw body.

timingSafeEqual compares in constant time, so an attacjer cannot guess the signature one character at a time by measuring how fast we answer.
*/

function isValidSignature(rawBody, signature) {
  if (!Buffer.isBuffer(rawBody) || typeof signature !== "string") return false;

  const expected = crypto
    .createHmac("sha512", secretKey())
    .update(rawBody)
    .digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { initialize, verify, isValidSignature };
