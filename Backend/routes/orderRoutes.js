const express = require('express');
const { placeOrder, listMyOrders, getMyOrder, cancelMyOrder, listAllOrders, updateOrderStatus } = require('../controllers/orderController');
const validateSchema = require('../middlewares/validateSchema');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const { idParams, checkoutSchema, myOrdersQuerySchema, adminOrdersQuerySchema, updateStatusSchema } = require('../validators/orderValidators');

const router = express.Router();

router.use(protect);

//admin -- above '/:id'
router.get('/admin/all', restrictTo('admin'), validateSchema(adminOrdersQuerySchema, 'query'), listAllOrders);
router.patch('/admin/:id/status', restrictTo('admin'), validateSchema(idParams, 'params'), validateSchema(updateStatusSchema), updateOrderStatus);

//customer
router.post('/', validateSchema(checkoutSchema), placeOrder);
router.get('/', validateSchema(myOrdersQuerySchema, 'query'), listMyOrders);
router.get('/:id', validateSchema(idParams, 'params'), getMyOrder);
router.patch('/:id/cancel', validateSchema(idParams, 'params'), cancelMyOrder);

module.exports = router;
