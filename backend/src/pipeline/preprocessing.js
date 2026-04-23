const crypto = require('crypto');

/**
 * Preprocessing stage: normalizes data and extracts features for model input.
 * In a real system, this would resize images, extract frames from video,
 * compute frequency-domain features, etc.
 *
 * @param {Object} ingestionResult - Output from the ingestion stage
 * @returns {Object} Preprocessed data ready for inference
 */
function preprocess(ingestionResult) {
  const { predictionId, timestamp, file, buffer } = ingestionResult;

  // Compute SHA-256 hash for deduplication & audit trail
  const fileHash = crypto.createHash('sha256').update(buffer).digest('hex');

  // Simulate feature extraction based on file characteristics
  const features = extractFeatures(buffer, file);

  return {
    predictionId,
    timestamp,
    file: {
      ...file,
      hash: fileHash,
    },
    features,
    preprocessedAt: new Date().toISOString(),
  };
}

/**
 * Simulates feature extraction from media files.
 * In production, this would use CV libraries (sharp, ffmpeg, etc.)
 */
function extractFeatures(buffer, fileInfo) {
  const bytes = new Uint8Array(buffer);

  // Statistical features derived from file bytes (simulated)
  const byteEntropy = calculateEntropy(bytes.slice(0, Math.min(bytes.length, 8192)));
  const headerSignature = Array.from(bytes.slice(0, 16))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  // Simulate metadata often used in deepfake detection
  const features = {
    entropy: byteEntropy,
    headerSignature,
    fileSize: fileInfo.sizeBytes,
    mediaType: fileInfo.mediaType,
    compressionRatio: estimateCompressionRatio(bytes),
    uniformityScore: calculateUniformity(bytes.slice(0, Math.min(bytes.length, 4096))),
    noiseLevel: estimateNoiseLevel(bytes.slice(0, Math.min(bytes.length, 4096))),
  };

  return features;
}

/**
 * Shannon entropy calculation — higher values suggest more randomness/compression
 */
function calculateEntropy(bytes) {
  const freq = new Map();
  for (const byte of bytes) {
    freq.set(byte, (freq.get(byte) || 0) + 1);
  }
  let entropy = 0;
  const len = bytes.length;
  for (const count of freq.values()) {
    const p = count / len;
    if (p > 0) entropy -= p * Math.log2(p);
  }
  return Math.round(entropy * 10000) / 10000;
}

function estimateCompressionRatio(bytes) {
  // Simplified: ratio of unique bytes to total bytes in first chunk
  const chunk = bytes.slice(0, Math.min(bytes.length, 4096));
  const unique = new Set(chunk).size;
  return Math.round((unique / 256) * 10000) / 10000;
}

function calculateUniformity(bytes) {
  if (bytes.length < 2) return 1;
  let diffSum = 0;
  for (let i = 1; i < bytes.length; i++) {
    diffSum += Math.abs(bytes[i] - bytes[i - 1]);
  }
  const avgDiff = diffSum / (bytes.length - 1);
  return Math.round((1 - avgDiff / 255) * 10000) / 10000;
}

function estimateNoiseLevel(bytes) {
  if (bytes.length < 3) return 0;
  let variance = 0;
  const mean = bytes.reduce((a, b) => a + b, 0) / bytes.length;
  for (const b of bytes) {
    variance += Math.pow(b - mean, 2);
  }
  variance /= bytes.length;
  return Math.round(Math.sqrt(variance) * 100) / 100;
}

module.exports = { preprocess };
