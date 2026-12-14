const Feedback = require("../models/Feedback");
const Student = require("../models/Student");

// =====================================================
// STUDENT - CREATE FEEDBACK
// =====================================================

const createFeedback = async (req, res) => {
  try {
    const {
      type,
      category,
      reason
    } = req.body;

    if (!type || !category || !reason) {
      return res.status(400).json({
        success: false,
        message: "Type, category and reason are required"
      });
    }

    const allowedTypes = [
      "Enquiry",
      "Suggestion",
      "Complaint"
    ];

    const allowedCategories = [
      "Teacher",
      "Management",
      "University",
      "Academic",
      "Classroom"
    ];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid feedback type"
      });
    }

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid feedback category"
      });
    }

    // Find student connected to logged-in user
    const student = await Student.findOne({
      user: req.user._id
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found"
      });
    }

    const feedback = await Feedback.create({
      student: student._id,
      type,
      category,
      reason
    });

    return res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      feedback: {
        _id: feedback._id,
        type: feedback.type,
        category: feedback.category,
        reason: feedback.reason,
        status: feedback.status,
        createdAt: feedback.createdAt
      }
    });

  } catch (error) {
    console.error(
      "Create feedback error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to submit feedback"
    });
  }
};


// =====================================================
// STUDENT - GET OWN FEEDBACK
// =====================================================

const getMyFeedback = async (req, res) => {
  try {
    const student = await Student.findOne({
      user: req.user._id
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found"
      });
    }

    const feedback = await Feedback.find({
      student: student._id
    })
      .select(
        "_id type category reason status adminReply createdAt updatedAt"
      )
      .sort({
        createdAt: -1
      });

    return res.status(200).json({
      success: true,
      feedback
    });

  } catch (error) {
    console.error(
      "Get student feedback error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to load feedback"
    });
  }
};


// =====================================================
// ADMIN / TEACHER - GET ALL FEEDBACK
// IMPORTANT:
// Student identity is intentionally NOT returned.
// =====================================================

const getAllFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({})
      .select(
        "_id type category reason status adminReply createdAt updatedAt"
      )
      .sort({
        createdAt: -1
      });

    return res.status(200).json({
      success: true,
      feedback
    });

  } catch (error) {
    console.error(
      "Get all feedback error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to load feedback"
    });
  }
};


// =====================================================
// ADMIN / TEACHER - UPDATE FEEDBACK STATUS
// =====================================================

const updateFeedbackStatus = async (req, res) => {
  try {
    const {
      status,
      adminReply
    } = req.body;

    const allowedStatuses = [
      "Pending",
      "Reviewed",
      "Resolved"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid feedback status"
      });
    }

    const feedback = await Feedback.findById(
      req.params.id
    );

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found"
      });
    }

    feedback.status = status;

    if (typeof adminReply === "string") {
      feedback.adminReply = adminReply.trim();
    }

    await feedback.save();

    return res.status(200).json({
      success: true,
      message: "Feedback updated successfully",
      feedback: {
        _id: feedback._id,
        type: feedback.type,
        category: feedback.category,
        reason: feedback.reason,
        status: feedback.status,
        adminReply: feedback.adminReply,
        createdAt: feedback.createdAt,
        updatedAt: feedback.updatedAt
      }
    });

  } catch (error) {
    console.error(
      "Update feedback error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update feedback"
    });
  }
};


module.exports = {
  createFeedback,
  getMyFeedback,
  getAllFeedback,
  updateFeedbackStatus
};