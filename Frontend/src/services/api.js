import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("grievance_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const openComplaintDocument = async (complaintId) => {
  const response = await api.get(`/complaints/${complaintId}/document`, { responseType: "blob" });
  const blobUrl = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.download = `complaint-${complaintId}-document`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
};

export default api;
