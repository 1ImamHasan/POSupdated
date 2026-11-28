const mongoose = require('mongoose');

const returnItemSchema = new mongoose.Schema({
  product:     { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: { type: String, required: true },
  quantity:    { type: Number, required: true, min: 1 },
  unitPrice:   { type: Number, required: true, min: 0 },
  lineTotal:   { type: Number, required: true, min: 0 },
}, { _id: false });

const returnSchema = new mongoose.Schema({
  originalSale:  { type: mongoose.Schema.Types.ObjectId, ref: 'Sale', required: true },
  returnType:    { type: String, enum: ['full', 'partial'], required: true },
  items:         {
    type: [returnItemSchema],
    required: true,
    validate: { validator: v => Array.isArray(v) && v.length > 0, message: 'At least one item required' },
  },
  returnAmount:  { type: Number, required: true, min: 0 },
  reason:        { type: String, trim: true, default: '' },
  createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

returnSchema.index({ originalSale: 1 });
returnSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Return', returnSchema);
