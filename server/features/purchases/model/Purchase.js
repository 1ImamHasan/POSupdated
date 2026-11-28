const mongoose = require('mongoose');

const purchaseItemSchema = new mongoose.Schema({
  product:       { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName:   { type: String, required: true, trim: true },
  quantity:      { type: Number, required: true, min: 1 },
  purchasePrice: { type: Number, required: true, min: 0 },
  lineTotal:     { type: Number, required: true, min: 0 },
}, { _id: false });

const purchaseSchema = new mongoose.Schema({
  supplier:     { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', default: null },
  supplierName: { type: String, trim: true, default: 'Unknown' },
  items:       {
    type: [purchaseItemSchema],
    required: true,
    validate: { validator: v => Array.isArray(v) && v.length > 0, message: 'At least one item required' },
  },
  totalAmount: { type: Number, required: true, min: 0 },
  notes:       { type: String, trim: true, default: '' },
  purchasedAt: { type: Date, default: Date.now },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

purchaseSchema.index({ createdAt: -1 });
purchaseSchema.index({ supplier: 1 });

module.exports = mongoose.model('Purchase', purchaseSchema);
