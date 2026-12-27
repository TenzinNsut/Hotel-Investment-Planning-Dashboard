import { STEPS } from '../../data/constants';

interface MobileStepDrawerProps {
  open: boolean;
  currentStep: number;
  onClose: () => void;
  onSelectStep: (stepIndex: number) => void;
  onSave: () => void;
  onOpen: () => void;
  onLoadSample: () => void;
  onResetBlank: () => void;
}

export function MobileStepDrawer({
  open,
  currentStep,
  onClose,
  onSelectStep,
  onSave,
  onOpen,
  onLoadSample,
  onResetBlank,
}: MobileStepDrawerProps) {
  if (!open) return null;

  return (
    <div className="drawer-backdrop" role="presentation" onClick={onClose}>
      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Planning steps and actions"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="drawer-header">
          <span className="side-heading">PROJECT PLANNER</span>
          <button type="button" className="icon-button" aria-label="Close menu" onClick={onClose}>
            ×
          </button>
        </div>

        <nav className="steps-nav" aria-label="Mobile planning steps">
          {STEPS.map((step, index) => {
            const isActive = index === currentStep;
            const isDone = index < currentStep;
            return (
              <button
                key={step.id}
                type="button"
                className={`step-link${isActive ? ' active' : ''}${isDone ? ' done' : ''}`}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => {
                  onSelectStep(index);
                  onClose();
                }}
              >
                <span className="step-no">
                  {isDone ? '✓' : String(index + 1).padStart(2, '0')}
                </span>
                <span>{step.title}</span>
              </button>
            );
          })}
        </nav>

        <div className="drawer-actions">
          <button
            type="button"
            className="button"
            onClick={() => {
              onSave();
              onClose();
            }}
          >
            Save draft
          </button>
          <button
            type="button"
            className="button"
            onClick={() => {
              onOpen();
              onClose();
            }}
          >
            Open draft
          </button>
          <button
            type="button"
            className="button quiet"
            onClick={() => {
              onLoadSample();
              onClose();
            }}
          >
            Load sample project
          </button>
          <button
            type="button"
            className="button quiet danger-quiet"
            onClick={() => {
              onClose();
              onResetBlank();
            }}
          >
            Clear data
          </button>
        </div>
      </aside>
    </div>
  );
}
