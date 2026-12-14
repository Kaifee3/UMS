const mongoose = require("mongoose");
const User = require("../models/User");
const Student = require("../models/Student");

const getUserId = (req) => {
  return req.user?._id || req.user?.id || null;
};

const studentPopulate = [
  {
    path: "user",
    select: "name email username phone isActive role"
  },
  {
    path: "assignedTeacher",
    select: "name email username phone role isActive"
  },
  {
    path: "assignedBy",
    select: "name email username phone role"
  }
];

async function createStaff(req, res) {
  try {
    const {
      name,
      email,
      username,
      password,
      phone,
      role
    } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and role are required"
      });
    }

    if (role !== "teacher") {
      return res.status(400).json({
        success: false,
        message: "Only teacher can be created"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username?.trim() || "";

    const conditions = [
      { email: normalizedEmail }
    ];

    if (normalizedUsername) {
      conditions.push({
        username: normalizedUsername
      });
    }

    const existingUser = await User.findOne({
      $or: conditions
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email or username already exists"
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      username: normalizedUsername || undefined,
      password,
      phone: phone?.trim() || "",
      role,
      createdBy: getUserId(req)
    });

    return res.status(201).json({
      success: true,
      message: "Teacher account created successfully",
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error("Create staff error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or username already exists"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create staff account",
      error: error.message
    });
  }
}

async function createTeacher(req, res) {
  req.body.role = "teacher";
  return createStaff(req, res);
}


async function listUsers(req, res) {
  try {
    const users = await User.find({
      role: "teacher"
    })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      users,
      count: users.length
    });
  } catch (error) {
    console.error("List users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
      error: error.message
    });
  }
}

async function toggleUser(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin account cannot be deactivated"
      });
    }

    user.isActive = !user.isActive;

    await user.save();

    return res.json({
      success: true,
      message: user.isActive
        ? "User activated successfully"
        : "User deactivated successfully",
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error("Toggle user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user status",
      error: error.message
    });
  }
}

async function listTeachers(req, res) {
  try {
    const teachers = await User.find({
      role: "teacher",
      isActive: true
    })
      .select("_id name email username phone role isActive")
      .sort({ name: 1 })
      .lean();

    return res.json({
      success: true,
      teachers,
      count: teachers.length
    });
  } catch (error) {
    console.error("List teachers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch teachers",
      error: error.message
    });
  }
}

async function listStudents(req, res) {
  try {
    const query = {};

    const students = await Student.find(query)
      .populate(studentPopulate)
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      students,
      count: students.length
    });
  } catch (error) {
    console.error("List students error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch students",
      error: error.message
    });
  }
}

async function getStudentForAuthorizedUser(req, res) {
  try {
    const { studentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    const student = await Student.findById(studentId)
      .populate(studentPopulate)
      .lean();

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }


    return res.json({
      success: true,
      student
    });
  } catch (error) {
    console.error("Get student error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch student",
      error: error.message
    });
  }
}

async function assignStudentToTeacher(req, res) {
  try {
    const { studentId } = req.params;

    const {
      teacherId,
      section,
      semesters
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    if (!teacherId) {
      return res.status(400).json({
        success: false,
        message: "Teacher ID is required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(teacherId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid teacher ID"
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
        message: "Active teacher not found"
      });
    }

    student.assignedTeacher = teacher._id;
    student.assignedBy = getUserId(req);
    student.assignedAt = new Date();

    if (typeof section === "string" && section.trim()) {
      student.section = section.trim();
    }

    if (Array.isArray(semesters)) {
      student.assignedSemesters = semesters
        .map(Number)
        .filter(
          (semester) =>
            Number.isInteger(semester) &&
            semester >= 1 &&
            semester <= 10
        );
    }

    await student.save();

    const updatedStudent = await Student.findById(student._id)
      .populate(studentPopulate)
      .lean();

    return res.status(200).json({
      success: true,
      message: "Student assigned to teacher successfully",
      student: updatedStudent
    });
  } catch (error) {
    console.error("Assign student error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign student to teacher",
      error: error.message
    });
  }
}

async function unassignStudentFromTeacher(req, res) {
  try {
    const { studentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID"
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    student.assignedTeacher = null;
    student.assignedBy = null;
    student.assignedAt = null;

    if (student.section !== undefined) {
      student.section = "";
    }

    if (student.assignedSemesters !== undefined) {
      student.assignedSemesters = [];
    }

    await student.save();

    return res.json({
      success: true,
      message: "Student unassigned successfully"
    });
  } catch (error) {
    console.error("Unassign student error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to unassign student",
      error: error.message
    });
  }
}

module.exports = {
  createStaff,
  createTeacher,
  listUsers,
  toggleUser,
  listTeachers,
  listStudents,
  getStudentForAuthorizedUser,
  assignStudentToTeacher,
  unassignStudentFromTeacher
};