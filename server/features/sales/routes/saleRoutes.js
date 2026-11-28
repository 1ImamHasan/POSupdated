const express = require('express');
const { validate } = require('../../../shared/middleware/validate');
const { saleRules, mongoIdParam, paginationRules } = require('../../../shared/middleware/validators');
const { getSales, getSingleSale, createSale, updateSale, deleteSale } = require('../controller/saleController');
const { requirePermission } = require('../../auth/middleware/permissions');

const router = express.Router();

router.get('/',       paginationRules,                 validate, getSales);
router.post('/',      saleRules,                       validate, requirePermission('sales.create'), createSale);
router.get('/:id',    mongoIdParam,                    validate, getSingleSale);
router.put('/:id',    [...mongoIdParam, ...saleRules], validate, requirePermission('sales.edit'),   updateSale);
router.delete('/:id', mongoIdParam,                    validate, requirePermission('sales.delete'), deleteSale);

module.exports = router;
