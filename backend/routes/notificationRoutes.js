const router = require("express").Router();

const {
  protect
} = require("../middlewares/authMiddleware");

const {
  allowRoles
} = require("../middlewares/roleMiddleware");

const {
  createNotification,
  getStudentNotifications,
  getAllNotifications,
  deleteNotification
} = require(
  "../controllers/notificationController"
);


// =====================================================
// STUDENT
// =====================================================

router.get(
  "/my",
  protect,
  allowRoles("student"),
  getStudentNotifications
);


// =====================================================
// ADMIN + TEACHER
// =====================================================

router.get(
  "/all",
  protect,
  allowRoles(
    "admin",
    "teacher"
  ),
  getAllNotifications
);

router.post(
  "/",
  protect,
  allowRoles(
    "admin",
    "teacher"
  ),
  createNotification
);

router.delete(
  "/:id",
  protect,
  allowRoles(
    "admin",
    "teacher"
  ),
  deleteNotification
);


module.exports = router;