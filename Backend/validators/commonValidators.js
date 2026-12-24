const { z } = require("zod");

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");

const idParams = z.object({ id: objectId });

const name = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(100, "Name is too long");

const email = z
  .string()
  .toLowerCase()
  .trim()
  .pipe(z.email("Enter a valid email"));

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password is too long");

const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/\s+/g, ""))
  .pipe(z.string().regex(/^(\+234|0)\d{10}$/, "Enter a valid Nigerian number"));

const pagination = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

module.exports = {
  objectId,
  idParams,
  name,
  password,
  email,
  phone,
  pagination,
};
