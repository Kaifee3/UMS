import React, { useEffect, useMemo, useState } from "react";
import {
  Users,
  GraduationCap,
  UserCheck,
  UserX,
  Search,
  RefreshCw,
  UserRoundCheck,
  X,
  Check,
  AlertCircle,
  UserCog
} from "lucide-react";
import api from "../services/api";
import "./AcademicDetails.css";

export default function AcademicDetails() {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("all");
  const [assignmentFilter, setAssignmentFilter] = useState("all");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [showAssignModal, setShowAssignModal] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [studentsResponse, teachersResponse] = await Promise.all([
        api.get("/users/students"),
        api.get("/users/teachers")
      ]);

      setStudents(studentsResponse.data?.students || []);
      setTeachers(teachersResponse.data?.teachers || []);
    } catch (err) {
      console.error("Academic details load error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load students and teachers."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function clearMessages() {
    setMessage("");
    setError("");
  }

  function openAssignModal(student) {
    clearMessages();

    setSelectedStudent(student);
    setSelectedTeacher(student.assignedTeacher?._id || "");
    setShowAssignModal(true);
  }

  function closeAssignModal() {
    if (saving) return;

    setShowAssignModal(false);
    setSelectedStudent(null);
    setSelectedTeacher("");
  }

  async function assignStudent() {
    if (!selectedStudent) return;

    if (!selectedTeacher) {
      setError("Please select a teacher.");
      return;
    }

    try {
      setSaving(true);
      clearMessages();

      await api.put(
        `/users/students/${selectedStudent._id}/assign-teacher`,
        {
          teacherId: selectedTeacher
        }
      );

      setMessage("Student assigned to teacher successfully.");

      setShowAssignModal(false);
      setSelectedStudent(null);
      setSelectedTeacher("");

      await loadData();
    } catch (err) {
      console.error("Assign teacher error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to assign student."
      );
    } finally {
      setSaving(false);
    }
  }

  async function unassignStudent(student) {
    const studentName = student.user?.name || "this student";

    const confirmed = window.confirm(
      `Remove the teacher assignment from ${studentName}?`
    );

    if (!confirmed) return;

    try {
      clearMessages();
      setSaving(true);

      await api.delete(
        `/users/students/${student._id}/assign-teacher`
      );

      setMessage("Student unassigned successfully.");

      await loadData();
    } catch (err) {
      console.error("Unassign teacher error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to remove teacher assignment."
      );
    } finally {
      setSaving(false);
    }
  }

  const filteredStudents = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return students.filter((student) => {
      const studentName = student.user?.name || "";
      const email = student.user?.email || "";
      const rollNumber = student.rollNumber || "";
      const course = student.course || "";
      const teacherName = student.assignedTeacher?.name || "";

      const matchesSearch =
        !searchValue ||
        `${studentName} ${email} ${rollNumber} ${course} ${teacherName}`
          .toLowerCase()
          .includes(searchValue);

      const matchesSemester =
        semesterFilter === "all" ||
        String(student.semester || "") === String(semesterFilter);

      const assigned = Boolean(student.assignedTeacher);

      const matchesAssignment =
        assignmentFilter === "all" ||
        (assignmentFilter === "assigned" && assigned) ||
        (assignmentFilter === "unassigned" && !assigned);

      return (
        matchesSearch &&
        matchesSemester &&
        matchesAssignment
      );
    });
  }, [
    students,
    search,
    semesterFilter,
    assignmentFilter
  ]);

  const assignedCount = students.filter(
    (student) => Boolean(student.assignedTeacher)
  ).length;

  const unassignedCount = students.length - assignedCount;

  const semesters = useMemo(() => {
    const values = students
      .map((student) => student.semester)
      .filter(Boolean)
      .map(Number);

    return [...new Set(values)].sort((a, b) => a - b);
  }, [students]);

  return (
    <section className="academic-page">

      <div className="academic-header">
        <div>
          <div className="academic-kicker">
            <UserCog size={14} />
            Admin Academic Management
          </div>

          <h1>Student & Teacher Assignment</h1>

          <p>
            Assign students to teachers and manage academic
            responsibilities from one place.
          </p>
        </div>

        <button
          type="button"
          className="academic-refresh-btn"
          onClick={loadData}
          disabled={loading || saving}
        >
          <RefreshCw
            size={17}
            className={loading ? "academic-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {message && (
        <div className="academic-alert academic-success">
          <Check size={18} />
          <span>{message}</span>
          <button onClick={() => setMessage("")}>
            <X size={15} />
          </button>
        </div>
      )}

      {error && (
        <div className="academic-alert academic-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={15} />
          </button>
        </div>
      )}

      <div className="academic-stats">

        <div className="academic-stat-card">
          <div className="academic-stat-icon students">
            <Users size={21} />
          </div>
          <div>
            <span>Total Students</span>
            <strong>{students.length}</strong>
          </div>
        </div>

        <div className="academic-stat-card">
          <div className="academic-stat-icon teachers">
            <GraduationCap size={21} />
          </div>
          <div>
            <span>Teachers</span>
            <strong>{teachers.length}</strong>
          </div>
        </div>

        <div className="academic-stat-card">
          <div className="academic-stat-icon assigned">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Assigned</span>
            <strong>{assignedCount}</strong>
          </div>
        </div>

        <div className="academic-stat-card">
          <div className="academic-stat-icon unassigned">
            <UserX size={21} />
          </div>
          <div>
            <span>Unassigned</span>
            <strong>{unassignedCount}</strong>
          </div>
        </div>

      </div>

      <div className="academic-panel">

        <div className="academic-panel-header">
          <div>
            <h2>Student Assignment</h2>
            <p>
              Choose a teacher for each student.
            </p>
          </div>

          <div className="academic-result-count">
            {filteredStudents.length} student
            {filteredStudents.length !== 1 ? "s" : ""}
          </div>
        </div>

        <div className="academic-filters">

          <div className="academic-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search student, roll number, course or teacher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button onClick={() => setSearch("")}>
                <X size={15} />
              </button>
            )}
          </div>

          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
          >
            <option value="all">All Semesters</option>

            {semesters.map((semester) => (
              <option key={semester} value={semester}>
                Semester {semester}
              </option>
            ))}
          </select>

          <select
            value={assignmentFilter}
            onChange={(e) =>
              setAssignmentFilter(e.target.value)
            }
          >
            <option value="all">All Students</option>
            <option value="assigned">Assigned</option>
            <option value="unassigned">Unassigned</option>
          </select>

        </div>

        {loading ? (
          <div className="academic-loading">
            <div className="academic-loader"></div>
            <p>Loading students and teachers...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="academic-empty">
            <div className="academic-empty-icon">
              <Users size={28} />
            </div>
            <h3>No students found</h3>
            <p>
              Try changing your search or filter options.
            </p>
          </div>
        ) : (
          <div className="academic-table-wrap">
            <table className="academic-table">

              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll Number</th>
                  <th>Course</th>
                  <th>Semester</th>
                  <th>Teacher</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => {
                  const assigned = Boolean(
                    student.assignedTeacher
                  );

                  const studentName =
                    student.user?.name || "Unknown Student";

                  return (
                    <tr key={student._id}>

                      <td>
                        <div className="academic-student">

                          <div className="academic-avatar">
                            {studentName
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>{studentName}</strong>
                            <span>
                              {student.user?.email ||
                                "No email available"}
                            </span>
                          </div>

                        </div>
                      </td>

                      <td>
                        <span className="academic-muted">
                          {student.rollNumber || "—"}
                        </span>
                      </td>

                      <td>
                        <span className="academic-course">
                          {student.course || "—"}
                        </span>
                      </td>

                      <td>
                        {student.semester ? (
                          <span className="academic-semester">
                            Sem {student.semester}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td>
                        {assigned ? (
                          <div className="academic-teacher">
                            <strong>
                              {student.assignedTeacher?.name}
                            </strong>

                            <span>
                              {student.assignedTeacher?.email}
                            </span>
                          </div>
                        ) : (
                          <span className="academic-not-assigned">
                            No teacher assigned
                          </span>
                        )}
                      </td>

                      <td>
                        {assigned ? (
                          <span className="academic-status assigned">
                            <UserCheck size={13} />
                            Assigned
                          </span>
                        ) : (
                          <span className="academic-status unassigned">
                            <UserX size={13} />
                            Unassigned
                          </span>
                        )}
                      </td>

                      <td>
                        <div className="academic-actions">

                          <button
                            type="button"
                            className="academic-action primary"
                            onClick={() =>
                              openAssignModal(student)
                            }
                            disabled={saving}
                          >
                            <UserRoundCheck size={15} />

                            {assigned
                              ? "Reassign"
                              : "Assign"}
                          </button>

                          {assigned && (
                            <button
                              type="button"
                              className="academic-action remove"
                              onClick={() =>
                                unassignStudent(student)
                              }
                              disabled={saving}
                            >
                              <X size={15} />
                              Remove
                            </button>
                          )}

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}

      </div>

      <div className="academic-panel teachers-panel">

        <div className="academic-panel-header">
          <div>
            <h2>Teacher Overview</h2>
            <p>
              View how many students are currently assigned to
              each teacher.
            </p>
          </div>
        </div>

        {teachers.length === 0 ? (
          <div className="academic-empty">
            <div className="academic-empty-icon">
              <GraduationCap size={28} />
            </div>
            <h3>No teachers available</h3>
            <p>
              Create a teacher account from Admin Users.
            </p>
          </div>
        ) : (
          <div className="academic-teacher-grid">

            {teachers.map((teacher) => {

              const teacherStudents = students.filter(
                (student) =>
                  student.assignedTeacher?._id === teacher._id
              ).length;

              const teacherName =
                teacher.name || "Teacher";

              return (
                <div
                  className="academic-teacher-card"
                  key={teacher._id}
                >

                  <div className="academic-teacher-avatar">
                    {teacherName
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>

                  <div className="academic-teacher-info">
                    <h3>{teacherName}</h3>
                    <p>{teacher.email}</p>
                  </div>

                  <div className="academic-teacher-count">
                    <strong>{teacherStudents}</strong>
                    <span>
                      {teacherStudents === 1
                        ? "Student"
                        : "Students"}
                    </span>
                  </div>

                </div>
              );
            })}

          </div>
        )}

      </div>

      {showAssignModal && selectedStudent && (
        <div
          className="academic-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeAssignModal();
            }
          }}
        >

          <div className="academic-modal">

            <div className="academic-modal-header">

              <div>
                <span className="academic-modal-kicker">
                  Teacher Assignment
                </span>

                <h2>
                  {selectedStudent.assignedTeacher
                    ? "Reassign Student"
                    : "Assign Student"}
                </h2>

                <p>
                  Select a teacher for this student.
                </p>
              </div>

              <button
                type="button"
                className="academic-modal-close"
                onClick={closeAssignModal}
                disabled={saving}
              >
                <X size={19} />
              </button>

            </div>

            <div className="academic-assignment-student">

              <div className="academic-modal-avatar">
                {(selectedStudent.user?.name || "Student")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>

              <div>

                <h3>
                  {selectedStudent.user?.name ||
                    "Unknown Student"}
                </h3>

                <div className="academic-student-meta">

                  <span>
                    Roll:{" "}
                    {selectedStudent.rollNumber || "—"}
                  </span>

                  <span>
                    Course:{" "}
                    {selectedStudent.course || "—"}
                  </span>

                  <span>
                    Semester:{" "}
                    {selectedStudent.semester || "—"}
                  </span>

                </div>

              </div>

            </div>

            <div className="academic-form-group">

              <label htmlFor="teacher-select">
                Select Teacher
              </label>

              <select
                id="teacher-select"
                value={selectedTeacher}
                onChange={(e) =>
                  setSelectedTeacher(e.target.value)
                }
                disabled={saving}
              >
                <option value="">
                  Choose a teacher
                </option>

                {teachers.map((teacher) => (
                  <option
                    key={teacher._id}
                    value={teacher._id}
                  >
                    {teacher.name} — {teacher.email}
                  </option>
                ))}
              </select>

            </div>

            <div className="academic-modal-actions">

              <button
                type="button"
                className="academic-cancel-btn"
                onClick={closeAssignModal}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="button"
                className="academic-confirm-btn"
                onClick={assignStudent}
                disabled={saving || !selectedTeacher}
              >
                <Check size={17} />

                {saving
                  ? "Saving..."
                  : selectedStudent.assignedTeacher
                    ? "Save Reassignment"
                    : "Assign Student"}
              </button>

            </div>

          </div>

        </div>
      )}

    </section>
  );
}