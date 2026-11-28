const express = require('express');
const { getProducts, getProductById, getPricingPreview, createProduct, updateProduct, deleteProduct } = require('../controller/productController');
const { validate } = require('../../../shared/middleware/validate');
const { productRules, mongoIdParam, paginationRules } = require('../../../shared/middleware/validators');
const { requirePermission } = require('../../auth/middleware/permissions');
const router = express.Router();

router.get('/',     paginationRules,                    validate, requirePermission('products.view'),   getProducts);
router.get('/:id',  mongoIdParam,                       validate, requirePermission('products.view'),   getProductById);
router.get('/:id/pricing-preview', mongoIdParam,        validate, requirePermission('products.view'),   getPricingPreview);
router.post('/',    productRules,                       validate, requirePermission('products.create'), createProduct);
router.put('/:id',  [...mongoIdParam,...productRules],  validate, requirePermission('products.edit'),   updateProduct);
router.delete('/:id', mongoIdParam,                    validate, requirePermission('products.delete'), deleteProduct);

module.exports = router;
