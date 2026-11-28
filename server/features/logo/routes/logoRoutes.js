const express = require('express');
const { handleLogoUpload }     = require('../services/uploadService');
const { uploadLogo, deleteLogo } = require('../controller/logoController');
const { requirePermission }    = require('../../auth/middleware/permissions');

const router = express.Router();

// ISS-039: Enforce admin settings.edit permission BEFORE file upload occurs
// ISS-044: Handle upload errors gracefully through handleLogoUpload
router.post('/',   requirePermission('settings.edit'), handleLogoUpload, uploadLogo);
router.delete('/', requirePermission('settings.edit'), deleteLogo);

module.exports = router;
