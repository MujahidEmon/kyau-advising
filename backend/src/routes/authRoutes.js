const express = require("express");
const { login, changePassword, requestPasswordReset, resetApprovedPassword, me } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/login", login);
router.post("/password-reset/request", requestPasswordReset);
router.post("/password-reset/reset", resetApprovedPassword);
router.post("/change-password", protect, changePassword);
router.get("/me", protect, me);

module.exports = router;
