import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      await api.post("/auth/register", { name, email, password });
      navigate("/", { state: { message: "Account created successfully. Please log in." } });
    } catch (error) {
      setMessage(error.response?.data?.msg || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.formCard}>
        <h2 style={styles.title}>Create Account</h2>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Full Name</label>
          <input style={styles.input} type="text" maxLength="80" autoComplete="name" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Email Address</label>
          <input style={styles.input} type="email" autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Password (minimum 8 characters)</label>
          <input style={styles.input} type="password" minLength="8" autoComplete="new-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <p style={styles.note}>New accounts are registered as citizens. Administrator-created staff accounts use the Officer role.</p>
        {message && <p role="alert" style={styles.error}>{message}</p>}
        <button type="submit" disabled={loading} style={styles.button}>{loading ? "Creating account..." : "Register"}</button>
        <p style={styles.footer}>Already have an account? <Link to="/" style={styles.link}>Login</Link></p>
      </form>
    </div>
  );
}

const styles = {
  container: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", backgroundColor: "#f3f4f6" },
  formCard: { backgroundColor: "#fff", padding: "40px", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)", width: "100%", maxWidth: "450px" },
  title: { textAlign: "center", marginBottom: "25px", color: "#1f2937" },
  inputGroup: { marginBottom: "15px" },
  label: { display: "block", marginBottom: "5px", fontSize: "14px", fontWeight: "600", color: "#4b5563" },
  input: { width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db", boxSizing: "border-box" },
  button: { width: "100%", padding: "12px", backgroundColor: "#10b981", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "600", cursor: "pointer", marginTop: "10px" },
  footer: { marginTop: "20px", textAlign: "center", fontSize: "14px" },
  link: { color: "#2563eb", textDecoration: "none" },
  note: { fontSize: "12px", color: "#6b7280", lineHeight: 1.5 },
  error: { color: "#b91c1c", fontSize: "14px" }
};
