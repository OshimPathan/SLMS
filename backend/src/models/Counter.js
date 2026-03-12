/**
 * Counter Model
 * Provides atomic auto-incrementing sequences for human-readable IDs
 * e.g.,  LIB-0001, ISS-2024-00001, USR-0042
 */
const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id:     { type: String, required: true },  // e.g. 'book', 'issue', 'user'
  seq:     { type: Number, default: 0 },
}, { collection: 'counters', versionKey: false });

/**
 * getNextSeq(name)
 * Atomically increments and returns the next sequence value for `name`
 */
counterSchema.statics.getNextSeq = async function (name) {
  const doc = await this.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return doc.seq;
};

const Counter = mongoose.model('Counter', counterSchema);
module.exports = Counter;
