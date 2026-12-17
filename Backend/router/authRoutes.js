const express = require("express");
const router = express.Router();
const { register, login, getMe } = require("../controller/authController");
const { forgotPassword, resetPassword, changePassword } = require("../controller/passwordController");
const { protect } = require("../middleware/auth");

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.post("/forgot-password", forgotPassword);
router.put("/reset-password/:token", resetPassword);
router.post("/change-password", protect, changePassword);

module.exports = router;
