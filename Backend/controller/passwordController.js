const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const User = require("../model/User");

const forgotPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    if (!email) return res.status(400).json({ msg: "Email is required" });
    const user = await User.findOne({ email });

    // Always return the same response to avoid revealing registered email addresses.
    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      user.resetToken = crypto.createHash("sha256").update(rawToken).digest("hex");
      user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();

      const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
      const resetUrl = `${clientUrl}/reset-password/${rawToken}`;
      if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_SECURE === "true",
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        });
        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: user.email,
          subject: "Public Grievance System - Password reset",
          text: `Use this link to reset your password within one hour: ${resetUrl}`
        });
      } else if (process.env.NODE_ENV !== "production") {
        console.log(`Password reset link for ${user.email}: ${resetUrl}`);
      } else {
        console.error("Password reset email is not configured (SMTP environment variables are missing).");
      }
    }
    return res.json({ msg: "If an account exists for that email, password reset instructions have been sent." });
  } catch (error) {
    console.error("FORGOT PASSWORD ERROR:", error);
    return res.status(500).json({ msg: "Unable to process the password reset request" });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 8) return res.status(400).json({ msg: "Password must contain at least 8 characters" });
    const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");
    const user = await User.findOne({ resetToken: hashedToken, resetTokenExpiry: { $gt: new Date() } }).select("+resetToken +resetTokenExpiry");
    if (!user) return res.status(400).json({ msg: "Invalid or expired reset link" });

    user.password = await bcrypt.hash(password, 12);
    user.passwordChangedAt = new Date(Math.floor(Date.now() / 1000) * 1000);
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await user.save();
    return res.json({ msg: "Password reset successful. Please log in." });
  } catch (error) {
    console.error("RESET PASSWORD ERROR:", error);
    return res.status(500).json({ msg: "Unable to reset password" });
  }
};

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({ msg: "Enter your current password and a new password of at least 8 characters" });
    }
    const user = await User.findById(req.user._id);
    if (!(await bcrypt.compare(oldPassword, user.password))) {
      return res.status(400).json({ msg: "Current password is incorrect" });
    }
    user.password = await bcrypt.hash(newPassword, 12);
    user.passwordChangedAt = new Date(Math.floor(Date.now() / 1000) * 1000);
    await user.save();
    return res.json({ msg: "Password changed successfully" });
  } catch (error) {
    console.error("CHANGE PASSWORD ERROR:", error);
    return res.status(500).json({ msg: "Unable to change password" });
  }
};

module.exports = { forgotPassword, resetPassword, changePassword };
