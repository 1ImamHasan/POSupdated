const mongoose = require('mongoose');

const purchaseLotSchema = new mongoose.Schema({
  product:           { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  purchase:          { type: mongoose.Schema.Types.ObjectId, ref: 'Purchase', default: null },
  purchasePrice:     { type: Number, required: true, min: 0 },
  quantity:          { type: Number, required: true, min: 0 },
  remainingQuantity: { type: Number, required: true, min: 0 },
  purchasedAt:       { type: Date, required: true, default: Date.now },
}, { timestamps: true });

purchaseLotSchema.index({ product: 1, purchasedAt: 1 });
purchaseLotSchema.index({ product: 1, remainingQuantity: 1 });
purchaseLotSchema.index({ purchase: 1 });

module.exports = mongoose.model('PurchaseLot', purchaseLotSchema);
