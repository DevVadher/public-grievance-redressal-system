import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function ChangePassword() {
  const { user } = useAuth();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      const response = await api.post("/auth/change-password", { oldPassword, newPassword });
      setMessage(response.data.msg);
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      setError(err.response?.data?.msg || "Error changing password");
    }
  };

  return (
    <div style={styles.container}>
      <form style={styles.card} onSubmit={handleChange}>
        <h2 style={styles.title}>Security Settings</h2>
        <p style={styles.subtitle}>Change password for {user?.email}</p>
        <input style={styles.input} type="password" autoComplete="current-password" placeholder="Current password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required />
        <input style={styles.input} type="password" minLength="8" autoComplete="new-password" placeholder="New password (8+ characters)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
        <button style={styles.button} type="submit">Update Password</button>
        {message && <p role="status" style={styles.success}>{message}</p>}
        {error && <p role="alert" style={styles.error}>{error}</p>}
        <p><Link to={user?.role === "admin" ? "/admin" : user?.role === "officer" ? "/officer" : "/citizen"}>Back to dashboard</Link></p>
      </form>
    </div>
  );
}

const styles = {
  container: { display: "flex", justifyContent: "center", padding: "20px", backgroundColor: "#f3f4f6", minHeight: "100vh" },
  card: { backgroundColor: "#fff", padding: "30px", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)", width: "100%", maxWidth: "400px", margin: "auto" },
  title: { marginBottom: "10px", color: "#1f2937", fontSize: "20px" },
  subtitle: { color: "#6b7280", fontSize: "13px" },
  input: { width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db", marginBottom: "15px", boxSizing: "border-box" },
  button: { width: "100%", padding: "10px", backgroundColor: "#1f2937", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" },
  success: { marginTop: "10px", color: "#047857", fontSize: "14px" },
  error: { marginTop: "10px", color: "#b91c1c", fontSize: "14px" }
};
