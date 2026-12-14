const router = require("express").Router();

const {
  protect
} = require("../middlewares/authMiddleware");

const {
  allowRoles
} = require("../middlewares/roleMiddleware");

const {
  getStudentsForAssignment,
  getTeachersForAssignment,
  getAssignmentDashboard,
  assignStudent,
  getTeacherStudents,
  getTeacherSections,
  getTeacherSemesters
} = require("../controllers/assignmentController");

router.use(protect);

router.get(
  "/dashboard",
  allowRoles("admin"),
  getAssignmentDashboard
);

router.get(
  "/students",
  allowRoles("admin"),
  getStudentsForAssignment
);

router.get(
  "/teachers",
  allowRoles("admin"),
  getTeachersForAssignment
);

router.post(
  "/assign",
  allowRoles("admin"),
  assignStudent
);

router.get(
  "/teacher/my-students",
  allowRoles("teacher"),
  getTeacherStudents
);

router.get(
  "/teacher/my-sections",
  allowRoles("teacher"),
  getTeacherSections
);

router.get(
  "/teacher/my-semesters",
  allowRoles("teacher"),
  getTeacherSemesters
);

module.exports = router;