const router = require("express").Router();

const {
  protect
} = require("../middlewares/authMiddleware");

const {
  allowRoles
} = require("../middlewares/roleMiddleware");

const {
  createStaff,
  createTeacher,
  listUsers,
  toggleUser,
  listStudents,
  listTeachers,
  assignStudentToTeacher,
  unassignStudentFromTeacher,
  getStudentForAuthorizedUser
} = require("../controllers/userController");

router.use(protect);

router.get(
  "/",
  allowRoles("admin"),
  listUsers
);

router.post(
  "/staff",
  allowRoles("admin"),
  createStaff
);

router.post(
  "/teachers",
  allowRoles("admin"),
  createTeacher
);


router.patch(
  "/:id/toggle",
  allowRoles("admin"),
  toggleUser
);

router.get(
  "/teachers",
  allowRoles("admin"),
  listTeachers
);

router.get(
  "/students",
  allowRoles("admin", "teacher"),
  listStudents
);

router.get(
  "/students/:studentId",
  allowRoles("admin", "teacher"),
  getStudentForAuthorizedUser
);

router.put(
  "/students/:studentId/assign-teacher",
  allowRoles("admin"),
  assignStudentToTeacher
);

router.delete(
  "/students/:studentId/assign-teacher",
  allowRoles("admin"),
  unassignStudentFromTeacher
);

module.exports = router;