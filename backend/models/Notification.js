const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000
    },

    category: {
      type: String,
      required: true,
      enum: [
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
      ]
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "Notification",
  notificationSchema
);