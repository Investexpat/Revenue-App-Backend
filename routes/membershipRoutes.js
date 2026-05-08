const express = require("express");
const router = express.Router();
const {
  createMembership,
  getMemberships,
  updateMembership,
  deleteMembership,
} = require("../controllers/membershipController");
const verifyToken = require("../middleware/authMiddleware");

router.post("/", verifyToken, createMembership);
router.get("/", verifyToken, getMemberships);
router.put("/:id", verifyToken, updateMembership);
router.delete("/:id", verifyToken, deleteMembership);

module.exports = router;
