const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  date: { type: Date },
  name: { type: String, required: true },
  investedAssets: { type: Number, default: 0 },
  agioPercent: { type: Number, default: 0 },
  agioCharge: { type: Number, default: 0 },
  savingPlans: { type: Number, default: 0 },
  savingPlansPercent: { type: Number, default: 0 },
  savingAgioCharge: { type: Number, default: 0 },
  managementFee: { type: Number, default: 0 },
  managementFeeQuarter: { type: Number, default: 0 },
  status: { type: String, default: 'active' },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Investment', investmentSchema);