const express = require('express');
const { check } = require('express-validator');
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const router = express.Router();

const orderValidation = [
  check('orderItems', 'Order items are required and cannot be empty').isArray({ min: 1 }),
  check('shippingAddress.address', 'Shipping address is required').not().isEmpty(),
  check('shippingAddress.city', 'Shipping city is required').not().isEmpty(),
  check('shippingAddress.postalCode', 'Shipping postal code is required').not().isEmpty(),
  check('shippingAddress.country', 'Shipping country is required').not().isEmpty()
];

// @route   POST /api/orders (Create Order)
// @route   GET /api/orders (Admin Get All Orders)
router
  .route('/')
  .post(protect, orderValidation, createOrder)
  .get(protect, admin, getAllOrders);

// @route   GET /api/orders/myorders (Get My Orders)
router.route('/myorders').get(protect, getMyOrders);

// @route   GET /api/orders/:id (Get Order By ID)
router.route('/:id').get(protect, getOrderById);

// @route   PUT /api/orders/:id/status (Admin Update Status)
router.route('/:id/status').put(protect, admin, updateOrderStatus);

module.exports = router;
