const Student = require("../models/Student");
const User = require("../models/User");
const TeacherAssignment = require("../models/TeacherAssignment");

const getStudentsForAssignment = async (req, res) => {
  try {
    const students = await Student.find()
      .populate("user", "name email username phone isActive")
      .populate("assignedTeacher", "name email username")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      students
    });
  } catch (error) {
    console.error("Get assignment students error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch students",
      error: error.message
    });
  }
};

const getTeachersForAssignment = async (req, res) => {
  try {
    const teachers = await User.find({
      role: "teacher",
      isActive: true
    })
      .select("_id name email username phone isActive")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      teachers
    });
  } catch (error) {
    console.error("Get assignment teachers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch teachers",
      error: error.message
    });
  }
};

const getAssignmentDashboard = async (req, res) => {
  try {
    const [students, teachers, assignments] = await Promise.all([
      Student.find()
        .populate("user", "name email username phone isActive")
        .populate("assignedTeacher", "name email username")
        .sort({ createdAt: -1 }),

      User.find({
        role: "teacher",
        isActive: true
      })
        .select("_id name email username phone isActive")
        .sort({ name: 1 }),

      TeacherAssignment.find()
        .populate({
          path: "student",
          populate: {
            path: "user",
            select: "name email username"
          }
        })
        .populate("teacher", "name email username")
        .populate("assignedBy", "name email username")
        .sort({ createdAt: -1 })
    ]);

    return res.status(200).json({
      success: true,
      students,
      teachers,
      assignments
    });
  } catch (error) {
    console.error("Assignment dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard data",
      error: error.message
    });
  }
};

const assignStudent = async (req, res) => {
  try {
    const {
      studentId,
      teacherId,
      section,
      semesters
    } = req.body;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: "Student is required"
      });
    }

    if (!teacherId) {
      return res.status(400).json({
        success: false,
        message: "Teacher is required"
      });
    }

    if (!section) {
      return res.status(400).json({
        success: false,
        message: "Section is required"
      });
    }

    if (
      !Array.isArray(semesters) ||
      semesters.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "At least one semester is required"
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const teacher = await User.findOne({
      _id: teacherId,
      role: "teacher",
      isActive: true
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found or inactive"
      });
    }

    const validSemesters = semesters
      .map(Number)
      .filter(
        (semester) =>
          Number.isInteger(semester) &&
          semester >= 1 &&
          semester <= 10
      );

    if (validSemesters.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid semester selection"
      });
    }

    const existingAssignment =
      await TeacherAssignment.findOne({
        student: studentId,
        teacher: teacherId
      });

    let assignment;

    if (existingAssignment) {
      existingAssignment.section = section;
      existingAssignment.semesters = [
        ...new Set(validSemesters)
      ];
      existingAssignment.status = "active";
      existingAssignment.assignedBy = req.user._id;

      assignment = await existingAssignment.save();
    } else {
      assignment = await TeacherAssignment.create({
        student: studentId,
        teacher: teacherId,
        assignedBy: req.user._id,
        section,
        semesters: [
          ...new Set(validSemesters)
        ],
        status: "active"
      });
    }

    student.assignedTeacher = teacherId;
    student.assignedBy = req.user._id;
    student.assignedAt = new Date();

    await student.save();

    const populatedAssignment =
      await TeacherAssignment.findById(
        assignment._id
      )
        .populate({
          path: "student",
          populate: {
            path: "user",
            select: "name email username"
          }
        })
        .populate(
          "teacher",
          "name email username"
        )
        .populate(
          "assignedBy",
          "name email username"
        );

    return res.status(200).json({
      success: true,
      message: "Student assigned successfully",
      assignment: populatedAssignment
    });
  } catch (error) {
    console.error("Assign student error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign student",
      error: error.message
    });
  }
};

const getTeacherStudents = async (req, res) => {
  try {
    const { section, semester } = req.query;

    const students = await Student.find()
      .populate("user", "name email username phone")
      .populate("assignedTeacher", "name email username")
      .sort({ createdAt: -1 })
      .lean();

    const activeAssignments = await TeacherAssignment.find({
      teacher: req.user._id,
      status: "active"
    })
      .populate({
        path: "student",
        populate: {
          path: "user",
          select: "name email username phone"
        }
      })
      .populate("teacher", "name email username")
      .sort({ createdAt: -1 })
      .lean();

    const assignmentMap = new Map(
      activeAssignments
        .filter(item => item.student?._id)
        .map(item => [String(item.student._id), item])
    );

    const assignments = students
      .filter(student => {
        if (section && String(student.section || "") !== String(section)) {
          const assigned = assignmentMap.get(String(student._id));
          if (!assigned || String(assigned.section || "") !== String(section)) return false;
        }

        if (semester) {
          const semesterNumber = Number(semester);
          const assigned = assignmentMap.get(String(student._id));
          const assignedSemesters = assigned?.semesters || student.assignedSemesters || [];
          const matches = assignedSemesters.map(Number).includes(semesterNumber) || Number(student.semester) === semesterNumber;
          if (!matches) return false;
        }

        return true;
      })
      .map(student => {
        const existing = assignmentMap.get(String(student._id));
        if (existing) return existing;

        return {
          _id: `student-${student._id}`,
          student,
          teacher: req.user,
          assignedBy: null,
          section: student.section || "",
          semesters: student.assignedSemesters?.length
            ? student.assignedSemesters
            : [Number(student.semester || 1)],
          status: "active",
          createdAt: student.createdAt
        };
      });

    return res.status(200).json({
      success: true,
      assignments
    });
  } catch (error) {
    console.error("Get teacher students error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch teacher students",
      error: error.message
    });
  }
};

const getTeacherSections = async (req, res) => {
  try {
    const [assignments, students] = await Promise.all([
      TeacherAssignment.find({ teacher: req.user._id, status: "active" }).select("section"),
      Student.find().select("section")
    ]);

    const sections = [
      ...new Set([
        ...assignments.map(item => item.section),
        ...students.map(item => item.section)
      ].filter(Boolean))
    ].sort();

    return res.status(200).json({ success: true, sections });
  } catch (error) {
    console.error("Get teacher sections error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch sections",
      error: error.message
    });
  }
};

const getTeacherSemesters = async (req, res) => {
  try {
    const [assignments, students] = await Promise.all([
      TeacherAssignment.find({ teacher: req.user._id, status: "active" }).select("semesters"),
      Student.find().select("semester assignedSemesters")
    ]);

    const semesters = [
      ...new Set([
        ...assignments.flatMap(item => item.semesters || []),
        ...students.flatMap(item => item.assignedSemesters?.length ? item.assignedSemesters : [item.semester])
      ].map(Number).filter(Number.isInteger))
    ].sort((a, b) => a - b);

    return res.status(200).json({ success: true, semesters });
  } catch (error) {
    console.error("Get teacher semesters error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch semesters",
      error: error.message
    });
  }
};

module.exports = {
  getStudentsForAssignment,
  getTeachersForAssignment,
  getAssignmentDashboard,
  assignStudent,
  getTeacherStudents,
  getTeacherSections,
  getTeacherSemesters
};