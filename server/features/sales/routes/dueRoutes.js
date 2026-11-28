const express = require('express');
const { validate } = require('../../../shared/middleware/validate');
const { collectRules, mongoIdParam, searchRules, paginationRules } = require('../../../shared/middleware/validators');
const { getDueList, getDueReport, collectDuePayment } = require('../controller/dueController');

const router = express.Router();

router.get('/due/list',          [...searchRules, ...paginationRules], validate, getDueList);
router.get('/due/report',        [...searchRules, ...paginationRules], validate, getDueReport);
router.patch('/:id/collect',     [...mongoIdParam, ...collectRules], validate, collectDuePayment);

module.exports = router;
