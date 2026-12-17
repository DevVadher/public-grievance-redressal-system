import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../services/api";

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleReset = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const response = await api.put(`/auth/reset-password/${token}`, { password });
      setMessage(response.data.msg);
      window.setTimeout(() => navigate("/"), 1800);
    } catch (err) {
      setError(err.response?.data?.msg || "Invalid or expired reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form style={styles.card} onSubmit={handleReset}>
        <h2 style={styles.title}>Reset Password</h2>
        <input style={styles.input} type="password" minLength="8" autoComplete="new-password" placeholder="Enter new password (8+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button style={styles.button} type="submit" disabled={loading}>{loading ? "Updating..." : "Update Password"}</button>
        {message && <p role="status" style={styles.success}>{message}</p>}
        {error && <p role="alert" style={styles.error}>{error}</p>}
        <p><Link to="/">Back to login</Link></p>
      </form>
    </div>
  );
}

const styles = {
  container: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", backgroundColor: "#f3f4f6" },
  card: { backgroundColor: "#fff", padding: "40px", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)", width: "100%", maxWidth: "400px", textAlign: "center" },
  title: { marginBottom: "20px", color: "#1f2937" },
  input: { width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #d1d5db", marginBottom: "20px", boxSizing: "border-box" },
  button: { width: "100%", padding: "12px", backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" },
  success: { marginTop: "15px", color: "#059669", fontSize: "14px" },
  error: { marginTop: "15px", color: "#b91c1c", fontSize: "14px" }
};
