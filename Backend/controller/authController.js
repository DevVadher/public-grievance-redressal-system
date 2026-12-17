const User = require("../model/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const createToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role
});

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ msg: "Name, email and password are required" });
    }
    if (password.length < 8) return res.status(400).json({ msg: "Password must contain at least 8 characters" });

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ msg: "Email already registered" });
    }

    // Public registration always creates a citizen. Staff accounts must be created by an administrator.
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hashedPassword, role: "citizen" });
    return res.status(201).json({ msg: "Registration successful", token: createToken(user._id), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ msg: "Email already registered" });
    console.error("REGISTER ERROR:", error);
    return res.status(500).json({ msg: "Unable to register at this time" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: "Email and password are required" });
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ msg: "Invalid email or password" });
    }
    return res.json({ token: createToken(user._id), user: publicUser(user) });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({ msg: "Unable to log in at this time" });
  }
};

const getMe = (req, res) => res.json({ user: publicUser(req.user) });

module.exports = { register, login, getMe };
