const config = require('../config');

/**
 * Model Registry — Tracks AI model versions and metadata.
 *
 * In production, this would connect to MLflow, Weights & Biases,
 * or a cloud-native model registry (Vertex AI, SageMaker).
 * Here we simulate the registry in-memory with realistic metadata.
 */

const modelVersions = [
  {
    version: '1.0.0',
    name: 'deepfake-detector-baseline',
    architecture: 'ResNet-50 + Binary Classifier',
    trainedAt: '2025-06-15T10:00:00Z',
    datasetVersion: 'dfdc-v1.0',
    metrics: { accuracy: 0.847, f1Score: 0.832, auc: 0.891 },
    status: 'archived',
    description: 'Initial baseline model trained on DFDC dataset.',
    changelog: 'First release. Basic deepfake detection for face-swap images.',
  },
  {
    version: '1.5.0',
    name: 'deepfake-detector-enhanced',
    architecture: 'EfficientNet-B4 + Attention Pooling',
    trainedAt: '2025-09-22T14:30:00Z',
    datasetVersion: 'dfdc-v1.2 + ff++',
    metrics: { accuracy: 0.912, f1Score: 0.905, auc: 0.943 },
    status: 'archived',
    description: 'Enhanced model with attention mechanism and expanded dataset.',
    changelog: 'Added FaceForensics++ data. Improved detection of face reenactment.',
  },
  {
    version: '2.0.0',
    name: 'deepfake-detector-multimodal',
    architecture: 'EfficientNet-B7 + Temporal CNN + Frequency Analysis',
    trainedAt: '2026-01-10T09:00:00Z',
    datasetVersion: 'dfdc-v2.0 + ff++ + celeb-df',
    metrics: { accuracy: 0.948, f1Score: 0.941, auc: 0.972 },
    status: 'archived',
    description: 'Multimodal model supporting both image and video analysis.',
    changelog: 'Added video frame analysis with temporal consistency checks. Frequency domain features.',
  },
  {
    version: '2.1.0',
    name: 'verity-wave-detector-v2',
    architecture: 'EfficientNet-B7 + ViT Hybrid + Frequency Analysis',
    trainedAt: '2026-03-28T11:15:00Z',
    datasetVersion: 'dfdc-v2.1 + ff++ + celeb-df + wild-deepfake',
    metrics: { accuracy: 0.961, f1Score: 0.957, auc: 0.983 },
    status: 'active',
    description: 'Production model with Vision Transformer hybrid architecture.',
    changelog: 'Hybrid ViT architecture. Added wild-deepfake dataset. Improved generalization to unseen manipulation methods.',
  },
];

/**
 * Returns the currently active production model.
 * Respects MODEL_VERSION env var for version pinning.
 */
function getActiveModel() {
  const requestedVersion = config.modelVersion;

  // Try to find the specifically requested version
  const model = modelVersions.find((m) => m.version === requestedVersion);
  if (model) return model;

  // Fall back to the latest active model
  const activeModel = modelVersions.find((m) => m.status === 'active');
  if (activeModel) return activeModel;

  // Last resort: return the latest version
  return modelVersions[modelVersions.length - 1];
}

/**
 * Returns all model versions for the registry view.
 */
function listModels() {
  return modelVersions.map(({ ...model }) => model);
}

/**
 * Simulates promoting a new model version to production.
 * In production, this would update the model registry and trigger a deployment.
 */
function promoteModel(version) {
  const model = modelVersions.find((m) => m.version === version);
  if (!model) {
    throw new Error(`Model version ${version} not found in registry`);
  }

  // Demote current active model
  modelVersions.forEach((m) => {
    if (m.status === 'active') m.status = 'archived';
  });

  model.status = 'active';

  return {
    promoted: model.version,
    message: `Model ${model.name} v${model.version} promoted to production.`,
    note: 'In production, update MODEL_VERSION env var and redeploy.',
  };
}

/**
 * Simulates registering a new model version.
 */
function registerModel(modelData) {
  const existing = modelVersions.find((m) => m.version === modelData.version);
  if (existing) {
    throw new Error(`Model version ${modelData.version} already exists`);
  }

  const newModel = {
    version: modelData.version,
    name: modelData.name || 'unnamed-model',
    architecture: modelData.architecture || 'Unknown',
    trainedAt: new Date().toISOString(),
    datasetVersion: modelData.datasetVersion || 'unknown',
    metrics: modelData.metrics || {},
    status: 'staged',
    description: modelData.description || '',
    changelog: modelData.changelog || '',
  };

  modelVersions.push(newModel);
  return newModel;
}

module.exports = { getActiveModel, listModels, promoteModel, registerModel };
