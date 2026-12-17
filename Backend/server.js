const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

dotenv.config({ path: path.join(__dirname, ".env") });
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Add it to Backend/.env before starting the server.");
  process.exit(1);
}

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((item) => item.trim());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "Public Grievance Redressal API" }));
app.use("/api/auth", require("./router/authRoutes"));
app.use("/api/complaints", require("./router/complaintRoutes"));
app.use("/api/admin", require("./router/adminRoutes"));

app.use((req, res) => res.status(404).json({ msg: "API route not found" }));
app.use((error, _req, res, _next) => {
  console.error("UNHANDLED SERVER ERROR:", error);
  res.status(500).json({ msg: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};
start();
