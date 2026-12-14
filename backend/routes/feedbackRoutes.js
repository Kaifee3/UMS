const router = require("express").Router();

const {
  protect
} = require("../middlewares/authMiddleware");

const {
  allowRoles
} = require("../middlewares/roleMiddleware");

const {
  createFeedback,
  getMyFeedback,
  getAllFeedback,
  updateFeedbackStatus
} = require("../controllers/feedbackController");


// =====================================================
// STUDENT
// =====================================================

router.post(
  "/",
  protect,
  allowRoles("student"),
  createFeedback
);

router.get(
  "/my",
  protect,
  allowRoles("student"),
  getMyFeedback
);


// =====================================================
// ADMIN + TEACHER
// =====================================================

router.get(
  "/all",
  protect,
  allowRoles("admin", "teacher"),
  getAllFeedback
);

router.put(
  "/:id/status",
  protect,
  allowRoles("admin", "teacher"),
  updateFeedbackStatus
);


module.exports = router;