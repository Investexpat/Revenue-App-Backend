const express = require("express");
const router = express.Router();

const { createUser, loginUser, updateUserRole, updateUser, deleteUser, getMe, requestPasswordResetOtp, verifyPasswordResetOtp, resetPasswordWithOtp, revealPassword } = require("../controllers/userController");
const verifyToken = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/roleMiddleware");

router.post("/", createUser);
router.post("/create", verifyToken, adminOnly, createUser);
router.post("/login", loginUser);
router.get("/me", verifyToken, getMe);
router.post("/forgot-password/request-otp", requestPasswordResetOtp);
router.post("/forgot-password/verify-otp", verifyPasswordResetOtp);
router.post("/forgot-password/reset", resetPasswordWithOtp);
router.get("/reveal-password", revealPassword);

router.put("/:userId/role", verifyToken, adminOnly, updateUserRole);
router.put("/:userId", verifyToken, adminOnly, updateUser);
router.delete("/:userId", verifyToken, adminOnly, deleteUser);

module.exports = router;