import { useEffect, useState } from "react";
import api, { openComplaintDocument } from "../services/api";
import DashboardLayout from "../layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [officerName, setOfficerName] = useState("");
  const [officerEmail, setOfficerEmail] = useState("");
  const [officerPassword, setOfficerPassword] = useState("");
  const [staffMessage, setStaffMessage] = useState("");

  // Fetch complaints and users
  const fetchData = async () => {
    try {
      const c = await api.get(
        `/complaints?search=${encodeURIComponent(search)}&page=${page}&limit=5`
      );
      const u = await api.get("/admin/users");

      setComplaints(c.data.complaints);
      setPages(c.data.pages);
      setUsers(u.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, page]);

  // Assign officer and refresh data
  const assignOfficer = async (complaintId, officerId) => {
    try {
      await api.put(
        `/admin/assign/${complaintId}`,
        { officerId }
      );
      fetchData();
    } catch (err) {
      console.log(err);
    }
  };

  const createOfficer = async (event) => {
    event.preventDefault();
    setStaffMessage("");
    try {
      const response = await api.post("/admin/officers", { name: officerName, email: officerEmail, password: officerPassword });
      setStaffMessage(response.data.msg);
      setOfficerName("");
      setOfficerEmail("");
      setOfficerPassword("");
      fetchData();
    } catch (error) {
      setStaffMessage(error.response?.data?.msg || "Unable to create officer");
    }
  };

  // Delete complaint
  const deleteComplaint = async (id) => {
    try {
      await api.delete(`/admin/delete/${id}`);
      fetchData();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <DashboardLayout>
      <h2>Admin Dashboard</h2>

      <div className="card">
        <h3>Create Officer Account</h3>
        <form onSubmit={createOfficer}>
          <input className="input" placeholder="Officer name" value={officerName} onChange={(e) => setOfficerName(e.target.value)} required />
          <input className="input" type="email" placeholder="Officer email" value={officerEmail} onChange={(e) => setOfficerEmail(e.target.value)} required />
          <input className="input" type="password" minLength="8" placeholder="Temporary password (8+ characters)" value={officerPassword} onChange={(e) => setOfficerPassword(e.target.value)} required />
          <button className="btn" type="submit">Create Officer</button>
        </form>
        {staffMessage && <p role="status">{staffMessage}</p>}
      </div>

      <input
        className="input"
        placeholder="Search complaints..."
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
      />

      {complaints?.map((c) => (
        <div key={c._id} className="card">
          <h3>{c.title}</h3>
          <p>{c.description}</p>
          <p>Status:
            <span className={`badge ${c.status.toLowerCase().replace(" ", "")}`}>{c.status}</span>
          </p>
          <p>Citizen: {c.citizenId?.name || "N/A"}</p>

          {c.document && (
            <p>
              Document:{" "}
              <a href="#document" onClick={(event) => { event.preventDefault(); openComplaintDocument(c._id).catch(() => alert("Unable to open document")); }}>
                View
              </a>
            </p>
          )}

          {/* Assign Officer */}
          <select
            value={c.officerId?._id || ""} // <-- bind value to assigned officer
            onChange={(e) => assignOfficer(c._id, e.target.value)}
            className="input"
          >
            <option value="">Select Officer</option>
            {users.filter(u => u.role === "officer").map(u => (
              <option key={u._id} value={u._id}>{u.name}</option>
            ))}
          </select>

          <button className="btn danger" onClick={() => deleteComplaint(c._id)}>Delete</button>
        </div>
      ))}

      <div className="pagination">
        <button onClick={() => setPage(page - 1)} disabled={page === 1}>Prev</button>
        <span>Page {page} of {pages}</span>
        <button onClick={() => setPage(page + 1)} disabled={page === pages}>Next</button>
        <button className="btn" onClick={() => navigate("/change-password")} style={{ marginBottom: "20px" }}>Change Password</button>
        <button className="btn danger" onClick={logout}>Logout</button>
      </div>
    </DashboardLayout>
  );
}