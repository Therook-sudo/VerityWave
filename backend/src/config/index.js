const dotenv = require('dotenv');
const path = require('path');

// Load .env from project root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  port: parseInt(process.env.PORT, 10) || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  modelVersion: process.env.MODEL_VERSION || '2.1.0',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  logLevel: process.env.LOG_LEVEL || 'info',
  maxFileSizeMB: parseInt(process.env.MAX_FILE_SIZE_MB, 10) || 50,

  get isProduction() {
    return this.nodeEnv === 'production';
  },

  get maxFileSizeBytes() {
    return this.maxFileSizeMB * 1024 * 1024;
  },

  validate() {
    const required = ['port', 'nodeEnv', 'modelVersion'];
    const missing = required.filter((key) => !this[key]);
    if (missing.length > 0) {
      throw new Error(`Missing required config: ${missing.join(', ')}`);
    }
    return this;
  },
};

module.exports = config.validate();
