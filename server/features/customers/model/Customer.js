const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  customerId: { type: String, required: true, unique: true, trim: true },
  name:       { type: String, required: true, trim: true, maxlength: [100, 'Name too long'] },
  phone:      { type: String, required: true, unique: true, trim: true },
  address:    { type: String, trim: true, default: '' },
  note:       { type: String, trim: true, default: '' },
}, { timestamps: true });

// unique: true already creates index for phone and customerId
customerSchema.index({ name: 1 });
customerSchema.index({ name: 'text', phone: 'text', customerId: 'text' });

module.exports = mongoose.model('Customer', customerSchema);
