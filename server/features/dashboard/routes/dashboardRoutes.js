const express = require('express');
const { getDashboardSummary } = require('../controller/dashboardController');

const router = express.Router();

router.get('/', getDashboardSummary);

module.exports = router;
