const { logControllerError, notFoundMessage, failedToMessage } = require('../../../utils/controllerError');
const Expense = require('../model/Expense');
const { escapeRegex } = require('../../../utils/regex');

const getExpenses = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page - 1) * limit;

    const { search, category } = req.query;

    // Filter applied only to the paginated list — stats below always reflect all expenses
    const filterMatch = {};

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filterMatch.$or = [{ title: regex }, { category: regex }, { note: regex }];
    }

    if (category && category !== 'all') {
      filterMatch.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
    }

    const [expenses, total, totalRecords, totalAmountAgg, categories] = await Promise.all([
      Expense.find(filterMatch).sort({ expenseDate: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
      Expense.countDocuments(filterMatch),
      Expense.countDocuments(),
      Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
      Expense.distinct('category'),
    ]);

    res.status(200).json({
      data: expenses,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      stats: {
        totalRecords,
        totalAmount: totalAmountAgg[0]?.total || 0,
        categories: categories.filter(Boolean).sort((a, b) => a.localeCompare(b)),
      },
    });
  } catch (error) {
    logControllerError('GET_EXPENSES', error);
    res.status(500).json(failedToMessage('fetch expenses'));
  }
};

const getExpenseById = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json(notFoundMessage('Expense'));
    res.status(200).json(expense);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid expense ID: ${error.value}` });
    }
    logControllerError('GET_EXPENSE_BY_ID', error);
    res.status(500).json(failedToMessage('fetch expense'));
  }
};

module.exports = { getExpenses, getExpenseById };
