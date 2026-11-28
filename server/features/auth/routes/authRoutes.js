const express = require('express');
const { loginRules } = require('../../../shared/middleware/validators');
const { validate }   = require('../../../shared/middleware/validate');
const { login, refresh, logout } = require('../controller/authController');

const router = express.Router();

router.post('/login',   loginRules, validate, login);
router.post('/refresh', refresh);
router.post('/logout',  logout);

module.exports = router;
