const express = require('express');
const { validate } = require('../../../shared/middleware/validate');
const { mongoIdParam } = require('../../../shared/middleware/validators');
const { getSaleInvoice } = require('../controller/invoiceController');

const router = express.Router();

router.get('/:id/invoice', mongoIdParam, validate, getSaleInvoice);

module.exports = router;
