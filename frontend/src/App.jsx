import { useState, useEffect } from 'react';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import AnalysisResult from './components/AnalysisResult';
import ModelInfo from './components/ModelInfo';
import PredictionHistory from './components/PredictionHistory';

const API_BASE = import.meta.env.PROD
  ? (import.meta.env.VITE_API_URL || '')
  : '';

export default function App() {
  const [view, setView] = useState('analyze');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [modelVersion, setModelVersion] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/model/info`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setModelVersion(data.data.version);
      })
      .catch(() => {});
  }, []);

  const handleUpload = async (file) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setProgress(10);

    const formData = new FormData();
    formData.append('file', file);

    try {
      // Simulate progress stages
      const progressTimer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 85) {
            clearInterval(progressTimer);
            return 85;
          }
          return prev + Math.random() * 15;
        });
      }, 300);

      const res = await fetch(`${API_BASE}/api/v1/analyze`, {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressTimer);
      setProgress(100);

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Analysis failed');
      }

      setTimeout(() => {
        setResult(data.data);
        setLoading(false);
        setProgress(0);
      }, 400);
    } catch (err) {
      setError(err.message);
      setLoading(false);
      setProgress(0);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setProgress(0);
  };

  return (
    <>
      <Header
        view={view}
        onViewChange={setView}
        modelVersion={modelVersion}
      />

      <main className="main">
        <div className="container">
          {view === 'analyze' && (
            <>
              <div className="page-title">
                <h1>Deepfake Detection</h1>
                <p>
                  Upload an image or video for AI-powered manipulation analysis.
                  Our model examines entropy, noise patterns, and compression artifacts.
                </p>
              </div>

              {error && (
                <div className="error-alert" id="error-alert">
                  ⚠️ {error}
                </div>
              )}

              {!result ? (
                <FileUpload
                  onUpload={handleUpload}
                  loading={loading}
                  progress={progress}
                />
              ) : (
                <AnalysisResult result={result} onReset={handleReset} />
              )}
            </>
          )}

          {view === 'history' && (
            <>
              <div className="page-title">
                <h1>Prediction History</h1>
                <p>Browse recent analysis results logged by the inference pipeline.</p>
              </div>
              <PredictionHistory apiBase={API_BASE} />
            </>
          )}

          {view === 'model' && (
            <>
              <div className="page-title">
                <h1>Model Registry</h1>
                <p>View model versions, performance metrics, and the MLOps lifecycle.</p>
              </div>
              <ModelInfo apiBase={API_BASE} />
            </>
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          Verity Wave v1.0.0 — AI Deepfake Detection Service. Built with ❤️ for production.
        </div>
      </footer>
    </>
  );
}
