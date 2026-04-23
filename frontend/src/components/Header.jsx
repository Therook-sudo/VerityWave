export default function Header({ view, onViewChange, modelVersion }) {
  return (
    <header className="header" id="app-header">
      <div className="container header__inner">
        <div className="header__brand">
          <div className="header__logo">VW</div>
          <div>
            <div className="header__title">Verity Wave</div>
            <div className="header__subtitle">AI Detection Platform</div>
          </div>
        </div>

        <nav className="header__nav" aria-label="Main navigation">
          <button
            id="nav-analyze"
            className={`header__nav-btn ${view === 'analyze' ? 'header__nav-btn--active' : ''}`}
            onClick={() => onViewChange('analyze')}
          >
            🔍 Analyze
          </button>
          <button
            id="nav-history"
            className={`header__nav-btn ${view === 'history' ? 'header__nav-btn--active' : ''}`}
            onClick={() => onViewChange('history')}
          >
            📊 History
          </button>
          <button
            id="nav-model"
            className={`header__nav-btn ${view === 'model' ? 'header__nav-btn--active' : ''}`}
            onClick={() => onViewChange('model')}
          >
            🤖 Model
          </button>
        </nav>

        {modelVersion && (
          <div className="header__model-badge">
            <span className="header__model-dot"></span>
            Model v{modelVersion}
          </div>
        )}
      </div>
    </header>
  );
}
