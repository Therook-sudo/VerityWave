# Verity Wave 🌊

**AI-Powered Image/Video Deepfake Detection Service**

A production-ready platform that analyzes uploaded media for signs of AI manipulation, deepfakes, and synthetic content. Built with modern DevOps practices: containerized microservices, automated CI/CD, structured MLOps workflows, and environment-based configuration.

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────┐
│                     Client (Browser)                      │
│              React + Vite + Vanilla CSS                   │
│         Dark cybersecurity UI with glassmorphism          │
└────────────────────────┬─────────────────────────────────┘
                         │  REST API
┌────────────────────────▼─────────────────────────────────┐
│                  Backend API (Express.js)                  │
│                    Dockerized Container                    │
│                                                           │
│  ┌─────────┐  ┌──────────────┐  ┌─────────────────────┐ │
│  │Ingestion│→ │Preprocessing │→ │  Inference Engine    │ │
│  │ Validate│  │ Hash + Feat. │  │  Mock AI Model v2.1  │ │
│  └─────────┘  └──────────────┘  └──────────┬──────────┘ │
│                                             │             │
│  ┌──────────────────────┐  ┌───────────────▼───────────┐ │
│  │   Model Registry     │  │   Prediction Logger       │ │
│  │  Version lifecycle   │  │  Structured JSON Lines    │ │
│  └──────────────────────┘  └───────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
                         │
              ┌──────────▼────────────┐
              │    CI/CD Pipeline     │
              │   GitHub Actions      │
              │ Test → Build → Deploy │
              └──────────┬────────────┘
                         │
              ┌──────────▼────────────┐
              │     Render (Cloud)    │
              │  Production Hosting   │
              └───────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Docker (for containerized runs)
- Git

### Local Development

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/verity-wave.git
cd verity-wave

# 2. Set up environment
cp .env.example backend/.env

# 3. Install dependencies
npm run install:all

# 4. Start both frontend + backend
npm run dev
```

**Frontend:** http://localhost:5173  
**Backend:** http://localhost:3001  
**Health Check:** http://localhost:3001/health

### Docker

```bash
# Build and run with Docker Compose
docker-compose up --build

# Frontend: http://localhost
# Backend API: http://localhost:3001
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|---------|-------------|
| `GET` | `/health` | Service health check |
| `POST` | `/api/v1/analyze` | Upload file for deepfake analysis |
| `GET` | `/api/v1/predictions` | List recent predictions |
| `GET` | `/api/v1/model/info` | Active model information |
| `GET` | `/api/v1/model/registry` | All model versions |
| `POST` | `/api/v1/model/promote` | Promote a model version |
| `POST` | `/api/v1/model/register` | Register new model version |

### Example: Analyze a File

```bash
curl -X POST http://localhost:3001/api/v1/analyze \
  -F "file=@/path/to/image.jpg"
```

---

## 🐳 Containerization

Both services use **multi-stage Docker builds** for minimal production images:

- **Backend:** `node:20-alpine` → ~120MB image
  - Non-root user (`appuser`)
  - Health check built-in
  - Production-only deps (`npm ci --omit=dev`)
- **Frontend:** Build with Node → serve with `nginx:alpine` → ~25MB image
  - SPA routing configured
  - Gzip compression
  - Static asset caching (1 year)

---

## 🔄 CI/CD Pipeline

**GitHub Actions** (`.github/workflows/ci-cd.yml`):

```
Push to main → Test → Build Docker → Verify Container → Deploy to Render
                ↓
           Model Validation (MLOps)
```

| Stage | What it does |
|-------|-------------|
| **Test** | Runs unit + integration tests for pipeline stages |
| **Build** | Builds frontend, creates Docker images for both services |
| **Verify** | Starts backend container, hits `/health` endpoint |
| **Deploy** | Triggers Render deploy hook (main branch only) |
| **Model Validation** | Validates model accuracy thresholds (MLOps) |

### Setup

