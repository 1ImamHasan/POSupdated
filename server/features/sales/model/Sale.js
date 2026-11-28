const mongoose = require('mongoose');

const lotBreakdownSchema = new mongoose.Schema({
  lot:           { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseLot', default: null },
  quantity:      { type: Number, required: true, min: 1 },
  purchasePrice: { type: Number, required: true, min: 0 },
}, { _id: false });

const saleItemSchema = new mongoose.Schema({
  product:             { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName:         { type: String, required: true, trim: true },
  quantity:            { type: Number, required: true, min: 0 },
  originalQuantity:    { type: Number },
  returnedQuantity:    { type: Number, default: 0, min: 0 },
  unitPrice:           { type: Number, required: true, min: 0 },
  purchasePriceAtSale: { type: Number, required: true, min: 0 },
  lineTotal:           { type: Number, required: true, min: 0 },
  lineProfit:          { type: Number, required: true },
  lotBreakdown:        { type: [lotBreakdownSchema], default: [] },
}, { _id: false });

const paymentRecordSchema = new mongoose.Schema({
  amount:          { type: Number, required: true, min: 0 },
  paymentMethod:   { type: String, enum: ['Cash','Bkash','Nagad','Card','Bank'], default: 'Cash' },
  note:            { type: String, trim: true, default: '' },
  collectedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  collectedByName: { type: String, trim: true, default: '' },
  collectedAt:     { type: Date, default: Date.now },
}, { _id: true });

const saleSchema = new mongoose.Schema({
  invoiceNumber: { type: String, unique: true, sparse: true },
  items: {
    type: [saleItemSchema],
    required: true,
    validate: { validator: (v) => Array.isArray(v) && v.length > 0, message: 'At least one item required' },
  },
  customer:      { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null, index: true },
  customerId:    { type: String, trim: true, default: 'WALK-IN' },
  customerName:  { type: String, trim: true, required: true, default: 'Walk-in Customer' },
  customerPhone: { type: String, trim: true, default: '' },
  itemCount:     { type: Number, required: true, min: 0, default: 0 },
  totalQuantity: { type: Number, required: true, min: 0, default: 0 },
  grossProfit:   { type: Number, required: true, default: 0 },
  subtotalAmount:  { type: Number, required: true, min: 0, default: 0 },
  discountType:    { type: String, enum: ['none', 'fixed', 'percentage'], default: 'none' },
  discountValue:   { type: Number, min: 0, default: 0 },
  discountAmount:  { type: Number, min: 0, default: 0 },
  totalAmount:   { type: Number, required: true, min: 0 },
  paidAmount:    { type: Number, required: true, min: 0 },
  dueAmount:     { type: Number, required: true, min: 0 },
  paymentMethod: { type: String, required: true, enum: ['Cash','Bkash','Nagad','Card','Bank'], default: 'Cash' },
  paymentStatus: { type: String, required: true, enum: ['Paid','Partial','Due','Returned'] },
  isReturned:    { type: Boolean, default: false },
  returnId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Return', default: null },
  payments:      { type: [paymentRecordSchema], default: [] },
  createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdByName: { type: String, trim: true, default: '' },
}, { timestamps: true });

saleSchema.index({ createdAt: -1 });
saleSchema.index({ paymentStatus: 1 });
saleSchema.index({ customer: 1, createdAt: -1 });
saleSchema.index({ createdBy: 1, createdAt: -1 });
// Speeds up Due Report's dueAmount: { $gt: 0 } match — pure performance,
// does not change which documents match or their order.
saleSchema.index({ dueAmount: 1 });

module.exports = mongoose.model('Sale', saleSchema);
