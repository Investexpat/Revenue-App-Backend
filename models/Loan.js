const mongoose = require('mongoose');
const loanSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  date: { type: Date },
  name: { type: String, required: true },
  amount: { type: Number, default: 0 },
  bagPercent: { type: Number, default: 0 },
  commission: { type: Number, default: 0 },
  notes: { type: String },
}, { timestamps: true });
module.exports = mongoose.model('Loan', loanSchema);