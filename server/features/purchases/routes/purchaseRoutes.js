const express    = require('express');
const { createPurchase, getPurchases, getSinglePurchase, deletePurchase } = require('../controller/purchaseController');
const { mongoIdParam, purchaseRules, paginationRules } = require('../../../shared/middleware/validators');
const { validate }          = require('../../../shared/middleware/validate');
const { requirePermission } = require('../../auth/middleware/permissions');

const router = express.Router();

router.get('/',       paginationRules, validate, getPurchases);
router.post('/',      purchaseRules, validate, requirePermission('purchases.create'), createPurchase);
router.get('/:id',    mongoIdParam, validate, getSinglePurchase);
router.delete('/:id', mongoIdParam, validate, requirePermission('purchases.delete'), deletePurchase);

module.exports = router;
