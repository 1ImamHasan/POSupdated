const express = require('express');
const { validate } = require('../../../shared/middleware/validate');
const { settingRules } = require('../../../shared/middleware/validators');
const { getSettings, updateSettings } = require('../controller/settingController');

const router = express.Router();

router.get('/', getSettings);
router.put('/', settingRules, validate, updateSettings);

module.exports = router;
