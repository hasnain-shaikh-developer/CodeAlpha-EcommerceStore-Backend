// controllers/productController.js
import Product from '../models/Product.js';
import asyncHandler from 'express-async-handler';

// @desc    Get all products
// @route   GET /api/products
// @access  Public
export const getProducts = asyncHandler(async (req, res) => {
  // Pagination
  const pageSize = 10;
  const page = Number(req.query.page) || 1;
  
  // Search keyword
  const keyword = req.query.keyword 
    ? {
        $or: [
          { name: { $regex: req.query.keyword, $options: 'i' } },
          { description: { $regex: req.query.keyword, $options: 'i' } }
        ]
      }
    : {};

  // Category filter
  const categoryFilter = req.query.category ? { category: req.query.category } : {};

  const filter = { ...keyword, ...categoryFilter };

  const count = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .limit(pageSize)
    .skip(pageSize * (page - 1))
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    products,
    page,
    pages: Math.ceil(count / pageSize),
    count,
    message: 'Products fetched successfully'
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    res.json({
      success: true,
      data: product,
      message: 'Product found'
    });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = asyncHandler(async (req, res) => {
  const { name, price, description, category, image, stock } = req.body;

  const product = new Product({
    name,
    price,
    description,
    category,
    image: image || 'https://via.placeholder.com/300x200?text=Product+Image',
    stock,
    user: req.user._id
  });

  const createdProduct = await product.save();
  
  res.status(201).json({
    success: true,
    data: createdProduct,
    message: 'Product created successfully'
  });
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = asyncHandler(async (req, res) => {
  const { name, price, description, category, image, stock, featured } = req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    product.name = name || product.name;
    product.price = price || product.price;
    product.description = description || product.description;
    product.category = category || product.category;
    product.image = image || product.image;
    product.stock = stock || product.stock;
    product.featured = featured !== undefined ? featured : product.featured;

    const updatedProduct = await product.save();
    
    res.json({
      success: true,
      data: updatedProduct,
      message: 'Product updated successfully'
    });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    await product.deleteOne();
    res.json({
      success: true,
      message: 'Product removed successfully'
    });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
export const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ featured: true }).limit(4);
  
  res.json({
    success: true,
    data: products,
    message: 'Featured products fetched successfully'
  });
});

// @desc    Get categories
// @route   GET /api/products/categories
// @access  Public
export const getProductCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct('category');
  
  res.json({
    success: true,
    data: categories,
    message: 'Categories fetched successfully'
  });
});