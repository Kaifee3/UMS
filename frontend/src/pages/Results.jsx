import React, { useEffect, useMemo, useState } from "react";

import {
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area
} from "recharts";

import {
  Award,
  BookOpen,
  BrainCircuit,
  ClipboardList,
  Database,
  GraduationCap,
  Settings,
  TrendingUp
} from "lucide-react";

import api from "../services/api";
import "./Results.css";
import campusImage from "../public/Indira University Campus Entrance.png";

function getGpa(result) {
  const value = result.gpa ?? result.sgpa ?? result.cgpa;

  if (value !== undefined && value !== null && value !== "") {
    return Number(value);
  }

  return Math.min(10, Number(result.percentage || 0) / 10);
}

function gradeFromPercent(percent) {
  if (percent >= 90) return "A+";
  if (percent >= 80) return "A";
  if (percent >= 70) return "B+";
  if (percent >= 60) return "B";
  if (percent >= 50) return "C";
  if (percent >= 40) return "D";
  return "F";
}

function gradeTone(grade) {
  const value = String(grade || "").toUpperCase();

  if (!value || value === "—") return "none";
  if (value.startsWith("A")) return "good";
  if (value.startsWith("B")) return "ok";
  if (value.startsWith("C")) return "warn";

  return "bad";
}

function getPerformanceLevel(percent) {
  const value = Number(percent) || 0;

  if (value >= 90) {
    return {
      label: "Outstanding",
      description: "Exceptional academic performance",
      tone: "outstanding"
    };
  }

  if (value >= 80) {
    return {
      label: "Excellent",
      description: "Excellent academic performance",
      tone: "excellent"
    };
  }

  if (value >= 70) {
    return {
      label: "Very Good",
      description: "Very good academic performance",
      tone: "very-good"
    };
  }

  if (value >= 60) {
    return {
      label: "Good",
      description: "Good academic performance",
      tone: "good"
    };
  }

  if (value >= 50) {
    return {
      label: "Average",
      description: "Average academic performance",
      tone: "average"
    };
  }

  if (value >= 40) {
    return {
      label: "Needs Improvement",
      description: "Academic improvement is recommended",
      tone: "needs-improvement"
    };
  }

  return {
    label: "Poor",
    description: "Significant academic improvement is required",
    tone: "poor"
  };
}

function calculateSemesterPerformance(result) {
  const subjects = Array.isArray(result.subjects) ? result.subjects : [];

  if (!subjects.length) {
    return Number(result.percentage || 0);
  }

  let weightedMarks = 0;
  let totalCredits = 0;
  let normalMarksTotal = 0;
  let normalMarksCount = 0;

  subjects.forEach(subject => {
    const marks = Number(subject.marks);

    const maxMarks = Number(
      subject.maxMarks ??
        subject.totalMarks ??
        subject.outOf ??
        100
    );

    const credits = Number(subject.credits);

    if (
      Number.isFinite(marks) &&
      Number.isFinite(maxMarks) &&
      maxMarks > 0
    ) {
      const percentage = Math.max(
        0,
        Math.min(100, (marks / maxMarks) * 100)
      );

      if (Number.isFinite(credits) && credits > 0) {
        weightedMarks += percentage * credits;
        totalCredits += credits;
      }

      normalMarksTotal += percentage;
      normalMarksCount += 1;
    }
  });

  if (totalCredits > 0) {
    return weightedMarks / totalCredits;
  }

  if (normalMarksCount > 0) {
    return normalMarksTotal / normalMarksCount;
  }

  return Number(result.percentage || 0);
}

