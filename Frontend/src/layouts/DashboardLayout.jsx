import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import "../styles/dashboard.css";

export default function DashboardLayout({ children }) {
  const { user } = useAuth();

  return (
    <div className="dashboard">
      
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Grievance System</h2>

        <p className="user-name">{user?.name}</p>

        <nav>
          {user?.role === "admin" && <Link to="/admin">Admin</Link>}
          {user?.role === "officer" && <Link to="/officer">Officer</Link>}
          {user?.role === "citizen" && <Link to="/citizen">Citizen</Link>}
        </nav>
      </div>

      {/* Content */}
      <div className="content">
        {children}
      </div>
    </div>
  );
}