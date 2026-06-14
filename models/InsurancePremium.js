const mongoose = require('mongoose');

const insurancePremiumSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  date: { type: Date },
  name: { type: String, required: true },
  type: { type: String, required: true },
  year: { type: String },
  month: { type: String },
  premiums: { type: Number, default: 0 },
  commission: { type: Number, default: 0 },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('InsurancePremium', insurancePremiumSchema);
