const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true, maxlength: [100, 'Name cannot exceed 100 characters'] },
  email:    { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true, minlength: [8, 'Password must be at least 8 characters'] },
  role:     { type: String, enum: ['admin', 'cashier', 'store_keeper'], default: 'admin' },
  isActive:         { type: Boolean, default: true },
  lastLogin:        { type: Date, default: null },
  refreshTokenHash: { type: String, default: null },
}, { timestamps: true });

userSchema.index({ isActive: 1 });

userSchema.pre('save', async function (next) {
  if (typeof next !== 'function') next = () => {};
  if (!this.isModified('password')) return next();
  // ISS-020: Use bcrypt cost factor 12 for robust brute-force resistance
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshTokenHash;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
