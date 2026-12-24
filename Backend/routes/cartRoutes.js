const express = require('express');
const { getCart, addItem, updateQuantity, removeItem, clearCart } = require('../controllers/cartController');
const { protect } = require('../middlewares/authMiddleware');
const validateSchema = require('../middlewares/validateSchema');
const { addItemV, updateQuantityV, cartItemParams } = require('../validators/cartValidators');

const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.post('/items', validateSchema(addItemV), addItem);
router.patch('/items/:productId', validateSchema(cartItemParams, 'params'), validateSchema(updateQuantityV), updateQuantity);
router.delete('/items/:productId', validateSchema(cartItemParams, 'params'), removeItem);
router.delete('/', clearCart);

module.exports = router;