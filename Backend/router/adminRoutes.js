const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getUsers, createOfficer, createDepartment, getComplaints, assignComplaint, deleteComplaint
} = require("../controller/adminController");

router.use(protect, authorize("admin"));
router.get("/users", getUsers);
router.post("/officers", createOfficer);
router.post("/department", createDepartment);
router.get("/complaints", getComplaints);
router.put("/assign/:id", assignComplaint);
router.delete("/delete/:id", deleteComplaint);

module.exports = router;
