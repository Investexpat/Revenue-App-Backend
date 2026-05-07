const express = require('express');
const router = express.Router();
const { createInsurancePremium, getInsurancePremiums, updateInsurancePremium, deleteInsurancePremium } = require('../controllers/insurancePremiumController');
const verifyToken = require('../middleware/authMiddleware');

router.post('/', verifyToken, createInsurancePremium);
router.get('/', verifyToken, getInsurancePremiums);
router.put('/:id', verifyToken, updateInsurancePremium);
router.delete('/:id', verifyToken, deleteInsurancePremium);

module.exports = router;