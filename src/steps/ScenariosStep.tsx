import { SCENARIO_KEYS } from '../data/constants';
import { formatCompact, formatNumber } from '../lib/format';
import type { CalculatedProject, Project, ScenarioInputs, ScenarioKey } from '../types/project';
import { BarChart } from '../components/charts/BarChart';
import { CurrencyInput } from '../components/ui/CurrencyInput';
import { Notice } from '../components/ui/Notice';
import { NumberInput } from '../components/ui/NumberInput';
import { Panel } from '../components/ui/Panel';

interface ScenariosStepProps {
  project: Project;
  calc: CalculatedProject;
  onUpdateScenario: (scenarioKey: ScenarioKey, patch: Partial<ScenarioInputs>) => void;
}

export function ScenariosStep({ project, calc, onUpdateScenario }: ScenariosStepProps) {
  return (
    <>
      <Panel
        title="Editable operating scenarios"
        description="Conservative, expected and optimistic cases use separate room rates, occupancy and operating expense assumptions. ADR means average daily room rate."
      >
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Scenario</th>
                <th>Rooms</th>
                <th>ADR (₹)</th>
                <th>Occupancy (%)</th>
                <th>Expense multiplier</th>
                <th>Revenue</th>
                <th>EBITDA</th>
                <th>Margin</th>
                <th>Payback</th>
              </tr>
            </thead>
            <tbody>
              {SCENARIO_KEYS.map((key) => {
                const input = project.scenarios[key];
                const output = calc.scenarios[key];
                const label = key[0].toUpperCase() + key.slice(1);
                return (
                  <tr key={key}>
                    <td className="row-label">{label}</td>
                    <td>
                      <NumberInput
                        min={0}
                        step={1}
                        placeholder="0"
                        ariaLabel={`${label} rooms`}
                        value={input.rooms ?? project.revenue.rooms}
                        onChange={(rooms) => onUpdateScenario(key, { rooms })}
                      />
                    </td>
                    <td>
                      <CurrencyInput
                        ariaLabel={`${label} ADR`}
                        value={input.adr}
                        onChange={(adr) => onUpdateScenario(key, { adr })}
                      />
                    </td>
                    <td>
                      <NumberInput
                        min={0}
                        max={100}
                        step="any"
                        placeholder="0"
                        ariaLabel={`${label} occupancy percent`}
                        value={input.occupancy}
                        onChange={(occupancy) => onUpdateScenario(key, { occupancy })}
                      />
                    </td>
                    <td>
                      <NumberInput
                        min={0}
                        step={0.01}
                        placeholder="1"
                        ariaLabel={`${label} expense multiplier`}
                        value={input.expenseMultiplier ?? 1}
                        onChange={(expenseMultiplier) =>
                          onUpdateScenario(key, { expenseMultiplier })
                        }
                      />
                    </td>
                    <td className="amount-cell">{formatCompact(output.revenue)}</td>
                    <td className="amount-cell">{formatCompact(output.ebitda)}</td>
                    <td className="amount-cell">{formatNumber(output.margin)}%</td>
                    <td className="amount-cell">
                      {output.payback ? `${formatNumber(output.payback)} yrs` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="visual">
        <h3>Annual scenario comparison</h3>
        <p>Projected total revenue and EBITDA.</p>
        <BarChart
          height={200}
          ariaLabel="Annual scenario comparison chart"
          labels={['Conservative', 'Expected', 'Optimistic']}
          series={[
            {
              name: 'Revenue',
              values: SCENARIO_KEYS.map((key) => calc.scenarios[key].revenue),
              color: '#b76b50',
            },
            {
              name: 'EBITDA',
              values: SCENARIO_KEYS.map((key) => calc.scenarios[key].ebitda),
              color: '#365a48',
            },
          ]}
        />
        <div className="legend legend-inline">
          <div className="legend-row">
            <i style={{ background: '#b76b50' }} />
            <span>Revenue</span>
          </div>
          <div className="legend-row">
            <i style={{ background: '#365a48' }} />
            <span>EBITDA</span>
          </div>
        </div>
      </div>

      <Notice>
        Operating results are not guaranteed. A scenario comparison is a screening tool and should
        be supported by local hospitality-market research.
      </Notice>
    </>
  );
}
