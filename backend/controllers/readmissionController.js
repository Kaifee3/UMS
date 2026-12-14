const Readmission = require("../models/Readmission");
const Student = require("../models/Student");

async function createReadmissionRequest(
  req,
  res
) {
  try {
    const {
      academicYear,
      semester,
      reason,
      remarks
    } = req.body;

    if (
      !academicYear ||
      !semester ||
      !reason
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Academic year, semester and reason are required"
      });
    }

    const student =
      await Student.findOne({
        user: req.user._id
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found"
      });
    }

    const existing =
      await Readmission.findOne({
        student: student._id,
        academicYear,
        semester,
        status: "Pending"
      });

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          "You already have a pending readmission request for this semester"
      });
    }

    const request =
      await Readmission.create({
        student: student._id,
        academicYear,
        semester,
        reason,
        remarks: remarks || ""
      });

    const populated =
      await Readmission.findById(
        request._id
      )
        .populate(
          "student",
          "rollNumber course semester batch department"
        )
        .populate(
          {
            path: "student",
            populate: {
              path: "user",
              select:
                "name email phone username"
            }
          }
        );

    return res.status(201).json({
      success: true,
      message:
        "Readmission request submitted successfully",
      request: populated
    });
  } catch (error) {
    console.error(
      "Create readmission error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to submit readmission request",
      error: error.message
    });
  }
}


async function getMyReadmissionRequests(
  req,
  res
) {
  try {
    const student =
      await Student.findOne({
        user: req.user._id
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message:
          "Student profile not found"
      });
    }

    const requests =
      await Readmission.find({
        student: student._id
      })
        .populate(
          {
            path: "student",
            select:
              "rollNumber course semester batch department",
            populate: {
              path: "user",
              select:
                "name email phone username"
            }
          }
        )
        .populate(
          "reviewedBy",
          "name email"
        )
        .sort({
          createdAt: -1
        });

    return res.json({
      success: true,
      requests
    });
  } catch (error) {
    console.error(
      "Get readmission requests error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch readmission requests"
    });
  }
}


/*
 * ADMIN
 * GET ALL READMISSION REQUESTS
 */
async function getAllReadmissionRequests(
  req,
  res
) {
  try {
    const requests =
      await Readmission.find()
        .populate({
          path: "student",
          select:
            "rollNumber course semester batch department",
          populate: {
            path: "user",
            select:
              "name email phone username"
          }
        })
        .populate(
          "reviewedBy",
          "name email"
        )
        .sort({
          createdAt: -1
        });

    return res.json({
      success: true,
      requests
    });
  } catch (error) {
    console.error(
      "Get all readmission requests error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch readmission requests"
    });
  }
}


/*
 * ADMIN
 * APPROVE / REJECT
 */
async function updateReadmissionStatus(
  req,
  res
) {
  try {
    const {
      status,
      adminRemarks
    } = req.body;

    const allowedStatuses = [
      "Pending",
      "Approved",
      "Rejected"
    ];

    if (
      !allowedStatuses.includes(
        status
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid readmission status"
      });
    }

    const request =
      await Readmission.findById(
        req.params.id
      );

    if (!request) {
      return res.status(404).json({
        success: false,
        message:
          "Readmission request not found"
      });
    }

    request.status = status;

    request.adminRemarks =
      adminRemarks || "";

    request.reviewedBy =
      req.user._id;

    request.reviewedAt =
      new Date();

    await request.save();

    const populated =
      await Readmission.findById(
        request._id
      )
        .populate({
          path: "student",
          select:
            "rollNumber course semester batch department",
          populate: {
            path: "user",
            select:
              "name email phone username"
          }
        })
        .populate(
          "reviewedBy",
          "name email"
        );

    return res.json({
      success: true,
      message:
        `Readmission request ${status.toLowerCase()} successfully`,
      request: populated
    });
  } catch (error) {
    console.error(
      "Update readmission status error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update readmission request"
    });
  }
}


module.exports = {
  createReadmissionRequest,
  getMyReadmissionRequests,
  getAllReadmissionRequests,
  updateReadmissionStatus
};