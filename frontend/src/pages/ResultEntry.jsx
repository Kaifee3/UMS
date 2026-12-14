import React, { useEffect, useMemo, useState } from "react";

import {
  Award,
  BarChart3,
  BookOpen,
  BrainCircuit,
  CalendarDays,
  Check,
  ChevronDown,
  GraduationCap,
  Layers3,
  Plus,
  RefreshCcw,
  Search,
  Trash2,
  UserRound
} from "lucide-react";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import api from "../services/api";

import "./ResultEntry.css";

const blankSubject = {
  name: "",
  code: "",
  marks: "",
  grade: "",
  credits: 4
};

export default function ResultEntry() {
  const [students, setStudents] = useState([]);

  const [studentId, setStudentId] = useState("");

  const [academicYear, setAcademicYear] =
    useState("2026 - 2027");

  const [semester, setSemester] = useState(1);

  const [attendance, setAttendance] = useState(80);

  const [assignments, setAssignments] = useState(75);

  const [previousMarks, setPreviousMarks] = useState(70);

  const [subjects, setSubjects] = useState([
    { ...blankSubject }
  ]);

  const [analytics, setAnalytics] = useState(null);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const [loadingAnalytics, setLoadingAnalytics] =
    useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (studentId) {
      loadAnalytics(studentId);
    } else {
      setAnalytics(null);
    }
  }, [studentId]);

  async function loadStudents() {
    try {
      setError("");

      const response =
        await api.get("/users/students");

      setStudents(
        response.data?.students || []
      );
    } catch (err) {
      console.error(
        "Unable to load students:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Unable to load students."
      );
    }
  }

  async function loadAnalytics(id) {
    try {
      setLoadingAnalytics(true);

      const response =
        await api.get(
          `/results/student/${id}/analytics`
        );

      setAnalytics(response.data);
    } catch (err) {
      console.error(
        "Unable to load analytics:",
        err
      );

      setAnalytics(null);
    } finally {
      setLoadingAnalytics(false);
    }
  }

  function updateSubject(
    index,
    key,
    value
  ) {
    setSubjects((current) =>
      current.map((subject, i) =>
        i === index
          ? {
              ...subject,
              [key]: value
            }
          : subject
      )
    );

    setMessage("");
    setError("");
  }

  function addSubject() {
    setSubjects((current) => [
      ...current,
      {
        ...blankSubject
      }
    ]);
  }

  function removeSubject(index) {
    setSubjects((current) =>
      current.filter(
        (_, i) => i !== index
      )
    );
  }

  function resetForm() {
    setAcademicYear("2026 - 2027");
    setSemester(1);
    setAttendance(80);
    setAssignments(75);
    setPreviousMarks(70);

    setSubjects([
      {
        ...blankSubject
      }
    ]);

    setMessage("");
    setError("");
  }

  async function submit(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!studentId) {
      setError(
        "Please select a student."
      );
      return;
    }

    if (!subjects.length) {
      setError(
        "Please add at least one subject."
      );
      return;
    }

    const invalidSubject =
      subjects.some(
        (subject) =>
          !subject.name ||
          subject.marks === "" ||
          !subject.grade
      );

    if (invalidSubject) {
      setError(
        "Please complete all subject details."
      );
      return;
    }

    try {
      setLoading(true);

      const response =
        await api.post("/results", {
          studentId,
          academicYear,
          semester: Number(semester),
          attendance: Number(attendance),
          assignments: Number(assignments),
          previousMarks: Number(previousMarks),
          subjects: subjects.map(
            (subject) => ({
              name: subject.name,
              code: subject.code,
              marks: Number(subject.marks),
              grade: subject.grade,
              credits: Number(
                subject.credits || 4
              )
            })
          )
        });

      if (
        response.data?.success === false
      ) {
        throw new Error(
          response.data?.message ||
          "Could not publish result."
        );
      }

      setMessage(
        `Semester ${semester} result published successfully.`
      );

      setSubjects([
        {
          ...blankSubject
        }
      ]);

      await loadAnalytics(studentId);
    } catch (err) {
      console.error(
        "Publish result error:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not publish result."
      );
    } finally {
      setLoading(false);
    }
  }

  const selectedStudent =
    students.find(
      (student) =>
        String(
          student._id ||
          student.studentId ||
          student.user?._id
        ) === String(studentId)
    );

  const selectedStudentName =
    selectedStudent?.user?.name ||
    selectedStudent?.name ||
    "Select Student";

  const totalCredits = useMemo(() => {
    return subjects.reduce(
      (total, subject) =>
        total +
        Number(subject.credits || 0),
      0
    );
  }, [subjects]);

  const averageMarks = useMemo(() => {
    const validSubjects =
      subjects.filter(
        (subject) =>
          subject.marks !== "" &&
          subject.marks !== null &&
          subject.marks !== undefined
      );

    if (!validSubjects.length) {
      return 0;
    }

    const total =
      validSubjects.reduce(
        (sum, subject) =>
          sum + Number(subject.marks || 0),
        0
      );

    return total / validSubjects.length;
  }, [subjects]);

  const trend =
    analytics?.trend || [];

  const prediction =
    analytics?.prediction?.prediction;

  const predictedGrade =
    analytics?.prediction?.grade;

  return (
    <section className="result-entry-page">

      <div className="result-entry-container">

        <div className="result-page-hero">

          <div className="result-hero-left">

            <div className="result-hero-icon">
              <Award size={34} />
              <span>A+</span>
            </div>

            <div>
              <span className="result-hero-kicker">
                ACADEMIC OPERATIONS
              </span>

              <h1>
                Enter Student Result
              </h1>

              <p>
                Add semester-wise subjects,
                marks, grades and credits.
              </p>
            </div>

          </div>

          <div className="result-hero-art">

            <div className="result-cap">
              <div className="result-cap-top" />
              <div className="result-cap-base" />
              <div className="result-cap-tassel" />
            </div>

            <div className="result-document">
              <strong>A+</strong>
              <span />
              <span />
              <span />
            </div>

            <div className="result-leaf leaf-left" />
            <div className="result-leaf leaf-right" />

          </div>

        </div>

        {message && (
          <div className="result-alert result-alert-success">
            <Check size={18} />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="result-alert result-alert-error">
            <span>{error}</span>
          </div>
        )}

        <form
          className="result-main-form"
          onSubmit={submit}
        >

          <div className="result-card">

            <div className="result-card-header">

              <div className="result-card-title">

                <div className="result-section-icon">
                  <GraduationCap size={24} />
                </div>

                <div>

                  <h2>
                    Student &amp; Academic Details
                  </h2>

                  <p>
                    Select the student and enter
                    academic information.
                  </p>

                </div>

              </div>

            </div>

            <div className="student-academic-grid">

              <div className="result-field">

                <label>
                  Student
                  <span>*</span>
                </label>

                <div className="result-input-wrapper">

                  <Search size={18} />

                  <select
                    required
                    value={studentId}
                    onChange={(event) =>
                      setStudentId(
                        event.target.value
                      )
                    }
                  >

                    <option value="">
                      Search and select student...
                    </option>

                    {students.map(
                      (student) => {
                        const id =
                          student._id ||
                          student.studentId ||
                          student.user?._id;

                        const name =
                          student.user?.name ||
                          student.name ||
                          "Student";

                        return (
                          <option
                            key={id}
                            value={id}
                          >
                            {name}
                            {student.rollNumber
                              ? ` — ${student.rollNumber}`
                              : ""}
                          </option>
                        );
                      }
                    )}

                  </select>

                  <ChevronDown
                    className="select-arrow"
                    size={17}
                  />

                </div>

              </div>

              <div className="result-field">

                <label>
                  Academic Year
                  <span>*</span>
                </label>

                <div className="result-input-wrapper">

                  <CalendarDays size={18} />

                  <select
                    required
                    value={academicYear}
                    onChange={(event) =>
                      setAcademicYear(
                        event.target.value
                      )
                    }
                  >

                    <option value="2025 - 2026">
                      2025 - 2026
                    </option>

                    <option value="2026 - 2027">
                      2026 - 2027
                    </option>

                    <option value="2027 - 2028">
                      2027 - 2028
                    </option>

                    <option value="2028 - 2029">
                      2028 - 2029
                    </option>

                  </select>

                  <ChevronDown
                    className="select-arrow"
                    size={17}
                  />

                </div>

              </div>

              <div className="result-field">

                <label>
                  Semester
                  <span>*</span>
                </label>

                <div className="result-input-wrapper">

                  <Layers3 size={18} />

                  <select
                    required
                    value={semester}
                    onChange={(event) =>
                      setSemester(
                        event.target.value
                      )
                    }
                  >

                    {Array.from(
                      { length: 12 },
                      (_, index) =>
                        index + 1
                    ).map((value) => (
                      <option
                        key={value}
                        value={value}
                      >
                        Semester {value}
                      </option>
                    ))}

                  </select>

                  <ChevronDown
                    className="select-arrow"
                    size={17}
                  />

                </div>

              </div>

              <div className="result-field">

                <label>
                  Attendance %
                </label>

                <div className="percentage-input">

                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={attendance}
                    onChange={(event) =>
                      setAttendance(
                        event.target.value
                      )
                    }
                  />

                  <span>%</span>

                </div>

              </div>

              <div className="result-field result-field-wide">

                <label>
                  Internal / Assignment %
                </label>

                <div className="percentage-input">

                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={assignments}
                    onChange={(event) =>
                      setAssignments(
                        event.target.value
                      )
                    }
                  />

                  <span>%</span>

                </div>

              </div>

              <div className="result-field result-field-wide-small">

                <label>
                  Previous Marks %
                </label>

                <div className="percentage-input">

                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={previousMarks}
                    onChange={(event) =>
                      setPreviousMarks(
                        event.target.value
                      )
                    }
                  />

                  <span>%</span>

                </div>

              </div>

            </div>

          </div>

          <div className="result-card subjects-card">

            <div className="result-card-header subjects-header">

              <div className="result-card-title">

                <div className="result-section-icon">
                  <BookOpen size={24} />
                </div>

                <div>

                  <h2>
                    Semester Subjects
                  </h2>

                  <p>
                    Add subject marks, grade and
                    credits for the selected semester.
                  </p>

                </div>

              </div>

              <button
                type="button"
                className="add-subject-button"
                onClick={addSubject}
              >
                <Plus size={17} />
                Add Subject
              </button>

            </div>

            <div className="subjects-table-wrapper">

              <div className="subjects-table-header">

                <span className="column-number">
                  #
                </span>

                <span>
                  Subject Name
                </span>

                <span>
                  Subject Code
                </span>

                <span>
                  Marks (out of 100)
                </span>

                <span>
                  Grade
                </span>

                <span>
                  Credits
                </span>

                <span>
                  Action
                </span>

              </div>

              <div className="subjects-table-body">

                {subjects.map(
                  (subject, index) => (
                    <div
                      className="subject-row"
                      key={index}
                    >

                      <div className="subject-number">
                        {index + 1}
                      </div>

                      <div className="subject-input">
                        <input
                          type="text"
                          required
                          value={subject.name}
                          onChange={(event) =>
                            updateSubject(
                              index,
                              "name",
                              event.target.value
                            )
                          }
                          placeholder="Subject name"
                        />
                      </div>

                      <div className="subject-input">
                        <input
                          type="text"
                          value={subject.code}
                          onChange={(event) =>
                            updateSubject(
                              index,
                              "code",
                              event.target.value
                            )
                          }
                          placeholder="Subject code"
                        />
                      </div>

                      <div className="subject-input">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          required
                          value={subject.marks}
                          onChange={(event) =>
                            updateSubject(
                              index,
                              "marks",
                              event.target.value
                            )
                          }
                          placeholder="Marks"
                        />
                      </div>

                      <div className="subject-input">
                        <select
                          required
                          value={subject.grade}
                          onChange={(event) =>
                            updateSubject(
                              index,
                              "grade",
                              event.target.value
                            )
                          }
                        >
                          <option value="">
                            Grade
                          </option>

                          <option value="O">
                            O
                          </option>

                          <option value="A+">
                            A+
                          </option>

                          <option value="A">
                            A
                          </option>

                          <option value="B+">
                            B+
                          </option>

                          <option value="B">
                            B
                          </option>

                          <option value="C+">
                            C+
                          </option>

                          <option value="C">
                            C
                          </option>

                          <option value="D">
                            D
                          </option>

                          <option value="F">
                            F
                          </option>
                        </select>
                      </div>

                      <div className="subject-input">
                        <input
                          type="number"
                          min="1"
                          value={subject.credits}
                          onChange={(event) =>
                            updateSubject(
                              index,
                              "credits",
                              event.target.value
                            )
                          }
                        />
                      </div>

                      <div className="subject-action">

                        {subjects.length > 1 && (
                          <button
                            type="button"
                            className="delete-subject-button"
                            onClick={() =>
                              removeSubject(
                                index
                              )
                            }
                            title="Remove subject"
                          >
                            <Trash2 size={17} />
                          </button>
                        )}

                      </div>

                    </div>
                  )
                )}

              </div>

            </div>

            <div className="result-bottom-area">

              <div className="result-actions">

                <button
                  type="submit"
                  className="publish-result-button"
                  disabled={loading}
                >
                  <Check size={19} />

                  {loading
                    ? "Publishing..."
                    : "Publish Result"}
                </button>

                <button
                  type="button"
                  className="reset-result-button"
                  onClick={resetForm}
                  disabled={loading}
                >
                  <RefreshCcw size={17} />
                  Reset
                </button>

              </div>

              <div className="result-summary">

                <div className="result-summary-heading">
                  <BarChart3 size={18} />
                  <strong>
                    Result Summary
                  </strong>
                </div>

                <div className="result-summary-grid">

                  <div className="summary-item">

                    <div className="summary-icon">
                      <BookOpen size={18} />
                    </div>

                    <div>
                      <span>
                        Total Subjects
                      </span>

                      <strong>
                        {subjects.length}
                      </strong>
                    </div>

                  </div>

                  <div className="summary-item">

                    <div className="summary-icon">
                      <Layers3 size={18} />
                    </div>

                    <div>
                      <span>
                        Total Credits
                      </span>

                      <strong>
                        {totalCredits}
                      </strong>
                    </div>

                  </div>

                  <div className="summary-item">

                    <div className="summary-icon">
                      <span className="percent-symbol">
                        %
                      </span>
                    </div>

                    <div>
                      <span>
                        Average Marks
                      </span>

                      <strong>
                        {averageMarks.toFixed(1)}%
                      </strong>
                    </div>

                  </div>

                  <div className="summary-item">

                    <div className="summary-icon">
                      <CalendarDays size={18} />
                    </div>

                    <div>
                      <span>
                        Attendance
                      </span>

                      <strong>
                        {attendance || 0}%
                      </strong>
                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </form>

        <div className="ml-result-card">

          <div className="ml-result-header">

            <div className="ml-result-title">

              <div className="ml-result-icon">
                <BrainCircuit size={24} />
              </div>

              <div>

                <span>
                  MACHINE LEARNING
                </span>

                <h2>
                  Student Performance Prediction
                </h2>

                <p>
                  {studentId
                    ? `Performance analytics for ${selectedStudentName}.`
                    : "Select a student to view historical performance and predicted next performance."}
                </p>

              </div>

            </div>

          </div>

          {loadingAnalytics ? (

            <div className="analytics-empty">
              Loading student analytics...
            </div>

          ) : analytics ? (

            <>

              <div className="analytics-stat-grid">

                <div className="analytics-stat">
                  <span>CGPA</span>

                  <strong>
                    {Number(
                      analytics.cgpa || 0
                    ).toFixed(2)}
                  </strong>
                </div>

                <div className="analytics-stat">
                  <span>
                    Predicted %
                  </span>

                  <strong>
                    {prediction !== undefined
                      ? `${prediction}%`
                      : "—"}
                  </strong>
                </div>

                <div className="analytics-stat">
                  <span>
                    Predicted Grade
                  </span>

                  <strong>
                    {predictedGrade || "—"}
                  </strong>
                </div>

              </div>

              <div className="analytics-chart">

                {trend.length ? (

                  <ResponsiveContainer
                    width="100%"
                    height="100%"
                  >

                    <LineChart data={trend}>

                      <CartesianGrid
                        strokeDasharray="3 3"
                      />

                      <XAxis
                        dataKey="semester"
                        tickFormatter={(value) =>
                          `Sem ${value}`
                        }
                      />

                      <YAxis
                        domain={[0, 100]}
                      />

                      <Tooltip
                        formatter={(value) =>
                          `${value}%`
                        }
                        labelFormatter={(value) =>
                          `Semester ${value}`
                        }
                      />

                      <Line
                        type="monotone"
                        dataKey="percentage"
                        stroke="#087ca8"
                        strokeWidth={3}
                        dot={{
                          r: 5
                        }}
                      />

                    </LineChart>

                  </ResponsiveContainer>

                ) : (

                  <div className="analytics-empty">
                    No published results available.
                  </div>

                )}

              </div>

            </>

          ) : (

            <div className="analytics-empty">

              <UserRound size={22} />

              <span>
                Select a student to view ML
                performance.
              </span>

            </div>

          )}

        </div>

      </div>
    </section>
  );
}