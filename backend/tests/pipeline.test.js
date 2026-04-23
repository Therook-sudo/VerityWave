const { describe, it } = require('node:test');
const assert = require('node:assert');
const { ingest, ALLOWED_TYPES } = require('../src/pipeline/ingestion');
const { preprocess } = require('../src/pipeline/preprocessing');

describe('Pipeline: Ingestion', () => {
  it('should reject when no file is provided', () => {
    assert.throws(() => ingest(null), { message: 'No file provided' });
  });

  it('should reject unsupported file types', () => {
    const file = {
      originalname: 'test.txt',
      mimetype: 'text/plain',
      size: 100,
      buffer: Buffer.from('test'),
    };
    assert.throws(() => ingest(file), /Unsupported file type/);
  });

  it('should accept valid image files', () => {
    const file = {
      originalname: 'photo.jpg',
      mimetype: 'image/jpeg',
      size: 50000,
      buffer: Buffer.from('fake-jpeg-data'),
    };
    const result = ingest(file);
    assert.ok(result.predictionId);
    assert.strictEqual(result.file.mediaType, 'image');
    assert.strictEqual(result.file.mimeType, 'image/jpeg');
    assert.strictEqual(result.file.extension, '.jpg');
  });

  it('should accept valid video files', () => {
    const file = {
      originalname: 'clip.mp4',
      mimetype: 'video/mp4',
      size: 1000000,
      buffer: Buffer.from('fake-mp4-data'),
    };
    const result = ingest(file);
    assert.strictEqual(result.file.mediaType, 'video');
  });

  it('should generate a unique prediction ID', () => {
    const file = {
      originalname: 'a.png',
      mimetype: 'image/png',
      size: 100,
      buffer: Buffer.from('data'),
    };
    const r1 = ingest(file);
    const r2 = ingest(file);
    assert.notStrictEqual(r1.predictionId, r2.predictionId);
  });
});

describe('Pipeline: Preprocessing', () => {
  it('should compute file hash', () => {
    const file = {
      originalname: 'test.jpg',
      mimetype: 'image/jpeg',
      size: 100,
      buffer: Buffer.from('test-data-for-hashing'),
    };
    const ingested = ingest(file);
    const preprocessed = preprocess(ingested);
    assert.ok(preprocessed.file.hash);
    assert.strictEqual(preprocessed.file.hash.length, 64); // SHA-256 hex
  });

  it('should extract features', () => {
    const file = {
      originalname: 'test.png',
      mimetype: 'image/png',
      size: 500,
      buffer: Buffer.alloc(500, 0xAB),
    };
    const ingested = ingest(file);
    const preprocessed = preprocess(ingested);
    assert.ok(preprocessed.features);
    assert.ok(typeof preprocessed.features.entropy === 'number');
    assert.ok(typeof preprocessed.features.noiseLevel === 'number');
    assert.ok(typeof preprocessed.features.uniformityScore === 'number');
  });

  it('should produce consistent hash for same input', () => {
    const buf = Buffer.from('identical-content');
    const file = { originalname: 'a.jpg', mimetype: 'image/jpeg', size: buf.length, buffer: buf };
    const r1 = preprocess(ingest(file));
    const r2 = preprocess(ingest({ ...file, buffer: Buffer.from('identical-content') }));
    assert.strictEqual(r1.file.hash, r2.file.hash);
  });
});

describe('Pipeline: Full Integration', () => {
  it('should run the complete pipeline', async () => {
    const { runPipeline } = require('../src/pipeline');
    const file = {
      originalname: 'deepfake-test.jpg',
      mimetype: 'image/jpeg',
      size: 75000,
      buffer: Buffer.alloc(75000, 0x42),
    };

    const result = await runPipeline(file);

    assert.ok(result.predictionId);
    assert.ok(result.model.version);
    assert.ok(['REAL', 'FAKE', 'SUSPICIOUS'].includes(result.result.classification));
    assert.ok(result.result.confidence >= 0 && result.result.confidence <= 100);
    assert.ok(result.analysis.length > 0);
    assert.ok(result.performance.inferenceLatencyMs > 0);
  });
});
