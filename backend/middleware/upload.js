const multer = require('multer');
const ExpressError = require('../utils/ExpressError');

const MAX_IMAGES = 4;
const MAX_FILE_SIZE_MB = 5;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Files are kept in memory (not on disk) and streamed straight to Cloudinary.
// Render's disk is temporary anyway, so nothing should be saved locally.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024, files: MAX_IMAGES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return cb(new ExpressError(400, 'Only JPG, PNG, WEBP or GIF images are allowed'));
    }
    cb(null, true);
  },
});

module.exports = { upload, MAX_IMAGES, MAX_FILE_SIZE_MB };
