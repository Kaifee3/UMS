const router = require("express").Router();

const {
  protect
} = require("../middlewares/authMiddleware");

const {
  allowRoles
} = require("../middlewares/roleMiddleware");

const {
  createFeeStructure,
  getFeeStructures,
  deleteFeeStructure,
  assignFeeToStudent,
  getMyFees,
  payStudentFee,
  getAllStudentFees
} = require("../controllers/feeController");


// ======================================================
// ADMIN
// ======================================================

router.post(
  "/structures",
  protect,
  allowRoles("admin"),
  createFeeStructure
);


router.get(
  "/structures",
  protect,
  allowRoles(
    "admin",
    "student"
  ),
  getFeeStructures
);


router.delete(
  "/structures/:id",
  protect,
  allowRoles("admin"),
  deleteFeeStructure
);


// ======================================================
// ADMIN - VIEW ALL STUDENT FEES
// ======================================================

router.get(
  "/all",
  protect,
  allowRoles("admin"),
  getAllStudentFees
);


// ======================================================
// STUDENT
// ======================================================

router.post(
  "/assign",
  protect,
  allowRoles("student"),
  assignFeeToStudent
);


router.get(
  "/me",
  protect,
  allowRoles("student"),
  getMyFees
);


router.post(
  "/pay",
  protect,
  allowRoles("student"),
  payStudentFee
);


module.exports = router;