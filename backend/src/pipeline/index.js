const { ingest } = require('./ingestion');
const { preprocess } = require('./preprocessing');
const { runInference } = require('./inference');
const { logPrediction, logError } = require('../mlops/prediction-logger');

/**
 * Full analysis pipeline orchestrator.
 * Executes: Ingestion → Preprocessing → Inference → Logging
 *
 * Each stage is independently testable and can be replaced/upgraded
 * without affecting the others (Strategy pattern).
 *
 * In production, these stages could be connected via a message queue
 * (e.g., Bull/BullMQ, RabbitMQ, or Google Pub/Sub) for async processing
 * of large video files.
 *
 * @param {Object} file - Multer file object from upload
 * @returns {Object} Complete analysis result
 */
async function runPipeline(file) {
  try {
    // Stage 1: Ingestion — validate file and extract metadata
    const ingestionResult = ingest(file);

    // Stage 2: Preprocessing — normalize data and extract features
    const preprocessedData = preprocess(ingestionResult);

    // Stage 3: Inference — run the AI model
    const result = await runInference(preprocessedData);

    // Stage 4: Logging — record prediction for MLOps tracking
    logPrediction(result);

    return result;
  } catch (error) {
    logError(error, {
      stage: 'pipeline',
      fileName: file?.originalname,
    });
    throw error;
  }
}

module.exports = { runPipeline };
