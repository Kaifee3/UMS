const mongoose = require("mongoose");
const crypto = require("crypto");

const documentSchema = new mongoose.Schema(
  {
    documentId: {
      type: String,
      default: () => crypto.randomUUID(),
      trim: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    type: {
      type: String,
      default: "",
      trim: true
    },

    educationLevel: {
      type: String,
      enum: ["Graduation", "12th", "10th", "Other"],
      default: "Other"
    },

    url: {
      type: String,
      default: ""
    },

    originalName: {
      type: String,
      default: ""
    },

    contentType: {
      type: String,
      default: ""
    },

    size: {
      type: Number,
      default: 0
    },

    data: {
      type: Buffer
    },

    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    _id: true
  }
);

const certificateSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      default: ""
    },

    contentType: {
      type: String,
      default: ""
    },

    size: {
      type: Number,
      default: 0
    },

    data: {
      type: Buffer
    },

    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    _id: false
  }
);

const achievementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    achievementDate: {
      type: Date,
      required: true
    },

    issuingOrganization: {
      type: String,
      required: true,
      trim: true
    },

    level: {
      type: String,
      required: true,
      trim: true
    },

    positionRank: {
      type: String,
      default: ""
    },

    certificateNumber: {
      type: String,
      default: ""
    },

    achievementUrl: {
      type: String,
      default: ""
    },

    skills: {
      type: [String],
      default: []
    },

    teamType: {
      type: String,
      default: ""
    },

    teamMembers: {
      type: String,
      default: ""
    },

    remarks: {
      type: String,
      default: ""
    },

    certificate: {
      type: certificateSchema,
      default: undefined
    }
  },
  {
    _id: true,
    timestamps: true
  }
);

const profileImageSchema = new mongoose.Schema(
  {
    data: {
      type: Buffer
    },

    contentType: {
      type: String,
      default: ""
    },

    originalName: {
      type: String,
      default: ""
    },

    size: {
      type: Number,
      default: 0
    },

    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    _id: false
  }
);

const studentSchema = new mongoose.Schema(
  {
    // =====================================================
    // USER
    // =====================================================

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    // =====================================================
    // BASIC STUDENT INFORMATION
    // =====================================================

    rollNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },

    course: {
      type: String,
      default: "",
      trim: true
    },

    semester: {
      type: Number,
      default: 1,
      min: 1,
      max: 10
    },

    section: {
      type: String,
      default: "",
      trim: true,
      uppercase: true
    },

    batch: {
      type: String,
      default: "",
      trim: true
    },

    department: {
      type: String,
      default: "Computer Applications",
      trim: true
    },

    dateOfBirth: {
      type: Date
    },

    address: {
      type: String,
      default: ""
    },

    // =====================================================
    // PROFILE SECTIONS
    // =====================================================

    basicDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    personalDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    parentGuardianDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    academicDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    // =====================================================
    // ACHIEVEMENTS
    // =====================================================

    achievements: {
      type: [achievementSchema],
      default: []
    },

    // =====================================================
    // MEDICAL
    // =====================================================

    medicalDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    // =====================================================
    // DOCUMENTS
    // =====================================================

    documents: {
      type: [documentSchema],
      default: []
    },

    // =====================================================
    // PROFILE IMAGE
    // =====================================================

    profileImage: {
      type: profileImageSchema,
      default: undefined
    },

    // =====================================================
    // PASSPORT / VISA
    // =====================================================

    passportVisaDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    // =====================================================
    // INTERNSHIP
    // =====================================================

    internshipDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },

    // =====================================================
    // PROFILE COMPLETION
    // =====================================================

    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    // =====================================================
    // TEACHER ASSIGNMENT
    // =====================================================

    assignedTeacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    assignedAt: {
      type: Date,
      default: null
    },

    // =====================================================
    // TEACHER ACCESS SEMESTERS
    //
    // Example:
    // [1, 2, 3]
    //
    // Means the assigned teacher can access this student
    // for semesters 1, 2 and 3.
    // =====================================================

    assignedSemesters: {
      type: [Number],
      default: [],
      validate: {
        validator: function (values) {
          return values.every(
            (value) =>
              Number.isInteger(value) &&
              value >= 1 &&
              value <= 10
          );
        },
        message: "Semester must be between 1 and 10."
      }
    },

    // =====================================================
    // ATTENDANCE
    // =====================================================

    attendance: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    // =====================================================
    // BANK DETAILS
    // =====================================================

    bankDetails: {
      accountHolderName: {
        type: String,
        default: "",
        trim: true
      },

      bankName: {
        type: String,
        default: "",
        trim: true
      },

      accountNumber: {
        type: String,
        default: "",
        trim: true
      },

      ifscCode: {
        type: String,
        default: "",
        trim: true,
        uppercase: true
      },

      branchName: {
        type: String,
        default: "",
        trim: true
      },

      accountType: {
        type: String,
        enum: ["Savings", "Current", "Other", ""],
        default: ""
      },

      upiId: {
        type: String,
        default: "",
        trim: true
      }
    }
  },
  {
    timestamps: true
  }
);

// =====================================================
// INDEXES
// =====================================================

studentSchema.index({
  assignedTeacher: 1
});

studentSchema.index({
  assignedTeacher: 1,
  section: 1
});

studentSchema.index({
  assignedTeacher: 1,
  semester: 1
});

studentSchema.index({
  assignedTeacher: 1,
  section: 1,
  semester: 1
});

studentSchema.index({
  assignedTeacher: 1,
  section: 1,
  assignedSemesters: 1
});

studentSchema.index({
  section: 1
});

studentSchema.index({
  semester: 1
});

// =====================================================
// NORMALIZE SECTION BEFORE SAVE
// =====================================================

studentSchema.pre("save", function (next) {
  if (this.section) {
    this.section = this.section.trim().toUpperCase();
  }

  if (Array.isArray(this.assignedSemesters)) {
    this.assignedSemesters = [
      ...new Set(
        this.assignedSemesters
          .map(Number)
          .filter(
            (semester) =>
              Number.isInteger(semester) &&
              semester >= 1 &&
              semester <= 10
          )
      )
    ].sort((a, b) => a - b);
  }

  next();
});

// =====================================================
// NORMALIZE SECTION ON FIND-AND-UPDATE
// =====================================================

studentSchema.pre(
  ["findOneAndUpdate", "updateOne", "updateMany"],
  function (next) {
    const update = this.getUpdate();

    if (update && update.section) {
      update.section = String(update.section)
        .trim()
        .toUpperCase();
    }

    if (
      update &&
      Array.isArray(update.assignedSemesters)
    ) {
      update.assignedSemesters = [
        ...new Set(
          update.assignedSemesters
            .map(Number)
            .filter(
              (semester) =>
                Number.isInteger(semester) &&
                semester >= 1 &&
                semester <= 10
            )
        )
      ].sort((a, b) => a - b);
    }

    next();
  }
);

module.exports = mongoose.model(
  "Student",
  studentSchema
);