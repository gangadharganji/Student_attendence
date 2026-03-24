import { useState, useEffect } from "react";
import { getAllAttendance, addAttendance, updateAttendance, deleteAttendance } from "./axios";
import "./App.css";

function App() {
  const [records, setRecords] = useState([]);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null); // { message, type }

  // ─── Toast Helper ────────────────────────────────────────────────────────────
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ─── Fetch All Records ───────────────────────────────────────────────────────
  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await getAllAttendance();
      setRecords(res.data);
    } catch {
      showToast("Failed to fetch records from server.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  // ─── Form Validation ─────────────────────────────────────────────────────────
  const validate = () => {
    const errs = {};
    if (!name.trim()) errs.name = "Student name is required.";
    if (!date) errs.date = "Date is required.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ─── Add Attendance ──────────────────────────────────────────────────────────
  const handleAdd = async () => {
    if (!validate()) return;
    try {
      await addAttendance(name.trim(), date);
      showToast("Attendance added successfully! ✅");
      resetForm();
      fetchRecords();
    } catch {
      showToast("Failed to add attendance.", "error");
    }
  };

  // ─── Update Attendance ───────────────────────────────────────────────────────
  const handleUpdate = async () => {
    if (!validate()) return;
    try {
      await updateAttendance(editingId, name.trim(), date);
      showToast("Attendance updated successfully! ✏️");
      resetForm();
      fetchRecords();
    } catch {
      showToast("Failed to update attendance.", "error");
    }
  };

  // ─── Delete Attendance ───────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      await deleteAttendance(id);
      showToast("Record deleted successfully! 🗑️");
      fetchRecords();
    } catch {
      showToast("Failed to delete record.", "error");
    }
  };

  // ─── Start Editing ───────────────────────────────────────────────────────────
  const handleEdit = (record) => {
    setEditingId(record.id);
    setName(record.name);
    setDate(record.date);
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ─── Reset Form ──────────────────────────────────────────────────────────────
  const resetForm = () => {
    setName("");
    setDate("");
    setEditingId(null);
    setErrors({});
  };

  // ─── Submit Handler ──────────────────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();
    editingId ? handleUpdate() : handleAdd();
  };

  return (
    <div className="app-wrapper">
      {/* ── Toast Notification ─────────────────────── */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}

      {/* ── Navbar ──────────────────────────────────── */}
      <header className="navbar">
        <div className="navbar-inner">
          <span className="navbar-icon">🎓</span>
          <h1 className="navbar-title">Student Attendance Management System</h1>
        </div>
      </header>

      <main className="main-content">
        {/* ── Form Card ───────────────────────────────── */}
        <section className="card form-card">
          <h2 className="card-heading">
            {editingId ? "✏️ Edit Attendance Record" : "➕ Add Attendance Record"}
          </h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="studentName">Student Name</label>
                <input
                  id="studentName"
                  type="text"
                  placeholder="Enter student name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={errors.name ? "input-error" : ""}
                />
                {errors.name && <span className="error-msg">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="attendanceDate">Date</label>
                <input
                  id="attendanceDate"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={errors.date ? "input-error" : ""}
                />
                {errors.date && <span className="error-msg">{errors.date}</span>}
              </div>
            </div>

            <div className="form-actions">
              {editingId ? (
                <>
                  <button type="submit" className="btn btn-update">
                    💾 Update
                  </button>
                  <button type="button" className="btn btn-cancel" onClick={resetForm}>
                    ✖ Cancel
                  </button>
                </>
              ) : (
                <button type="submit" className="btn btn-add">
                  ➕ Add Attendance
                </button>
              )}
            </div>
          </form>
        </section>

        {/* ── Table Card ──────────────────────────────── */}
        <section className="card table-card">
          <div className="table-header">
            <h2 className="card-heading">📋 Attendance Records</h2>
            <span className="record-count">Total Records: {records.length}</span>
          </div>

          {loading ? (
            <div className="spinner-wrapper">
              <div className="spinner"></div>
              <p>Loading records…</p>
            </div>
          ) : records.length === 0 ? (
            <div className="empty-state">
              <span>📭</span>
              <p>No attendance records found. Add one above!</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#&nbsp;ID</th>
                    <th>Student Name</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((rec, idx) => (
                    <tr key={rec.id} className={idx % 2 === 0 ? "row-even" : "row-odd"}>
                      <td>{rec.id}</td>
                      <td>{rec.name}</td>
                      <td>{rec.date}</td>
                      <td className="action-cell">
                        <button
                          className="btn btn-edit"
                          onClick={() => handleEdit(rec)}
                          title="Edit"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="btn btn-delete"
                          onClick={() => handleDelete(rec.id)}
                          title="Delete"
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
