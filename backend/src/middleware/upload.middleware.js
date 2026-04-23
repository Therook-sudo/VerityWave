const multer = require('multer');
const config = require('../config');

/**
 * Multer configuration for file uploads.
 * Uses memory storage (buffer) for processing in the pipeline.
 * In production with large files, use disk storage or cloud storage (S3).
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: config.maxFileSizeBytes,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/webm',
      'video/quicktime',
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        Object.assign(
          new Error(`File type ${file.mimetype} not supported. Allowed: ${allowedTypes.join(', ')}`),
          { statusCode: 400 }
        ),
        false
      );
    }
  },
});

module.exports = upload;
