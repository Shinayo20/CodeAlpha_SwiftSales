const { z } = require("zod");
const { name, pagination } = require("./commonValidators");

const productFields = z.object({
  name,
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(2000, "Description cannot exceed 2000 characters"),
  price: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.coerce
      .number()
      .int("Price must be a whole number in kobo")
      .nonnegative("Price must be 0 or greater"),
  ),
  category: z
    .string()
    .trim()
    .min(1, "Category is required")
    .transform((val) => val.toLowerCase()),
  stock: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.coerce
      .number()
      .int("Stock must be a whole number")
      .nonnegative("Stock must be 0 or greater"),
  ),
  isActive: z.preprocess(
    (v) => (v === "true" ? true : v === "false" ? false : v),
    z.boolean(),
  ),
});
const createProductSchema = productFields.extend({
  stock: productFields.shape.stock.default(0),
  isActive: productFields.shape.isActive.default(true),
});

const updateProductSchema = productFields.partial();

const listQueryBase = pagination.extend({
  search: z.string().trim().min(1).max(100).optional(),
  category: z
    .string()
    .trim()
    .min(1)
    .transform((val) => val.toLowerCase())
    .optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  sort: z
    .enum([
      "price_asc",
      "price_desc",
      "newest",
      "oldest",
      "name_asc",
      "name_desc",
    ])
    .default("newest"),
});

const priceRangeValid = (data) =>
  data.minPrice === undefined ||
  data.maxPrice === undefined ||
  data.minPrice <= data.maxPrice;

const priceRangeError = {
  message: "minPrice cannot be greater than maxPrice",
  path: ["minPrice"],
};

const listProductQuerySchema = listQueryBase.refine(
  priceRangeValid,
  priceRangeError,
);

const adminListProductQuerySchema = listQueryBase
  .extend({
    status: z.enum(["all", "active", "inactive"]).default("all"),
  })
  .refine(priceRangeValid, priceRangeError);

module.exports = {
  createProductSchema,
  updateProductSchema,
  listProductQuerySchema,
  adminListProductQuerySchema,
};
