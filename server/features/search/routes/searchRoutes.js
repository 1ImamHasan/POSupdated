const express = require('express');
const { search } = require('../controller/searchController');
const { validate } = require('../../../shared/middleware/validate');
const { searchRules } = require('../../../shared/middleware/validators');

const router = express.Router();

router.get('/', searchRules, validate, search);

module.exports = router;
