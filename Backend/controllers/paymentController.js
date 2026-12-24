const crypto = require("crypto");
const Order = require("../models/Order");
const AppError = require("../utils/AppError");
const logger = require("../utils/logger");
const paystack = require("../utils/paystack");
const config = require("../config/env");
const asyncHandler = require("../utils/asyncHandler");

const clientUrl = () => config.clientUrl || "http://localhost:5173";

/* Marks an order as paid. Safe to call any number of times for the same payment

The filter only matches an order that is still 'pending' AND whose total equals the amount that was really paid. The first call flips it to "paid". A second call (Paystack sends the same event twice, or the customer reloads the page) matches nothing and changes nothing, so nothing happens twice.
 */

async function markOrderPaid({ orderId, reference, amount, currency }) {
  if (currency !== "NGN") return { order: null, changed: false };

  const order = await Order.findOneAndUpdate(
    { _id: orderId, status: "pending", total: amount },
    {
      $set: { status: "paid", paidAt: new Date(), paymentReference: reference },
    },
    { new: true },
  );
  if (order) return { order, changed: true };

  const existing = await Order.findById(orderId);

  //Paid for an order that was cancelled in the meantime. Needs a manual refund.
  if (existing?.status === "cancelled") {
    logger.warn(
      { orderId, reference },
      "Payment received for a cancelled order",
    );
  }
  return { order: existing, changed: false };
}

// POST /api/payments/imitialize { orderId }
const initializePayment = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.body.orderId,
    user: req.user._id,
  });
  if (!order) throw new AppError("Order not found", 404);
  if (order.status !== "pending") {
    throw new AppError("This order is not waiting for payment", 409);
  }

  // a new reference for every attempt, Payment rejects a reused one
  const reference = `ord_${order._id}_${crypto.randomBytes(6).toString("hex")}`;

  const data = await paystack.initialize({
    email: req.user.email,
    amount: order.total,
    reference,
    callbackUrl: `${clientUrl()}/order-success.html?id=${order._id}`,
    metadata: { orderId: String(order._id) },
  });

  await Order.updateOne(
    { _id: order._id, status: "pending" },
    { $set: { paymentReference: reference } },
  );

  res.json({ authorizationUrl: data.authorization_url, reference });
});

//GET /api/payments/verify/:reference
//The cutomer lands back here from Paystack. We never trust the direct ,
//We ask paystack directly whether the payment really succedded
const verifyPayment = asyncHandler(async (req, res) => {
  const data = await paystack.verify(req.params.reference);
  const orderId = data.metadata?.orderId;

  //only the owner of the order can look at it
  const order = orderId
    ? await Order.findOne({ _id: orderId, user: req.user._id })
    : null;
  if (!order) throw new AppError("Order not found", 404);

  if (data.status !== "success") {
    return res.json({ paid: false, order });
  }

  const result = await markOrderPaid({
    orderId: order.id,
    reference: data.reference,
    amount: data.amount,
    currency: data.currency,
  });

  const paid = ["paid", "shipped", "delivered"].includes(result.order?.status);
  res.json({ paid, order: result.order });
});

// POST /api/payments/webhook (mounted in app.js BEFORE express.json());
const handleWebhook = asyncHandler(async (req, res) => {
  const signature = req.get("x-paystack-signature");

  if (!paystack.isValidSignature(req.body, signature)) {
    return res.status(401).json({ message: "Invalid signature" });
  }

  let event;
  try {
    event = JSON.parse(req.body.toString("utf8"));
  } catch {
    return res.status(400).json({ message: "Invalid body" });
  }

  if (event.event === "charge.success" && event.data?.status === "success") {
    const { reference, amount, currency, metadata } = event.data;

    if (metadata?.orderId) {
      await markOrderPaid({
        orderId: metadata.orderId,
        reference,
        amount,
        currency,
      });
    }
  }

  // 200 should always be sent for events we handled or ignored, or paystack keeps retrying
  res.sendStatus(200);
});

module.exports = { initializePayment, verifyPayment, handleWebhook };
