const FeeStructure = require("../models/FeeStructure");
const StudentFee = require("../models/StudentFee");
const Student = require("../models/Student");


// ======================================================
// ADMIN - CREATE FEE STRUCTURE
// ======================================================

async function createFeeStructure(req, res) {
  try {
    const {
      stream,
      branch,
      academicYear,
      annualFee
    } = req.body;

    if (
      !stream ||
      !branch ||
      !academicYear ||
      annualFee === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Stream, branch, academic year and annual fee are required"
      });
    }

    const numericAnnualFee =
      Number(annualFee);

    if (
      !Number.isFinite(numericAnnualFee) ||
      numericAnnualFee < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid annual fee"
      });
    }

    const existing =
      await FeeStructure.findOne({
        stream: stream.trim(),
        branch: branch.trim(),
        academicYear:
          academicYear.trim()
      });

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          "Fee structure already exists for this stream, branch and academic year"
      });
    }

    const fee =
      await FeeStructure.create({
        stream: stream.trim(),
        branch: branch.trim(),
        academicYear:
          academicYear.trim(),
        annualFee:
          numericAnnualFee,
        createdBy: req.user._id
      });

    return res.status(201).json({
      success: true,
      message:
        "Fee structure created successfully",
      fee
    });

  } catch (error) {
    console.error(
      "Create fee structure error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to create fee structure",
      error: error.message
    });
  }
}


// ======================================================
// GET FEE STRUCTURES
// ======================================================

async function getFeeStructures(req, res) {
  try {
    const {
      stream,
      branch,
      academicYear
    } = req.query;

    const filter = {
      isActive: true
    };

    if (stream) {
      filter.stream = stream;
    }

    if (branch) {
      filter.branch = branch;
    }

    if (academicYear) {
      filter.academicYear =
        academicYear;
    }

    const fees =
      await FeeStructure.find(filter)
        .sort({
          stream: 1,
          branch: 1,
          academicYear: 1
        });

    return res.json({
      success: true,
      fees
    });

  } catch (error) {
    console.error(
      "Get fee structures error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch fee structures",
      error: error.message
    });
  }
}


// ======================================================
// ADMIN - DELETE / DISABLE FEE STRUCTURE
// ======================================================

async function deleteFeeStructure(
  req,
  res
) {
  try {
    const fee =
      await FeeStructure.findById(
        req.params.id
      );

    if (!fee) {
      return res.status(404).json({
        success: false,
        message:
          "Fee structure not found"
      });
    }

    fee.isActive = false;

    await fee.save();

    return res.json({
      success: true,
      message:
        "Fee structure disabled successfully"
    });

  } catch (error) {
    console.error(
      "Delete fee structure error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to disable fee structure",
      error: error.message
    });
  }
}


// ======================================================
// STUDENT - ASSIGN FEE STRUCTURE
// ======================================================

async function assignFeeToStudent(
  req,
  res
) {
  try {
    const {
      feeStructureId
    } = req.body;

    if (!feeStructureId) {
      return res.status(400).json({
        success: false,
        message:
          "Fee structure ID is required"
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

    const fee =
      await FeeStructure.findById(
        feeStructureId
      );

    if (!fee || !fee.isActive) {
      return res.status(404).json({
        success: false,
        message:
          "Fee structure not found"
      });
    }

    let studentFee =
      await StudentFee.findOne({
        student: student._id,
        feeStructure: fee._id
      });

    if (studentFee) {
      return res.json({
        success: true,
        message:
          "This fee structure is already assigned",
        studentFee
      });
    }

    studentFee =
      await StudentFee.create({
        student: student._id,
        feeStructure: fee._id,
        stream: fee.stream,
        branch: fee.branch,
        academicYear:
          fee.academicYear,
        totalFee:
          fee.annualFee,
        paidAmount: 0,
        payments: []
      });

    return res.status(201).json({
      success: true,
      message:
        "Fee assigned successfully",
      studentFee
    });

  } catch (error) {
    console.error(
      "Assign fee error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to assign fee",
      error: error.message
    });
  }
}


// ======================================================
// STUDENT - GET MY FEES
// ======================================================

async function getMyFees(req, res) {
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

    const fees =
      await StudentFee.find({
        student: student._id
      })
        .populate(
          "feeStructure"
        )
        .sort({
          academicYear: -1
        });

    const formatted =
      fees.map(fee => {
        const totalFee =
          Number(
            fee.totalFee || 0
          );

        const paidAmount =
          Number(
            fee.paidAmount || 0
          );

        const dueAmount =
          Math.max(
            totalFee - paidAmount,
            0
          );

        let status = "Due";

        if (
          dueAmount === 0 &&
          totalFee > 0
        ) {
          status = "Paid";
        } else if (
          paidAmount > 0
        ) {
          status = "Partial";
        }

        return {
          ...fee.toObject(),
          totalFee,
          paidAmount,
          dueAmount,
          status
        };
      });

    return res.json({
      success: true,
      fees: formatted
    });

  } catch (error) {
    console.error(
      "Get student fees error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch student fees",
      error: error.message
    });
  }
}


