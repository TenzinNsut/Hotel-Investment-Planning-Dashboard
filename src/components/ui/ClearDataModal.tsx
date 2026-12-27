import { useEffect, useState } from 'react';
import { STEPS } from '../../data/constants';

export type ClearScope = 'step' | 'all';

interface ClearDataModalProps {
  open: boolean;
  currentStep: number;
  onClose: () => void;
  onConfirm: (scope: ClearScope) => void;
}

const STEP_CLEAR_DESCRIPTIONS: Record<number, string> = {
  0: 'Clears project name, client, location, category, ownership, site area, timeline, capital and funding.',
  1: 'Resets permissible built-up area, proposed rooms and all space programme areas to zero.',
  2: 'Resets cost line items, blended rate, percentage allowances and site consideration checkmarks.',
  3: 'Resets custom allocation share overrides back to the calculated cost plan.',
  4: 'Resets operational rooms, ADR, occupancy, ancillary % and operating expense amounts.',
  5: 'Resets Conservative, Expected and Optimistic scenario rates, occupancy and multipliers.',
  6: 'Removes all development phases from the staging plan.',
  7: 'Clears planner observations/notes. Summary KPIs and charts reflect data from earlier steps.',
};

export function ClearDataModal({ open, currentStep, onClose, onConfirm }: ClearDataModalProps) {
  const [scope, setScope] = useState<ClearScope>('step');

  useEffect(() => {
    if (!open) return;
    setScope('step');

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activeStep = STEPS[currentStep];
  const stepLabel = `Step ${String(currentStep + 1).padStart(2, '0')} · ${activeStep.title}`;

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="clear-modal-title"
        aria-describedby="clear-modal-desc"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="eyebrow modal-eyebrow">WARNING · CONFIRM ACTION</span>
            <h2 id="clear-modal-title">Clear project data?</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <p id="clear-modal-desc" className="panel-desc">
          Choose whether to clear only the current step or erase the entire project and its saved
          browser draft. This action cannot be undone.
        </p>

        <div className="clear-options" role="radiogroup" aria-label="Clear scope">
          <label className={`clear-option${scope === 'step' ? ' selected' : ''}`}>
            <input
              type="radio"
              name="clear-scope"
              value="step"
              checked={scope === 'step'}
              onChange={() => setScope('step')}
            />
            <div>
              <strong>Clear current step only</strong>
              <span className="clear-option-meta">{stepLabel}</span>
              <small>{STEP_CLEAR_DESCRIPTIONS[currentStep]}</small>
            </div>
          </label>

          <label className={`clear-option${scope === 'all' ? ' selected' : ''}`}>
            <input
              type="radio"
              name="clear-scope"
              value="all"
              checked={scope === 'all'}
              onChange={() => setScope('all')}
            />
            <div>
              <strong>Clear everything</strong>
              <span className="clear-option-meta">All 8 steps + saved browser draft</span>
              <small>
                Resets the entire planner to a blank project and removes the saved draft from this
                browser.
              </small>
            </div>
          </label>
        </div>

        <div className="modal-warning">
          Tip: If you might need these figures later, download a backup from Step 08 (Download
          project JSON) before clearing.
        </div>

        <div className="modal-actions">
          <button type="button" className="button quiet" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="button danger"
            onClick={() => {
              onConfirm(scope);
              onClose();
            }}
          >
            {scope === 'step' ? `Clear ${activeStep.title}` : 'Clear everything'}
          </button>
        </div>
      </div>
    </div>
  );
}
