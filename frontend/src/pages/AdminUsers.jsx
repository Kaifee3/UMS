import React, { useEffect, useState } from "react";
import {
  UserPlus,
  Users,
  GraduationCap,
  Eye,
  X
} from "lucide-react";
import api from "../services/api";
import "./AdminUsers.css";

const initialForm = {
  name: "",
  email: "",
  username: "",
  password: "",
  phone: ""
};

export default function AdminUsers() {
  const [activeTab, setActiveTab] = useState("teacher");

  const [teacherForm, setTeacherForm] =
    useState(initialForm);

  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedStudent, setSelectedStudent] =
    useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [loadingTeachers, setLoadingTeachers] =
    useState(false);

  const [loadingStudents, setLoadingStudents] =
    useState(false);

  useEffect(() => {
    loadTeachers();
    loadStudents();
  }, []);

  async function loadTeachers() {
    try {
      setLoadingTeachers(true);
      setError("");

      const response = await api.get("/users");

      const allUsers = response.data?.users || [];

      const teacherUsers = allUsers.filter(
        user => user.role === "teacher"
      );

      setTeachers(teacherUsers);
    } catch (err) {
      console.error("Load teachers error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load teacher accounts."
      );
    } finally {
      setLoadingTeachers(false);
    }
  }

  async function loadStudents() {
    try {
      setLoadingStudents(true);

      const response = await api.get(
        "/users/students"
      );

      setStudents(
        response.data?.students || []
      );
    } catch (err) {
      console.error("Load students error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load students."
      );
    } finally {
      setLoadingStudents(false);
    }
  }

  function clearMessages() {
    setMessage("");
    setError("");
  }

  function updateTeacherForm(field, value) {
    setTeacherForm(prev => ({
      ...prev,
      [field]: value
    }));
  }

  async function createTeacher(event) {
    event.preventDefault();

    clearMessages();

    try {
      await api.post(
        "/users/teachers",
        teacherForm
      );

      setTeacherForm(initialForm);

      setMessage(
        "Teacher account created successfully."
      );

      await loadTeachers();
    } catch (err) {
      console.error("Create teacher error:", err);

      setError(
        err.response?.data?.message ||
          "Could not create teacher account."
      );
    }
  }

  async function toggleTeacher(id) {
    clearMessages();

    try {
      await api.patch(
        `/users/${id}/toggle`
      );

      await loadTeachers();

      setMessage(
        "Teacher account status updated successfully."
      );
    } catch (err) {
      console.error("Toggle teacher error:", err);

      setError(
        err.response?.data?.message ||
          "Could not update teacher account."
      );
    }
  }

  function getUser(student) {
    return student?.user || {};
  }

  function getStudentName(student) {
    const user = getUser(student);

    return (
      user.name ||
      student?.name ||
      "Unknown Student"
    );
  }

  function getStudentEmail(student) {
    const user = getUser(student);

    return (
      user.email ||
      student?.email ||
      "—"
    );
  }

  function getStudentUsername(student) {
    const user = getUser(student);

    return (
      user.username ||
      student?.username ||
      "—"
    );
  }

  function getStudentPhone(student) {
    const user = getUser(student);

    return (
      student?.phone ||
      user.phone ||
      "—"
    );
  }

  function getStudentActive(student) {
    const user = getUser(student);

    return user.isActive !== false;
  }

  function getInitials(name) {
    if (!name) {
      return "ST";
    }

    const parts = name
      .trim()
      .split(/\s+/);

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

  return (
    <section className="admin-users-page">

      <div className="admin-users-header">
        <div>
          <span className="admin-users-kicker">
            Administration
          </span>

          <h2>
            User Management
          </h2>

          <p>
            Create teacher accounts and manage
            students from one central workspace.
          </p>
        </div>
      </div>

      <div className="admin-summary-grid">

        <div className="admin-summary-card">
          <div className="admin-summary-icon">
            <GraduationCap size={22} />
          </div>

          <div>
            <span>
              Total Teachers
            </span>

            <strong>
              {teachers.length}
            </strong>
          </div>
        </div>

        <div className="admin-summary-card">
          <div className="admin-summary-icon student">
            <Users size={22} />
          </div>

          <div>
            <span>
              Total Students
            </span>

            <strong>
              {students.length}
            </strong>
          </div>
        </div>

      </div>

      <div className="admin-users-tabs">

        <button
          type="button"
          className={
            activeTab === "teacher"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveTab("teacher")
          }
        >
          <GraduationCap size={18} />
          Teacher Management
        </button>

        <button
          type="button"
          className={
            activeTab === "students"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveTab("students")
          }
        >
          <Users size={18} />
          Student Directory
        </button>

      </div>

      {message && (
        <div className="admin-alert success">
          {message}
        </div>
      )}

      {error && (
        <div className="admin-alert error">
          {error}
        </div>
      )}

      {activeTab === "teacher" && (
        <>

          <div className="admin-users-form">

            <div className="admin-users-form-title">

              <div className="admin-form-icon">
                <UserPlus size={21} />
              </div>

              <div>
                <h3>
                  Create Teacher Account
                </h3>

                <p>
                  Add a new teacher to the
                  university management system.
                </p>
              </div>

            </div>

            <form
              className="form-grid"
              onSubmit={createTeacher}
            >

              <label>
                Full Name

                <input
                  type="text"
                  required
                  placeholder="Enter teacher name"
                  value={teacherForm.name}
                  onChange={event =>
                    updateTeacherForm(
                      "name",
                      event.target.value
                    )
                  }
                />
              </label>

              <label>
                Email Address

                <input
                  type="email"
                  required
                  placeholder="teacher@example.com"
                  value={teacherForm.email}
                  onChange={event =>
                    updateTeacherForm(
                      "email",
                      event.target.value
                    )
                  }
                />
              </label>

              <label>
                Username

                <input
                  type="text"
                  required
                  placeholder="teacher123"
                  value={teacherForm.username}
                  onChange={event =>
                    updateTeacherForm(
                      "username",
                      event.target.value
                    )
                  }
                />
              </label>

              <label>
                Password

                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={teacherForm.password}
                  onChange={event =>
                    updateTeacherForm(
                      "password",
                      event.target.value
                    )
                  }
                />
              </label>

              <label>
                Phone Number

                <input
                  type="tel"
                  placeholder="Enter phone number"
                  value={teacherForm.phone}
                  onChange={event =>
                    updateTeacherForm(
                      "phone",
                      event.target.value
                    )
                  }
                />
              </label>

              <div className="form-submit">
                <button
                  type="submit"
                  className="primary-btn"
                >
                  <UserPlus size={18} />
                  Create Teacher
                </button>
              </div>

            </form>

          </div>

          <div className="admin-users-table-panel">

            <div className="admin-users-table-header">

              <div>
                <h3>
                  Teacher Accounts
                </h3>

                <p>
                  View and manage all teacher
                  accounts.
                </p>
              </div>

              <div className="table-header-icon">
                <GraduationCap size={20} />
              </div>

            </div>

            <div className="table-wrap">

              <table>

                <thead>
                  <tr>
                    <th>
                      Teacher
                    </th>

                    <th>
                      Username
                    </th>

                    <th>
                      Email
                    </th>

                    <th>
                      Status
                    </th>

                    <th>
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>

                  {loadingTeachers ? (
                    <tr>
                      <td colSpan="5">
                        <div className="admin-loading">
                          <span className="admin-loading-spinner" />
                          Loading teacher accounts...
                        </div>
                      </td>
                    </tr>
                  ) : teachers.length === 0 ? (
                    <tr>
                      <td colSpan="5">
                        <div className="admin-empty">
                          <GraduationCap size={34} />

                          <h4>
                            No teacher accounts
                          </h4>

                          <p>
                            Create a teacher account
                            using the form above.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    teachers.map(teacher => (
                      <tr key={teacher._id}>

                        <td>
                          <div className="admin-user-name">

                            <div className="admin-user-avatar">
                              {getInitials(
                                teacher.name
                              )}
                            </div>

                            <div>
                              <strong>
                                {teacher.name ||
                                  "Unknown Teacher"}
                              </strong>

                              <small>
                                Teacher
                              </small>
                            </div>

                          </div>
                        </td>

                        <td>
                          {teacher.username ||
                            "—"}
                        </td>

                        <td>
                          {teacher.email ||
                            "—"}
                        </td>

                        <td>
                          <span
                            className={
                              teacher.isActive
                                ? "status active"
                                : "status inactive"
                            }
                          >
                            {teacher.isActive
                              ? "Active"
                              : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="text-btn"
                            onClick={() =>
                              toggleTeacher(
                                teacher._id
                              )
                            }
                          >
                            {teacher.isActive
                              ? "Disable"
                              : "Enable"}
                          </button>
                        </td>

                      </tr>
                    ))
                  )}

                </tbody>

              </table>

            </div>

          </div>

        </>
      )}

      {activeTab === "students" && (
        <div className="admin-users-table-panel">

          <div className="admin-users-table-header">

            <div>
              <h3>
                Student Directory
              </h3>

              <p>
                Students created by the admin
                appear here.
              </p>
            </div>

            <div className="table-header-icon">
              <Users size={20} />
            </div>

          </div>

          <div className="table-wrap">

            <table>

              <thead>
                <tr>
                  <th>
                    Student
                  </th>

                  <th>
                    Email
                  </th>

                  <th>
                    Roll Number
                  </th>

                  <th>
                    Course
                  </th>

                  <th>
                    Semester
                  </th>

                  <th>
                    Teacher
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Details
                  </th>
                </tr>
              </thead>

              <tbody>

                {loadingStudents ? (
                  <tr>
                    <td colSpan="8">
                      <div className="admin-loading">
                        <span className="admin-loading-spinner" />
                        Loading students...
                      </div>
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan="8">
                      <div className="admin-empty">
                        <Users size={34} />

                        <h4>
                          No students found
                        </h4>

                        <p>
                          Students created by
                          the admin will appear
                          here.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  students.map(student => {

                    const name =
                      getStudentName(
                        student
                      );

                    const active =
                      getStudentActive(
                        student
                      );

                    return (
                      <tr
                        key={
                          student._id ||
                          getUser(student)._id
                        }
                      >

                        <td>
                          <div className="admin-user-name">

                            <div className="admin-user-avatar">
                              {getInitials(name)}
                            </div>

                            <div>
                              <strong>
                                {name}
                              </strong>

                              <small>
                                {getStudentUsername(
                                  student
                                )}
                              </small>
                            </div>

                          </div>
                        </td>

                        <td>
                          {getStudentEmail(
                            student
                          )}
                        </td>

                        <td>
                          {student.rollNumber ||
                            "—"}
                        </td>

                        <td>
                          {student.course ||
                            "—"}
                        </td>

                        <td>
                          {student.semester ||
                            "—"}
                        </td>

                        <td>
                          {student.assignedTeacher
                            ?.name ||
                            student.assignedTeacher
                              ?.user?.name ||
                            "Not assigned"}
                        </td>

                        <td>
                          <span
                            className={
                              active
                                ? "status active"
                                : "status inactive"
                            }
                          >
                            {active
                              ? "Active"
                              : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="icon-btn"
                            title="View student details"
                            onClick={() =>
                              setSelectedStudent(
                                student
                              )
                            }
                          >
                            <Eye size={17} />
                          </button>
                        </td>

                      </tr>
                    );
                  })
                )}

              </tbody>

            </table>

          </div>

        </div>
      )}

      {selectedStudent && (
        <div
          className="admin-student-modal-overlay"
          onClick={() =>
            setSelectedStudent(null)
          }
        >

          <div
            className="admin-student-modal"
            onClick={event =>
              event.stopPropagation()
            }
          >

            <button
              type="button"
              className="admin-student-modal-close"
              onClick={() =>
                setSelectedStudent(null)
              }
            >
              <X size={18} />
            </button>

            <div className="admin-student-modal-header">

              <span className="admin-users-kicker">
                Student Profile
              </span>

              <h3>
                {getStudentName(
                  selectedStudent
                )}
              </h3>

              <p>
                Complete student account
                information
              </p>

            </div>

            <div className="admin-student-modal-body">

              <div className="admin-student-detail">
                <strong>
                  Full Name
                </strong>

                <p>
                  {getStudentName(
                    selectedStudent
                  )}
                </p>
              </div>

              <div className="admin-student-detail">
                <strong>
                  Username
                </strong>

                <p>
                  {getStudentUsername(
                    selectedStudent
                  )}
                </p>
              </div>

              <div className="admin-student-detail">
                <strong>
                  Email
                </strong>

                <p>
                  {getStudentEmail(
                    selectedStudent
                  )}
                </p>
              </div>

              <div className="admin-student-detail">
                <strong>
                  Phone
                </strong>

                <p>
                  {getStudentPhone(
                    selectedStudent
                  )}
                </p>
              </div>

              <div className="admin-student-detail">
                <strong>
                  Roll Number
                </strong>

                <p>
                  {selectedStudent.rollNumber ||
                    "—"}
                </p>
              </div>

              <div className="admin-student-detail">
                <strong>
                  Course
                </strong>

                <p>
                  {selectedStudent.course ||
                    "—"}
                </p>
              </div>

              <div className="admin-student-detail">
                <strong>
                  Department
                </strong>

                <p>
                  {selectedStudent.department ||
                    "—"}
                </p>
              </div>

              <div className="admin-student-detail">
                <strong>
                  Semester
                </strong>

                <p>
                  {selectedStudent.semester ||
                    "—"}
                </p>
              </div>

              <div className="admin-student-detail">
                <strong>
                  Batch
                </strong>

                <p>
                  {selectedStudent.batch ||
                    "—"}
                </p>
              </div>

              <div className="admin-student-detail">
                <strong>
                  Teacher
                </strong>

                <p>
                  {selectedStudent.assignedTeacher
                    ?.name ||
                    selectedStudent.assignedTeacher
                      ?.user?.name ||
                    "Not assigned"}
                </p>
              </div>

              <div className="admin-student-detail">
                <strong>
                  Status
                </strong>

                <p>
                  {getStudentActive(
                    selectedStudent
                  )
                    ? "Active"
                    : "Inactive"}
                </p>
              </div>

              <div className="admin-student-detail">
                <strong>
                  Address
                </strong>

                <p>
                  {selectedStudent.address ||
                    "—"}
                </p>
              </div>

            </div>

          </div>

        </div>
      )}

    </section>
  );
}