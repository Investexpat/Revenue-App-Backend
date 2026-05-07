const express = require("express");
const router = express.Router();

const { createClientInvestment, getClientInvestments, updateClientInvestment, deleteClientInvestment } = require("../controllers/clientInvestmentController");
const verifyToken = require("../middleware/authMiddleware");

router.post("/", verifyToken, createClientInvestment);
router.get("/", verifyToken, getClientInvestments);
router.put("/:id", verifyToken, updateClientInvestment);
router.delete("/:id", verifyToken, deleteClientInvestment);

module.exports = router;