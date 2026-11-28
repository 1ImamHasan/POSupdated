const express = require('express');
const { authMiddleware } = require('../middleware/authMiddleware');
const { validate } = require('../../../shared/middleware/validate');
const { updateProfileRules } = require('../../../shared/middleware/validators');
const { updateProfile } = require('../controller/profileController');

const router = express.Router();

router.put('/profile', authMiddleware, updateProfileRules, validate, updateProfile);

module.exports = router;
