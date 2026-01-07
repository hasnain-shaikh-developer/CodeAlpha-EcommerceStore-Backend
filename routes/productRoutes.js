// routes/productRoutes.js
import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getProductCategories
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.route('/')
  .get(getProducts)  // GET /api/products
  
router.route('/featured')
  .get(getFeaturedProducts); // GET /api/products/featured
  
router.route('/categories')
  .get(getProductCategories); // GET /api/products/categories

router.route('/:id')
  .get(getProductById); // GET /api/products/:id

// Protected/Admin routes
router.route('/')
  .post(protect, admin, createProduct); // POST /api/products

router.route('/:id')
  .put(protect, admin, updateProduct)    // PUT /api/products/:id
  .delete(protect, admin, deleteProduct); // DELETE /api/products/:id

export default router;