const express = require("express");
const {
  createFaculty,
  createStudent,
  getFaculties,
  getStudents,
  assignAdvisor,
  getAdvisorAssignments,
  replaceAdvisorStudents,
  publishAdminNotice,
  updateResultWindow,
  updateCourseWindow,
  updateStudentAccess,
  updateFaculty,
  removeFaculty,
  updateStudent,
  getPasswordResetRequests,
  approvePasswordResetRequest,
  promoteSemester,
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect, allowRoles("superAdmin"));

router.post("/faculties", createFaculty);
router.post("/students", createStudent);
router.get("/faculties", getFaculties);
router.get("/students", getStudents);
router.patch("/faculties/:id", updateFaculty);
router.delete("/faculties/:id", removeFaculty);
router.patch("/students/:id", updateStudent);
router.post("/advisor-assignments", assignAdvisor);
router.get("/advisor-assignments", getAdvisorAssignments);
router.patch("/advisor-assignments/students", replaceAdvisorStudents);
router.post("/notices", publishAdminNotice);
router.patch("/result-upload-window", updateResultWindow);
router.patch("/course-upload-window", updateCourseWindow);
router.patch("/student-access", updateStudentAccess);
router.get("/password-reset-requests", getPasswordResetRequests);
router.patch("/password-reset-requests/:id/approve", approvePasswordResetRequest);
router.post("/semester-promotion", promoteSemester);

module.exports = router;
