const Student = require("../models/Student");
const Result = require("../models/Result");
const getGrade = require("../utils/grade");
const {
  trainLinearRegression,
  predict
} = require("../utils/ml");

const GRADE_POINTS = {
  "O": 10,
  "A+": 10,
  "A": 9,
  "B+": 8,
  "B": 7,
  "C+": 6,
  "C": 5,
  "D": 4,
  "E": 3,
  "F": 0
};

function getGradePoint(grade, marks) {
  const normalized = String(grade || "")
    .trim()
    .toUpperCase();

  if (GRADE_POINTS[normalized] !== undefined) {
    return GRADE_POINTS[normalized];
  }

  const calculatedGrade = String(
    getGrade(Number(marks || 0))
  )
    .trim()
    .toUpperCase();

  return GRADE_POINTS[calculatedGrade] ?? 0;
}

function normalizeSubjects(subjects) {
  return (subjects || []).map(subject => {
    const marks = Number(subject.marks || 0);

    return {
      name: String(subject.name || "").trim(),
      marks,
      credits: Number(subject.credits || 4),
      grade:
        String(subject.grade || "").trim() ||
        getGrade(marks)
    };
  });
}

function calculate(subjects) {
  const normalizedSubjects =
    normalizeSubjects(subjects);

  const total = normalizedSubjects.reduce(
    (sum, subject) =>
      sum + Number(subject.marks || 0),
    0
  );

  const percentage = normalizedSubjects.length
    ? total / normalizedSubjects.length
    : 0;

  return {
    subjects: normalizedSubjects,
    total,
    percentage,
    grade: getGrade(percentage)
  };
}

function calculateGPA(subjects) {
  let totalCredits = 0;
  let weightedPoints = 0;

  for (const subject of subjects || []) {
    const credits = Number(subject.credits || 0);

    if (credits <= 0) continue;

    const point = getGradePoint(
      subject.grade,
      subject.marks
    );

    totalCredits += credits;
    weightedPoints += point * credits;
  }

  if (!totalCredits) return 0;

  return Number(
    (weightedPoints / totalCredits).toFixed(2)
  );
}

function calculateCGPA(results) {
  let totalCredits = 0;
  let weightedPoints = 0;

  for (const result of results || []) {
    for (const subject of result.subjects || []) {
      const credits = Number(subject.credits || 0);

      if (credits <= 0) continue;

      const point = getGradePoint(
        subject.grade,
        subject.marks
      );

      totalCredits += credits;
      weightedPoints += point * credits;
    }
  }

  if (!totalCredits) return 0;

  return Number(
    (weightedPoints / totalCredits).toFixed(2)
  );
}

function addAcademicMetrics(results) {
  return results.map(result => {
    const item =
      typeof result.toObject === "function"
        ? result.toObject()
        : result;

    item.gpa = calculateGPA(
      item.subjects || []
    );

    return item;
  });
}

function buildPrediction(results) {
  let samples = results
    .filter(result => Number(result.percentage) > 0)
    .map(result => ({
      attendance:
        Number(result.attendance || 0),

      assignments:
        Number(result.assignments || 0),

      previousMarks:
        Number(result.previousMarks || 0),

      target:
        Number(result.percentage || 0)
    }));

  if (samples.length < 3) {
    samples = [
      {
        attendance: 60,
        assignments: 55,
        previousMarks: 58,
        target: 60
      },
      {
        attendance: 70,
        assignments: 65,
        previousMarks: 68,
        target: 68
      },
      {
        attendance: 80,
        assignments: 75,
        previousMarks: 78,
        target: 77
      },
      {
        attendance: 90,
        assignments: 85,
        previousMarks: 88,
        target: 86
      }
    ];
  }

  const latest =
    results.length > 0
      ? results[results.length - 1]
      : null;

  const attendance = latest
    ? Number(latest.attendance || 0)
    : 80;

  const assignments = latest
    ? Number(latest.assignments || 0)
    : 75;

  const previousMarks = latest
    ? Number(latest.percentage || 0)
    : 70;

  const weights =
    trainLinearRegression(samples);

  const prediction = weights
    ? predict(weights, {
        attendance,
        assignments,
        previousMarks
      })
    : 0;

  return {
    prediction: Number(
      Math.max(
        0,
        Math.min(100, prediction)
      ).toFixed(2)
    ),
    grade: getGrade(prediction),
    model: "Multiple Linear Regression",
    trainingSamples: samples.length,
    features: [
      "Attendance",
      "Assignment Score",
      "Previous Marks"
    ]
  };
}

