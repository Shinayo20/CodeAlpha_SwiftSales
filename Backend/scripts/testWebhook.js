require("dotenv").config();
const crypto = require("crypto");

const [orderId, total] = process.argv.slice(2);

const body = JSON.stringify({
  event: "charge.success",
  data: {
    status: "success",
    reference: `test_${Date.now()}`,
    amount: Number(total),
    currency: "NGN",
    metadata: { orderId },
  },
});

const signature = crypto
  .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
  .update(body)
  .digest("hex");

fetch("http://localhost:3500/api/payments/webhook", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-paystack-signature": signature,
  },
  body,
}).then((res) => console.log(res.status));
