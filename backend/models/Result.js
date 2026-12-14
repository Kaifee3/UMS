const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 20
    },

    subjects: [
      {
        name: {
          type: String,
          required: true,
          trim: true
        },

        marks: {
          type: Number,
          required: true,
          min: 0,
          max: 100
        },

        grade: {
          type: String,
          default: "N/A",
          trim: true
        },

        credits: {
          type: Number,
          default: 4,
          min: 0
        }
      }
    ],

    attendance: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    assignments: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    previousMarks: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    totalMarks: {
      type: Number,
      default: 0
    },

    percentage: {
      type: Number,
      default: 0
    },

    grade: {
      type: String,
      default: "N/A"
    },

    published: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Result", resultSchema);