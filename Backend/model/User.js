const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8 },
  role: { type: String, enum: ["citizen", "officer", "admin"], default: "citizen" },
  resetToken: { type: String, default: null, select: false },
  resetTokenExpiry: { type: Date, default: null, select: false },
  passwordChangedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