function calculateOverallPerformance(results) {
  if (!results.length) return 0;

  let weightedTotal = 0;
  let totalCredits = 0;

  results.forEach(result => {
    const subjects = Array.isArray(result.subjects)
      ? result.subjects
      : [];

    let semesterWeighted = 0;
    let semesterCredits = 0;

    subjects.forEach(subject => {
      const marks = Number(subject.marks);

      const maxMarks = Number(
        subject.maxMarks ??
          subject.totalMarks ??
          subject.outOf ??
          100
      );

      const credits = Number(subject.credits);

      if (
        Number.isFinite(marks) &&
        Number.isFinite(maxMarks) &&
        maxMarks > 0
      ) {
        const percentage = Math.max(
          0,
          Math.min(100, (marks / maxMarks) * 100)
        );

        if (Number.isFinite(credits) && credits > 0) {
          semesterWeighted += percentage * credits;
          semesterCredits += credits;
        }
      }
    });

    if (semesterCredits > 0) {
      weightedTotal += semesterWeighted;
      totalCredits += semesterCredits;
    } else {
      weightedTotal += calculateSemesterPerformance(result);
      totalCredits += 1;
    }
  });

  if (!totalCredits) return 0;

  return weightedTotal / totalCredits;
}

const metrics = {
  percentage: {
    label: "Percentage (%)",
    max: 100,
    ticks: [0, 25, 50, 75, 100],
    format: value => `${Number(value).toFixed(2)}%`
  },
  gpa: {
    label: "GPA",
    max: 10,
    ticks: [0, 2.5, 5, 7.5, 10],
    format: value => Number(value).toFixed(2)
  }
};

function MiniBars() {
  return (
    <svg
      className="res-stat-bars"
      width="26"
      height="26"
      viewBox="0 0 26 26"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="14"
        width="5"
        height="9"
        rx="2"
        fill="currentColor"
        opacity="0.55"
      />

      <rect
        x="10.5"
        y="9"
        width="5"
        height="14"
        rx="2"
        fill="currentColor"
        opacity="0.8"
      />

      <rect
        x="18"
        y="3"
        width="5"
        height="20"
        rx="2"
        fill="currentColor"
      />
    </svg>
  );
}

function ResultStat({ icon: Icon, label, value, tone }) {
  return (
    <div className={`res-stat res-stat-${tone}`}>
      <span className="res-stat-icon">
        <Icon size={28} strokeWidth={1.9} />
      </span>

      <div className="res-stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>

      <MiniBars />
    </div>
  );
}

function ChartTip({ active, payload, label, format }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="res-tip">
      <span>{label}</span>
      <strong>{format(payload[0].value)}</strong>
    </div>
  );
}

function makeDot(lastIndex, format) {
  return function ChartDot({ cx, cy, index, value }) {
    if (cx == null || cy == null) return null;

    return (
      <g key={index}>
        {index === lastIndex && (
          <g>
            <rect
              x={cx - 36}
              y={cy - 44}
              width="72"
              height="28"
              rx="8"
              fill="#1593f0"
            />

            <path
              d={`M${cx - 6} ${cy - 17} L${cx} ${cy - 10} L${cx + 6} ${cy - 17} Z`}
              fill="#1593f0"
            />

            <text
              x={cx}
              y={cy - 30}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#fff"
              fontSize="13"
              fontWeight="700"
            >
              {format(value)}
            </text>
          </g>
        )}

        <circle
          cx={cx}
          cy={cy}
          r="6.5"
          fill="#1593f0"
          stroke="#fff"
          strokeWidth="2.5"
        />
      </g>
    );
  };
}

