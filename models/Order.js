import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  image: {
    type: String
  },
  price: {
    type: Number,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  }
});

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  orderItems: [orderItemSchema],
  shippingAddress: {
    name: String,
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['COD', 'Card', 'UPI', 'Wallet'],
    default: 'COD'
  },
  paymentResult: {
    id: String,
    status: String,
    update_time: String,
    email_address: String
  },
  itemsPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  taxPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  shippingPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  totalPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  isPaid: {
    type: Boolean,
    default: false
  },
  paidAt: {
    type: Date
  },
  isDelivered: {
    type: Boolean,
    default: false
  },
  deliveredAt: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending'
  }
}, {
  timestamps: true
});

// ✅ FIXED: Remove the pre('save') hook that uses 'next'
// Delete this problematic pre-save hook from your Order model
/*
orderSchema.pre('save', function(next) {
  this.itemsPrice = this.orderItems.reduce(
    (acc, item) => acc + (item.price * item.quantity), 
    0
  );
  
  // Simple calculation example
  this.taxPrice = this.itemsPrice * 0.18;
  this.shippingPrice = this.itemsPrice > 1000 ? 0 : 50;
  this.totalPrice = this.itemsPrice + this.taxPrice + this.shippingPrice;
  
  next();
});
*/

// ✅ INSTEAD: Use a method to calculate prices
orderSchema.methods.calculatePrices = function() {
  this.itemsPrice = this.orderItems.reduce(
    (acc, item) => acc + (item.price * item.quantity), 
    0
  );
  
  this.taxPrice = this.itemsPrice * 0.18;
  this.shippingPrice = this.itemsPrice > 100 ? 0 : 5.99;
  this.totalPrice = this.itemsPrice + this.taxPrice + this.shippingPrice;
  
  return this;
};

// ✅ Or use pre-save without next parameter
orderSchema.pre('save', function() {
  if (this.orderItems && this.orderItems.length > 0) {
    const itemsPrice = this.orderItems.reduce(
      (acc, item) => acc + (item.price * item.quantity), 
      0
    );
    
    // Only calculate if not already set
    if (!this.itemsPrice) {
      this.itemsPrice = itemsPrice;
      this.taxPrice = itemsPrice * 0.18;
      this.shippingPrice = itemsPrice > 100 ? 0 : 5.99;
      this.totalPrice = this.itemsPrice + this.taxPrice + this.shippingPrice;
    }
  }
});

const Order = mongoose.model('Order', orderSchema);

export default Order;