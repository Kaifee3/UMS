import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  GraduationCap,
  BarChart3,
  ArrowRight,
  Search,
  UserRound,
  ClipboardCheck
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import "./TeacherDashboard.css";

export default function TeacherDashboard() {
  const { user, loading: authLoading } = useAuth();

  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState("");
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
      console.error("Teacher dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load students."
      );

      setStudents([]);
    } finally {
      setLoading(false);
    }
  }

  const filteredStudents = useMemo(() => {
    const search = query.trim().toLowerCase();

    if (!search) {
      return students;
    }

    return students.filter((student) => {
      const name =
        student.user?.name ||
        student.name ||
        "";

      const email =
        student.user?.email ||
        student.email ||
        "";

      const rollNumber =
        student.rollNumber || "";

      const course =
        student.course || "";

      const semester =
        student.semester || "";

      return `
        ${name}
        ${email}
        ${rollNumber}
        ${course}
        ${semester}
      `
        .toLowerCase()
        .includes(search);
    });
  }, [students, query]);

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

  function getInitials(name) {
    if (!name) {
      return "ST";
    }

    const parts = name.trim().split(/\s+/);

    if (parts.length === 1) {
      return parts[0]
        .slice(0, 2)
        .toUpperCase();
    }

    return (
      parts[0][0] +
      parts[parts.length - 1][0]
    ).toUpperCase();
  }

  function getStudentEmail(student) {
    return (
      student.user?.email ||
      student.email ||
      "No email available"
    );
  }

  function getTeacherName(student) {
    return (
      student.assignedTeacher?.name ||
      student.assignedTeacher?.user?.name ||
      "Not assigned"
    );
  }

  if (authLoading) {
    return (
      <section className="teacher-dashboard">
        <div className="teacher-loading">
          <div className="teacher-spinner" />
          Loading dashboard...
        </div>
      </section>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <section className="teacher-dashboard">

      <div className="teacher-dashboard-header">

        <div className="teacher-dashboard-heading">

          <div className="teacher-dashboard-heading-icon">
            <GraduationCap size={27} />
          </div>

          <div>
            <h1>
              Teacher Dashboard
            </h1>

            <p>
              Manage students and academic results
              from one place.
            </p>
          </div>

        </div>

      </div>

      {error && (
        <div className="teacher-alert">
          {error}
        </div>
      )}

      <div className="teacher-welcome-card">

        <div className="teacher-welcome-content">

          <div className="teacher-welcome-label">
            <GraduationCap size={15} />
            Teacher Portal
          </div>

          <h2>
            Welcome back,
            {" "}
            {user.name || "Teacher"}!
          </h2>

          <p>
            View your students, manage their
            academic results and keep track of
            student performance from your
            dashboard.
          </p>

        </div>

      </div>

      <div className="teacher-stats-grid">

        <div className="teacher-stat-card">

          <div className="teacher-stat-top">

            <div className="teacher-stat-icon">
              <Users size={21} />
            </div>

          </div>

          <h3>
            {students.length}
          </h3>

          <p>
            Total Students
          </p>

        </div>

        <div className="teacher-stat-card">

          <div className="teacher-stat-top">

            <div className="teacher-stat-icon">
              <GraduationCap size={21} />
            </div>

          </div>

          <h3>
            {students.filter(
              (student) =>
                student.user?.isActive !== false
            ).length}
          </h3>

          <p>
            Active Students
          </p>

        </div>

        <div className="teacher-stat-card">

          <div className="teacher-stat-top">

            <div className="teacher-stat-icon">
              <BarChart3 size={21} />
            </div>

          </div>

          <h3>
            Results
          </h3>

          <p>
            Student Result Management
          </p>

        </div>

      </div>

      <div className="teacher-dashboard-grid">

        <div className="teacher-panel">

          <div className="teacher-panel-header">

            <div className="teacher-panel-title">

              <div className="teacher-panel-title-icon">
                <Users size={19} />
              </div>

              <div>

                <h3>
                  My Students
                </h3>

                <p>
                  Students available in the university
                  system
                </p>

              </div>

            </div>

            <Link
              to="/students"
              className="teacher-view-all"
            >
              View all
              <ArrowRight size={15} />
            </Link>

          </div>

          <div className="teacher-search">

            <Search size={17} />

            <input
              type="text"
              placeholder="Search students by name, email, roll number..."
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
            />

          </div>

          {loading ? (

            <div className="teacher-loading">
              <div className="teacher-spinner" />
              Loading students...
            </div>

          ) : filteredStudents.length === 0 ? (

            <div className="teacher-empty-state">

              <div className="teacher-empty-icon">
                <UserRound size={25} />
              </div>

              <h4>
                {query
                  ? "No students found"
                  : "No students available"}
              </h4>

              <p>
                {query
                  ? "Try searching with a different name, email or roll number."
                  : "Students created by the administrator will appear here."}
              </p>

            </div>

          ) : (

            <div className="teacher-student-list">

              {filteredStudents
                .slice(0, 10)
                .map((student) => {

                  const studentId =
                    getStudentId(student);

                  const studentName =
                    getStudentName(student);

                  return (
                    <div
                      className="teacher-student-item"
                      key={
                        studentId ||
                        studentName
                      }
                    >

                      <div className="teacher-student-avatar">
                        {getInitials(
                          studentName
                        )}
                      </div>

                      <div className="teacher-student-info">

                        <strong>
                          {studentName}
                        </strong>

                        <span>
                          {student.rollNumber ||
                            "No roll number"}
                          {" • "}
                          {student.course ||
                            "Course not set"}
                          {" • "}
                          {getStudentEmail(
                            student
                          )}
                        </span>

                      </div>

                      <div className="teacher-student-semester">
                        {student.semester
                          ? `Sem ${student.semester}`
                          : "Student"}
                      </div>

                      {studentId && (
                        <Link
                          to={`/students/${studentId}`}
                          className="teacher-result-btn"
                          title="View student"
                        >
                          <EyeIcon />
                        </Link>
                      )}

                    </div>
                  );
                })}

            </div>

          )}

        </div>

        <div className="teacher-panel">

          <div className="teacher-panel-header">

            <div className="teacher-panel-title">

              <div className="teacher-panel-title-icon">
                <ClipboardCheck size={19} />
              </div>

              <div>

                <h3>
                  Quick Actions
                </h3>

                <p>
                  Frequently used actions
                </p>

              </div>

            </div>

          </div>

          <div className="teacher-quick-actions">

            <Link
              to="/students"
              className="teacher-action-card"
            >

              <div className="teacher-action-icon">
                <Users size={19} />
              </div>

              <div className="teacher-action-content">

                <strong>
                  View Students
                </strong>

                <span>
                  Browse all student records
                </span>

              </div>

              <ArrowRight
                size={17}
                className="teacher-action-arrow"
              />

            </Link>

            <Link
              to="/results/add"
              className="teacher-action-card"
            >

              <div className="teacher-action-icon">
                <BarChart3 size={19} />
              </div>

              <div className="teacher-action-content">

                <strong>
                  Enter Student Result
                </strong>

                <span>
                  Add or manage academic results
                </span>

              </div>

              <ArrowRight
                size={17}
                className="teacher-action-arrow"
              />

            </Link>

            <Link
              to="/results"
              className="teacher-action-card"
            >

              <div className="teacher-action-icon">
                <GraduationCap size={19} />
              </div>

              <div className="teacher-action-content">

                <strong>
                  View Results
                </strong>

                <span>
                  Review student performance
                </span>

              </div>

              <ArrowRight
                size={17}
                className="teacher-action-arrow"
              />

            </Link>

          </div>

        </div>

      </div>

    </section>
  );
}

function EyeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}