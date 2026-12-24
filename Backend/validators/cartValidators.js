const { z } = require("zod");
const { objectId } = require("./commonValidators");
const { MAX_ITEM_QUANTITY } = require("../models/Cart");

const quantity = z
  .number()
  .int("Quantity must be a whole number")
  .min(1, "Quantity must be at least 1")
  .max(
    MAX_ITEM_QUANTITY,
    `You can order at most ${MAX_ITEM_QUANTITY} of an item`,
  );

const addItemV = z.object({ productId: objectId, quantity });

const updateQuantityV = z.object({ quantity });

const cartItemParams = z.object({ productId: objectId });

module.exports = { addItemV, updateQuantityV, cartItemParams };
