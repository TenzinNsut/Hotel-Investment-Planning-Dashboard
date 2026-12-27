import { STEPS } from '../../data/constants';

interface StepFooterProps {
  currentStep: number;
  onBack: () => void;
  onNext: () => void;
}

export function StepFooter({ currentStep, onBack, onNext }: StepFooterProps) {
  const isFirst = currentStep === 0;
  const isLast = currentStep === STEPS.length - 1;

  return (
    <footer className="step-footer">
      <button
        type="button"
        className="button quiet"
        disabled={isFirst}
        onClick={onBack}
      >
        ← Back
      </button>
      <span className="autosave-hint">Changes are saved automatically in this browser.</span>
      <button type="button" className="button dark" onClick={onNext}>
        {isLast ? 'Prepare report ↗' : 'Continue →'}
      </button>
    </footer>
  );
}
