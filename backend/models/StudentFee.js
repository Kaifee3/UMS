const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: true,
      min: 1
    },

    paymentMethod: {
      type: String,
      enum: [
        "Online",
        "Cash",
        "UPI",
        "Card",
        "Bank Transfer"
      ],
      default: "Online"
    },

    transactionId: {
      type: String,
      default: ""
    },

    paymentDate: {
      type: Date,
      default: Date.now
    }
  },
  {
    _id: true
  }
);

const studentFeeSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    feeStructure: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FeeStructure",
      required: true
    },

    stream: {
      type: String,
      required: true
    },

    branch: {
      type: String,
      required: true
    },

    academicYear: {
      type: String,
      required: true
    },

    totalFee: {
      type: Number,
      required: true,
      min: 0
    },

    paidAmount: {
      type: Number,
      default: 0,
      min: 0
    },

    payments: {
      type: [paymentSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

studentFeeSchema.virtual("dueAmount").get(function () {
  return Math.max(
    Number(this.totalFee || 0) -
      Number(this.paidAmount || 0),
    0
  );
});

studentFeeSchema.set(
  "toJSON",
  {
    virtuals: true
  }
);

module.exports = mongoose.model(
  "StudentFee",
  studentFeeSchema
);