const router = require("express").Router();

const {
  protect
} = require("../middlewares/authMiddleware");

const {
  allowRoles
} = require("../middlewares/roleMiddleware");

const {
  createResult,
  getMyResults,
  getStudentResults,
  getMyAnalytics,
  getStudentAnalytics,
  predictResult
} = require("../controllers/resultController");

router.get(
  "/me",
  protect,
  allowRoles("student"),
  getMyResults
);

router.get(
  "/me/analytics",
  protect,
  allowRoles("student"),
  getMyAnalytics
);

router.post(
  "/",
  protect,
  allowRoles("admin", "teacher"),
  createResult
);

router.get(
  "/student/:studentId",
  protect,
  allowRoles(
    "admin",
    "teacher"
  ),
  getStudentResults
);

router.get(
  "/student/:studentId/analytics",
  protect,
  allowRoles(
    "admin",
    "teacher"
  ),
  getStudentAnalytics
);

router.post(
  "/predict",
  protect,
  allowRoles(
    "admin",
    "teacher",
    "student"
  ),
  predictResult
);

module.exports = router;