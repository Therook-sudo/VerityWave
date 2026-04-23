const express = require('express');
const upload = require('../middleware/upload.middleware');
const { runPipeline } = require('../pipeline');
const { getActiveModel, listModels, promoteModel, registerModel } = require('../mlops/model-registry');
const { getRecentPredictions } = require('../mlops/prediction-logger');

const router = express.Router();

/**
 * POST /api/v1/analyze
 * Upload an image or video for deepfake analysis.
 */
router.post('/analyze', upload.single('file'), async (req, res, next) => {
  try {
    const result = await runPipeline(req.file);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/predictions
 * List recent prediction results from the log store.
 */
router.get('/predictions', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
  const predictions = getRecentPredictions(limit);

  res.json({
    success: true,
    count: predictions.length,
    data: predictions,
  });
});

/**
 * GET /api/v1/model/info
 * Get current active model information.
 */
router.get('/model/info', (req, res) => {
  const model = getActiveModel();
  res.json({
    success: true,
    data: model,
  });
});

/**
 * GET /api/v1/model/registry
 * List all model versions in the registry.
 */
router.get('/model/registry', (req, res) => {
  const models = listModels();
  res.json({
    success: true,
    count: models.length,
    data: models,
  });
});

/**
 * POST /api/v1/model/promote
 * Promote a model version to production (simulated).
 */
router.post('/model/promote', express.json(), (req, res, next) => {
  try {
    const { version } = req.body;
    if (!version) {
      return res.status(400).json({
        success: false,
        error: 'Model version is required.',
      });
    }

    const result = promoteModel(version);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/model/register
 * Register a new model version (simulated).
 */
router.post('/model/register', express.json(), (req, res, next) => {
  try {
    const model = registerModel(req.body);
    res.status(201).json({ success: true, data: model });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
