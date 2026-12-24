const Product = require("../models/Product");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const {
  uploadToCloudinary,
  deleteFromCloudinary,
} = require("../utils/uploadToCloudinary");

const uploadAll = (files) =>
  Promise.all(files.map((file) => uploadToCloudinary(file.buffer)));

const deleteAll = (images = []) =>
  Promise.allSettled(
    images.map((image) => deleteFromCloudinary(image.publicId)),
  );

// ---------- Admin ----------

const createProduct = asyncHandler(async (req, res) => {
  const images = await uploadAll(req.files);

  try {
    const product = await Product.create({
      ...req.body,
      images,
      createdBy: req.user._id,
    });
    res.status(201).json({ product });
  } catch (err) {
    await deleteAll(images); // do not leave orphan images in Cloudinary
    throw err;
  }
});

const updateProduct = asyncHandler(async (req, res) => {
  const hasFiles = Boolean(req.files?.length);

  if (Object.keys(req.body).length === 0 && !hasFiles) {
    throw new AppError("Nothing to update", 400);
  }

  const existing = await Product.findById(req.params.id);
  if (!existing) throw new AppError("Product not found", 404);

  const changes = { ...req.body };
  let newImages = [];

  // New files replace the old images
  if (hasFiles) {
    newImages = await uploadAll(req.files);
    changes.images = newImages;
  }

  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: changes },
      { new: true, runValidators: true },
    );
    if (hasFiles) await deleteAll(existing.images);
    res.json({ product });
  } catch (err) {
    await deleteAll(newImages);
    throw err;
  }
});

// Soft delete: hide the product so old orders can still reference it.
// To restore, PATCH with { "isActive": true }.
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, {
    isActive: false,
  });

  if (!product) throw new AppError("Product not found", 404);

  res.status(204).send();
});

// ---------- Shared list logic ----------

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const sortMap = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: -1 },
  name_asc: { name: 1, _id: 1 },
  name_desc: { name: -1, _id: -1 },
};

// Customers only ever see active products. Admins see everything.
const runListQuery = async (query, { activeOnly }) => {
  const { page, limit, search, category, minPrice, maxPrice, sort, status } =
    query;

  const filter = activeOnly ? { isActive: true } : {};

  //Admin only: narrowed to active or hidden (deleted) products
  if (!activeOnly && status === "active") filter.isActive = true;
  if (!activeOnly && status === "inactive") filter.isActive = false;

  if (category) filter.category = category;
  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortMap[sort])
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return { products, total, page, limit };
};

// ---------- Public ----------

const listProducts = asyncHandler(async (req, res) => {
  res.json(await runListQuery(req.valid.query, { activeOnly: true }));
});

const getProductAdmin = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError("Product not found", 404);

  res.json({ product });
});

const listCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct("category", { isActive: true });
  res.json({ categories: categories.sort() });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    isActive: true,
  });

  if (!product) throw new AppError("Product not found", 404);

  res.json({ product });
});

// ---------- Admin list (includes hidden products) ----------

const listAllProducts = asyncHandler(async (req, res) => {
  res.json(await runListQuery(req.valid.query, { activeOnly: false }));
});

module.exports = {
  createProduct,
  updateProduct,
  deleteProduct,
  listProducts,
  listCategories,
  getProduct,
  listAllProducts,
  getProductAdmin,
};
