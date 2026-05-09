const express = require("express");
const {
  getFacultyHome,
  getAssignedStudents,
  publishNotice,
  getFacultyProfile,
  updateFacultyProfile,
  getFacultyNotifications,
  getPasswordResetRequests,
  approvePasswordResetRequest,
} = require("../controllers/facultyController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect, allowRoles("faculty"));

router.get("/home", getFacultyHome);
router.get("/profile", getFacultyProfile);
router.patch("/profile", updateFacultyProfile);
router.get("/students", getAssignedStudents);
router.post("/notices", publishNotice);
router.get("/notifications", getFacultyNotifications);
router.get("/password-reset-requests", getPasswordResetRequests);
router.patch("/password-reset-requests/:id/approve", approvePasswordResetRequest);

module.exports = router;
