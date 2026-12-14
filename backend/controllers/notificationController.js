const Notification = require("../models/Notification");


// =====================================================
// CREATE NOTIFICATION
// ADMIN + TEACHER
// =====================================================

const createNotification = async (req, res) => {
  try {
    const {
      title,
      message,
      category
    } = req.body;

    // ========================================
    // VALIDATION
    // ========================================

    if (
      !title ||
      !message ||
      !category
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Title, message and category are required"
      });
    }

    const cleanTitle =
      String(title).trim();

    const cleanMessage =
      String(message).trim();

    // ========================================
    // LENGTH VALIDATION
    // ========================================

    if (cleanTitle.length < 3) {
      return res.status(400).json({
        success: false,
        message:
          "Notification title must contain at least 3 characters"
      });
    }

    if (cleanMessage.length < 5) {
      return res.status(400).json({
        success: false,
        message:
          "Notification message must contain at least 5 characters"
      });
    }

    // ========================================
    // ALLOWED CATEGORIES
    // ========================================

    const allowedCategories = [
      "Exam",
      "Result",
      "Exam Schedule",
      "Academic",
      "Fees",
      "Action",
      "Terminated",
      "Class Cancellation",
      "Class Adjustment",
      "Holiday"
    ];

    if (
      !allowedCategories.includes(category)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid notification category"
      });
    }

    // ========================================
    // CREATE
    // ========================================

    const notification =
      await Notification.create({
        title: cleanTitle,
        message: cleanMessage,
        category,
        createdBy: req.user._id
      });

    return res.status(201).json({
      success: true,
      message:
        "Notification created successfully",

      notification: {
        _id: notification._id,
        title: notification.title,
        message: notification.message,
        category: notification.category,
        isActive: notification.isActive,
        createdAt: notification.createdAt
      }
    });

  } catch (error) {
    console.error(
      "Create notification error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to create notification",
      error: error.message
    });
  }
};


// =====================================================
// STUDENT - GET NOTIFICATIONS
// IMPORTANT:
// CREATED BY INFORMATION IS NOT RETURNED
// =====================================================

const getStudentNotifications = async (
  req,
  res
) => {
  try {

    const notifications =
      await Notification.find({
        isActive: true
      })
        .select(
          "_id title message category createdAt"
        )
        .sort({
          createdAt: -1
        });

    return res.status(200).json({
      success: true,
      notifications
    });

  } catch (error) {
    console.error(
      "Get student notifications error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load notifications"
    });
  }
};


// =====================================================
// ADMIN + TEACHER - GET ALL NOTIFICATIONS
// =====================================================

const getAllNotifications = async (
  req,
  res
) => {
  try {

    const notifications =
      await Notification.find({})
        .populate({
          path: "createdBy",
          select: "name email role"
        })
        .sort({
          createdAt: -1
        });

    return res.status(200).json({
      success: true,
      notifications
    });

  } catch (error) {
    console.error(
      "Get all notifications error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to load notifications"
    });
  }
};


// =====================================================
// ADMIN + TEACHER - DELETE NOTIFICATION
// =====================================================

const deleteNotification = async (
  req,
  res
) => {
  try {

    const notification =
      await Notification.findById(
        req.params.id
      );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message:
          "Notification not found"
      });
    }

    await Notification.findByIdAndDelete(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message:
        "Notification deleted successfully"
    });

  } catch (error) {
    console.error(
      "Delete notification error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to delete notification"
    });
  }
};


// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createNotification,
  getStudentNotifications,
  getAllNotifications,
  deleteNotification
};