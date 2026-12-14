const router = require("express").Router();

const {
  protect
} = require("../middlewares/authMiddleware");

const {
  allowRoles
} = require("../middlewares/roleMiddleware");

const {
  getAllTimetable,
  getTimetableTeachers,
  createTimetable,
  deleteTimetable,
  getMyTimetable
} = require("../controllers/timetableController");


// =====================================================
// ADMIN
// =====================================================

router.get(
  "/",
  protect,
  allowRoles("admin"),
  getAllTimetable
);

router.get(
  "/teachers",
  protect,
  allowRoles("admin"),
  getTimetableTeachers
);

router.post(
  "/",
  protect,
  allowRoles("admin"),
  createTimetable
);

router.delete(
  "/:id",
  protect,
  allowRoles("admin"),
  deleteTimetable
);


// =====================================================
// STUDENT / TEACHER
// =====================================================

router.get(
  "/my",
  protect,
  allowRoles("student", "teacher"),
  getMyTimetable
);


module.exports = router;