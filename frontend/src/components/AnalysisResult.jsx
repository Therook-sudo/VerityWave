import { useEffect, useState } from 'react';

const CIRCUMFERENCE = 2 * Math.PI * 72; // radius = 72

function getStatusColor(classification) {
  switch (classification) {
    case 'REAL': return 'var(--status-real)';
    case 'FAKE': return 'var(--status-fake)';
    case 'SUSPICIOUS': return 'var(--status-suspicious)';
    default: return 'var(--accent-primary)';
  }
}

export default function AnalysisResult({ result, onReset }) {
  const [gaugeOffset, setGaugeOffset] = useState(CIRCUMFERENCE);

  useEffect(() => {
    // Animate the gauge fill
    const timer = setTimeout(() => {
      const fillPercent = result.result.confidence / 100;
      setGaugeOffset(CIRCUMFERENCE * (1 - fillPercent));
    }, 200);
    return () => clearTimeout(timer);
  }, [result]);

  const statusColor = getStatusColor(result.result.classification);
  const badgeClass = `result__badge result__badge--${result.result.classification.toLowerCase()}`;

  return (
    <div className="result" id="analysis-result">
      {/* Verdict */}
      <div className="card">
        <div className="result__verdict">
          <div className={badgeClass}>
            {result.result.classification === 'REAL' && '✅ '}
            {result.result.classification === 'FAKE' && '🚨 '}
            {result.result.classification === 'SUSPICIOUS' && '⚠️ '}
            {result.result.classification}
          </div>

          {/* Confidence Gauge */}
          <div className="confidence-gauge">
            <svg className="confidence-gauge__svg" viewBox="0 0 160 160">
              <circle
                className="confidence-gauge__track"
                cx="80"
                cy="80"
                r="72"
              />
              <circle
                className="confidence-gauge__fill"
                cx="80"
                cy="80"
                r="72"
                stroke={statusColor}
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={gaugeOffset}
                style={{ filter: `drop-shadow(0 0 6px ${statusColor})` }}
              />
            </svg>
            <div className="confidence-gauge__label">
              <div className="confidence-gauge__value" style={{ color: statusColor }}>
                {result.result.confidence}%
              </div>
              <div className="confidence-gauge__unit">Confidence</div>
            </div>
          </div>
        </div>

        {/* Analysis Details */}
        <div className="card__header">
          <div className="card__icon card__icon--purple">🔬</div>
          <h2 className="card__title">Analysis Breakdown</h2>
        </div>

        <div className="analysis-details">
          {result.analysis.map((item, i) => (
            <div key={i} className="analysis-item">
              <div className={`analysis-item__icon analysis-item__icon--${item.impact}`}>
                {item.impact === 'none' ? '✓' : item.impact === 'low' ? '○' : item.impact === 'moderate' ? '△' : '✕'}
              </div>
              <div className="analysis-item__content">
                <div className="analysis-item__check">{item.check}</div>
                <div className="analysis-item__detail">{item.detail}</div>
              </div>
              <span className={`analysis-item__finding finding--${item.finding.toLowerCase()}`}>
                {item.finding}
              </span>
            </div>
          ))}
        </div>

        {/* Metadata */}
        <div className="result__meta">
          <div className="result__meta-item">
            <span className="result__meta-label">Prediction ID</span>
            <span className="result__meta-value">{result.predictionId}</span>
          </div>
          <div className="result__meta-item">
            <span className="result__meta-label">Model</span>
            <span className="result__meta-value">v{result.model.version}</span>
          </div>
          <div className="result__meta-item">
            <span className="result__meta-label">File</span>
            <span className="result__meta-value">{result.input.fileName}</span>
          </div>
          <div className="result__meta-item">
            <span className="result__meta-label">Latency</span>
            <span className="result__meta-value">{result.performance.inferenceLatencyMs}ms</span>
          </div>
          <div className="result__meta-item">
            <span className="result__meta-label">File Hash</span>
            <span className="result__meta-value">{result.input.fileHash?.slice(0, 16)}...</span>
          </div>
          <div className="result__meta-item">
            <span className="result__meta-label">Risk Level</span>
            <span className="result__meta-value">{result.result.riskLevel}</span>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 'var(--space-lg)' }}>
          <button className="btn btn--primary" onClick={onReset} id="analyze-another">
            🔍 Analyze Another File
          </button>
        </div>
      </div>
    </div>
  );
}
