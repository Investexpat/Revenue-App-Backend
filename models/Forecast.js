const mongoose = require('mongoose');

const forecastSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  date: { type: Date },
  clientName: { type: String, required: true },
  advisingOn: { type: String },
  expectedRevenue: { type: Number, default: 0 },
  actualRevenue: { type: Number, default: 0 },
  currency: { type: String, default: 'EUR' },
  status: { type: String, enum: ['paid', 'pending', 'refunded', 'cancelled'], default: 'paid' },
  aivaContactId: { type: String },
  aivaOpportunityId: { type: String },
  advisor: { type: String },
  revenueType: { type: String },
  originalPaymentId: { type: String },
  year: { type: String },
  month: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Forecast', forecastSchema);