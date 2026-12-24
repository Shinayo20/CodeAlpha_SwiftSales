const Cart = require("../models/Cart");
const AppError = require("../utils/AppError");
const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");

const { MAX_ITEM_QUANTITY } = Cart;

const getOrCreateCart = (userId) =>
  Cart.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { items: [] } },
    { upsert: true, new: true },
  );

const assertQuantityAllowed = (product, quantity) => {
  if (quantity > MAX_ITEM_QUANTITY) {
    throw new AppError(
      `You can order at most ${MAX_ITEM_QUANTITY} of one item`,
      400,
    );
  }
  if (quantity > product.stock) {
    throw new AppError(
      product.stock === 0
        ? "Out of stock"
        : `Only ${product.stock} left in stock`,
      409,
    );
  }
};

// Reads price and stock from the product, never from the client
// Totals are calculated here, on the server
const buildCartView = async (cart) => {
  const items = cart?.items ?? [];

  const products = items.length
    ? await Product.find({ _id: { $in: items.map((i) => i.product) } }).select(
        "name price stock isActive images",
      )
    : [];

  const byId = new Map(products.map((p) => [p._id.toString(), p]));

  const lines = items.map((item) => {
    const product = byId.get(item.product.toString());
    const base = { productId: item.product, quantity: item.quantity };

    //deactivate (soft delete) or removed from the database
    if (!product || !product.isActive) {
      return {
        ...base,
        name: product?.name ?? null,
        image: null,
        price: null,
        lineTotal: 0,
        issue: "unavailable",
      };
    }

    return {
      ...base,
      name: product.name,
      image: product.images?.[0]?.url ?? null,
      price: product.price,
      stock: product.stock,
      lineTotal: product.price * item.quantity,
      issue: product.stock >= item.quantity ? null : "insufficient_stock",
    };
  });

  // only lines that can actually be bought count toward the total
  const buyable = lines.filter((line) => !line.issue);

  return {
    items: lines,
    itemCount: buyable.reduce((sum, line) => sum + line.quantity, 0),
    subtotal: buyable.reduce((sum, line) => sum + line.lineTotal, 0),
    hasIssues: buyable.length !== lines.length,
  };
};

const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  res.json({ cart: await buildCartView(cart) });
});

const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) throw new AppError("Product not found", 404);

  const cart = await getOrCreateCart(req.user._id);

  const existing = cart.items.find((item) => item.product.equals(productId));
  const newQuantity = (existing?.quantity ?? 0) + quantity;

  assertQuantityAllowed(product, newQuantity);

  if (existing) {
    existing.quantity = newQuantity;
  } else {
    cart.items.push({ product: productId, quantity: newQuantity });
  }
  await cart.save();

  res.json({ cart: await buildCartView(cart) });
});

const updateQuantity = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  const cart = await Cart.findOne({ user: req.user.id });
  const item = cart?.items.find((i) => i.product.equals(productId));
  if (!item) throw new AppError("Item is not in your cart", 404);

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw new AppError("This product is no longer available, remove it", 409);
  }

  assertQuantityAllowed(product, quantity);

  item.quantity = quantity;
  await cart.save();

  res.json({ cart: await buildCartView(cart) });
});

const removeItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { items: { product: req.params.productId } } },
    { new: true },
  );

  res.json({ cart: await buildCartView(cart) });
});

const clearCart = asyncHandler(async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });

  res.json({ cart: await buildCartView(null) });
});

module.exports = { getCart, addItem, updateQuantity, removeItem, clearCart };
