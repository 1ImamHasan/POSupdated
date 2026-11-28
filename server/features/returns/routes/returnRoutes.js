const express = require('express');
const { createReturn, getReturns, getSingleReturn } = require('../controller/returnController');
const { mongoIdParam, saleIdParam, returnRules, paginationRules } = require('../../../shared/middleware/validators');
const { validate }          = require('../../../shared/middleware/validate');

const router = express.Router();

router.get('/',         paginationRules, validate, getReturns);
router.get('/:id',      mongoIdParam, validate, getSingleReturn);
router.post('/:saleId', [...saleIdParam, ...returnRules], validate, createReturn);

module.exports = router;
