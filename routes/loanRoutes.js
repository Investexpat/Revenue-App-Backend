const express = require("express");
const router = express.Router();
const { createLoan, getLoans, updateLoan, deleteLoan } = require("../controllers/loanController");
const verifyToken = require("../middleware/authMiddleware");
router.post("/", verifyToken, createLoan);
router.get("/", verifyToken, getLoans);
router.put("/:id", verifyToken, updateLoan);
router.delete("/:id", verifyToken, deleteLoan);
module.exports = router;