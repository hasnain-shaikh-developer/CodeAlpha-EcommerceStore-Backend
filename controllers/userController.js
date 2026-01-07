// ==================== CART CONTROLLERS ====================
import User from '../models/User.js';
import Product from '../models/Product.js';
// @desc    Get user's cart
// @route   GET /api/users/cart
// @access  Private
export const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: 'cart.product',
        select: 'name price image'
      })
      .select('cart');
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }
    
    res.json({
      success: true,
      data: user.cart
    });
    
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
};

// @desc    Add/Update item in cart
// @route   POST /api/users/cart
// @access  Private
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    
    // Validate input
    if (!productId) {
      return res.status(400).json({ 
        success: false, 
        error: 'Product ID is required' 
      });
    }
    
    if (typeof quantity !== 'number') {
      return res.status(400).json({ 
        success: false, 
        error: 'Quantity must be a number' 
      });
    }
    
    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ 
        success: false, 
        error: 'Product not found' 
      });
    }
    
    // Find user
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }
    
    // Find existing cart item
    const cartItemIndex = user.cart.findIndex(
      item => item.product.toString() === productId
    );
    
    if (cartItemIndex > -1) {
      // Update quantity
      user.cart[cartItemIndex].quantity += quantity;
      
      // Remove if quantity becomes 0 or less
      if (user.cart[cartItemIndex].quantity <= 0) {
        user.cart.splice(cartItemIndex, 1);
      }
    } else {
      // Add new item (only if quantity > 0)
      if (quantity > 0) {
        user.cart.push({ 
          product: productId, 
          quantity: quantity 
        });
      } else {
        return res.status(400).json({ 
          success: false, 
          error: 'Quantity must be positive to add new item' 
        });
      }
    }
    
    await user.save();
    
    // Get updated cart with populated product details
    const updatedUser = await User.findById(req.user.id)
      .populate({
        path: 'cart.product',
        select: 'name price image'
      })
      .select('cart');
    
    res.json({
      success: true,
      message: 'Cart updated successfully',
      data: updatedUser.cart
    });
    
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/users/cart/:productId
// @access  Private
export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }
    
    // Filter out the item to remove
    const initialLength = user.cart.length;
    user.cart = user.cart.filter(
      item => item.product.toString() !== productId
    );
    
    if (user.cart.length === initialLength) {
      return res.status(404).json({ 
        success: false, 
        error: 'Item not found in cart' 
      });
    }
    
    await user.save();
    
    // Get updated cart
    const updatedUser = await User.findById(req.user.id)
      .populate({
        path: 'cart.product',
        select: 'name price image'
      })
      .select('cart');
    
    res.json({
      success: true,
      message: 'Item removed from cart',
      data: updatedUser.cart
    });
    
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
};

// @desc    Clear entire cart
// @route   DELETE /api/users/cart
// @access  Private
export const clearCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }
    
    user.cart = [];
    await user.save();
    
    res.json({
      success: true,
      message: 'Cart cleared successfully',
      data: []
    });
    
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Server error' 
    });
  }
};

