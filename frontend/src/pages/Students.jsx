import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  GraduationCap,
  MoreVertical,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  UserRound,
  UserRoundPlus,
  UsersRound
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import campusImage from "../public/Indira University Campus Entrance.png";
import "./Students.css";

export default function Students() {
  const { user, loading: authLoading } = useAuth();

  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("All Courses");
  const [semesterFilter, setSemesterFilter] = useState("All Semesters");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading || !user) {
      return;
    }

    loadStudents();
  }, [user, authLoading]);

  async function loadStudents() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users/students");

      setStudents(response.data?.students || []);
    } catch (err) {
      console.error("Failed to load students:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load students."
      );

      setStudents([]);
    } finally {
      setLoading(false);
    }
  }

  function getStudentId(student) {
    return (
      student.studentId ||
      student.student?._id ||
      student._id
    );
  }

  function getStudentName(student) {
    return (
      student.user?.name ||
      student.name ||
      "Student"
    );
  }

  function getStudentEmail(student) {
    return (
      student.user?.email ||
      student.email ||
      "No email available"
    );
  }

  function getTeacherName(student) {
    if (student.assignedTeacher?.name) {
      return student.assignedTeacher.name;
    }

    if (student.assignedTeacher?.user?.name) {
      return student.assignedTeacher.user.name;
    }

    return "—";
  }

  function getStudentInitials(name) {
    if (!name) {
      return "ST";
    }

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("");
  }

  const courses = useMemo(() => {
    const values = students
      .map((student) => student.course)
      .filter(Boolean);

    return [...new Set(values)];
  }, [students]);

  const semesters = useMemo(() => {
    const values = students
      .map((student) => student.semester)
      .filter(
        (value) =>
          value !== undefined &&
          value !== null &&
          value !== ""
      );

    return [...new Set(values)].sort(
      (a, b) => Number(a) - Number(b)
    );
  }, [students]);

  const filteredStudents = useMemo(() => {
    const searchValue = query.trim().toLowerCase();

    return students.filter((student) => {
      const studentName = getStudentName(student);
      const studentEmail = getStudentEmail(student);
      const teacherName = getTeacherName(student);

      const searchableText = `
        ${studentName}
        ${studentEmail}
        ${student.rollNumber || ""}
        ${student.course || ""}
        ${student.department || ""}
        ${student.semester || ""}
        ${teacherName}
      `.toLowerCase();

      const matchesSearch =
        !searchValue ||
        searchableText.includes(searchValue);

      const matchesCourse =
        courseFilter === "All Courses" ||
        student.course === courseFilter;

      const matchesSemester =
        semesterFilter === "All Semesters" ||
        String(student.semester) ===
          String(semesterFilter);

      const isActive = Boolean(
        student.user?.isActive
      );

      const matchesStatus =
        statusFilter === "All Status" ||
        (statusFilter === "Active" && isActive) ||
        (statusFilter === "Inactive" && !isActive);

      return (
        matchesSearch &&
        matchesCourse &&
        matchesSemester &&
        matchesStatus
      );
    });
  }, [
    students,
    query,
    courseFilter,
    semesterFilter,
    statusFilter
  ]);

  const totalStudents = students.length;

  const totalCourses = new Set(
    students
      .map((student) => student.course)
      .filter(Boolean)
  ).size;

  const totalTeachers = new Set(
    students
      .map((student) => {
        return (
          student.assignedTeacher?._id ||
          student.assignedTeacher?.id ||
          student.assignedTeacher?.user?._id ||
          student.assignedTeacher?.user?.id ||
          student.assignedTeacher?.name
        );
      })
      .filter(Boolean)
  ).size;

  const newRegistrations = students.filter(
    (student) => {
      const createdAt =
        student.createdAt ||
        student.user?.createdAt;

      if (!createdAt) {
        return false;
      }

      const date = new Date(createdAt);
      const now = new Date();

      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    }
  ).length;

  if (authLoading) {
    return (
      <section className="students-page">
        <div className="students-loading">
          Loading your account...
        </div>
      </section>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <section className="students-page">

      <header className="students-hero">

        <img
          className="students-hero-image"
          src={campusImage}
          alt=""
          aria-hidden="true"
        />

        <div className="students-hero-overlay" />

        <div className="students-hero-content">

          <div className="students-hero-icon">
            <UsersRound
              size={44}
              strokeWidth={1.8}
            />
          </div>

          <div className="students-hero-copy">

            <span className="students-kicker">
              Academic Records
            </span>

            <h1>
              Student Directory
            </h1>

            <p>
              Search and manage students
              connected to the university portal.
            </p>

          </div>

        </div>

      </header>

      {error && (
        <div className="students-alert">
          {error}
        </div>
      )}

      <div className="students-stats">

        <div className="student-stat-card">

          <div className="student-stat-icon blue">
            <UsersRound size={25} />
          </div>

          <div className="student-stat-content">
            <span>Total Students</span>

            <strong>
              {totalStudents}
            </strong>

            <small>
              <span className="stat-dot blue-dot" />
              Active accounts
            </small>
          </div>

        </div>

        <div className="student-stat-card">

          <div className="student-stat-icon green">
            <GraduationCap size={25} />
          </div>

          <div className="student-stat-content">
            <span>Courses</span>

            <strong>
              {totalCourses}
            </strong>

            <small>
              <span className="stat-dot green-dot" />
              Active programs
            </small>
          </div>

        </div>

        <div className="student-stat-card">

          <div className="student-stat-icon purple">
            <UserRound size={25} />
          </div>

          <div className="student-stat-content">
            <span>Teachers</span>

            <strong>
              {totalTeachers}
            </strong>

            <small>
              <span className="stat-dot purple-dot" />
              Faculty members
            </small>
          </div>

        </div>

        <div className="student-stat-card">

          <div className="student-stat-icon orange">
            <UserRoundPlus size={25} />
          </div>

          <div className="student-stat-content">
            <span>New Registrations</span>

            <strong>
              {newRegistrations}
            </strong>

            <small>
              <span className="stat-dot orange-dot" />
              This month
            </small>
          </div>

        </div>

      </div>

      <div className="students-filter-panel">

        <div className="students-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search by name, roll number, course or teacher..."
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
          />
        </div>

        <div className="students-select">

          <select
            value={courseFilter}
            onChange={(event) =>
              setCourseFilter(event.target.value)
            }
          >
            <option>
              All Courses
            </option>

            {courses.map((course) => (
              <option
                key={course}
                value={course}
              >
                {course}
              </option>
            ))}
          </select>

          <ChevronDown size={16} />

        </div>

        <div className="students-select">

          <select
            value={semesterFilter}
            onChange={(event) =>
              setSemesterFilter(event.target.value)
            }
          >
            <option>
              All Semesters
            </option>

            {semesters.map((semester) => (
              <option
                key={semester}
                value={semester}
              >
                Semester {semester}
              </option>
            ))}
          </select>

          <ChevronDown size={16} />

        </div>

        <div className="students-select">

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option>
              All Status
            </option>

            <option>
              Active
            </option>

            <option>
              Inactive
            </option>

          </select>

          <ChevronDown size={16} />

        </div>

        {user.role === "admin" && (
          <Link
            className="students-add-btn"
            to="/students/create"
          >
            <Plus size={18} />
            Add Student
          </Link>
        )}

      </div>

      <div className="students-list-card">

        <div className="students-list-header">

          <div className="students-list-title">

            <div className="students-list-title-icon">
              <UsersRound size={22} />
            </div>

            <div>
              <h2>
                Student List
              </h2>

              <p>
                View and manage all registered students.
              </p>
            </div>

          </div>

          <button
            type="button"
            className="students-refresh-btn"
            onClick={loadStudents}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={
                loading
                  ? "students-spin"
                  : ""
              }
            />

            Refresh
          </button>

        </div>

        <div className="students-table-container">

          <table className="students-table">

            <thead>
              <tr>
                <th>#</th>
                <th>STUDENT</th>
                <th>ROLL NUMBER</th>
                <th>COURSE</th>
                <th>SEMESTER</th>
                <th>TEACHER</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td
                    colSpan="8"
                    className="students-table-message"
                  >
                    <RefreshCw
                      size={19}
                      className="students-spin"
                    />
                    Loading students...
                  </td>
                </tr>

              ) : filteredStudents.length === 0 ? (

                <tr>
                  <td
                    colSpan="8"
                    className="students-table-message"
                  >
                    No student records found.
                  </td>
                </tr>

              ) : (

                filteredStudents.map(
                  (student, index) => {

                    const studentId =
                      getStudentId(student);

                    const studentName =
                      getStudentName(student);

                    const active =
                      Boolean(
                        student.user?.isActive
                      );

                    return (
                      <tr
                        key={
                          studentId ||
                          student.user?._id ||
                          index
                        }
                      >

                        <td className="student-number">
                          {index + 1}
                        </td>

                        <td>

                          <div className="student-info">

                            <div className="student-avatar">
                              {getStudentInitials(
                                studentName
                              )}
                            </div>

                            <div className="student-name-block">

                              <strong>
                                {studentName}
                              </strong>

                              <span>
                                {getStudentEmail(
                                  student
                                )}
                              </span>

                            </div>

                          </div>

                        </td>

                        <td className="student-roll">
                          {student.rollNumber || "—"}
                        </td>

                        <td>
                          {student.course || "—"}
                        </td>

                        <td>
                          {student.semester || "—"}
                        </td>

                        <td>
                          {getTeacherName(student)}
                        </td>

                        <td>

                          <span
                            className={
                              active
                                ? "student-status active"
                                : "student-status inactive"
                            }
                          >
                            <span />

                            {active
                              ? "Active"
                              : "Inactive"}
                          </span>

                        </td>

                        <td>

                          <div className="student-actions">

                            {studentId && (
                              <Link
                                to={`/students/${studentId}`}
                                className="student-action-btn"
                                title="View student"
                              >
                                <Eye size={16} />
                              </Link>
                            )}

                            {user.role === "admin" &&
                              studentId && (
                                <Link
                                  to={`/students/${studentId}/edit`}
                                  className="student-action-btn"
                                  title="Edit student"
                                >
                                  <Pencil size={15} />
                                </Link>
                              )}

                            <button
                              type="button"
                              className="student-action-btn"
                              title="More options"
                            >
                              <MoreVertical size={16} />
                            </button>

                          </div>

                        </td>

                      </tr>
                    );
                  }
                )
              )}

            </tbody>

          </table>

        </div>

        <div className="students-list-footer">

          <span>
            Showing{" "}
            <strong>
              {filteredStudents.length}
            </strong>{" "}
            of{" "}
            <strong>
              {students.length}
            </strong>{" "}
            students
          </span>

          <div className="students-pagination">

            <button
              type="button"
              disabled
            >
              <ChevronLeft size={16} />
            </button>

            <button
              type="button"
              className="active-page"
            >
              1
            </button>

            <button
              type="button"
              disabled
            >
              <ChevronRight size={16} />
            </button>

          </div>

        </div>

      </div>

    </section>
  );
}