const winston = require('winston');
const path = require('path');
const fs = require('fs');
const config = require('../config');

// Ensure logs directory exists
const logsDir = path.resolve(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * Structured prediction logger using Winston.
 * Writes JSON Lines (.jsonl) for easy parsing and analysis.
 *
 * In production, this would ship logs to ELK stack, Datadog, or BigQuery.
 */
const predictionLogger = winston.createLogger({
  level: config.logLevel,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'verity-wave-inference' },
  transports: [
    // Prediction log file (JSON Lines format)
    new winston.transports.File({
      filename: path.join(logsDir, 'predictions.jsonl'),
      maxsize: 10 * 1024 * 1024, // 10MB rotation
      maxFiles: 5,
    }),
    // Error log separate file
    new winston.transports.File({
      filename: path.join(logsDir, 'errors.log'),
      level: 'error',
      maxsize: 5 * 1024 * 1024,
      maxFiles: 3,
    }),
  ],
});

// Also log to console in development
if (!config.isProduction) {
  predictionLogger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    })
  );
}

/**
 * Log a prediction result for MLOps tracking.
 */
function logPrediction(result) {
  predictionLogger.info('prediction', {
    predictionId: result.predictionId,
    timestamp: result.timestamp,
    model: result.model,
    input: {
      fileName: result.input.fileName,
      mediaType: result.input.mediaType,
      fileSize: result.input.fileSize,
      fileHash: result.input.fileHash,
    },
    output: {
      classification: result.result.classification,
      confidence: result.result.confidence,
      riskLevel: result.result.riskLevel,
      isManipulated: result.result.isManipulated,
    },
    performance: result.performance,
  });
}

/**
 * Log a pipeline error.
 */
function logError(error, context = {}) {
  predictionLogger.error('pipeline_error', {
    message: error.message,
    stack: error.stack,
    ...context,
  });
}

/**
 * Read recent predictions from log file (for the dashboard).
 */
function getRecentPredictions(limit = 20) {
  const logFile = path.join(logsDir, 'predictions.jsonl');

  if (!fs.existsSync(logFile)) {
    return [];
  }

  try {
    const content = fs.readFileSync(logFile, 'utf-8');
    const lines = content.trim().split('\n').filter(Boolean);

    return lines
      .slice(-limit)
      .map((line) => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      })
      .filter(Boolean)
      .reverse();
  } catch {
    return [];
  }
}

module.exports = { logPrediction, logError, getRecentPredictions };
