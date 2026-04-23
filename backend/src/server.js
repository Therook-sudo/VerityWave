const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config');
const analysisRoutes = require('./routes/analysis.routes');

const app = express();

// ─── Security Middleware ──────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: config.isProduction
      ? config.corsOrigin
      : ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
    maxAge: 86400,
  })
);

// ─── Request Logging ──────────────────────────────────────────
app.use(morgan(config.isProduction ? 'combined' : 'dev'));

// ─── Body Parsing ─────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));

// ─── Health Check ─────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'verity-wave-api',
    version: '1.0.0',
    modelVersion: config.modelVersion,
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
  });
});

// ─── API Routes ───────────────────────────────────────────────
app.use('/api/v1', analysisRoutes);

// ─── 404 Handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.path} not found`,
  });
});

// ─── Global Error Handler ─────────────────────────────────────
app.use((err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  if (statusCode === 500) {
    console.error('Unhandled error:', err);
  }

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(config.isProduction ? {} : { stack: err.stack }),
  });
});

// ─── Start Server ─────────────────────────────────────────────
const server = app.listen(config.port, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║          VERITY WAVE API SERVER               ║
╠═══════════════════════════════════════════════╣
║  Status:  Running                             ║
║  Port:    ${String(config.port).padEnd(36)}║
║  Env:     ${String(config.nodeEnv).padEnd(36)}║
║  Model:   v${String(config.modelVersion).padEnd(35)}║
╚═══════════════════════════════════════════════╝
  `);
});

// ─── Graceful Shutdown ────────────────────────────────────────
function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
  // Force close after 10 seconds
  setTimeout(() => {
    console.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = app;
