const express = require("express");
const router = express.Router();
const multer = require("multer");

const {
  protect
} = require("../middlewares/authMiddleware");

const {
  allowRoles
} = require("../middlewares/roleMiddleware");

const {
  createStudent,
  getMyProfile,
  getStudent,
  updateStudentProfile,
  deleteStudent,
  updateMySection,
  addAchievement,
  deleteAchievement,
  uploadDocument,
  deleteDocument,
  getMyDocument,
  uploadProfileImage,
  getProfileImage,
  deleteStudentDocument,
  getStudentProfileImage,
  getStudentDocument,
  getMyBankDetails,
  updateMyBankDetails
} = require("../controllers/studentController");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

/* ========================================
   STUDENT PROFILE
======================================== */

router.get(
  "/me",
  protect,
  allowRoles("student"),
  getMyProfile
);

router.put(
  "/me/profile",
  protect,
  allowRoles("student"),
  updateMySection
);

/* ========================================
   STUDENT BANK DETAILS
======================================== */

router.get(
  "/me/bank-details",
  protect,
  allowRoles("student"),
  getMyBankDetails
);

router.put(
  "/me/bank-details",
  protect,
  allowRoles("student"),
  updateMyBankDetails
);

/* ========================================
   STUDENT PROFILE SECTIONS
======================================== */

router.put(
  "/me/:section",
  protect,
  allowRoles("student"),
  updateMySection
);

/* ========================================
   STUDENT ACHIEVEMENTS
======================================== */

router.post(
  "/me/achievements",
  protect,
  allowRoles("student"),
  upload.single("certificate"),
  addAchievement
);

router.delete(
  "/me/achievements/:achievementId",
  protect,
  allowRoles("student"),
  deleteAchievement
);

/* ========================================
   STUDENT DOCUMENTS
======================================== */

router.post(
  "/me/documents",
  protect,
  allowRoles("student"),
  upload.single("file"),
  uploadDocument
);

router.get(
  "/me/documents/:documentId",
  protect,
  allowRoles("student"),
  getMyDocument
);

router.delete(
  "/me/documents/:documentId",
  protect,
  allowRoles("student"),
  deleteDocument
);

/* ========================================
   STUDENT PROFILE IMAGE
======================================== */

router.post(
  "/me/profile-image",
  protect,
  allowRoles("student"),
  upload.single("profileImage"),
  uploadProfileImage
);

router.get(
  "/me/profile-image",
  protect,
  allowRoles("student"),
  getProfileImage
);

/* ========================================
   ADMIN - CREATE STUDENT
======================================== */

router.post(
  "/",
  protect,
  allowRoles("admin"),
  createStudent
);

/* ========================================
   ADMIN - GET STUDENT PROFILE IMAGE
======================================== */

router.get(
  "/:studentId/profile-image",
  protect,
  allowRoles("admin"),
  getStudentProfileImage
);

/* ========================================
   ADMIN - VIEW STUDENT DOCUMENT
======================================== */

router.get(
  "/:studentId/documents/:documentId",
  protect,
  allowRoles("admin", "teacher"),
  getStudentDocument
);

/* ========================================
   ADMIN - DELETE STUDENT DOCUMENT
======================================== */

router.delete(
  "/:studentId/documents/:documentId",
  protect,
  allowRoles("admin"),
  deleteStudentDocument
);

/* ========================================
   ADMIN - UPDATE STUDENT PROFILE
======================================== */

router.put(
  "/:studentId/profile",
  protect,
  allowRoles("admin"),
  updateStudentProfile
);

/* ========================================
   ADMIN / TEACHER - GET STUDENT
======================================== */

router.get(
  "/:studentId",
  protect,
  allowRoles("admin", "teacher"),
  getStudent
);

/* ========================================
   ADMIN - DELETE STUDENT
======================================== */

router.delete(
  "/:studentId",
  protect,
  allowRoles("admin"),
  deleteStudent
);

module.exports = router;