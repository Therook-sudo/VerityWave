const { v4: uuidv4 } = require('uuid');
const path = require('path');

// Allowed MIME types for image/video analysis
const ALLOWED_TYPES = {
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/gif': 'image',
  'image/webp': 'image',
  'video/mp4': 'video',
  'video/webm': 'video',
  'video/quicktime': 'video',
};

/**
 * Ingestion stage: validates the uploaded file and extracts initial metadata.
 * @param {Object} file - Multer file object
 * @returns {Object} Ingestion result with prediction ID and file metadata
 */
function ingest(file) {
  if (!file) {
    throw Object.assign(new Error('No file provided'), { statusCode: 400 });
  }

  const mimeType = file.mimetype;
  const mediaType = ALLOWED_TYPES[mimeType];

  if (!mediaType) {
    throw Object.assign(
      new Error(`Unsupported file type: ${mimeType}. Allowed: ${Object.keys(ALLOWED_TYPES).join(', ')}`),
      { statusCode: 400 }
    );
  }

  const predictionId = uuidv4();
  const timestamp = new Date().toISOString();

  return {
    predictionId,
    timestamp,
    file: {
      originalName: file.originalname,
      mimeType,
      mediaType,
      sizeBytes: file.size,
      sizeFormatted: formatFileSize(file.size),
      extension: path.extname(file.originalname).toLowerCase(),
    },
    buffer: file.buffer,
  };
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${units[i]}`;
}

module.exports = { ingest, ALLOWED_TYPES };
