import { formatNumber } from '../lib/format';
import type { CalculatedProject, Project } from '../types/project';
import { Field } from '../components/ui/Field';
import { NumberInput } from '../components/ui/NumberInput';
import { Panel } from '../components/ui/Panel';
import { SummaryStrip } from '../components/ui/SummaryStrip';

interface SpacesStepProps {
  project: Project;
  calc: CalculatedProject;
  onUpdateTotalArea: (area: number) => void;
  onUpdateRooms: (rooms: number) => void;
  onUpdateSpaceArea: (key: string, area: number) => void;
}

export function SpacesStep({
  project,
  calc,
  onUpdateTotalArea,
  onUpdateRooms,
  onUpdateSpaceArea,
}: SpacesStepProps) {
  const { spaces } = project;
  const { spaces: spaceCalc } = calc;

  return (
    <>
      <Panel
        title="Project area and key count"
        description="The target starts from site area × FAR 1.75 × 10.7639 sq.ft/sq.m. You can edit this permissible area for project-specific planning; changing site area resets it to the formula."
      >
        <div className="form-grid">
          <Field
            label="Permissible built-up area (sq.ft)"
            htmlFor="spaces-totalArea"
            help="Editable. Changing this value scales the current space programme to fit."
          >
            <NumberInput
              id="spaces-totalArea"
              min={0}
              step={0.01}
              value={spaces.totalArea}
              onChange={onUpdateTotalArea}
            />
          </Field>

          <Field label="Proposed guest rooms" htmlFor="spaces-rooms">
            <NumberInput
              id="spaces-rooms"
              min={0}
              step={1}
              value={spaces.rooms}
              onChange={onUpdateRooms}
            />
          </Field>
        </div>
      </Panel>

      <Panel
        title="Space programme"
        description="Edit planned areas within the permissible target. Any entry that would exceed the remaining area is capped so totals reconcile."
      >
        <div className="table-wrap">
          <table className="data compact-table">
            <thead>
              <tr>
                <th>Space component</th>
                <th>Area (sq.ft)</th>
                <th>Share of total</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(spaces.areas).map(([name, value]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>
                    <NumberInput
                      min={0}
                      step={0.01}
                      ariaLabel={`${name} area in sq.ft`}
                      value={value}
                      onChange={(nextValue) => onUpdateSpaceArea(name, nextValue)}
                    />
                  </td>
                  <td className="amount-cell">{formatNumber(spaceCalc.percent[name])}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <SummaryStrip
          items={[
            { label: 'Permissible built-up area', value: `${formatNumber(spaceCalc.total)} sq.ft` },
            { label: 'Allocated in programme', value: `${formatNumber(spaceCalc.allocated)} sq.ft` },
            { label: 'Unallocated area', value: `${formatNumber(spaceCalc.unallocated)} sq.ft` },
            { label: 'Proposed rooms', value: spaces.rooms ? String(spaces.rooms) : '—' },
          ]}
        />
      </Panel>
    </>
  );
}
