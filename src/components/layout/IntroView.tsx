interface IntroViewProps {
  hasExistingDraft: boolean;
  onBegin: () => void;
  onLoadSample: () => void;
}

export function IntroView({ hasExistingDraft, onBegin, onLoadSample }: IntroViewProps) {
  return (
    <div className="intro-shell">
      <header className="intro-navbar">
        <div className="brand">
          <img className="brand-logo" src="/ddl-logo.jpg" alt="Dorje Design Lab logo" />
          <span>
            DORJE DESIGN LAB
            <small>MANALI · INDIA</small>
          </span>
        </div>
      </header>

      <main className="intro-main">
        <div className="intro-card">
          <header className="intro-hero">
            <h1>Hospitality Investment Planner</h1>
            <p className="intro-subtitle">Plan your project with financial clarity.</p>
            <p className="intro-lead">
              An early-stage planning tool for understanding the investment, development costs and
              financial potential of your proposed hospitality project.
            </p>
          </header>

        <div className="intro-body">
          <section className="intro-section">
            <h2>About this tool</h2>
            <p>
              Developing a hotel, resort or homestay involves a series of interconnected
              decisions—from the scale of development and construction costs to operational
              requirements and revenue potential.
            </p>
            <p>
              This tool by Dorje Design Lab helps you explore these aspects through a preliminary
              investment assessment, allowing you to make more informed decisions before moving into
              architectural design and construction.
            </p>
          </section>

          <section className="intro-section">
            <h2>What you can explore</h2>
            <ul className="intro-list">
              <li>Preliminary construction and development costs.</li>
              <li>Investment distribution and capital requirements.</li>
              <li>Potential room revenue and operating expenses.</li>
              <li>Indicative financial performance and scenario comparisons.</li>
            </ul>
          </section>

          <section className="intro-note" aria-labelledby="intro-note-title">
            <h3 id="intro-note-title">
              <span className="intro-note-icon" aria-hidden="true">
                ⓘ
              </span>{' '}
              A note before you begin
            </h3>
            <p>
              The results generated are preliminary estimates based on the information and
              assumptions you provide. Actual project costs and financial performance may vary
              depending on site conditions, location, design, material specifications, market demand
              and operational factors.
            </p>
            <p>
              This tool is intended for early-stage planning and discussion. It does not replace
              detailed cost estimation, professional financial advice, market feasibility studies or
              statutory assessments.
            </p>
          </section>

          <div className="intro-footer">
            <p className="intro-meta">Estimated time: 5–10 minutes · All financial values in INR</p>
            <div className="intro-actions">
              <button type="button" className="button dark intro-primary-btn" onClick={onBegin}>
                {hasExistingDraft ? 'Resume Investment Planning →' : 'Begin Investment Planning →'}
              </button>
              <button type="button" className="button" onClick={onLoadSample}>
                Load sample project
              </button>
            </div>
          </div>
        </div>
        </div>
      </main>
    </div>
  );
}
