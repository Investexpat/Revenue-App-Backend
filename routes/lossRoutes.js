const express = require("express");
const router = express.Router();
const { createLoss, getLosses, updateLoss, deleteLoss } = require("../controllers/lossController");
const verifyToken = require("../middleware/authMiddleware");
router.post("/", verifyToken, createLoss);
router.get("/", verifyToken, getLosses);
router.put("/:id", verifyToken, updateLoss);
router.delete("/:id", verifyToken, deleteLoss);
module.exports = router;