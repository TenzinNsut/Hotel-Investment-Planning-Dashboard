import { formatCompact, formatMoney, formatNumber, nonNegative } from '../lib/format';
import type { CalculatedProject, PhaseItem, Project } from '../types/project';
import { Field } from '../components/ui/Field';
import { NumberInput } from '../components/ui/NumberInput';
import { Panel } from '../components/ui/Panel';
import { SummaryStrip } from '../components/ui/SummaryStrip';

interface PhasesStepProps {
  project: Project;
  calc: CalculatedProject;
  onUpdatePhase: (index: number, patch: Partial<PhaseItem>) => void;
  onAddPhase: () => void;
  onDeletePhase: (index: number) => void;
}

export function PhasesStep({
  project,
  calc,
  onUpdatePhase,
  onAddPhase,
  onDeletePhase,
}: PhasesStepProps) {
  const totalAllocation = project.phases.reduce(
    (sum, phase) => sum + nonNegative(phase.allocation),
    0
  );
  const allocatedBudget = project.phases.reduce(
    (sum, phase) => sum + (calc.cost.total * nonNegative(phase.allocation)) / 100,
    0
  );

  return (
    <Panel
      title="Development stages"
      description="Allocate the full development budget between phases. Phase allocations should total 100%."
    >
      {project.phases.length === 0 && (
        <p className="empty">No development phases added yet. Click below to stage the project.</p>
      )}

      {project.phases.map((phase, index) => (
        <div key={phase.id ?? `phase-${index}`} className="phase-card">
          <div className="phase-top">
            <b>{phase.name || `Phase ${index + 1}`}</b>
            <button
              type="button"
              className="icon-button"
              aria-label={`Delete ${phase.name || 'phase'}`}
              onClick={() => onDeletePhase(index)}
            >
              ×
            </button>
          </div>

          <div className="form-grid three">
            <Field label="Phase name" htmlFor={`phase-name-${index}`}>
              <input
                id={`phase-name-${index}`}
                type="text"
                value={phase.name}
                onChange={(event) => onUpdatePhase(index, { name: event.target.value })}
              />
            </Field>

            <Field label="Planned completion date" htmlFor={`phase-date-${index}`}>
              <input
                id={`phase-date-${index}`}
                type="date"
                value={phase.date}
                onChange={(event) => onUpdatePhase(index, { date: event.target.value })}
              />
            </Field>

            <Field label="Cost allocation (%)" htmlFor={`phase-alloc-${index}`}>
              <NumberInput
                id={`phase-alloc-${index}`}
                min={0}
                step="any"
                placeholder="0"
                value={phase.allocation}
                onChange={(allocation) => onUpdatePhase(index, { allocation })}
              />
            </Field>

            <Field label="Operational rooms in phase" htmlFor={`phase-rooms-${index}`}>
              <NumberInput
                id={`phase-rooms-${index}`}
                min={0}
                step={1}
                placeholder="0"
                value={phase.rooms}
                onChange={(rooms) => onUpdatePhase(index, { rooms })}
              />
            </Field>

            <Field label="Phase description" htmlFor={`phase-desc-${index}`} wide>
              <textarea
                id={`phase-desc-${index}`}
                value={phase.description}
                onChange={(event) => onUpdatePhase(index, { description: event.target.value })}
              />
            </Field>
          </div>

          <div className="phase-top phase-bottom-meta">
            <span className="phase-meta">
              Investment requirement · {formatMoney((calc.cost.total * phase.allocation) / 100)}
            </span>
            <span className="phase-meta">{phase.rooms} rooms live</span>
          </div>
          <div className="phase-meter" aria-hidden="true">
            <span style={{ width: `${Math.min(100, nonNegative(phase.allocation))}%` }} />
          </div>
        </div>
      ))}

      <button type="button" className="add-row" onClick={onAddPhase}>
        ＋ Add development phase
      </button>

      <SummaryStrip
        items={[
          { label: 'Total allocation', value: `${formatNumber(totalAllocation)}%` },
          { label: 'Allocated budget', value: formatCompact(allocatedBudget) },
          { label: 'Development budget', value: formatCompact(calc.cost.total) },
        ]}
      />
    </Panel>
  );
}
