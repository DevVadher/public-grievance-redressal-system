const User = require("../model/User");
const Complaint = require("../model/Complaint");
const Department = require("../model/Department");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const fs = require("fs/promises");
const path = require("path");

const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("name email role createdAt").sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    console.error("GET USERS ERROR:", error);
    return res.status(500).json({ msg: "Unable to retrieve users" });
  }
};

const createOfficer = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ msg: "Name, email and password are required" });
    if (password.length < 8) return res.status(400).json({ msg: "Password must contain at least 8 characters" });
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ msg: "Email already registered" });
    const officer = await User.create({ name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12), role: "officer" });
    return res.status(201).json({ msg: "Officer account created", user: { _id: officer._id, name: officer.name, email: officer.email, role: officer.role } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ msg: "Email already registered" });
    console.error("CREATE OFFICER ERROR:", error);
    return res.status(500).json({ msg: "Unable to create officer account" });
  }
};

const createDepartment = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name?.trim()) return res.status(400).json({ msg: "Department name is required" });
    const dept = await Department.create({ name: name.trim(), description: description?.trim() || "" });
    return res.status(201).json(dept);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ msg: "Department already exists" });
    console.error("CREATE DEPARTMENT ERROR:", error);
    return res.status(500).json({ msg: "Unable to create department" });
  }
};

const getComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find().populate("citizenId", "name email").populate("officerId", "name email").sort({ createdAt: -1 });
    return res.json(complaints);
  } catch (error) {
    console.error("ADMIN GET COMPLAINTS ERROR:", error);
    return res.status(500).json({ msg: "Unable to retrieve complaints" });
  }
};

const assignComplaint = async (req, res) => {
  try {
    const { officerId } = req.body;
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ msg: "Invalid complaint ID" });
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ msg: "Complaint not found" });
    if (officerId) {
      if (!mongoose.isValidObjectId(officerId)) return res.status(400).json({ msg: "Invalid officer ID" });
      const officer = await User.findOne({ _id: officerId, role: "officer" });
      if (!officer) return res.status(400).json({ msg: "Selected user is not an officer" });
      complaint.officerId = officer._id;
      complaint.status = complaint.status === "Pending" ? "In Progress" : complaint.status;
    } else {
      complaint.officerId = null;
      if (complaint.status === "In Progress") complaint.status = "Pending";
    }
    await complaint.save();
    await complaint.populate("officerId", "name email");
    return res.json({ msg: "Complaint assignment updated", complaint });
  } catch (error) {
    console.error("ASSIGN COMPLAINT ERROR:", error);
    return res.status(500).json({ msg: "Unable to assign complaint" });
  }
};

const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) return res.status(404).json({ msg: "Complaint not found" });
    if (complaint.document) {
      const filePath = path.join(__dirname, "../uploads", path.basename(complaint.document));
      await fs.unlink(filePath).catch((error) => { if (error.code !== "ENOENT") console.error("ATTACHMENT CLEANUP ERROR:", error); });
    }
    return res.json({ msg: "Complaint deleted successfully" });
  } catch (error) {
    console.error("DELETE COMPLAINT ERROR:", error);
    return res.status(500).json({ msg: "Unable to delete complaint" });
  }
};

module.exports = { getUsers, createOfficer, createDepartment, getComplaints, assignComplaint, deleteComplaint };
