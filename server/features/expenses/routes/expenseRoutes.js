const express = require('express');
const { getExpenses, getExpenseById, createExpense, updateExpense, deleteExpense } = require('../controller/expenseController');
const { validate } = require('../../../shared/middleware/validate');
const { expenseRules, mongoIdParam, paginationRules } = require('../../../shared/middleware/validators');
const { requirePermission } = require('../../auth/middleware/permissions');
const router = express.Router();

router.get('/',     paginationRules,                    validate, requirePermission('expenses.view'),   getExpenses);
router.get('/:id',  mongoIdParam,                       validate, requirePermission('expenses.view'),   getExpenseById);
router.post('/',    expenseRules,                       validate, requirePermission('expenses.create'), createExpense);
router.put('/:id',  [...mongoIdParam,...expenseRules],  validate, requirePermission('expenses.edit'),   updateExpense);
router.delete('/:id', mongoIdParam,                    validate, requirePermission('expenses.delete'), deleteExpense);

module.exports = router;
