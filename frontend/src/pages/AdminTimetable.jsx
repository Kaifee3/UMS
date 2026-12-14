import React, { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Trash2,
  Pencil,
  CalendarDays,
  Clock3,
  UserRound,
  Building2,
  DoorOpen,
  BookOpen,
  Code2,
  RotateCcw,
  Printer,
  ChevronDown
} from "lucide-react";

import api from "../services/api";
import "./AdminTimetable.css";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

// tabs shown in the design (Mon - Sat)
const tabDays = days.slice(0, 6);

const initialForm = {
  day: "",
  subjectName: "",
  subjectCode: "",
  startTime: "",
  endTime: "",
  teacher: "",
  buildingNo: "",
  roomNo: ""
};

export default function AdminTimetable() {
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [dayFilter, setDayFilter] = useState("Monday");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [timetableResponse, teachersResponse] = await Promise.all([
        api.get("/timetable"),
        api.get("/timetable/teachers")
      ]);

      setTimetable(timetableResponse.data?.timetable || []);
      setTeachers(teachersResponse.data?.teachers || []);
    } catch (err) {
      console.error("Timetable loading error:", err);
      setError(err.response?.data?.message || "Unable to load timetable.");
    } finally {
      setLoading(false);
    }
  }

  function updateField(field, value) {
    setForm(current => ({ ...current, [field]: value }));
    setError("");
    setMessage("");
  }

  async function saveEntry(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/timetable/${editingId}`, form);
        setMessage("Timetable updated successfully.");
      } else {
        await api.post("/timetable", form);
        setMessage("Timetable created successfully.");
      }

      setDayFilter(form.day);
      setForm({ ...initialForm, day: form.day });
      setEditingId(null);

      await loadData();
    } catch (err) {
      console.error("Save timetable error:", err);
      setError(err.response?.data?.message || "Could not save timetable.");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(entry) {
    setEditingId(entry._id);
    setForm({
      day: entry.day || "",
      subjectName: entry.subjectName || "",
      subjectCode: entry.subjectCode || "",
      startTime: entry.startTime || "",
      endTime: entry.endTime || "",
      teacher: entry.teacher?._id || entry.teacher || "",
      buildingNo: entry.buildingNo || "",
      roomNo: entry.roomNo || ""
    });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteEntry(id) {
    if (!window.confirm("Delete this timetable entry?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await api.delete(`/timetable/${id}`);

      if (editingId === id) {
        resetForm();
      }

      setMessage("Timetable entry deleted.");
      await loadData();
    } catch (err) {
      console.error("Delete timetable error:", err);
      setError(err.response?.data?.message || "Could not delete timetable entry.");
    }
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
    setError("");
    setMessage("");
  }

  function getTeacherName(entry) {
    return (
      entry.teacher?.name ||
      entry.teacher?.username ||
      entry.teacher?.email ||
      "Teacher"
    );
  }

  function formatTime(value) {
    if (!value) {
      return "—";
    }

    const parts = String(value).split(":");

    if (parts.length < 2) {
      return value;
    }

    let hour = Number(parts[0]);
    const minute = parts[1];
    const suffix = hour >= 12 ? "PM" : "AM";

    hour = hour % 12 || 12;

    return `${String(hour).padStart(2, "0")}:${minute} ${suffix}`;
  }

  function getSubjectType(subject) {
    const value = String(subject || "").toLowerCase();

    return value.includes("lab") || value.includes("practical")
      ? "Practical"
      : "Theory";
  }

  // same building letter always gets the same badge colour
  function getBuildingTone(building) {
    const text = String(building || "").trim().toUpperCase();
    const code = text ? text.charCodeAt(0) : 0;
    return `tone-${code % 4}`;
  }

  const groupedTimetable = useMemo(() => {
    return days.reduce((result, day) => {
      result[day] = timetable
        .filter(item => item.day === day)
        .sort((a, b) =>
          String(a.startTime || "").localeCompare(String(b.startTime || ""))
        );

      return result;
    }, {});
  }, [timetable]);

  const visibleEntries =
    dayFilter === "All Days"
      ? days.flatMap(day => groupedTimetable[day])
      : groupedTimetable[dayFilter] || [];

  return (
    <section className="admin-timetable-page">
      <div className="timetable-container">
        {/* ===== Hero ===== */}
        <div className="timetable-hero">
          <div className="timetable-hero-left">
            <div className="timetable-hero-icon">
              <CalendarDays size={44} />
            </div>

            <div>
              <span className="timetable-kicker">ACADEMIC OPERATIONS</span>
              <h1>Timetable Management</h1>
              <p>Create and manage the weekly university timetable.</p>
            </div>
          </div>

          <div className="timetable-hero-art" aria-hidden="true">
            <div className="hero-book">
              <BookOpen size={22} />
            </div>

            <div className="hero-calendar">
              <div className="calendar-top">
                <span />
                <span />
                <span />
              </div>

              <div className="calendar-grid">
                {Array.from({ length: 12 }).map((_, i) => (
                  <i key={i} />
                ))}
              </div>
            </div>

            <div className="hero-clock">
              <Clock3 size={34} />
            </div>

            <div className="hero-leaf leaf-one" />
            <div className="hero-leaf leaf-two" />
          </div>
        </div>

        {message && (
          <div className="timetable-alert success">
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="timetable-alert error">
            <span>{error}</span>
          </div>
        )}

        {/* ===== Form ===== */}
        <div className="timetable-form-card">
          <div className="timetable-form-heading">
            <div className="timetable-form-icon">
              {editingId ? <Pencil size={24} /> : <Plus size={26} />}
            </div>

            <div>
              <h2>{editingId ? "Edit Timetable" : "Add Timetable"}</h2>
              <p>Add subject, timing, teacher and classroom details.</p>
            </div>
          </div>

          <form className="timetable-form" onSubmit={saveEntry}>
            <label>
              <span>
                Day <b>*</b>
              </span>

              <div className="field-with-icon">
                <CalendarDays size={18} />

                <select
                  value={form.day}
                  onChange={event => updateField("day", event.target.value)}
                  required
                >
                  <option value="" disabled>
                    Select Day
                  </option>

                  {days.map(day => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>

                <ChevronDown size={16} className="field-chevron" />
              </div>
            </label>

            <label>
              <span>
                Subject Name <b>*</b>
              </span>

              <div className="field-with-icon">
                <BookOpen size={18} />

                <input
                  type="text"
                  required
                  placeholder="Enter subject name"
                  value={form.subjectName}
                  onChange={event =>
                    updateField("subjectName", event.target.value)
                  }
                />
              </div>
            </label>

            <label>
              <span>
                Subject Code <b>*</b>
              </span>

              <div className="field-with-icon">
                <Code2 size={18} />

                <input
                  type="text"
                  required
                  placeholder="Enter subject code"
                  value={form.subjectCode}
                  onChange={event =>
                    updateField("subjectCode", event.target.value)
                  }
                />
              </div>
            </label>

            <label>
              <span>
                Teacher <b>*</b>
              </span>

              <div className="field-with-icon">
                <UserRound size={18} />

                <select
                  required
                  value={form.teacher}
                  onChange={event => updateField("teacher", event.target.value)}
                >
                  <option value="" disabled>
                    Select Teacher
                  </option>

                  {teachers.map(teacher => (
                    <option key={teacher._id} value={teacher._id}>
                      {teacher.name || teacher.username || teacher.email}
                    </option>
                  ))}
                </select>

                <ChevronDown size={16} className="field-chevron" />
              </div>
            </label>

            <label>
              <span>
                Start Time <b>*</b>
              </span>

              <div className="field-with-icon">
                <Clock3 size={18} />

                <input
                  type="time"
                  required
                  value={form.startTime}
                  onChange={event => updateField("startTime", event.target.value)}
                />
              </div>
            </label>

            <label>
              <span>
                End Time <b>*</b>
              </span>

              <div className="field-with-icon">
                <Clock3 size={18} />

                <input
                  type="time"
                  required
                  value={form.endTime}
                  onChange={event => updateField("endTime", event.target.value)}
                />
              </div>
            </label>

            <label>
              <span>
                Building No. <b>*</b>
              </span>

              <div className="field-with-icon">
                <Building2 size={18} />

                <input
                  type="text"
                  required
                  placeholder="e.g. A, B, C"
                  value={form.buildingNo}
                  onChange={event =>
                    updateField("buildingNo", event.target.value)
                  }
                />
              </div>
            </label>

            <label>
              <span>
                Room No. <b>*</b>
              </span>

              <div className="field-with-icon">
                <DoorOpen size={18} />

                <input
                  type="text"
                  required
                  placeholder="e.g. 204"
                  value={form.roomNo}
                  onChange={event => updateField("roomNo", event.target.value)}
                />
              </div>
            </label>

            <div className="timetable-form-actions">
              <button
                type="submit"
                className="timetable-submit"
                disabled={saving}
              >
                {editingId ? <Pencil size={18} /> : <Plus size={20} />}

                {saving
                  ? editingId
                    ? "Updating..."
                    : "Creating..."
                  : editingId
                  ? "Update Timetable"
                  : "Create Timetable"}
              </button>

              <button
                type="button"
                className="timetable-reset"
                onClick={resetForm}
              >
                <RotateCcw size={18} />
                Reset
              </button>
            </div>
          </form>
        </div>

        {/* ===== Weekly timetable ===== */}
        <div className="weekly-timetable-card">
          <div className="weekly-heading">
            <div className="weekly-title">
              <div className="weekly-icon">
                <CalendarDays size={24} />
              </div>

              <div>
                <h2>Weekly Timetable</h2>
                <p>View and manage all scheduled classes.</p>
              </div>
            </div>

            <div className="weekly-actions">
              <div className="day-filter">
                <CalendarDays size={17} />

                <select
                  value={dayFilter}
                  onChange={event => setDayFilter(event.target.value)}
                >
                  <option value="All Days">All Days</option>

                  {days.map(day => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>

                <ChevronDown size={15} />
              </div>

              <button
                type="button"
                className="print-btn"
                onClick={() => window.print()}
              >
                <Printer size={18} />
                Print
              </button>
            </div>
          </div>

          <div className="day-tabs">
            {tabDays.map(day => (
              <button
                type="button"
                key={day}
                className={dayFilter === day ? "active" : ""}
                onClick={() => setDayFilter(day)}
              >
                {day}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="timetable-empty">
              <CalendarDays size={32} />
              <strong>Loading timetable...</strong>
            </div>
          ) : visibleEntries.length === 0 ? (
            <div className="timetable-empty">
              <CalendarDays size={32} />
              <strong>
                {timetable.length === 0
                  ? "No timetable entries created yet."
                  : `No classes scheduled${
                      dayFilter === "All Days" ? "." : ` on ${dayFilter}.`
                    }`}
              </strong>
              <span>Add a timetable entry using the form above.</span>
            </div>
          ) : (
            <div className="tt-wrap">
              <table className="tt-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Subject</th>
                    <th>Subject Code</th>
                    <th>Time</th>
                    <th>Teacher</th>
                    <th>Building</th>
                    <th>Room</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleEntries.map((entry, index) => (
                    <tr key={entry._id}>
                      <td>
                        <span className="tt-num">{index + 1}</span>
                      </td>

                      <td>
                        <div className="tt-subject">
                          <div className="tt-avatar">
                            <BookOpen size={19} />
                          </div>

                          <div>
                            <strong>{entry.subjectName}</strong>
                            <span>{getSubjectType(entry.subjectName)}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`tt-code ${
                            index % 2 ? "alt" : ""
                          }`}
                        >
                          {entry.subjectCode}
                        </span>
                      </td>

                      <td>
                        <div className="tt-time">
                          <Clock3 size={18} />

                          <span>
                            {formatTime(entry.startTime)}
                            {" - "}
                            {formatTime(entry.endTime)}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="tt-teacher">
                          <div className="tt-teacher-icon">
                            <UserRound size={18} />
                          </div>

                          <span>{getTeacherName(entry)}</span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`tt-building ${getBuildingTone(
                            entry.buildingNo
                          )}`}
                        >
                          {entry.buildingNo || "—"}
                        </span>
                      </td>

                      <td>
                        <span className="tt-room">
                          {entry.roomNo || "—"}
                        </span>
                      </td>

                      <td>
                        <div className="tt-actions">
                          <button
                            type="button"
                            className="tt-edit"
                            title="Edit"
                            onClick={() => startEdit(entry)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            className="tt-delete"
                            title="Delete"
                            onClick={() => deleteEntry(entry._id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}