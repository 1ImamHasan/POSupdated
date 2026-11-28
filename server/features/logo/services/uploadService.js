let multer;
try {
  multer = require('multer');
} catch {
  // Fallback for environments where node_modules has not yet been installed
}
const path = require('path');
const fs   = require('fs');

const UPLOAD_PATH = path.join(__dirname, '../uploads');

// ISS-039: Anchored patterns & remove svg to avoid stored XSS
const ALLOWED_EXT = /^\.(jpe?g|png|webp)$/i;
const ALLOWED_MIME = /^image\/(jpeg|png|webp)$/i;

const storage = multer
  ? multer.diskStorage({
      destination: (req, file, cb) => {
        if (!fs.existsSync(UPLOAD_PATH)) fs.mkdirSync(UPLOAD_PATH, { recursive: true });
        cb(null, UPLOAD_PATH);
      },
      filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        // ISS-044: Use timestamped unique filename for cache busting
        cb(null, `shop-logo-${Date.now()}${ext}`);
      },
    })
  : null;

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const isExtOk = ALLOWED_EXT.test(ext);
  const isMimeOk = ALLOWED_MIME.test(file.mimetype);

  if (isExtOk && isMimeOk) {
    return cb(null, true);
  }
  const err = new Error('Only image files are allowed (jpeg, jpg, png, webp). SVG is not allowed.');
  err.status = 400;
  cb(err);
};

const upload = multer
  ? multer({
      storage,
      limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
      fileFilter,
    })
  : null;

/**
 * ISS-039: Verify image magic bytes from file on disk.
 * Supports JPEG (FF D8 FF), PNG (89 50 4E 47), WEBP (RIFF....WEBP).
 */
function verifyImageMagicBytes(filePath) {
  try {
    if (!fs.existsSync(filePath)) return false;
    const fd = fs.openSync(filePath, 'r');
    const buffer = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buffer, 0, 12, 0);
    fs.closeSync(fd);

    if (bytesRead < 4) return false;

    // PNG: 89 50 4E 47 (\x89PNG)
    if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
      return true;
    }

    // JPEG: FF D8 FF
    if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
      return true;
    }

    // WEBP: RIFF at 0..3 and WEBP at 8..11 (requires at least 12 bytes)
    if (bytesRead >= 12) {
      if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
        return true;
      }
    }

    return false;
  } catch (err) {
    return false;
  }
}

/**
 * ISS-044: Handle multer upload and wrap errors with proper HTTP status codes.
 */
const handleLogoUpload = (req, res, next) => {
  if (!upload) {
    return next(new Error('Multer is not available. Please run npm install.'));
  }
  upload.single('logo')(req, res, (err) => {
    if (err) {
      if (multer && err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({ message: 'File too large. Maximum size allowed is 2MB.' });
        }
        return res.status(400).json({ message: `Upload error: ${err.message}` });
      }
      const status = err.status || 400;
      return res.status(status).json({ message: err.message || 'File upload failed.' });
    }
    next();
  });
};

module.exports = {
  upload,
  handleLogoUpload,
  verifyImageMagicBytes,
  UPLOAD_PATH,
  ALLOWED_EXT,
  ALLOWED_MIME,
};
