const express = require("express");
const {
  getStudentHome,
  getMyResults,
  getMyNotices,
  getStudentProfile,
  uploadResult,
  updateStudentProfile,
} = require("../controllers/studentController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect, allowRoles("student"));

router.get("/home", getStudentHome);
router.get("/profile", getStudentProfile);
router.get("/results", getMyResults);
router.get("/notices", getMyNotices);
router.post("/results", uploadResult);
router.patch("/profile", updateStudentProfile);

module.exports = router;
