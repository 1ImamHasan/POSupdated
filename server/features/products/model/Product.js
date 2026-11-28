const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true, maxlength: [100, 'Name too long'] },
  category:      { type: String, required: true, trim: true, maxlength: [50, 'Category too long'] },
  // purchasePrice ও stock এখানে user input নয় — purchasePrice lotService-এর
  // weighted-average থেকে আসে, stock lot creation/consumption থেকে বদলায়।
  // দুটোই creation-এ 0 দিয়ে শুরু হয়, প্রথম Purchase entry-তেই বাস্তব মান পায়।
  purchasePrice: { type: Number, required: true, min: 0, default: 0 },
  salePrice:     { type: Number, required: true, min: 0 },
  stock:         { type: Number, required: true, min: 0, default: 0 },
  unit:          { type: String, required: true, trim: true },
  // ISS-024: default: undefined and setter prevent storing empty string (''), allowing sparse index to skip barcodeless products
  barcode:       {
    type: String,
    trim: true,
    default: undefined,
    set: v => (typeof v === 'string' && v.trim() ? v.trim() : undefined),
    unique: true,
    sparse: true,
  },
}, { timestamps: true });

productSchema.index({ name: 1 });
productSchema.index({ category: 1 });
productSchema.index({ stock: 1 });
productSchema.index({ name: 'text', category: 'text', barcode: 'text' });

module.exports = mongoose.model('Product', productSchema);
