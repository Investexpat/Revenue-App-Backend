const mongoose = require('mongoose');

const membershipSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  date: { type: Date },
  name: { type: String, required: true },
  memberships: { type: Number, default: 0 },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Membership', membershipSchema);
