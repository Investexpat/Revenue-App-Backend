const mongoose = require('mongoose');

const clientInvestmentSchema = new mongoose.Schema({
  userId: { type: String },
  name: { type: String, required: true },
  investedAssets: { type: Number, default: 0 },
  agioPercent: { type: Number, default: 0 },
  agioCharge: { type: Number, default: 0 },
  savingPlans: { type: Number, default: 0 },
  savingPlansPercent: { type: Number, default: 0 },
  savingAgioCharge: { type: Number, default: 0 },
  managementFee: { type: Number, default: 0 },
  managementFeeQuarter: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('ClientInvestment', clientInvestmentSchema);