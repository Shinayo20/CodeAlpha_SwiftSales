const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const withTransaction = require("../utils/withTransaction");

const { STATUS_TRANSITIONS } = Order;

/* Checkout */
const placeOrder = asyncHandler(async (req, res) => {
  const { idempotencyKey, shipping } = req.body;
  const userId = req.user._id;

  let result;
  try {
    result = await withTransaction(async (session) => {
      //same key again (double click, retry): return the order already made
      const duplicate = await Order.findOne({
        user: userId,
        idempotencyKey,
      }).session(session);
      if (duplicate) return { order: duplicate, created: false };

      const cart = await Cart.findOne({ user: userId }).session(session);
      if (!cart || cart.items.length === 0) {
        throw new AppError("Your cart is empty", 400);
      }

      //re-read the products inside the transaction, never trust the cart
      const products = await Product.find({
        _id: { $in: cart.items.map((item) => item.product) },
      }).session(session);
      const byId = new Map(products.map((p) => [p._id.toString(), p]));

      const items = [];
      for (const { product: productId, quantity } of cart.items) {
        const product = byId.get(productId.toString());
        if (!product || !product.isActive) {
          throw new AppError(
            `${product?.name ?? "An item"} is no longer available`,
            409,
          );
        }
        //conditional decreament, only suceed if enough stock is left.
        //if two buyers want the last item, only one update matches
        const update = await Product.updateOne(
          { _id: productId, isActive: true, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } },
          { session },
        );
        if (update.modifiedCount !== 1) {
          throw new AppError(`Not enough stock for ${product.name}`, 409);
        }

        items.push({
          product: productId,
          name: product.name,
          price: product.price,
          quantity,
        });
      }

      const total = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );

      const [order] = await Order.create(
        [{ user: userId, items, shipping, total, idempotencyKey }],
        { session },
      );

      await Cart.updateOne(
        { user: userId },
        { $set: { items: [] } },
        { session },
      );

      return { order, created: true };
    });
  } catch (err) {
    // two identical requests at the same moment: the unique index stops one
    if (err.code === 11000) {
      const duplicate = await Order.findOne({ user: userId, idempotencyKey });
      if (duplicate) return res.json({ order: duplicate });
    }
    throw err;
  }

  res.status(result.created ? 201 : 200).json({ order: result.order });
});

// Cancel and restock (are shared by the customer and admin)

//The status check inside filter makes the flip happen only once
//So a double click can never restock the same items twice.

const cancelAndRestock = (filter) =>
  withTransaction(async (session) => {
    const order = await Order.findOneAndUpdate(
      filter,
      { status: "cancelled" },
      { new: true, session },
    );
    if (!order) return null;

    await Product.bulkWrite(
      order.items.map((item) => ({
        updateOne: {
          filter: { _id: item.product },
          update: { $inc: { stock: item.quantity } },
        },
      })),
      { session },
    );

    return order;
  });

/* Customer */
const listMyOrders = asyncHandler(async (req, res) => {
  const { page, limit } = req.valid.query;
  const filter = { user: req.user._id };

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  res.json({ orders, total, page, limit });
});

//someone else's order returns 404, the same as an id that doesn't exist.
//A 403 would confitm the order exists, which helps people guess ids
const getMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new AppError("Order not found", 404);

  res.json({ order });
});

const cancelMyOrder = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id, user: req.user._id };

  const order = await Order.findOne(filter);
  if (!order) throw new AppError("Order not found", 404);
  if (order.status !== "pending") {
    throw new AppError("Only pending orders can be cancelled", 409);
  }

  const cancelled = await cancelAndRestock({ ...filter, status: "pending" });
  if (!cancelled) {
    throw new AppError("This order can no longer be cancelled", 409);
  }

  res.json({ order: cancelled });
});

/* Admin */
const listAllOrders = asyncHandler(async (req, res) => {
  const { page, limit, status } = req.valid.query;
  const filter = status ? { status } : {};

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  res.json({ orders, total, page, limit });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError("Order not found", 404);

  if (!STATUS_TRANSITIONS[order.status].includes(status)) {
    throw new AppError(
      `Cannot change an order from ${order.status} to ${status}`,
      409,
    );
  }

  //only update if the status is what we just read
  const filter = { _id: order._id, status: order.status };

  const updated =
    status === "cancelled"
      ? await cancelAndRestock(filter)
      : await Order.findOneAndUpdate(filter, { status }, { new: true });

  if (!updated)
    throw new AppError("The order was changed, refresh and try again", 409);

  res.json({ order: updated });
});

module.exports = {
  placeOrder,
  listMyOrders,
  getMyOrder,
  cancelMyOrder,
  listAllOrders,
  updateOrderStatus,
};
