const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    type: {
      type: String,
      required: true,
      enum: [
        "Enquiry",
        "Suggestion",
        "Complaint"
      ]
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Teacher",
        "Management",
        "University",
        "Academic",
        "Classroom"
      ]
    },

    reason: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 2000
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Reviewed",
        "Resolved"
      ],
      default: "Pending"
    },

    adminReply: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "Feedback",
  feedbackSchema
);