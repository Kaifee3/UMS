const mongoose = require("mongoose");

const feeStructureSchema = new mongoose.Schema(
  {
    stream: {
      type: String,
      required: true,
      trim: true
    },

    branch: {
      type: String,
      required: true,
      trim: true
    },

    academicYear: {
      type: String,
      required: true,
      trim: true
    },

    annualFee: {
      type: Number,
      required: true,
      min: 0
    },

    isActive: {
      type: Boolean,
      default: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

feeStructureSchema.index(
  {
    stream: 1,
    branch: 1,
    academicYear: 1
  },
  {
    unique: true
  }
);

module.exports = mongoose.model(
  "FeeStructure",
  feeStructureSchema
);