const router = require("express").Router();

const {
  protect
} = require("../middlewares/authMiddleware");

const {
  allowRoles
} = require("../middlewares/roleMiddleware");

const {
  createReadmissionRequest,
  getMyReadmissionRequests,
  getAllReadmissionRequests,
  updateReadmissionStatus
} = require("../controllers/readmissionController");


/*
 * STUDENT
 */

router.post(
  "/",
  protect,
  allowRoles("student"),
  createReadmissionRequest
);

router.get(
  "/me",
  protect,
  allowRoles("student"),
  getMyReadmissionRequests
);


/*
 * ADMIN
 */

router.get(
  "/",
  protect,
  allowRoles("admin"),
  getAllReadmissionRequests
);

router.put(
  "/:id/status",
  protect,
  allowRoles("admin"),
  updateReadmissionStatus
);

module.exports = router;