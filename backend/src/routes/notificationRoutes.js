const express = require("express");
const { register, unregister } = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", protect, register);
router.post("/unregister", protect, unregister);

module.exports = router;
