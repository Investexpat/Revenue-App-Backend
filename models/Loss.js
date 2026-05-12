const mongoose = require('mongoose');
const lossSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  date: { type: Date },
  name: { type: String, required: true },
  investmentsLoss: { type: Number, default: 0 },
  savingPlansLoss: { type: Number, default: 0 },
  lostMembers: { type: Number, default: 0 },
  stornoCancellations: { type: Number, default: 0 },
  notes: { type: String },
}, { timestamps: true });
module.exports = mongoose.model('Loss', lossSchema);