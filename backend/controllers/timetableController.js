const Timetable = require("../models/Timetable");
const User = require("../models/User");


// =====================================================
// ADMIN - GET ALL TIMETABLE
// =====================================================

async function getAllTimetable(req, res) {
  try {
    const timetable = await Timetable.find()
      .populate({
        path: "teacher",
        select: "name email username"
      })
      .sort({
        day: 1,
        startTime: 1
      });

    return res.json({
      success: true,
      timetable
    });

  } catch (error) {
    console.error(
      "Get all timetable error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to load timetable",
      error: error.message
    });
  }
}


// =====================================================
// ADMIN - GET TEACHERS
// =====================================================

async function getTimetableTeachers(req, res) {
  try {
    const teachers = await User.find({
      role: "teacher",
      isActive: {
        $ne: false
      }
    })
      .select("_id name email username")
      .sort({
        name: 1
      });

    return res.json({
      success: true,
      teachers
    });

  } catch (error) {
    console.error(
      "Get timetable teachers error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to load teachers",
      error: error.message
    });
  }
}


// =====================================================
// ADMIN - CREATE TIMETABLE
// =====================================================

async function createTimetable(req, res) {
  try {
    const {
      day,
      subjectName,
      subjectCode,
      startTime,
      endTime,
      teacher,
      buildingNo,
      roomNo
    } = req.body;

    if (
      !day ||
      !subjectName ||
      !subjectCode ||
      !startTime ||
      !endTime ||
      !teacher ||
      !buildingNo ||
      !roomNo
    ) {
      return res.status(400).json({
        success: false,
        message:
          "All timetable fields are required"
      });
    }

    const teacherUser = await User.findOne({
      _id: teacher,
      role: "teacher"
    });

    if (!teacherUser) {
      return res.status(400).json({
        success: false,
        message: "Selected teacher was not found"
      });
    }

    const timetable = await Timetable.create({
      day,
      subjectName,
      subjectCode,
      startTime,
      endTime,
      teacher,
      buildingNo,
      roomNo
    });

    const populatedTimetable =
      await Timetable.findById(
        timetable._id
      ).populate({
        path: "teacher",
        select: "name email username"
      });

    return res.status(201).json({
      success: true,
      message:
        "Timetable created successfully",
      timetable: populatedTimetable
    });

  } catch (error) {
    console.error(
      "Create timetable error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to create timetable",
      error: error.message
    });
  }
}


// =====================================================
// ADMIN - DELETE TIMETABLE
// =====================================================

async function deleteTimetable(req, res) {
  try {
    const { id } = req.params;

    const timetable =
      await Timetable.findById(id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: "Timetable entry not found"
      });
    }

    await Timetable.findByIdAndDelete(id);

    return res.json({
      success: true,
      message:
        "Timetable entry deleted successfully"
    });

  } catch (error) {
    console.error(
      "Delete timetable error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to delete timetable",
      error: error.message
    });
  }
}


// =====================================================
// STUDENT / TEACHER - GET TIMETABLE
// =====================================================

async function getMyTimetable(req, res) {
  try {
    const user = req.user;

    let query = {};

    /*
      STUDENT:
      Currently students see the complete timetable.

      TEACHER:
      Teacher sees only classes assigned
      to that teacher.
    */

    if (user.role === "teacher") {
      query.teacher = user._id;
    }

    const timetable =
      await Timetable.find(query)
        .populate({
          path: "teacher",
          select: "name email username"
        })
        .sort({
          day: 1,
          startTime: 1
        });

    return res.json({
      success: true,
      timetable
    });

  } catch (error) {
    console.error(
      "Get my timetable error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load timetable",
      error: error.message
    });
  }
}


module.exports = {
  getAllTimetable,
  getTimetableTeachers,
  createTimetable,
  deleteTimetable,
  getMyTimetable
};