1. Push repo to GitHub
2. Create a Web Service on [Render](https://render.com) pointing to `backend/`
3. Copy the Deploy Hook URL from Render settings
4. Add `RENDER_DEPLOY_HOOK` to GitHub → Settings → Secrets → Actions

---

## 🧠 MLOps Add-On

### Model Versioning

The **Model Registry** (`backend/src/mlops/model-registry.js`) tracks model lifecycle:

| Version | Name | Architecture | Accuracy | Status |
|---------|------|-------------|----------|--------|
| 1.0.0 | baseline | ResNet-50 | 84.7% | archived |
| 1.5.0 | enhanced | EfficientNet-B4 + Attention | 91.2% | archived |
| 2.0.0 | multimodal | EfficientNet-B7 + Temporal CNN | 94.8% | archived |
| **2.1.0** | **verity-wave-v2** | **EfficientNet-B7 + ViT Hybrid** | **96.1%** | **active** |

### Prediction Logging

Every analysis result is logged as structured JSON:

```json
{
  "level": "info",
  "message": "prediction",
  "predictionId": "uuid-v4",
  "model": { "version": "2.1.0" },
  "output": { "classification": "REAL", "confidence": 87.42 },
  "performance": { "inferenceLatencyMs": 142 }
}
```

Logs are written to `logs/predictions.jsonl` with automatic rotation (10MB, 5 files).

### Model Update Workflow

```
1. Train new model → Register via API → Stage in registry
2. CI/CD validates accuracy threshold (≥90%)
3. Promote model via API
4. Update MODEL_VERSION env var in Render
5. Service loads new model — zero downtime
```

---

## 🔐 Environment Management

| Variable | Purpose | Default |
|----------|---------|---------|
| `PORT` | Server port | `3001` |
| `NODE_ENV` | Runtime environment | `development` |
| `MODEL_VERSION` | Active AI model | `2.1.0` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |
| `LOG_LEVEL` | Logging verbosity | `info` |
| `MAX_FILE_SIZE_MB` | Upload limit | `50` |

**Secrets policy:** All `.env` files are gitignored. Only `.env.example` exists in the repo (with placeholder values). Production secrets live in Render dashboard and GitHub Secrets.

---

## 🏛️ Decisions & Tradeoffs

| Decision | Rationale | Tradeoff |
|----------|-----------|----------|
| **Express.js** over Fastify | Wider ecosystem, simpler middleware model | Slightly less raw throughput |
| **Mock AI model** instead of real ML | Demonstrates architecture without GPU dependency | Not production-accurate predictions |
| **File-based logging** over database | Zero infrastructure cost, no DB setup needed | No querying/aggregation, limited scale |
| **Memory storage** for uploads | Simpler pipeline, no disk management | Can't handle very large files (>50MB) |
| **Render** for deployment | Free tier, native Docker support, deploy hooks | Cold starts on free tier |
| **Monorepo** structure | Co-located code, unified CI/CD, simpler versioning | Can grow unwieldy at scale |
| **Node.js built-in test runner** | Zero test framework deps, ships with Node 20+ | Less feature-rich than Jest/Vitest |

### Future Improvements

- **Queue-based pipeline:** Replace synchronous pipeline with Bull/BullMQ for async processing of large videos
- **Real ML model:** Integrate TensorFlow.js or ONNX Runtime for actual inference
- **Database:** PostgreSQL for prediction storage with proper querying
- **Object storage:** S3/GCS for uploaded files instead of memory buffers
- **Monitoring:** Prometheus + Grafana for metrics dashboard
- **A/B testing:** Route traffic between model versions for comparison

---

## 📁 Project Structure

```
verity-wave/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment configuration
│   │   ├── middleware/       # Upload middleware (Multer)
│   │   ├── mlops/           # Model registry + prediction logger
│   │   ├── pipeline/        # Ingestion → Preprocessing → Inference
│   │   ├── routes/          # API route handlers
│   │   └── server.js        # Express entry point
│   ├── tests/               # Unit + integration tests
│   ├── Dockerfile           # Multi-stage production build
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React UI components
│   │   ├── App.jsx          # Main application shell
│   │   ├── index.css        # Design system + styles
│   │   └── main.jsx         # React entry point
│   ├── Dockerfile           # Multi-stage Nginx build
│   ├── nginx.conf           # SPA routing + API proxy
│   └── package.json
├── .github/workflows/
│   └── ci-cd.yml            # GitHub Actions pipeline
├── docker-compose.yml        # Local multi-container orchestration
├── .env.example              # Environment template (safe to commit)
├── .gitignore
└── README.md
```

---

## 📄 License

MIT
