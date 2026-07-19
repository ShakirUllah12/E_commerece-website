const express = require('express');
const { check } = require('express-validator');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const router = express.Router();

const productValidation = [
  check('name', 'Product name is required').not().isEmpty(),
  check('description', 'Description is required').not().isEmpty(),
  check('price', 'Price is required and must be a non-negative number').isFloat({ min: 0 }),
  check('category', 'Category is required').not().isEmpty(),
  check('stock', 'Stock is required and must be a non-negative integer').isInt({ min: 0 })
];

// @route   GET /api/products
// @route   POST /api/products (Admin Only)
router
  .route('/')
  .get(getProducts)
  .post(protect, admin, productValidation, createProduct);

// @route   GET /api/products/:id
// @route   PUT /api/products/:id (Admin Only)
// @route   DELETE /api/products/:id (Admin Only)
router
  .route('/:id')
  .get(getProductById)
  .put(protect, admin, productValidation, updateProduct)
  .delete(protect, admin, deleteProduct);

module.exports = router;
