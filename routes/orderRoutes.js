// routes/orderRoutes.js
import express from 'express';
import {
  createOrder,
  getOrderById,
  getMyOrders,
  getOrders,
  updateOrderToPaid,
  updateOrderToDelivered,
  updateOrderStatus
} from '../controllers/orderController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Protected routes
router.route('/')
  .post(protect, createOrder)      // POST /api/orders
  .get(protect, admin, getOrders); // GET /api/orders (Admin only)

router.route('/myorders')
  .get(protect, getMyOrders); // GET /api/orders/myorders

router.route('/:id')
  .get(protect, getOrderById); // GET /api/orders/:id

router.route('/:id/pay')
  .put(protect, updateOrderToPaid); // PUT /api/orders/:id/pay

// Admin only routes
router.route('/:id/deliver')
  .put(protect, admin, updateOrderToDelivered); // PUT /api/orders/:id/deliver

router.route('/:id/status')
  .put(protect, admin, updateOrderStatus); // PUT /api/orders/:id/status

export default router;