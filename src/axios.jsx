import axios from "axios";

// ─── Axios Instance ──────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: "http://localhost:8080",
  headers: {
    "Content-Type": "application/json",
  },
});

// ─── Fetch all attendance records ────────────────────────────────────────────
export const getAllAttendance = () => api.get("/list");

// ─── Add a new attendance record ─────────────────────────────────────────────
export const addAttendance = (name, date) =>
  api.post("/add", { name, date });

// ─── Update an existing attendance record ────────────────────────────────────
export const updateAttendance = (id, name, date) =>
  api.put(`/update/${id}`, { name, date });

// ─── Delete an attendance record by ID ───────────────────────────────────────
export const deleteAttendance = (id) => api.delete(`/remove/${id}`);

export default api;
