import { CHART_PALETTE } from '../data/constants';
import { formatCompact, formatMoney } from '../lib/format';
import type { CalculatedProject, Project } from '../types/project';
import { DonutChart } from '../components/charts/DonutChart';
import { NumberInput } from '../components/ui/NumberInput';
import { Panel } from '../components/ui/Panel';
import { SummaryStrip } from '../components/ui/SummaryStrip';

interface DistributionStepProps {
  project: Project;
  calc: CalculatedProject;
  onUpdateDistribution: (index: number, value: number) => void;
  onResetDistribution: () => void;
}

export function DistributionStep({
  project,
  calc,
  onUpdateDistribution,
  onResetDistribution,
}: DistributionStepProps) {
  const { allocations } = calc;

  return (
    <>
      <div className="visual-grid">
        <div className="visual">
          <h3>Project investment allocation</h3>
          <p>
            Change a share to explore a different allocation. Percentages are proportionally
            reconciled to the total.
          </p>
          <DonutChart items={allocations} total={calc.cost.total} />
        </div>

        <div className="visual">
          <h3>Allocation details</h3>
          <p>Allocation values are derived from the project cost plan.</p>
          <div className="legend">
            {allocations.map((item, index) => (
              <div key={item.name} className="legend-row">
                <i style={{ background: CHART_PALETTE[index % CHART_PALETTE.length] }} />
                <span>{item.name}</span>
                <span className="legend-val">{formatMoney(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Panel
        title="Adjust allocation shares"
        description="Enter percentage points by category. The values are normalized to 100% so every rupee remains reconciled to total project cost."
      >
        {project.distribution && (
          <div className="toolbar">
            <span className="pill">Custom allocation shares active</span>
            <button type="button" className="button quiet" onClick={onResetDistribution}>
              Reset to cost plan
            </button>
          </div>
        )}

        <div className="table-wrap">
          <table className="data compact-table">
            <thead>
              <tr>
                <th>Investment category</th>
                <th>Allocation share (%)</th>
                <th>Indicative amount</th>
              </tr>
            </thead>
            <tbody>
              {allocations.map((item, index) => (
                <tr key={item.name}>
                  <td>{item.name}</td>
                  <td>
                    <NumberInput
                      min={0}
                      step={0.1}
                      maxDecimals={1}
                      placeholder="0"
                      ariaLabel={`${item.name} allocation percentage`}
                      value={project.distribution?.[index] ?? Number(item.percent.toFixed(1))}
                      onChange={(value) => onUpdateDistribution(index, value)}
                    />
                  </td>
                  <td className="amount-cell">{formatMoney(item.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <SummaryStrip
        items={[
          { label: 'Total project cost', value: formatCompact(calc.cost.total) },
          { label: 'Available capital', value: formatCompact(calc.capital) },
          { label: 'Funding gap', value: formatCompact(calc.gap) },
          { label: 'Distribution sum', value: '100%' },
        ]}
      />
    </>
  );
}
