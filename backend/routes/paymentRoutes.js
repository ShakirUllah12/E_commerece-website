const express = require('express');
const { createPaymentIntent, confirmPayment } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/payments/create-payment-intent
router.post('/create-payment-intent', protect, createPaymentIntent);

// @route   POST /api/payments/confirm
router.post('/confirm', protect, confirmPayment);

module.exports = router;
