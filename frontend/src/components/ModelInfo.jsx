import { useState, useEffect } from 'react';

export default function ModelInfo({ apiBase }) {
  const [activeModel, setActiveModel] = useState(null);
  const [registry, setRegistry] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${apiBase}/api/v1/model/info`).then((r) => r.json()),
      fetch(`${apiBase}/api/v1/model/registry`).then((r) => r.json()),
    ])
      .then(([infoData, registryData]) => {
        if (infoData.success) setActiveModel(infoData.data);
        if (registryData.success) setRegistry(registryData.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [apiBase]);

  if (loading) {
    return (
      <div className="card">
        <div className="empty-state">
          <div className="spinner"></div>
          <p className="empty-state__text" style={{ marginTop: '1rem' }}>Loading model info...</p>
        </div>
      </div>
    );
  }

  return (
    <div id="model-info">
      {/* Active Model Stats */}
      {activeModel && (
        <div className="model-info__grid">
          <div className="card model-stat">
            <div className="model-stat__value">v{activeModel.version}</div>
            <div className="model-stat__label">Active Version</div>
          </div>
          <div className="card model-stat">
            <div className="model-stat__value">
              {(activeModel.metrics?.accuracy * 100).toFixed(1)}%
            </div>
            <div className="model-stat__label">Accuracy</div>
          </div>
          <div className="card model-stat">
            <div className="model-stat__value">
              {(activeModel.metrics?.auc * 100).toFixed(1)}%
            </div>
            <div className="model-stat__label">AUC-ROC</div>
          </div>
        </div>
      )}

      {/* Active Model Details */}
      {activeModel && (
        <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
          <div className="card__header">
            <div className="card__icon card__icon--cyan">🧠</div>
            <h2 className="card__title">Active Model</h2>
            <span className="status-badge status-badge--active">Active</span>
          </div>
          <div className="result__meta" style={{ borderTop: 'none', paddingTop: 0, marginTop: 0 }}>
            <div className="result__meta-item">
              <span className="result__meta-label">Name</span>
              <span className="result__meta-value">{activeModel.name}</span>
            </div>
            <div className="result__meta-item">
              <span className="result__meta-label">Architecture</span>
              <span className="result__meta-value">{activeModel.architecture}</span>
            </div>
            <div className="result__meta-item">
              <span className="result__meta-label">Dataset</span>
              <span className="result__meta-value">{activeModel.datasetVersion}</span>
            </div>
            <div className="result__meta-item">
              <span className="result__meta-label">Trained</span>
              <span className="result__meta-value">
                {new Date(activeModel.trainedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 'var(--space-md)' }}>
            {activeModel.description}
          </p>
        </div>
      )}

      {/* Version Timeline */}
      <div className="card">
        <div className="card__header">
          <div className="card__icon card__icon--blue">📋</div>
          <h2 className="card__title">Version History</h2>
        </div>

        <div className="timeline">
          {[...registry].reverse().map((model) => (
            <div key={model.version} className="timeline__item">
              <div
                className={`timeline__dot ${model.status === 'active' ? 'timeline__dot--active' : ''}`}
              ></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="timeline__version">v{model.version}</span>
                <span className={`status-badge status-badge--${model.status}`}>
                  {model.status}
                </span>
              </div>
              <div className="timeline__name">{model.name}</div>
              <div className="timeline__meta">
                <span>🏗️ {model.architecture}</span>
                <span>📅 {new Date(model.trainedAt).toLocaleDateString()}</span>
              </div>
              {model.metrics && (
                <div className="timeline__metrics">
                  {model.metrics.accuracy && (
                    <span className="metric-tag">
                      acc: {(model.metrics.accuracy * 100).toFixed(1)}%
                    </span>
                  )}
                  {model.metrics.f1Score && (
                    <span className="metric-tag">
                      f1: {(model.metrics.f1Score * 100).toFixed(1)}%
                    </span>
                  )}
                  {model.metrics.auc && (
                    <span className="metric-tag">
                      auc: {(model.metrics.auc * 100).toFixed(1)}%
                    </span>
                  )}
                </div>
              )}
              {model.changelog && (
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  {model.changelog}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* How to Update */}
        <div
          style={{
            marginTop: 'var(--space-xl)',
            padding: 'var(--space-lg)',
            background: 'var(--bg-input)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--glass-border)',
          }}
        >
          <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--accent-cyan)' }}>
            🔄 How Model Updates Work
          </h3>
          <ol style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.8, paddingLeft: '1.2rem' }}>
            <li>Data scientist trains a new model version with updated data</li>
            <li>New version is registered via <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)' }}>POST /api/v1/model/register</code></li>
            <li>Automated tests validate model accuracy thresholds in CI/CD</li>
            <li>Model is promoted via <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)' }}>POST /api/v1/model/promote</code></li>
            <li><code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)' }}>MODEL_VERSION</code> env var is updated in deployment dashboard</li>
            <li>Service picks up new model on next request — zero downtime</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
