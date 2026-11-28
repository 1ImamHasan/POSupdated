const express = require('express');
const {
  createSupplier, getSuppliers, getSingleSupplier,
  updateSupplier, deleteSupplier,
} = require('../controller/supplierController');
const { mongoIdParam, supplierRules, paginationRules } = require('../../../shared/middleware/validators');
const { validate }          = require('../../../shared/middleware/validate');
const { requirePermission } = require('../../auth/middleware/permissions');

const router = express.Router();

router.get('/',       paginationRules, validate, requirePermission('suppliers.view'),   getSuppliers);
router.post('/',      supplierRules, validate, requirePermission('suppliers.create'), createSupplier);
router.get('/:id',    mongoIdParam, validate, requirePermission('suppliers.view'),   getSingleSupplier);
router.put('/:id',    [...mongoIdParam, ...supplierRules], validate, requirePermission('suppliers.edit'),   updateSupplier);
router.delete('/:id', mongoIdParam, validate, requirePermission('suppliers.delete'), deleteSupplier);

module.exports = router;
