import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const response = await api.post("/auth/forgot-password", { email });
      setMessage(response.data.msg);
    } catch (err) {
      setError(err.response?.data?.msg || "Unable to process request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form style={styles.card} onSubmit={handleSubmit}>
        <h2 style={styles.title}>Forgot Password</h2>
        <p style={styles.subtitle}>Enter your registered email address. If an account exists, reset instructions will be sent to it.</p>
        <input style={styles.input} type="email" autoComplete="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button style={styles.button} type="submit" disabled={loading}>{loading ? "Sending..." : "Send Reset Instructions"}</button>
        {message && <p role="status" style={styles.success}>{message}</p>}
        {error && <p role="alert" style={styles.error}>{error}</p>}
        <p style={styles.back}><Link to="/">Back to login</Link></p>
      </form>
    </div>
  );
}

const styles = {
  container: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", backgroundColor: "#f3f4f6" },
  card: { backgroundColor: "#fff", padding: "40px", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)", width: "100%", maxWidth: "400px", textAlign: "center" },
  title: { marginBottom: "10px", color: "#1f2937" },
  subtitle: { color: "#6b7280", marginBottom: "20px", fontSize: "14px", lineHeight: 1.5 },
  input: { width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #d1d5db", marginBottom: "20px", boxSizing: "border-box" },
  button: { width: "100%", padding: "12px", backgroundColor: "#4f46e5", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" },
  success: { marginTop: "15px", color: "#047857", fontSize: "14px" },
  error: { marginTop: "15px", color: "#b91c1c", fontSize: "14px" },
  back: { marginTop: "18px", fontSize: "14px" }
};
