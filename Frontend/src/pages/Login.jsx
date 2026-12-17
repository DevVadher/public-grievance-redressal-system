import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      login(data);
      const destination = data.user.role === "admin" ? "/admin" : data.user.role === "officer" ? "/officer" : "/citizen";
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.response?.data?.msg || "Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.formCard}>
        <h2 style={styles.title}>Login</h2>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Email Address</label>
          <input style={styles.input} type="email" autoComplete="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Password</label>
          <input style={styles.input} type="password" autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {error && <p role="alert" style={styles.error}>{error}</p>}
        <button type="submit" disabled={loading} style={styles.button}>{loading ? "Signing in..." : "Login"}</button>
        <div style={styles.footer}>
          <p style={{ margin: "5px 0" }}><Link to="/forgot-password" style={styles.link}>Forgot Password?</Link></p>
          <p style={{ margin: "5px 0" }}>Don't have an account? <Link to="/register" style={styles.link}>Register</Link></p>
        </div>
      </form>
    </div>
  );
}

const styles = {
  container: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", backgroundColor: "#f3f4f6" },
  formCard: { backgroundColor: "#fff", padding: "40px", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)", width: "100%", maxWidth: "400px" },
  title: { textAlign: "center", marginBottom: "30px", color: "#1f2937", fontSize: "24px" },
  inputGroup: { marginBottom: "20px" },
  label: { display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#4b5563" },
  input: { width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "14px", boxSizing: "border-box" },
  button: { width: "100%", padding: "12px", backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "600", cursor: "pointer" },
  footer: { marginTop: "20px", textAlign: "center", fontSize: "14px" },
  link: { color: "#2563eb", textDecoration: "none", fontWeight: "500" },
  error: { color: "#b91c1c", fontSize: "14px" }
};
