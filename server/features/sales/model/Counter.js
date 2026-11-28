const mongoose = require('mongoose');

// Atomic auto-increment counter — safe under concurrent requests
const counterSchema = new mongoose.Schema({
  _id:     { type: String, required: true },  // e.g. "customerId" or "invoice-ddmmyy"
  seq:     { type: Number, default: 0 },
});

counterSchema.statics.nextSeq = async function (name, session) {
  const options = { new: true, upsert: true };
  if (session) options.session = session;

  try {
    const doc = await this.findByIdAndUpdate(
      name,
      { $inc: { seq: 1 } },
      options
    );
    return doc.seq;
  } catch (err) {
    // ISS-030: Handle concurrent initial upsert race (E11000 on _id).
    // If two concurrent checkouts race to create the counter for the day,
    // the second one gets E11000. Now that the document exists, increment it.
    if (err.code === 11000 || (err.message && err.message.includes('E11000'))) {
      const retryOptions = { new: true };
      if (session) retryOptions.session = session;
      const doc = await this.findByIdAndUpdate(
        name,
        { $inc: { seq: 1 } },
        retryOptions
      );
      if (doc) return doc.seq;
    }
    throw err;
  }
};

module.exports = mongoose.model('Counter', counterSchema);
