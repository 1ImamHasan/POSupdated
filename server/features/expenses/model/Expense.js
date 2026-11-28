const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  category:    { type: String, required: true, trim: true },
  amount:      { type: Number, required: true, min: 0 },
  note:        { type: String, trim: true, default: '' },
  expenseDate: { type: Date, required: true },
}, { timestamps: true });

expenseSchema.index({ expenseDate: -1 });
expenseSchema.index({ category: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
