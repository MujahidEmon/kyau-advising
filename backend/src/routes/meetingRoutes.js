const express = require("express");
const {
  requestMeeting,
  getMyMeetings,
  updateMeetingStatus,
} = require("../controllers/meetingController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/", protect, allowRoles("student"), requestMeeting);
router.get("/my", protect, allowRoles("student", "faculty"), getMyMeetings);
router.patch("/:id/status", protect, allowRoles("faculty"), updateMeetingStatus);

module.exports = router;
