const { handleMongooseError } = require('../../../utils/errorHandler');
const { logControllerError, notFoundMessage, failedToMessage } = require('../../../utils/controllerError');
const Expense = require('../model/Expense');

const createExpense = async (req, res) => {
  try {
    const { title, category, amount, note, expenseDate } = req.body;
    if (!title || !category || amount === undefined || !expenseDate)
      return res.status(400).json({ message: 'Title, category, amount and expense date are required' });

    const numericAmount = Number(amount);
    if (numericAmount < 0)
      return res.status(400).json({ message: 'Amount must be 0 or greater' });

    const expense = await Expense.create({
      title: title.trim(),
      category: category.trim(),
      amount: numericAmount,
      note: note?.trim() || '',
      expenseDate,
    });

    res.status(201).json(expense);
  } catch (error) {
    if (error.code === 11000) {
      const msg = handleMongooseError(error);
      return res.status(409).json({ message: msg });
    }
    if (error.name === 'ValidationError') {
      const msg = handleMongooseError(error);
      return res.status(400).json({ message: msg });
    }
    logControllerError('CREATE_EXPENSE', error);
    res.status(500).json(failedToMessage('create expense'));
  }
};

const updateExpense = async (req, res) => {
  try {
    const { title, category, amount, note, expenseDate } = req.body;
    if (!title || !category || amount === undefined || !expenseDate)
      return res.status(400).json({ message: 'Title, category, amount and expense date are required' });

    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json(notFoundMessage('Expense'));

    const numericAmount = Number(amount);
    if (numericAmount < 0)
      return res.status(400).json({ message: 'Amount must be 0 or greater' });

    expense.title       = title.trim();
    expense.category    = category.trim();
    expense.amount      = numericAmount;
    expense.note        = note?.trim() || '';
    expense.expenseDate = expenseDate;

    const updatedExpense = await expense.save();
    res.status(200).json(updatedExpense);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid expense ID: ${error.value}` });
    }
    if (error.code === 11000) {
      const msg = handleMongooseError(error);
      return res.status(409).json({ message: msg });
    }
    if (error.name === 'ValidationError') {
      const msg = handleMongooseError(error);
      return res.status(400).json({ message: msg });
    }
    logControllerError('UPDATE_EXPENSE', error);
    res.status(500).json(failedToMessage('update expense'));
  }
};

const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json(notFoundMessage('Expense'));
    await expense.deleteOne();
    res.status(200).json({ message: 'Expense deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid expense ID: ${error.value}` });
    }
    logControllerError('DELETE_EXPENSE', error);
    res.status(500).json(failedToMessage('delete expense'));
  }
};

module.exports = { createExpense, updateExpense, deleteExpense };
