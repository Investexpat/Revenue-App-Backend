const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.models.Counter || mongoose.model('Counter', counterSchema);

const seedFromExistingUsers = async (counterId, year) => {
  const User = require('../models/User');
  const prefix = `USR-${year}-`;
  const latest = await User.findOne({ userId: { $regex: `^${prefix}` } })
    .sort({ userId: -1 })
    .select('userId')
    .lean();
  const startSeq = latest ? parseInt(latest.userId.slice(prefix.length), 10) || 0 : 0;
  await Counter.updateOne(
    { _id: counterId },
    { $setOnInsert: { seq: startSeq } },
    { upsert: true }
  );
};

const generateUserId = async () => {
  const year = new Date().getFullYear();
  const counterId = `user-${year}`;

  await seedFromExistingUsers(counterId, year);

  const counter = await Counter.findOneAndUpdate(
    { _id: counterId },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const padded = String(counter.seq).padStart(3, '0');
  return `USR-${year}-${padded}`;
};

module.exports = generateUserId;
