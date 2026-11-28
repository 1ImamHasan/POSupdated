const { getProducts, getProductById, getPricingPreview } = require('../queries/productQueries');
const { createProduct, updateProduct, deleteProduct } = require('../services/productService');

module.exports = { getProducts, getProductById, getPricingPreview, createProduct, updateProduct, deleteProduct };
