const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { protect, authorize } = require("../middleware/auth");
const {
  createComplaint, getCitizenComplaints, getAllComplaints,
  updateStatus, uploadDocument, downloadDocument
} = require("../controller/complaintController");

const router = express.Router();
const uploadDir = path.join(__dirname, "../uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeExtension = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${require("crypto").randomBytes(8).toString("hex")}${safeExtension}`);
  }
});
const allowedTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!allowedTypes.has(file.mimetype)) return cb(new Error("Only PDF, JPG and PNG files are allowed"));
    cb(null, true);
  }
});

router.use(protect);
router.post("/create", authorize("citizen"), createComplaint);
router.get("/citizen/me", authorize("citizen"), getCitizenComplaints);
router.get("/", authorize("admin", "officer"), getAllComplaints);
router.put("/update/:id", authorize("admin", "officer"), updateStatus);
router.post("/:id/upload", authorize("citizen", "admin"), upload.single("document"), uploadDocument);
router.get("/:id/document", downloadDocument);

router.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE" ? "File must be 5 MB or smaller" : "Invalid file upload";
    return res.status(400).json({ msg: message });
  }
  if (error) return res.status(400).json({ msg: error.message || "Upload failed" });
  return res.status(500).json({ msg: "Unexpected upload error" });
});

module.exports = router;
