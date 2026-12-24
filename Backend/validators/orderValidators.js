const { z } = require("zod");
const { idParams, pagination, phone } = require("./commonValidators");
const { ORDER_STATUSES } = require("../models/Order");

const text = (label, max) =>
  z
    .string()
    .trim()
    .min(2, `${label} is required`)
    .max(max, `${label} is too long`);

const checkoutSchema = z.object({
  idempotencyKey: z.string().trim().min(8).max(100),
  shipping: z.object({
    fullName: text("Full name", 100),
    phone,
    address: text("Address", 200),
    city: text("City", 100),
    state: text("State", 100),
  }),
});

const myOrdersQuerySchema = pagination;

const adminOrdersQuerySchema = pagination.extend({
  status: z.enum(ORDER_STATUSES).optional(),
});

const updateStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });

module.exports = {
  idParams,
  checkoutSchema,
  myOrdersQuerySchema,
  adminOrdersQuerySchema,
  updateStatusSchema,
};
