const { z } = require("zod");
const { objectId } = require("./commonValidators");

const initializeSchema = z.object({ orderId: objectId });

const referenceParams = z.object({
  reference: z
    .string()
    .trim()
    .min(5)
    .max(100)
    .regex(/^[\w.-]+$/, "Invalid reference"),
});

module.exports = { initializeSchema, referenceParams };
