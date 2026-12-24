const mongoose = require("mongoose");

const ORDER_STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"];

//which status can move to which delivered and cancelled are final.

const STATUS_TRANSITIONS = {
  pending: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

//snapshot of the product at purchase time. If the admin changes the price or the name later, old orders must still show the customer actually bought.
const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: {
      type: [orderItemSchema],
      validate: (items) => items.length > 0,
    },
    shipping: {
      fullName: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
    },
    status: { type: String, enum: ORDER_STATUSES, default: "pending" },
    total: { type: Number, required: true, min: 0 },
    idempotencyKey: { type: String, required: true },

    // payment (Paystack)
    paymentReference: { type: String }, // the latest reference we started
    paidAt: { type: Date },
  },
  { timestamps: true },
);

orderSchema.index({ user: 1, idempotencyKey: 1 }, { unique: true });
orderSchema.index({ user: 1, createdAt: 1 });
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
module.exports.STATUS_TRANSITIONS = STATUS_TRANSITIONS;