// ======================================================
// STUDENT - PAY FEE
// ======================================================

async function payStudentFee(
  req,
  res
) {
  try {
    const {
      feeId,
      amount,
      paymentMethod
    } = req.body;

    const numericAmount =
      Number(amount);

    if (
      !feeId ||
      !Number.isFinite(
        numericAmount
      ) ||
      numericAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Valid fee and payment amount are required"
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

    const studentFee =
      await StudentFee.findOne({
        _id: feeId,
        student: student._id
      });

    if (!studentFee) {
      return res.status(404).json({
        success: false,
        message:
          "Fee record not found"
      });
    }

    const totalFee =
      Number(
        studentFee.totalFee || 0
      );

    const paidAmount =
      Number(
        studentFee.paidAmount || 0
      );

    const dueAmount =
      Math.max(
        totalFee - paidAmount,
        0
      );

    if (dueAmount <= 0) {
      return res.status(400).json({
        success: false,
        message:
          "No payment is due"
      });
    }

    if (
      numericAmount > dueAmount
    ) {
      return res.status(400).json({
        success: false,
        message:
          `Maximum payable amount is ₹${dueAmount}`
      });
    }

    const transactionId =
      `TXN-${Date.now()}-${Math.floor(
        Math.random() * 10000
      )}`;

    if (
      !Array.isArray(
        studentFee.payments
      )
    ) {
      studentFee.payments = [];
    }

    studentFee.payments.push({
      amount:
        numericAmount,
      paymentMethod:
        paymentMethod ||
        "Online",
      transactionId
    });

    studentFee.paidAmount =
      paidAmount +
      numericAmount;

    await studentFee.save();

    const remainingDue =
      Math.max(
        totalFee -
          Number(
            studentFee.paidAmount
          ),
        0
      );

    let status = "Due";

    if (
      remainingDue === 0 &&
      totalFee > 0
    ) {
      status = "Paid";
    } else if (
      studentFee.paidAmount > 0
    ) {
      status = "Partial";
    }

    return res.json({
      success: true,
      message:
        "Payment recorded successfully",

      transactionId,

      totalFee,

      paidAmount:
        studentFee.paidAmount,

      remainingDue,

      status,

      studentFee
    });

  } catch (error) {
    console.error(
      "Pay student fee error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Payment could not be processed",
      error: error.message
    });
  }
}


// ======================================================
// ADMIN - GET ALL STUDENT FEES
// ======================================================

async function getAllStudentFees(
  req,
  res
) {
  try {
    const fees =
      await StudentFee.find()
        .populate({
          path: "student",
          populate: {
            path: "user",
            select:
              "name email username"
          }
        })
        .populate({
          path: "feeStructure",
          select:
            "stream branch academicYear annualFee"
        })
        .sort({
          updatedAt: -1
        });

    const formattedFees =
      fees.map(fee => {
        const student =
          fee.student || {};

        const user =
          student.user || {};

        const totalFee =
          Number(
            fee.totalFee || 0
          );

        const paidAmount =
          Number(
            fee.paidAmount || 0
          );

        const dueAmount =
          Math.max(
            totalFee - paidAmount,
            0
          );

        let status = "Due";

        if (
          dueAmount === 0 &&
          totalFee > 0
        ) {
          status = "Paid";
        } else if (
          paidAmount > 0
        ) {
          status = "Partial";
        }

        return {
          _id: fee._id,

          studentId:
            student._id || null,

          studentName:
            user.name ||
            student.name ||
            "Unknown Student",

          email:
            user.email ||
            student.email ||
            "",

          rollNumber:
            student.rollNumber ||
            student.basicDetails
              ?.rollNumber ||
            "—",

          course:
            student.course ||
            student.basicDetails
              ?.course ||
            "—",

          semester:
            student.semester ||
            student.basicDetails
              ?.semester ||
            "—",

          stream:
            fee.stream ||
            fee.feeStructure
              ?.stream ||
            "—",

          branch:
            fee.branch ||
            fee.feeStructure
              ?.branch ||
            "—",

          academicYear:
            fee.academicYear ||
            fee.feeStructure
              ?.academicYear ||
            "—",

          totalFee,

          paidAmount,

          dueAmount,

          status,

          payments:
            fee.payments || [],

          feeStructure:
            fee.feeStructure ||
            null,

          createdAt:
            fee.createdAt,

          updatedAt:
            fee.updatedAt
        };
      });

    return res.json({
      success: true,
      fees: formattedFees,
      count:
        formattedFees.length
    });

  } catch (error) {
    console.error(
      "Get all student fees error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch student fee records",
      error: error.message
    });
  }
}


module.exports = {
  createFeeStructure,
  getFeeStructures,
  deleteFeeStructure,
  assignFeeToStudent,
  getMyFees,
  payStudentFee,
  getAllStudentFees
};