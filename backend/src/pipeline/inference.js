const config = require('../config');
const { getActiveModel } = require('../mlops/model-registry');

/**
 * Inference stage: runs the mock AI model on preprocessed features.
 * In production, this would call a TensorFlow/PyTorch model or external ML API.
 *
 * @param {Object} preprocessedData - Output from preprocessing stage
 * @returns {Object} Prediction result with classification and confidence
 */
async function runInference(preprocessedData) {
  const startTime = Date.now();
  const model = getActiveModel();

  // Simulate inference latency (50-300ms)
  const simulatedLatency = 50 + Math.random() * 250;
  await new Promise((resolve) => setTimeout(resolve, simulatedLatency));

  const { features, file } = preprocessedData;

  // Run mock detection algorithm
  const detection = detectManipulation(features, file);

  const latencyMs = Date.now() - startTime;

  return {
    predictionId: preprocessedData.predictionId,
    timestamp: preprocessedData.timestamp,
    model: {
      version: model.version,
      name: model.name,
      architecture: model.architecture,
    },
    input: {
      fileName: file.originalName,
      mediaType: file.mediaType,
      fileSize: file.sizeFormatted,
      fileHash: file.hash,
    },
    result: {
      classification: detection.classification,
      confidence: detection.confidence,
      isManipulated: detection.classification === 'FAKE',
      riskLevel: detection.riskLevel,
    },
    analysis: detection.analysis,
    performance: {
      inferenceLatencyMs: Math.round(latencyMs),
      preprocessingComplete: preprocessedData.preprocessedAt,
    },
  };
}

/**
 * Mock deepfake detection algorithm.
 * Uses file features to produce deterministic-looking results.
 * A real model would use CNNs, frequency analysis, face detection, etc.
 */
function detectManipulation(features, file) {
  // Score components based on extracted features
  let manipulationScore = 0;
  const analysisDetails = [];

  // 1. Entropy analysis — very high entropy can indicate GAN artifacts
  if (features.entropy > 7.5) {
    manipulationScore += 0.25;
    analysisDetails.push({
      check: 'Byte Entropy Analysis',
      finding: 'HIGH',
      detail: `Entropy ${features.entropy.toFixed(2)} exceeds threshold (7.5). May indicate synthetic compression artifacts.`,
      impact: 'moderate',
    });
  } else if (features.entropy > 6.0) {
    manipulationScore += 0.05;
    analysisDetails.push({
      check: 'Byte Entropy Analysis',
      finding: 'NORMAL',
      detail: `Entropy ${features.entropy.toFixed(2)} within expected range for ${file.mediaType} content.`,
      impact: 'low',
    });
  } else {
    analysisDetails.push({
      check: 'Byte Entropy Analysis',
      finding: 'LOW',
      detail: `Entropy ${features.entropy.toFixed(2)} is low, typical of uncompressed or simple media.`,
      impact: 'none',
    });
  }

  // 2. Noise level analysis — GAN-generated images often have uniform noise patterns
  if (features.noiseLevel < 40) {
    manipulationScore += 0.2;
    analysisDetails.push({
      check: 'Noise Pattern Analysis',
      finding: 'SUSPICIOUS',
      detail: `Noise level ${features.noiseLevel} is unusually low, which may indicate AI-generated smooth gradients.`,
      impact: 'moderate',
    });
  } else if (features.noiseLevel > 90) {
    manipulationScore += 0.15;
    analysisDetails.push({
      check: 'Noise Pattern Analysis',
      finding: 'ELEVATED',
      detail: `Noise level ${features.noiseLevel} is high, potentially indicating post-processing or splicing.`,
      impact: 'moderate',
    });
  } else {
    analysisDetails.push({
      check: 'Noise Pattern Analysis',
      finding: 'NORMAL',
      detail: `Noise level ${features.noiseLevel} is consistent with natural media capture.`,
      impact: 'none',
    });
  }

  // 3. Uniformity check — AI-generated content often has unusual uniformity
  if (features.uniformityScore > 0.7) {
    manipulationScore += 0.2;
    analysisDetails.push({
      check: 'Pixel Uniformity Check',
      finding: 'HIGH',
      detail: `Uniformity score ${features.uniformityScore.toFixed(3)} suggests artificially smooth regions.`,
      impact: 'moderate',
    });
  } else {
    analysisDetails.push({
      check: 'Pixel Uniformity Check',
      finding: 'NORMAL',
      detail: `Uniformity score ${features.uniformityScore.toFixed(3)} is within natural range.`,
      impact: 'none',
    });
  }

  // 4. Compression ratio analysis
  if (features.compressionRatio > 0.95) {
    manipulationScore += 0.1;
    analysisDetails.push({
      check: 'Compression Analysis',
      finding: 'UNUSUAL',
      detail: `Compression ratio ${features.compressionRatio.toFixed(3)} indicates minimal compression, unusual for web media.`,
      impact: 'low',
    });
  } else {
    analysisDetails.push({
      check: 'Compression Analysis',
      finding: 'NORMAL',
      detail: `Compression ratio ${features.compressionRatio.toFixed(3)} is typical for ${file.mediaType} files.`,
      impact: 'none',
    });
  }

  // 5. File size heuristic — very small "high quality" files may be AI-generated
  if (file.mediaType === 'image' && file.sizeBytes < 50000) {
    manipulationScore += 0.1;
    analysisDetails.push({
      check: 'File Size Heuristic',
      finding: 'SMALL',
      detail: `Image file size (${file.sizeFormatted}) is unusually small, potentially indicating generation artifacts.`,
      impact: 'low',
    });
  } else {
    analysisDetails.push({
      check: 'File Size Heuristic',
      finding: 'NORMAL',
      detail: `File size (${file.sizeFormatted}) is within expected range for ${file.mediaType} content.`,
      impact: 'none',
    });
  }

  // Add some controlled randomness for realism (seeded by file hash portion)
  const hashSeed = parseInt(features.headerSignature.slice(0, 8), 16);
  const jitter = ((hashSeed % 100) / 100) * 0.15 - 0.075;
  manipulationScore = Math.max(0, Math.min(1, manipulationScore + jitter));

  // Determine classification thresholds
  let classification, riskLevel;
  if (manipulationScore >= 0.6) {
    classification = 'FAKE';
    riskLevel = 'HIGH';
  } else if (manipulationScore >= 0.3) {
    classification = 'SUSPICIOUS';
    riskLevel = 'MEDIUM';
  } else {
    classification = 'REAL';
    riskLevel = 'LOW';
  }

  const confidence = Math.round(
    (classification === 'REAL' ? 1 - manipulationScore : manipulationScore) * 10000
  ) / 100;

  return {
    classification,
    confidence,
    riskLevel,
    analysis: analysisDetails,
  };
}

module.exports = { runInference };
