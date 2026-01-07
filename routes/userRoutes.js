import express from 'express';
import {
  // ... existing imports ...
  getCart,
  addToCart,
  removeFromCart,
  clearCart
} from '../controllers/userController.js';
import { protect, admin } from '../middleware/auth.js';
// import User from '../models/User.js';



const router = express.Router();

// ... EXISTING ROUTES (register, login, profile, etc.) ...

// ==================== CART ROUTES ====================

// ✅ GET user's cart
router.get('/cart', protect, getCart);

// ✅ ADD/UPDATE item in cart
router.post('/cart', protect, addToCart);

// ✅ REMOVE item from cart
router.delete('/cart/:productId', protect, removeFromCart);

// ✅ CLEAR entire cart
router.delete('/cart', protect, clearCart);

// ==================== PROFILE ROUTE (with cart) ====================
// Agar tumhara existing profile route hai, usko update karo ya ye naya banado

router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: 'cart.product',
        select: 'name price image description'
      })
      .select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }
    
    res.json({
      success: true,
      data: user
    });
    
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
});

// ==================== PUBLIC AUTH ROUTES ====================
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// ✅ LOGIN ROUTE
// ✅ LOGIN ROUTE - FIXED RESPONSE FORMAT
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Create token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || 'secret123',
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token: token, // ✅ FIXED: token at root level
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || 'user'
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// ✅ REGISTER ROUTE - FIXED RESPONSE FORMAT
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password
    });

    // Generate token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || 'secret123',
      { expiresIn: '30d' }
    );

    res.status(201).json({
      success: true,
      token: token, // ✅ FIXED: token at root level
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || 'user'
      }
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

export default router;