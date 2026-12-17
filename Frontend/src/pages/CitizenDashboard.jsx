import { useState, useEffect } from "react";
import api, { openComplaintDocument } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function CitizenDashboard() {
  const { user, logout } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [complaints, setComplaints] = useState([]);
  const [files, setFiles] = useState({});

  const fetchComplaints = async () => {
    try {
      const res = await api.get(
        `/complaints/citizen/me`
      );
      setComplaints(res.data);
    } catch (error) {
      console.error("Fetch Error:", error.response?.data || error.message);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchComplaints();
    }
  }, [user]);

  const handleSubmit = async () => {
    if (!title || !description) {
      alert("Please fill all fields");
      return;
    }
    try {
      await api.post("/complaints/create", {
        title,
        description,
      });
      setTitle("");
      setDescription("");
      fetchComplaints();
    } catch (error) {
      console.error("Submit Error:", error.response?.data || error.message);
    }
  };

  const handleUpload = async (complaintId) => {
    const file = files[complaintId];
    if (!file) return alert("Please select a file!");

    const formData = new FormData();
    formData.append("document", file);

    try {
      const res = await api.post(
        `/complaints/${complaintId}/upload`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      alert(res.data.message);
      fetchComplaints();
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={{ margin: 0 }}>Citizen Dashboard</h2>
        <button style={styles.logoutBtn} onClick={logout}>Logout</button>
      </div>

      {/* Complaint Form */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Submit New Complaint</h3>
        <input
          style={styles.input}
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          style={{ ...styles.input, minHeight: "80px" }}
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button style={styles.primaryBtn} onClick={handleSubmit}>Submit Complaint</button>
      </div>

      {/* Complaints List */}
      <div style={{ marginTop: "30px" }}>
        <h3 style={styles.cardTitle}>Your History</h3>
        {complaints.length === 0 ? (
          <p style={{ textAlign: "center", color: "#666" }}>No complaints found</p>
        ) : (
          complaints.map((c) => (
            <div key={c._id} style={styles.complaintCard}>
              <div style={styles.complaintHeader}>
                <h4 style={{ margin: 0, color: "#333" }}>{c.title}</h4>
                <span style={{ 
                  ...styles.statusBadge, 
                  backgroundColor: c.status === 'Resolved' ? '#d4edda' : '#fff3cd',
                  color: c.status === 'Resolved' ? '#155724' : '#856404'
                }}>
                  {c.status}
                </span>
              </div>
              <p style={{ color: "#555", fontSize: "14px" }}>{c.description}</p>

              <div style={styles.uploadSection}>
                <input
                  type="file"
                  style={styles.fileInput}
                  onChange={(e) => setFiles({ ...files, [c._id]: e.target.files[0] })}
                />
                <button style={styles.uploadBtn} onClick={() => handleUpload(c._id)}>
                  Upload Document
                </button>
              </div>

              {c.document && (
                <div style={styles.fileLink}>
                  <span>📎 File attached: </span>
                  <a href="#document" onClick={(event) => { event.preventDefault(); openComplaintDocument(c._id).catch(() => alert("Unable to open document")); }}>
                    View Document
                  </a>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// --- CSS-in-JS Styles ---
const styles = {
  container: {
    maxWidth: "800px",
    margin: "40px auto",
    padding: "20px",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: "#f9f9f9",
    borderRadius: "12px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    borderBottom: "2px solid #eee",
    paddingBottom: "10px",
  },
  card: {
    backgroundColor: "#fff",
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
    marginBottom: "20px",
  },
  cardTitle: {
    marginTop: 0,
    color: "#444",
    fontSize: "1.2rem",
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    borderRadius: "6px",
    border: "1px solid #ddd",
    boxSizing: "border-box",
    fontSize: "14px",
  },
  primaryBtn: {
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    padding: "10px 20px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
    width: "100%",
  },
  complaintCard: {
    backgroundColor: "#fff",
    padding: "15px",
    borderRadius: "8px",
    borderLeft: "5px solid #007bff",
    marginBottom: "15px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
  },
  complaintHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  statusBadge: {
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  uploadSection: {
    marginTop: "15px",
    display: "flex",
    gap: "10px",
    alignItems: "center",
  },
  fileInput: {
    fontSize: "12px",
  },
  uploadBtn: {
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    padding: "5px 12px",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "12px",
  },
  fileLink: {
    marginTop: "10px",
    fontSize: "13px",
    color: "#007bff",
  },
  logoutBtn: {
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
    padding: "8px 16px",
    borderRadius: "6px",
    cursor: "pointer",
  },
};

// import { useState, useEffect } from "react";
// import api, { openComplaintDocument } from "../services/api";
// import { useAuth } from "../context/AuthContext";
// 
// export default function CitizenDashboard() {
// //   const { user, logout } = useAuth();

//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [complaints, setComplaints] = useState([]);
//   const [files, setFiles] = useState({}); // track files per complaint

//   // ✅ Fetch Complaints
//   const fetchComplaints = async () => {
//     try {
//       const res = await api.get(
//         `/complaints/citizen/me`
//       );
//       setComplaints(res.data);
//     } catch (error) {
//       console.error("Fetch Error:", error.response?.data || error.message);
//     }
//   };

//   useEffect(() => {
//     if (user?._id) {
//       fetchComplaints();
//     }
//   }, [user]);

//   // ✅ Submit Complaint
//   const handleSubmit = async () => {
//     if (!title || !description) {
//       alert("Please fill all fields");
//       return;
//     }

//     try {
//       await api.post("/complaints/create", {
//         title,
//         description,
// //       });

//       setTitle("");
//       setDescription("");
//       fetchComplaints();
//     } catch (error) {
//       console.error("Submit Error:", error.response?.data || error.message);
//     }
//   };

//   // ✅ Upload Document
//   const handleUpload = async (complaintId) => {
//     const file = files[complaintId];
//     if (!file) return alert("Please select a file!");

//     const formData = new FormData();
//     formData.append("document", file);

//     try {
//       const res = await api.post(
//         `/complaints/${complaintId}/upload`,
//         formData,
//         { headers: { "Content-Type": "multipart/form-data" } }
//       );
//       alert(res.data.message);
//       fetchComplaints(); // refresh list
//     } catch (err) {
//       console.error(err);
//       alert("Upload failed");
//     }
//   };

//   return (
//     <div className="container">
//       <h2>Citizen Dashboard</h2>

//       {/* Complaint Form */}
//       <div className="card">
//         <h3>Submit Complaint</h3>
//         <input
//           className="input"
//           placeholder="Title"
//           value={title}
//           onChange={(e) => setTitle(e.target.value)}
//         />
//         <textarea
//           className="input"
//           placeholder="Description"
//           value={description}
//           onChange={(e) => setDescription(e.target.value)}
//         />
//         <button className="btn" onClick={handleSubmit}>Submit</button>
//       </div>

//       {/* Complaints List */}
//       <div className="card">
//         <h3>Your Complaints</h3>
//         {complaints.length === 0 ? (
//           <p>No complaints found</p>
//         ) : (
//           complaints.map((c) => (
//             <div key={c._id} className="card">
//               <h4>{c.title}</h4>
//               <p>{c.description}</p>
//               <p>Status: {c.status}</p>

//               {/* Upload Document */}
//               <input
//                 type="file"
//                 onChange={(e) =>
//                   setFiles({ ...files, [c._id]: e.target.files[0] })
//                 }
//               />
//               <button onClick={() => handleUpload(c._id)}>Upload Document</button>

//               {/* Show uploaded document */}
//               {c.document && (
//                 <p>
//                   Uploaded File:{" "}
//                   <a href="#document" onClick={(event) => { event.preventDefault(); openComplaintDocument(c._id).catch(() => alert("Unable to open document")); }}>
//                     View
//                   </a>
//                 </p>
//               )}
//             </div>
//           ))
//         )}
//       </div>

//       <button className="btn danger" onClick={logout}>Logout</button>
//     </div>
//   );
// }