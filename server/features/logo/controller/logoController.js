const path    = require('path');
const fs      = require('fs');
const logger  = require('../../../utils/logger');
const env     = require('../../../config/env');
const Setting = require('../../settings/model/Setting');
const { UPLOAD_PATH, verifyImageMagicBytes } = require('../services/uploadService');

const uploadLogo = async (req, res) => {
  const uploadedFilePath = req.file?.path;
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded.' });

    // ISS-039: Verify image magic bytes from file on disk
    if (!verifyImageMagicBytes(req.file.path)) {
      if (fs.existsSync(req.file.path)) {
        try { fs.unlinkSync(req.file.path); } catch (e) {}
      }
      return res.status(400).json({
        message: 'Invalid image file content. Magic byte verification failed. Allowed formats: JPEG, PNG, WEBP.',
      });
    }

    const logoUrl = `/uploads/${req.file.filename}`;
    let settings  = await Setting.findOne();
    const oldLogoUrl = settings?.logoUrl;

    // ISS-044: Save to database FIRST before deleting old file from disk
    if (!settings) {
      settings = await Setting.create({ logoUrl });
    } else {
      settings.logoUrl = logoUrl;
      await settings.save();
    }

    // ISS-044: Safely delete old logo file AFTER database update succeeds
    if (oldLogoUrl && oldLogoUrl !== logoUrl) {
      const oldFilename = path.basename(oldLogoUrl);
      const oldFilePath = path.join(UPLOAD_PATH, oldFilename);
      if (oldFilename && fs.existsSync(oldFilePath)) {
        try {
          fs.unlinkSync(oldFilePath);
        } catch (unlinkErr) {
          logger.warn({ message: 'Failed to delete old logo file', error: unlinkErr.message });
        }
      }
    }

    res.json({ logoUrl });
  } catch (error) {
    // Clean up newly uploaded file if database save or processing failed
    if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
      try { fs.unlinkSync(uploadedFilePath); } catch (e) {}
    }
    logger.error({ message: 'UPLOAD LOGO ERROR', error: error.message });
    const msg = env.NODE_ENV === 'production' ? 'Logo upload failed.' : (error.message || 'Logo upload failed.');
    res.status(500).json({ message: msg });
  }
};

const deleteLogo = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (settings?.logoUrl) {
      const oldLogoUrl = settings.logoUrl;
      const filename = path.basename(oldLogoUrl);
      const filePath = path.join(UPLOAD_PATH, filename);

      // ISS-044: Update DB first
      settings.logoUrl = '';
      await settings.save();

      // Safely delete file from disk after DB save succeeds
      if (filename && fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (unlinkErr) {
          logger.warn({ message: 'Failed to delete logo file during removal', error: unlinkErr.message });
        }
      }
    }
    res.json({ message: 'Logo removed.' });
  } catch (error) {
    logger.error({ message: 'DELETE LOGO ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to remove logo.' });
  }
};

module.exports = { uploadLogo, deleteLogo };
