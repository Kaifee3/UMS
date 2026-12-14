import React, { useEffect, useMemo, useState } from "react";
import {
  BrainCircuit,
  Award,
  BookOpen,
  TrendingUp,
  GraduationCap,
  RefreshCw
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar
} from "recharts";

import api from "../services/api";
import "./StudentAcademic.css";

export default function StudentAcademic() {
  const [results, setResults] = useState([]);
  const [cgpa, setCgpa] = useState(0);
  const [prediction, setPrediction] = useState(null);
  const [trend, setTrend] = useState([]);

  const [selectedSemester, setSelectedSemester] =
    useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAcademicData() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/results/me/analytics"
      );

      setResults(response.data.results || []);
      setCgpa(response.data.cgpa || 0);
      setPrediction(
        response.data.prediction || null
      );
      setTrend(response.data.trend || []);
    } catch (err) {
      console.error(
        "Academic data error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to load academic results."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAcademicData();
  }, []);

  const semesters = useMemo(() => {
    return [...new Set(
      results.map(result =>
        Number(result.semester)
      )
    )].sort((a, b) => a - b);
  }, [results]);

  const filteredResults = useMemo(() => {
    if (selectedSemester === "all") {
      return results;
    }

    return results.filter(
      result =>
        Number(result.semester) ===
        Number(selectedSemester)
    );
  }, [results, selectedSemester]);

  const selectedSubjects = useMemo(() => {
    if (selectedSemester === "all") {
      return [];
    }

    const result = results.find(
      item =>
        Number(item.semester) ===
        Number(selectedSemester)
    );

    return result?.subjects || [];
  }, [results, selectedSemester]);

  const subjectChartData = selectedSubjects.map(
    subject => ({
      subject: subject.name,
      marks: Number(subject.marks || 0)
    })
  );

  if (loading) {
    return (
      <section className="student-academic">
        <div className="academic-loading">
          <div className="academic-spinner" />
          <p>Loading academic results...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="student-academic">

      <div className="academic-header">
        <div>
          <span className="academic-kicker">
            Student Services
          </span>

          <h2>
            Academic Performance
          </h2>

          <p>
            View your semester-wise and
            subject-wise academic performance.
          </p>
        </div>

        <button
          className="academic-refresh"
          onClick={loadAcademicData}
          type="button"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="academic-error">
          {error}
        </div>
      )}

      <div className="academic-summary">

        <div className="academic-summary-card">
          <div className="academic-summary-icon">
            <GraduationCap size={22} />
          </div>

          <div>
            <span>Overall CGPA</span>
            <strong>
              {Number(cgpa).toFixed(2)}
            </strong>
          </div>
        </div>

        <div className="academic-summary-card">
          <div className="academic-summary-icon">
            <BookOpen size={22} />
          </div>

          <div>
            <span>Semesters</span>
            <strong>
              {semesters.length}
            </strong>
          </div>
        </div>

        <div className="academic-summary-card">
          <div className="academic-summary-icon">
            <Award size={22} />
          </div>

          <div>
            <span>Results</span>
            <strong>
              {results.length}
            </strong>
          </div>
        </div>

        <div className="academic-summary-card">
          <div className="academic-summary-icon">
            <BrainCircuit size={22} />
          </div>

          <div>
            <span>ML Prediction</span>
            <strong>
              {prediction?.prediction != null
                ? `${Number(
                    prediction.prediction
                  ).toFixed(1)}%`
                : "—"}
            </strong>
          </div>
        </div>

      </div>

      <div className="academic-grid">

        <div className="academic-panel academic-performance-panel">

          <div className="academic-panel-header">
            <div>
              <h3>
                Semester Performance
              </h3>

              <p>
                Your academic percentage across
                semesters.
              </p>
            </div>

            <TrendingUp size={22} />
          </div>

          {trend.length > 0 ? (
            <div className="academic-chart">
              <ResponsiveContainer
                width="100%"
                height={300}
              >
                <LineChart data={trend}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="semester"
                    tickFormatter={value =>
                      `Sem ${value}`
                    }
                  />

                  <YAxis
                    domain={[0, 100]}
                  />

                  <Tooltip
                    formatter={value =>
                      `${value}%`
                    }
                    labelFormatter={value =>
                      `Semester ${value}`
                    }
                  />

                  <Line
                    type="monotone"
                    dataKey="percentage"
                    stroke="#2563eb"
                    strokeWidth={3}
                    dot={{
                      r: 5
                    }}
                    activeDot={{
                      r: 7
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="academic-empty">
              No semester results available yet.
            </div>
          )}

        </div>

        <div className="academic-panel ml-panel">

          <div className="academic-panel-header">
            <div>
              <h3>
                AI Performance Prediction
              </h3>

              <p>
                ML-based academic performance
                prediction.
              </p>
            </div>

            <BrainCircuit size={22} />
          </div>

          {prediction ? (
            <div className="prediction-content">

              <div className="prediction-score">
                <strong>
                  {Number(
                    prediction.prediction || 0
                  ).toFixed(1)}
                  %
                </strong>

                <span>
                  Predicted Performance
                </span>
              </div>

              <div className="prediction-grade">
                <span>Predicted Grade</span>

                <strong>
                  {prediction.grade || "—"}
                </strong>
              </div>

              <div className="prediction-info">
                <div>
                  <span>Model</span>
                  <strong>
                    {prediction.model ||
                      "ML Model"}
                  </strong>
                </div>

                <div>
                  <span>Training Samples</span>
                  <strong>
                    {prediction.trainingSamples ||
                      0}
                  </strong>
                </div>
              </div>

              <div className="prediction-note">
                Prediction is calculated from
                attendance, assignment score and
                previous academic performance.
              </div>

            </div>
          ) : (
            <div className="academic-empty">
              Prediction is not available yet.
            </div>
          )}

        </div>

      </div>

      <div className="academic-panel">

        <div className="academic-panel-header academic-result-header">

          <div>
            <h3>
              Semester Results
            </h3>

            <p>
              View marks, grades, GPA and
              subject-wise performance.
            </p>
          </div>

          <select
            value={selectedSemester}
            onChange={event =>
              setSelectedSemester(
                event.target.value
              )
            }
          >
            <option value="all">
              All Semesters
            </option>

            {semesters.map(semester => (
              <option
                key={semester}
                value={semester}
              >
                Semester {semester}
              </option>
            ))}
          </select>

        </div>

        {filteredResults.length === 0 ? (
          <div className="academic-empty">
            No results have been published yet.
          </div>
        ) : (
          filteredResults.map(result => (

            <div
              className="semester-result"
              key={result._id}
            >

              <div className="semester-result-heading">

                <div>
                  <span>
                    Academic Result
                  </span>

                  <h4>
                    Semester {result.semester}
                  </h4>
                </div>

                <div className="semester-result-stats">

                  <div>
                    <span>Percentage</span>
                    <strong>
                      {Number(
                        result.percentage || 0
                      ).toFixed(2)}
                      %
                    </strong>
                  </div>

                  <div>
                    <span>Grade</span>
                    <strong>
                      {result.grade || "—"}
                    </strong>
                  </div>

                  <div>
                    <span>GPA</span>
                    <strong>
                      {Number(
                        result.gpa || 0
                      ).toFixed(2)}
                    </strong>
                  </div>

                </div>

              </div>

              <div className="subject-table-wrapper">

                <table className="subject-table">

                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Marks</th>
                      <th>Grade</th>
                      <th>Credits</th>
                    </tr>
                  </thead>

                  <tbody>

                    {(result.subjects || []).map(
                      (subject, index) => (

                        <tr
                          key={`${result._id}-${index}`}
                        >

                          <td>
                            {subject.name ||
                              "Subject"}
                          </td>

                          <td>
                            <strong>
                              {Number(
                                subject.marks || 0
                              )}
                              /100
                            </strong>
                          </td>

                          <td>
                            <span className="grade-badge">
                              {subject.grade ||
                                "—"}
                            </span>
                          </td>

                          <td>
                            {subject.credits ||
                              0}
                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            </div>

          ))
        )}

      </div>

      {selectedSemester !== "all" &&
        selectedSubjects.length > 0 && (

          <div className="academic-panel">

            <div className="academic-panel-header">

              <div>
                <h3>
                  Subject-wise Performance
                </h3>

                <p>
                  Marks obtained in Semester{" "}
                  {selectedSemester}.
                </p>
              </div>

              <BookOpen size={22} />

            </div>

            <div className="academic-chart">

              <ResponsiveContainer
                width="100%"
                height={320}
              >

                <BarChart
                  data={subjectChartData}
                  margin={{
                    top: 10,
                    right: 20,
                    left: 10,
                    bottom: 60
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="subject"
                    angle={-35}
                    textAnchor="end"
                    interval={0}
                  />

                  <YAxis
                    domain={[0, 100]}
                  />

                  <Tooltip
                    formatter={value =>
                      `${value}/100`
                    }
                  />

                  <Bar
                    dataKey="marks"
                    fill="#2563eb"
                    radius={[
                      6,
                      6,
                      0,
                      0
                    ]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>

        )}

    </section>
  );
}