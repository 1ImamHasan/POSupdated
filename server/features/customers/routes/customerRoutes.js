const express = require('express');
const { getCustomers, getCustomerById, createCustomer, updateCustomer, deleteCustomer } = require('../controller/customerController');
const { validate } = require('../../../shared/middleware/validate');
const { customerRules, mongoIdParam, paginationRules } = require('../../../shared/middleware/validators');
const { requirePermission } = require('../../auth/middleware/permissions');
const router = express.Router();

router.get('/',       paginationRules,                    validate, requirePermission('customers.view'),   getCustomers);
router.get('/:id',    mongoIdParam,                       validate, requirePermission('customers.view'),   getCustomerById);
router.post('/',      customerRules,                      validate, requirePermission('customers.create'), createCustomer);
router.put('/:id',    [...mongoIdParam, ...customerRules],validate, requirePermission('customers.edit'),   updateCustomer);
router.delete('/:id', mongoIdParam,                       validate, requirePermission('customers.delete'), deleteCustomer);

module.exports = router;
