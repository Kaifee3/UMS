import React, { useState } from "react";

import {
  UserPlus,
  Mail,
  UserRound,
  LockKeyhole,
  Phone,
  FileText,
  BookOpen,
  Layers3,
  CalendarDays,
  Building2,
  MapPin,
  Eye,
  RotateCcw,
  Info,
  CheckCircle2
} from "lucide-react";

import api from "../services/api";

import "./CreateStudent.css";

const initialForm = {
  name: "",
  email: "",
  username: "",
  password: "",
  phone: "",
  rollNumber: "",
  course: "MCA",
  semester: 1,
  batch: "2026 - 2028",
  department: "Computer Applications",
  address: ""
};

export default function CreateStudent() {
  const [form, setForm] = useState(initialForm);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const [created, setCreated] = useState(null);

  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value
    }));

    setError("");
    setMessage("");
    setCreated(null);
  }

  function resetForm() {
    setForm({
      ...initialForm
    });

    setMessage("");
    setError("");
    setCreated(null);
  }

  async function submit(event) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");
    setCreated(null);

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        username: form.username.trim(),
        password: form.password,
        phone: form.phone.trim(),
        rollNumber: form.rollNumber.trim(),
        course: String(form.course).trim(),
        semester: Number(form.semester),
        batch: form.batch.trim(),
        department: form.department.trim(),
        address: form.address.trim()
      };

      const response = await api.post(
        "/students",
        payload
      );

      if (response.data?.success === false) {
        throw new Error(
          response.data?.message ||
          "Could not create student."
        );
      }

      const student =
        response.data?.student ||
        response.data?.data ||
        null;

      setCreated(student);

      setMessage(
        "Student account created successfully."
      );

      setForm({
        ...initialForm
      });
    } catch (err) {
      console.error(
        "Create student error:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not create student."
      );
    } finally {
      setLoading(false);
    }
  }

  const previewName =
    form.name.trim() ||
    "Student Name";

  const previewEmail =
    form.email.trim() ||
    "student@example.com";

  const previewCourse =
    form.course ||
    "MCA";

  const previewSemester =
    form.semester ||
    "1";

  const previewDepartment =
    form.department ||
    "Computer Applications";

  const previewInitials = form.name.trim()
    ? form.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase()
    : "SA";

  return (
    <section className="create-student-page">

      <div className="create-student-background-shape shape-one" />
      <div className="create-student-background-shape shape-two" />
      <div className="create-student-background-shape shape-three" />

      <div className="create-student-container">

        <div className="create-student-heading">

          <div className="create-student-heading-content">

            <span className="create-student-kicker">
              STUDENT ONBOARDING
            </span>

            <h1>
              Create Student Account
            </h1>

            <p>
              Create the student login and
              academic profile from one form.
            </p>

          </div>

          <div className="create-student-heading-illustration">

            <div className="graduation-cap">
              <div className="cap-top" />
              <div className="cap-bottom" />
              <div className="cap-tassel" />
            </div>

            <div className="student-card-illustration">

              <div className="illustration-avatar">
                <UserRound size={27} />
              </div>

              <div className="illustration-line large" />
              <div className="illustration-line small" />
              <div className="illustration-line medium" />

            </div>

            <div className="plant-illustration">

              <div className="plant-leaf leaf-one" />
              <div className="plant-leaf leaf-two" />
              <div className="plant-leaf leaf-three" />
              <div className="plant-stem" />
              <div className="plant-pot" />

            </div>

          </div>

        </div>

        {message && (
          <div className="create-student-alert success">
            <CheckCircle2 size={18} />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="create-student-alert error">
            <Info size={18} />
            <span>{error}</span>
          </div>
        )}

        <div className="create-student-layout">

          <div className="student-form-card">

            <div className="student-form-header">

              <div className="student-form-header-icon">
                <UserPlus size={23} />
              </div>

              <div>
                <h2>
                  Student Credentials
                </h2>

                <p>
                  Fill in the student details
                  to create an account.
                </p>
              </div>

            </div>

            <form
              className="student-create-form"
              onSubmit={submit}
            >

              <div className="student-form-grid">

                <div className="student-field">

                  <div className="student-field-icon">
                    <UserRound size={20} />
                  </div>

                  <div className="student-field-content">

                    <label htmlFor="student-name">
                      Student Name
                      <span>*</span>
                    </label>

                    <input
                      id="student-name"
                      required
                      type="text"
                      value={form.name}
                      onChange={(event) =>
                        update(
                          "name",
                          event.target.value
                        )
                      }
                      placeholder="Enter full name"
                    />

                  </div>

                </div>

                <div className="student-field">

                  <div className="student-field-icon">
                    <Mail size={20} />
                  </div>

                  <div className="student-field-content">

                    <label htmlFor="student-email">
                      Email Address
                      <span>*</span>
                    </label>

                    <input
                      id="student-email"
                      required
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        update(
                          "email",
                          event.target.value
                        )
                      }
                      placeholder="student@example.com"
                    />

                  </div>

                </div>

                <div className="student-field">

                  <div className="student-field-icon">
                    <UserRound size={20} />
                  </div>

                  <div className="student-field-content">

                    <label htmlFor="student-user-id">
                      User ID
                      <span>*</span>
                    </label>

                    <input
                      id="student-user-id"
                      required
                      type="text"
                      value={form.username}
                      onChange={(event) =>
                        update(
                          "username",
                          event.target.value
                        )
                      }
                      placeholder="Enter unique user ID"
                    />

                  </div>

                </div>

                <div className="student-field">

                  <div className="student-field-icon">
                    <LockKeyhole size={20} />
                  </div>

                  <div className="student-field-content">

                    <label htmlFor="student-password">
                      Password
                      <span>*</span>
                    </label>

                    <input
                      id="student-password"
                      required
                      minLength={6}
                      type="password"
                      value={form.password}
                      onChange={(event) =>
                        update(
                          "password",
                          event.target.value
                        )
                      }
                      placeholder="Minimum 6 characters"
                    />

                  </div>

                </div>

                <div className="student-field">

                  <div className="student-field-icon">
                    <Phone size={20} />
                  </div>

                  <div className="student-field-content">

                    <label htmlFor="student-phone">
                      Phone Number
                    </label>

                    <input
                      id="student-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(event) =>
                        update(
                          "phone",
                          event.target.value
                        )
                      }
                      placeholder="Enter phone number"
                    />

                  </div>

                </div>

                <div className="student-field">

                  <div className="student-field-icon">
                    <FileText size={20} />
                  </div>

                  <div className="student-field-content">

                    <label htmlFor="student-roll">
                      Roll Number
                    </label>

                    <input
                      id="student-roll"
                      type="text"
                      value={form.rollNumber}
                      onChange={(event) =>
                        update(
                          "rollNumber",
                          event.target.value
                        )
                      }
                      placeholder="Enter roll number"
                    />

                  </div>

                </div>

                <div className="student-field">

                  <div className="student-field-icon">
                    <BookOpen size={20} />
                  </div>

                  <div className="student-field-content">

                    <label htmlFor="student-course">
                      Course
                      <span>*</span>
                    </label>

                    <select
                      id="student-course"
                      required
                      value={form.course}
                      onChange={(event) =>
                        update(
                          "course",
                          event.target.value
                        )
                      }
                    >
                      <option value="MCA">
                        MCA
                      </option>

                      <option value="BCA">
                        BCA
                      </option>

                      <option value="B.Tech">
                        B.Tech
                      </option>

                      <option value="MBA">
                        MBA
                      </option>

                      <option value="M.Tech">
                        M.Tech
                      </option>

                      <option value="BBA">
                        BBA
                      </option>

                      <option value="B.Com">
                        B.Com
                      </option>

                      <option value="BA">
                        BA
                      </option>

                      <option value="MA">
                        MA
                      </option>
                    </select>

                  </div>

                </div>

                <div className="student-field">

                  <div className="student-field-icon">
                    <Layers3 size={20} />
                  </div>

                  <div className="student-field-content">

                    <label htmlFor="student-semester">
                      Semester
                      <span>*</span>
                    </label>

                    <select
                      id="student-semester"
                      required
                      value={form.semester}
                      onChange={(event) =>
                        update(
                          "semester",
                          event.target.value
                        )
                      }
                    >
                      {Array.from(
                        { length: 12 },
                        (_, index) => (
                          <option
                            key={index + 1}
                            value={index + 1}
                          >
                            {index + 1}
                          </option>
                        )
                      )}
                    </select>

                  </div>

                </div>

                <div className="student-field">

                  <div className="student-field-icon">
                    <CalendarDays size={20} />
                  </div>

                  <div className="student-field-content">

                    <label htmlFor="student-batch">
                      Batch
                      <span>*</span>
                    </label>

                    <select
                      id="student-batch"
                      required
                      value={form.batch}
                      onChange={(event) =>
                        update(
                          "batch",
                          event.target.value
                        )
                      }
                    >
                      <option value="">
                        Select batch
                      </option>

                      <option value="2025 - 2027">
                        2025 - 2027
                      </option>

                      <option value="2026 - 2028">
                        2026 - 2028
                      </option>

                      <option value="2027 - 2029">
                        2027 - 2029
                      </option>

                      <option value="2028 - 2030">
                        2028 - 2030
                      </option>
                    </select>

                  </div>

                </div>

                <div className="student-field">

                  <div className="student-field-icon">
                    <Building2 size={20} />
                  </div>

                  <div className="student-field-content">

                    <label htmlFor="student-department">
                      Department
                      <span>*</span>
                    </label>

                    <select
                      id="student-department"
                      required
                      value={form.department}
                      onChange={(event) =>
                        update(
                          "department",
                          event.target.value
                        )
                      }
                    >
                      <option value="Computer Applications">
                        Computer Applications
                      </option>

                      <option value="Computer Science">
                        Computer Science
                      </option>

                      <option value="Management">
                        Management
                      </option>

                      <option value="Commerce">
                        Commerce
                      </option>

                      <option value="Engineering">
                        Engineering
                      </option>

                      <option value="Arts">
                        Arts
                      </option>
                    </select>

                  </div>

                </div>

                <div className="student-field student-field-wide">

                  <div className="student-field-icon">
                    <MapPin size={20} />
                  </div>

                  <div className="student-field-content">

                    <label htmlFor="student-address">
                      Address
                    </label>

                    <textarea
                      id="student-address"
                      value={form.address}
                      onChange={(event) =>
                        update(
                          "address",
                          event.target.value
                        )
                      }
                      placeholder="Enter student address..."
                      rows={3}
                    />

                  </div>

                </div>

              </div>

              <div className="student-form-actions">

                <button
                  type="button"
                  className="student-reset-button"
                  onClick={resetForm}
                  disabled={loading}
                >
                  <RotateCcw size={17} />
                  Reset
                </button>

                <button
                  type="submit"
                  className="student-create-button"
                  disabled={loading}
                >
                  <UserPlus size={18} />

                  {loading
                    ? "Creating Student..."
                    : "Create Student Account"}
                </button>

              </div>

            </form>

          </div>

          <aside className="student-create-sidebar">

            <div className="student-info-card">

              <div className="student-info-header">

                <div className="student-info-icon">
                  <Info size={21} />
                </div>

                <div>

                  <h3>
                    Student Account Information
                  </h3>

                  <p>
                    The following details will be
                    used to create the student's
                    login and academic profile.
                  </p>

                </div>

              </div>

              <div className="student-info-list">

                <div className="student-info-item">
                  <CheckCircle2 size={17} />
                  <span>
                    A unique User ID will be
                    generated for login.
                  </span>
                </div>

                <div className="student-info-item">
                  <CheckCircle2 size={17} />
                  <span>
                    The student will be able to
                    access their academic portal
                    using these credentials.
                  </span>
                </div>

                <div className="student-info-item">
                  <CheckCircle2 size={17} />
                  <span>
                    Please ensure all information
                    is correct.
                  </span>
                </div>

                <div className="student-info-item">
                  <CheckCircle2 size={17} />
                  <span>
                    You can update the details
                    later if needed.
                  </span>
                </div>

              </div>

            </div>

            <div className="student-preview-card">

              <div className="student-preview-header">

                <div className="student-preview-icon">
                  <UserRound size={20} />
                </div>

                <h3>
                  Account Preview
                </h3>

              </div>

              <div className="student-preview-body">

                <div className="student-preview-avatar">
                  {previewInitials}
                </div>

                <div className="student-preview-information">

                  <h4>
                    {previewName}
                  </h4>

                  <p>
                    {previewEmail}
                  </p>

                  <div className="student-preview-divider" />

                  <div className="student-preview-row">
                    <BookOpen size={15} />
                    <span>
                      Course: {previewCourse}
                    </span>
                  </div>

                  <div className="student-preview-row">
                    <CalendarDays size={15} />
                    <span>
                      Semester: {previewSemester}
                    </span>
                  </div>

                  <div className="student-preview-row">
                    <Building2 size={15} />
                    <span>
                      Department: {previewDepartment}
                    </span>
                  </div>

                </div>

              </div>

            </div>

          </aside>

        </div>

        {created && (
          <div className="student-created-success">

            <div className="student-created-icon">
              <CheckCircle2 size={21} />
            </div>

            <div>
              <strong>
                Account created successfully
              </strong>

              <p>
                {created.user?.name ||
                  created.name ||
                  form.name ||
                  "Student"}{" "}
                can now sign in using
                the new credentials.
              </p>
            </div>

          </div>
        )}

      </div>

    </section>
  );
}