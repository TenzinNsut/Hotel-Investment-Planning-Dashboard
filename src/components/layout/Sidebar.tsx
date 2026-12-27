import { STEPS } from '../../data/constants';

interface SidebarProps {
  currentStep: number;
  onSelectStep: (stepIndex: number) => void;
}

export function Sidebar({ currentStep, onSelectStep }: SidebarProps) {
  const progressPct = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <aside className="sidebar">
      <div className="side-heading">PROJECT PLANNER</div>
      <div className="progress-track" aria-hidden="true">
        <span style={{ width: `${progressPct}%` }} />
      </div>
      <nav className="steps-nav" aria-label="Planning steps">
        {STEPS.map((step, index) => {
          const isActive = index === currentStep;
          const isDone = index < currentStep;
          return (
            <button
              key={step.id}
              type="button"
              className={`step-link${isActive ? ' active' : ''}${isDone ? ' done' : ''}`}
              aria-current={isActive ? 'step' : undefined}
              onClick={() => onSelectStep(index)}
            >
              <span className="step-no">
                {isDone ? '✓' : String(index + 1).padStart(2, '0')}
              </span>
              <span>{step.title}</span>
            </button>
          );
        })}
      </nav>
      <div className="side-note">
        <span className="eyebrow">EARLY STAGE · INDICATIVE</span>
        <p>Explore the relationship between place, programme and investment.</p>
        <a
          className="button dark side-contact-btn"
          href="https://www.dorjedesignlab.com/contact"
          target="_blank"
          rel="noopener noreferrer"
        >
          Contact Us ↗
        </a>
      </div>
    </aside>
  );
}
