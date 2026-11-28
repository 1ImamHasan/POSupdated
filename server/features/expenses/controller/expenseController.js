const { getExpenses, getExpenseById } = require('../queries/expenseQueries');
const { createExpense, updateExpense, deleteExpense } = require('../services/expenseService');

module.exports = { getExpenses, getExpenseById, createExpense, updateExpense, deleteExpense };
