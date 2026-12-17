const Complaint = require("../model/Complaint");
const mongoose = require("mongoose");
const path = require("path");

const createComplaint = async (req, res) => {
  try {
    const { title, description, category, department } = req.body;
    if (!title?.trim() || !description?.trim()) return res.status(400).json({ msg: "Title and description are required" });
    const complaint = await Complaint.create({
      title: title.trim(), description: description.trim(),
      category: category?.trim() || "General", department: department?.trim() || "",
      citizenId: req.user._id
    });
    return res.status(201).json(complaint);
  } catch (error) {
    console.error("CREATE COMPLAINT ERROR:", error);
    return res.status(500).json({ msg: "Unable to create complaint" });
  }
};

const getCitizenComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ citizenId: req.user._id }).populate("officerId", "name email").sort({ createdAt: -1 });
    return res.json(complaints);
  } catch (error) {
    console.error("GET CITIZEN COMPLAINTS ERROR:", error);
    return res.status(500).json({ msg: "Unable to retrieve complaints" });
  }
};

const getAllComplaints = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 5));
    const search = String(req.query.search || "").trim().slice(0, 100);
    const query = { title: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } };

    // Officers can only see complaints assigned to them. Admins can see all complaints.
    if (req.user.role === "officer") query.officerId = req.user._id;
    const total = await Complaint.countDocuments(query);
    const complaints = await Complaint.find(query)
      .populate("citizenId", "name email")
      .populate("officerId", "name email")
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);
    return res.json({ complaints, pages: Math.max(1, Math.ceil(total / limit)), total, page });
  } catch (error) {
    console.error("GET COMPLAINTS ERROR:", error);
    return res.status(500).json({ msg: "Unable to retrieve complaints" });
  }
};

const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["Pending", "In Progress", "Resolved", "Rejected"];
    if (!allowed.includes(status)) return res.status(400).json({ msg: "Invalid complaint status" });
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ msg: "Complaint not found" });
    if (req.user.role === "officer" && String(complaint.officerId) !== String(req.user._id)) {
      return res.status(403).json({ msg: "You can only update complaints assigned to you" });
    }
    complaint.status = status;
    await complaint.save();
    return res.json(complaint);
  } catch (error) {
    console.error("UPDATE STATUS ERROR:", error);
    return res.status(500).json({ msg: "Unable to update complaint status" });
  }
};

const uploadDocument = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ msg: "Please select a valid document" });
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ msg: "Complaint not found" });
    if (req.user.role !== "admin" && String(complaint.citizenId) !== String(req.user._id)) {
      return res.status(403).json({ msg: "You can only upload documents to your own complaints" });
    }
    complaint.document = req.file.filename;
    await complaint.save();
    return res.json({ message: "Document uploaded successfully" });
  } catch (error) {
    console.error("UPLOAD DOCUMENT ERROR:", error);
    return res.status(500).json({ msg: "Unable to upload document" });
  }
};

const downloadDocument = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ msg: "Invalid complaint ID" });
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint || !complaint.document) return res.status(404).json({ msg: "Document not found" });
    const isOwner = String(complaint.citizenId) === String(req.user._id);
    const isAssignedOfficer = req.user.role === "officer" && String(complaint.officerId) === String(req.user._id);
    if (!isOwner && !isAssignedOfficer && req.user.role !== "admin") return res.status(403).json({ msg: "Not authorized to view this document" });
    return res.download(path.join(__dirname, "../uploads", path.basename(complaint.document)));
  } catch (error) {
    console.error("DOWNLOAD DOCUMENT ERROR:", error);
    return res.status(500).json({ msg: "Unable to download document" });
  }
};

module.exports = { createComplaint, getCitizenComplaints, getAllComplaints, updateStatus, uploadDocument, downloadDocument };
