const mongoose = require("mongoose");

const passwordRevealSchema = new mongoose.Schema(
  {
    token: { type: String, unique: true, required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    plainPassword: { type: String, required: true },
    consumed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

passwordRevealSchema.index({ createdAt: 1 }, { expireAfterSeconds: 3600 });

module.exports = mongoose.model("PasswordReveal", passwordRevealSchema);
