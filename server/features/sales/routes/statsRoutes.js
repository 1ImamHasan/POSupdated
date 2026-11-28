const express = require('express');
const { getSalesSummary, getSalesTrend, getSalesReports } = require('../controller/statsController');
const { dateRangeRules } = require('../../../shared/middleware/validators');
const { validate }       = require('../../../shared/middleware/validate');

const router = express.Router();

router.get('/stats/summary', dateRangeRules, validate, getSalesSummary);
router.get('/stats/trend',   dateRangeRules, validate, getSalesTrend);
router.get('/stats/reports', dateRangeRules, validate, getSalesReports);

module.exports = router;
