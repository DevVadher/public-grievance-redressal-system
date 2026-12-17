import { useEffect, useState } from "react";
import api, { openComplaintDocument } from "../services/api";
import DashboardLayout from "../layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function OfficerDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetchComplaints = async () => {
    try {
      const res = await api.get(
        `/complaints?search=${encodeURIComponent(search)}&page=${page}&limit=5`
      );
      setComplaints(res.data.complaints);
      setPages(res.data.pages);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => { fetchComplaints(); }, [search, page]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/complaints/update/${id}`, { status });
      fetchComplaints();
    } catch (err) { console.log(err); }
  };

  return (
    <DashboardLayout>
      <h2>Officer Dashboard</h2>

      <input
        className="input"
        placeholder="Search complaints..."
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
      />

      {complaints.map((c) => (
        <div key={c._id} className="card">
          <h3>{c.title}</h3>
          <p>{c.description}</p>
          <p>
            Status:
            <span className={`badge ${c.status.toLowerCase().replace(" ", "")}`}>{c.status}</span>
          </p>

          {/* Show uploaded document */}
          {c.document && (
            <p>
              Document:{" "}
              <a href="#document" onClick={(event) => { event.preventDefault(); openComplaintDocument(c._id).catch(() => alert("Unable to open document")); }}>
                View
              </a>
            </p>
          )}

          <div style={{ marginTop: "10px" }}>
            <button className="btn" onClick={() => updateStatus(c._id, "In Progress")}>In Progress</button>
            <button className="btn" onClick={() => updateStatus(c._id, "Resolved")} style={{ marginLeft: "10px" }}>Resolve</button>
            <button className="btn danger" onClick={() => updateStatus(c._id, "Rejected")} style={{ marginLeft: "10px" }}>Reject</button>
          </div>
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