async function createResult(req, res) {
  try {
    const {
      studentId,
      semester,
      subjects,
      attendance,
      assignments,
      previousMarks
    } = req.body;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: "Student is required"
      });
    }

    if (!semester) {
      return res.status(400).json({
        success: false,
        message: "Semester is required"
      });
    }

    if (!Array.isArray(subjects) || !subjects.length) {
      return res.status(400).json({
        success: false,
        message: "At least one subject is required"
      });
    }

    const student =
      await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const calc = calculate(subjects);

    const result = await Result.create({
      student: studentId,
      semester: Number(semester),
      subjects: calc.subjects,
      attendance: Number(attendance || 0),
      assignments: Number(assignments || 0),
      previousMarks: Number(previousMarks || 0),
      totalMarks: calc.total,
      percentage: calc.percentage,
      grade: calc.grade,
      published: true
    });

    return res.status(201).json({
      success: true,
      result,
      gpa: calculateGPA(
        calc.subjects
      )
    });
  } catch (error) {
    console.error("Create result error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create result",
      error: error.message
    });
  }
}

async function getMyResults(req, res) {
  try {
    const student =
      await Student.findOne({
        user: req.user._id
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const results =
      await Result.find({
        student: student._id,
        published: true
      }).sort({
        semester: 1
      });

    const academicResults =
      addAcademicMetrics(results);

    return res.json({
      success: true,
      results: academicResults,
      cgpa: calculateCGPA(results)
    });
  } catch (error) {
    console.error(
      "Get my results error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch results"
    });
  }
}

async function getStudentResults(req, res) {
  try {
    const results =
      await Result.find({
        student: req.params.studentId
      }).sort({
        semester: 1
      });

    const academicResults =
      addAcademicMetrics(results);

    return res.json({
      success: true,
      results: academicResults,
      cgpa: calculateCGPA(results)
    });
  } catch (error) {
    console.error(
      "Get student results error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch student results"
    });
  }
}

async function getMyAnalytics(req, res) {
  try {
    const student =
      await Student.findOne({
        user: req.user._id
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const results =
      await Result.find({
        student: student._id,
        published: true
      }).sort({
        semester: 1
      });

    const prediction =
      buildPrediction(results);

    const academicResults =
      addAcademicMetrics(results);

    const trend =
      academicResults.map(result => ({
        semester: Number(result.semester),
        percentage: Number(
          Number(result.percentage || 0)
            .toFixed(2)
        )
      }));

    return res.json({
      success: true,
      results: academicResults,
      cgpa: calculateCGPA(results),
      prediction,
      trend
    });
  } catch (error) {
    console.error(
      "Student analytics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to load analytics"
    });
  }
}

async function getStudentAnalytics(req, res) {
  try {
    const results =
      await Result.find({
        student: req.params.studentId
      }).sort({
        semester: 1
      });

    const prediction =
      buildPrediction(results);

    const academicResults =
      addAcademicMetrics(results);

    const trend =
      academicResults.map(result => ({
        semester: Number(result.semester),
        percentage: Number(
          Number(result.percentage || 0)
            .toFixed(2)
        )
      }));

    return res.json({
      success: true,
      results: academicResults,
      cgpa: calculateCGPA(results),
      prediction,
      trend
    });
  } catch (error) {
    console.error(
      "Teacher analytics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to load analytics"
    });
  }
}

async function predictResult(req, res) {
  try {
    let studentId =
      req.body.studentId;

    if (req.user.role === "student") {
      const student =
        await Student.findOne({
          user: req.user._id
        });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student not found"
        });
      }

      studentId =
        student._id.toString();
    }

    const historical =
      await Result.find({
        student: studentId
      }).select(
        "attendance assignments previousMarks percentage"
      );

    let samples = historical
      .filter(
        result =>
          Number(result.percentage) > 0
      )
      .map(result => ({
        attendance:
          Number(result.attendance || 0),

        assignments:
          Number(result.assignments || 0),

        previousMarks:
          Number(result.previousMarks || 0),

        target:
          Number(result.percentage || 0)
      }));

    if (samples.length < 3) {
      samples = [
        {
          attendance: 60,
          assignments: 55,
          previousMarks: 58,
          target: 60
        },
        {
          attendance: 70,
          assignments: 65,
          previousMarks: 68,
          target: 68
        },
        {
          attendance: 80,
          assignments: 75,
          previousMarks: 78,
          target: 77
        },
        {
          attendance: 90,
          assignments: 85,
          previousMarks: 88,
          target: 86
        }
      ];
    }

    const weights =
      trainLinearRegression(samples);

    const prediction = weights
      ? predict(weights, {
          attendance: Number(
            req.body.attendance
          ),
          assignments: Number(
            req.body.assignments
          ),
          previousMarks: Number(
            req.body.previousMarks
          )
        })
      : 0;

    return res.json({
      success: true,
      prediction: Number(
        Math.max(
          0,
          Math.min(100, prediction)
        ).toFixed(2)
      ),
      grade: getGrade(prediction),
      model: "Multiple Linear Regression",
      features: [
        "Attendance",
        "Assignment Score",
        "Previous Marks"
      ],
      trainingSamples: samples.length
    });
  } catch (error) {
    console.error(
      "Prediction error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to generate prediction"
    });
  }
}

module.exports = {
  createResult,
  getMyResults,
  getStudentResults,
  getMyAnalytics,
  getStudentAnalytics,
  predictResult
};