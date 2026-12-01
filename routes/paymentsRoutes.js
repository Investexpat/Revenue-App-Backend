const express = require('express');
const router = express.Router();
const { getPayments } = require('../controllers/paymentsController');
const requireApiKey = require('../middleware/apiKeyMiddleware');

router.get('/', requireApiKey, getPayments);

module.exports = router;
