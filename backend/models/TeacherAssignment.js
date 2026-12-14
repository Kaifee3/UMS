const mongoose = require("mongoose");

const teacherAssignmentSchema =
  new mongoose.Schema(
    {
      student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
      },

      teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
      },

      assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
      },

      section: {
        type: String,
        required: true,
        trim: true
      },

      semesters: {
        type: [Number],
        required: true,
        validate: {
          validator: function (value) {
            return (
              Array.isArray(value) &&
              value.length > 0 &&
              value.every(
                (semester) =>
                  Number.isInteger(semester) &&
                  semester >= 1 &&
                  semester <= 10
              )
            );
          },
          message:
            "At least one valid semester is required"
        }
      },

      status: {
        type: String,
        enum: [
          "active",
          "inactive"
        ],
        default: "active"
      }
    },
    {
      timestamps: true
    }
  );

teacherAssignmentSchema.index({
  student: 1,
  teacher: 1
});

teacherAssignmentSchema.index({
  teacher: 1,
  section: 1
});

module.exports =
  mongoose.model(
    "TeacherAssignment",
    teacherAssignmentSchema
  );