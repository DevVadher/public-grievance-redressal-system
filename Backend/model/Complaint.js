const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  category: { type: String, default: "General", trim: true },
  department: { type: String, default: "", trim: true },
  document: { type: String, default: null },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Resolved", "Rejected"],
    default: "Pending"
  },
  citizenId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  officerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
}, { timestamps: true });

module.exports = mongoose.model("Complaint", complaintSchema);
