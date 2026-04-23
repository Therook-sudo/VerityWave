import { useState, useEffect } from 'react';

export default function PredictionHistory({ apiBase }) {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${apiBase}/api/v1/predictions?limit=50`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setPredictions(data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [apiBase]);

  const refresh = () => {
    setLoading(true);
    fetch(`${apiBase}/api/v1/predictions?limit=50`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setPredictions(data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  if (loading) {
    return (
      <div className="card">
        <div className="empty-state">
          <div className="spinner"></div>
          <p className="empty-state__text" style={{ marginTop: '1rem' }}>Loading predictions...</p>
        </div>
      </div>
    );
  }

  if (predictions.length === 0) {
    return (
      <div className="card">
        <div className="empty-state">
          <div className="empty-state__icon">📭</div>
          <p className="empty-state__text">No predictions yet. Upload a file to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card" id="prediction-history">
      <div className="card__header">
        <div className="card__icon card__icon--purple">📊</div>
        <h2 className="card__title">Recent Predictions ({predictions.length})</h2>
        <button
          className="btn btn--ghost"
          onClick={refresh}
          style={{ marginLeft: 'auto' }}
          id="refresh-history"
        >
          🔄 Refresh
        </button>
      </div>

      <div className="history-table-wrapper">
        <table className="history-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>File</th>
              <th>Classification</th>
              <th>Confidence</th>
              <th>Risk</th>
              <th>Model</th>
              <th>Latency</th>
            </tr>
          </thead>
          <tbody>
            {predictions.map((p, i) => {
              const output = p.output || {};
              const input = p.input || {};
              const perf = p.performance || {};
              const model = p.model || {};

              const classColor =
                output.classification === 'REAL'
                  ? 'var(--status-real)'
                  : output.classification === 'FAKE'
                  ? 'var(--status-fake)'
                  : 'var(--status-suspicious)';

              return (
                <tr key={i}>
                  <td className="mono">
                    {p.timestamp
                      ? new Date(p.timestamp).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—'}
                  </td>
                  <td style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {input.fileName || '—'}
                  </td>
                  <td>
                    <span
                      style={{
                        color: classColor,
                        fontWeight: 700,
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.78rem',
                      }}
                    >
                      {output.classification || '—'}
                    </span>
                  </td>
                  <td className="mono">{output.confidence ? `${output.confidence}%` : '—'}</td>
                  <td>
                    <span
                      className={`status-badge status-badge--${
                        output.riskLevel === 'LOW'
                          ? 'active'
                          : output.riskLevel === 'HIGH'
                          ? 'staged'
                          : 'archived'
                      }`}
                    >
                      {output.riskLevel || '—'}
                    </span>
                  </td>
                  <td className="mono">v{model.version || '—'}</td>
                  <td className="mono">{perf.inferenceLatencyMs ? `${perf.inferenceLatencyMs}ms` : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