export default function Results() {
  const [results, setResults] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");

  const [metric, setMetric] = useState("percentage");
  const [semesterFilter, setSemesterFilter] = useState("all");

  useEffect(() => {
    api
      .get("/results/me")
      .then(response => {
        setResults(
          Array.isArray(response.data.results)
            ? response.data.results
            : []
        );
      })
      .catch(err => {
        setLoadError(
          err.response?.data?.message ||
            "Unable to load your results."
        );
      })
      .finally(() => setLoaded(true));
  }, []);

  const sortedResults = useMemo(
    () =>
      [...results].sort(
        (a, b) => Number(a.semester) - Number(b.semester)
      ),
    [results]
  );

  const semesterPerformance = useMemo(
    () =>
      sortedResults.map(result => ({
        semester: `Sem ${result.semester}`,
        percentage: Number(
          calculateSemesterPerformance(result).toFixed(2)
        ),
        gpa: Number(getGpa(result).toFixed(2))
      })),
    [sortedResults]
  );

  const visibleResults =
    semesterFilter === "all"
      ? sortedResults
      : sortedResults.filter(
          result =>
            String(result.semester) === semesterFilter
        );

  const overallCgpa = sortedResults.length
    ? sortedResults.reduce(
        (sum, result) => sum + getGpa(result),
        0
      ) / sortedResults.length
    : 0;

  const subjectCount = sortedResults.reduce(
    (sum, result) =>
      sum + (result.subjects || []).length,
    0
  );

  const activeMetric = metrics[metric];

  const aiPerformance = useMemo(
    () => calculateOverallPerformance(sortedResults),
    [sortedResults]
  );

  const aiGrade = gradeFromPercent(aiPerformance);
  const performanceLevel =
    getPerformanceLevel(aiPerformance);

  const ringRadius = 62;
  const ringLength = 2 * Math.PI * ringRadius;

  const ringOffset =
    ringLength * (1 - aiPerformance / 100);

  return (
    <section className="res-page">
      <header className="res-hero">
        <img
          className="res-hero-image"
          src={campusImage}
          alt=""
          aria-hidden="true"
        />

        <div className="res-hero-overlay" />

        <div className="res-hero-content">
          <div className="res-hero-icon">
            <GraduationCap
              size={46}
              strokeWidth={1.8}
            />
          </div>

          <div className="res-hero-copy">
            <span className="res-hero-kicker">
              Student Services
            </span>

            <h1>Academic Performance</h1>

            <p>
              View your semester-wise and subject-wise
              academic performance.
            </p>
          </div>
        </div>
      </header>

      {loadError && (
        <div className="res-alert" role="alert">
          {loadError}
        </div>
      )}

      <div className="res-stats">
        <ResultStat
          icon={GraduationCap}
          label="Overall CGPA"
          value={overallCgpa.toFixed(2)}
          tone="blue"
        />

        <ResultStat
          icon={BookOpen}
          label="Semesters"
          value={sortedResults.length}
          tone="green"
        />

        <ResultStat
          icon={Award}
          label="Results"
          value={subjectCount}
          tone="orange"
        />

        <ResultStat
          icon={BrainCircuit}
          label="AI Performance"
          value={`${aiPerformance.toFixed(1)}%`}
          tone="purple"
        />
      </div>

      <div className="res-main-grid">
        <div className="res-panel res-chart-panel">
          <div className="res-panel-head">
            <div className="res-panel-title">
              <span className="res-title-icon">
                <TrendingUp
                  size={26}
                  strokeWidth={1.9}
                />
              </span>

              <div>
                <h2>Semester Performance</h2>

                <p>
                  Your academic{" "}
                  {metric === "gpa"
                    ? "GPA"
                    : "percentage"}{" "}
                  across semesters.
                </p>
              </div>
            </div>

            <select
              className="res-select"
              value={metric}
              onChange={event =>
                setMetric(event.target.value)
              }
              aria-label="Chart metric"
            >
              <option value="percentage">
                Percentage (%)
              </option>

              <option value="gpa">
                GPA
              </option>
            </select>
          </div>

          <div className="res-chart-body">
            {semesterPerformance.length ? (
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <AreaChart
                  data={semesterPerformance}
                  margin={{
                    top: 52,
                    right: 28,
                    left: 0,
                    bottom: 4
                  }}
                >
                  <defs>
                    <linearGradient
                      id="resAreaFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#1da1f2"
                        stopOpacity="0.32"
                      />

                      <stop
                        offset="100%"
                        stopColor="#1da1f2"
                        stopOpacity="0.03"
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke="#cdd9e5"
                  />

                  <XAxis
                    dataKey="semester"
                    stroke="#51657a"
                    tickLine={false}
                    tick={{
                      fontSize: 13,
                      fill: "#3a5069"
                    }}
                  />

                  <YAxis
                    domain={[
                      0,
                      activeMetric.max
                    ]}
                    ticks={activeMetric.ticks}
                    stroke="#51657a"
                    tickLine={false}
                    tick={{
                      fontSize: 13,
                      fill: "#3a5069"
                    }}
                    width={38}
                  />

                  <Tooltip
                    cursor={{
                      stroke: "#5aaee8",
                      strokeDasharray: "4 4"
                    }}
                    content={
                      <ChartTip
                        format={
                          activeMetric.format
                        }
                      />
                    }
                  />

                  <Area
                    type="monotone"
                    dataKey={metric}
                    stroke="#1593f0"
                    strokeWidth={3}
                    fill="url(#resAreaFill)"
                    dot={makeDot(
                      semesterPerformance.length - 1,
                      activeMetric.format
                    )}
                    activeDot={{
                      r: 7,
                      fill: "#1593f0",
                      stroke: "#fff",
                      strokeWidth: 2.5
                    }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="res-empty">
                {loaded
                  ? "No published results yet."
                  : "Loading your results..."}
              </div>
            )}
          </div>
        </div>

        <div className="res-panel res-ai-panel">
          <div className="res-panel-head">
            <div className="res-panel-title">
              <span className="res-title-icon">
                <BrainCircuit
                  size={26}
                  strokeWidth={1.9}
                />
              </span>

              <div>
                <h2>AI Performance Prediction</h2>

                <p>
                  Performance calculated from marks,
                  grades and credits.
                </p>
              </div>
            </div>
          </div>

          <div className="res-ai-body">
            <div className="res-ring">
              <svg
                viewBox="0 0 160 160"
                aria-hidden="true"
              >
                <circle
                  className="res-ring-track"
                  cx="80"
                  cy="80"
                  r={ringRadius}
                />

                <circle
                  className="res-ring-progress"
                  cx="80"
                  cy="80"
                  r={ringRadius}
                  strokeDasharray={ringLength}
                  strokeDashoffset={ringOffset}
                />
              </svg>

              <div className="res-ring-text">
                <strong>
                  {aiPerformance.toFixed(1)}%
                </strong>

                <span>
                  Semester Performance
                </span>
              </div>
            </div>

            <div className="res-ai-side">
              <div
                className={`res-grade-card res-grade-${gradeTone(
                  aiGrade
                )}`}
              >
                <span className="res-grade-icon">
                  <GraduationCap
                    size={30}
                    strokeWidth={1.9}
                  />
                </span>

                <div>
                  <span>Calculated Grade</span>
                  <strong>{aiGrade}</strong>
                </div>
              </div>

              <div className="res-ai-performance">
                <span>Performance Level</span>

                <strong
                  className={`performance-${performanceLevel.tone}`}
                >
                  {performanceLevel.label}
                </strong>

                <p>
                  {performanceLevel.description}
                </p>
              </div>

              <div className="res-ai-meta">
                <div className="res-meta-tile">
                  <Settings size={22} />

                  <div>
                    <span>Calculation</span>

                    <strong>
                      Marks + Grade + Credits
                    </strong>
                  </div>
                </div>

                <div className="res-meta-tile">
                  <Database size={22} />

                  <div>
                    <span>Subjects Analysed</span>

                    <strong>
                      {subjectCount}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="res-performance-scale">
            <div className="res-performance-scale-title">
              Performance Classification
            </div>

            <div className="res-performance-items">
              <span>
                <strong>90–100%</strong>
                Outstanding
              </span>

              <span>
                <strong>80–89%</strong>
                Excellent
              </span>

              <span>
                <strong>70–79%</strong>
                Very Good
              </span>

              <span>
                <strong>60–69%</strong>
                Good
              </span>

              <span>
                <strong>50–59%</strong>
                Average
              </span>

              <span>
                <strong>40–49%</strong>
                Needs Improvement
              </span>

              <span>
                <strong>&lt;40%</strong>
                Poor
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="res-panel res-results-panel">
        <div className="res-panel-head">
          <div className="res-panel-title">
            <span className="res-title-icon">
              <ClipboardList
                size={26}
                strokeWidth={1.9}
              />
            </span>

            <div>
              <h2>Semester Results</h2>

              <p>
                View marks, grades, GPA and
                subject-wise performance.
              </p>
            </div>
          </div>

          <select
            className="res-select"
            value={semesterFilter}
            onChange={event =>
              setSemesterFilter(
                event.target.value
              )
            }
            aria-label="Filter by semester"
          >
            <option value="all">
              All Semesters
            </option>

            {sortedResults.map(result => (
              <option
                key={
                  result._id ||
                  result.semester
                }
                value={String(result.semester)}
              >
                Semester {result.semester}
              </option>
            ))}
          </select>
        </div>

        {visibleResults.length ? (
          <div className="res-sem-list">
            {visibleResults.map(result => {
              const percentage =
                calculateSemesterPerformance(
                  result
                );

              const subjects =
                result.subjects || [];

              const semesterGrade =
                result.grade ||
                gradeFromPercent(
                  percentage
                );

              const semesterLevel =
                getPerformanceLevel(
                  percentage
                );

              return (
                <article
                  className="res-sem"
                  key={
                    result._id ||
                    result.semester
                  }
                >
                  <div className="res-sem-head">
                    <div>
                      <span className="res-sem-kicker">
                        Academic Result
                      </span>

                      <h3>
                        Semester{" "}
                        {result.semester}
                      </h3>

                      <span className="res-sem-performance">
                        {semesterLevel.label}
                      </span>
                    </div>

                    <div className="res-chips">
                      <div className="res-chip res-chip-blue">
                        <span>
                          Performance
                        </span>

                        <strong>
                          {percentage.toFixed(
                            2
                          )}
                          %
                        </strong>
                      </div>

                      <div className="res-chip res-chip-green">
                        <span>Grade</span>

                        <strong>
                          {semesterGrade}
                        </strong>
                      </div>

                      <div className="res-chip res-chip-purple">
                        <span>GPA</span>

                        <strong>
                          {getGpa(
                            result
                          ).toFixed(2)}
                        </strong>
                      </div>

                      {result.attendance !==
                        undefined &&
                        result.attendance !==
                          null && (
                          <div className="res-chip res-chip-orange">
                            <span>
                              Attendance
                            </span>

                            <strong>
                              {
                                result.attendance
                              }
                              %
                            </strong>
                          </div>
                        )}
                    </div>
                  </div>

                  <div className="res-table-wrap">
                    <table className="res-table">
                      <thead>
                        <tr>
                          <th>Subject</th>
                          <th>Marks</th>
                          <th>Grade</th>
                          <th>Credits</th>
                        </tr>
                      </thead>

                      <tbody>
                        {subjects.length ? (
                          subjects.map(
                            (
                              subject,
                              index
                            ) => {
                              const max =
                                subject.maxMarks ??
                                subject.totalMarks ??
                                subject.outOf ??
                                100;

                              const subjectPercentage =
                                (
                                  Number(
                                    subject.marks
                                  ) /
                                  Number(max)
                                ) *
                                100;

                              const grade =
                                subject.grade ||
                                gradeFromPercent(
                                  subjectPercentage
                                );

                              return (
                                <tr
                                  key={
                                    subject._id ||
                                    `${subject.name}-${index}`
                                  }
                                >
                                  <td className="res-subject">
                                    {
                                      subject.name
                                    }
                                  </td>

                                  <td>
                                    {
                                      subject.marks
                                    }
                                    /
                                    {max}
                                  </td>

                                  <td>
                                    <span
                                      className={`res-badge res-badge-${gradeTone(
                                        grade
                                      )}`}
                                    >
                                      {grade}
                                    </span>
                                  </td>

                                  <td>
                                    {subject.credits ??
                                      "—"}
                                  </td>
                                </tr>
                              );
                            }
                          )
                        ) : (
                          <tr>
                            <td
                              colSpan="4"
                              className="res-table-empty"
                            >
                              No subject marks
                              added for this
                              semester.
                            </td>
                          </tr>
                        )}
                      </tbody>

                      {result.totalMarks !==
                        undefined &&
                        result.totalMarks !==
                          null && (
                          <tfoot>
                            <tr>
                              <td>
                                Total marks
                              </td>

                              <td colSpan="3">
                                {
                                  result.totalMarks
                                }
                              </td>
                            </tr>
                          </tfoot>
                        )}
                    </table>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="res-empty">
            {loaded
              ? "No published results yet."
              : "Loading your results..."}
          </div>
        )}
      </div>
    </section>
  );
}