import { CHART_PALETTE, DISCLAIMER, SCENARIO_KEYS } from '../data/constants';
import { exportProjectCsv, exportProjectJson } from '../lib/export';
import { formatCompact, formatMoney, formatNumber } from '../lib/format';
import type { CalculatedProject, Project } from '../types/project';
import { BarChart } from '../components/charts/BarChart';
import { DonutChart } from '../components/charts/DonutChart';
import { Field } from '../components/ui/Field';
import { Notice } from '../components/ui/Notice';
import { Panel } from '../components/ui/Panel';
import { SummaryStrip } from '../components/ui/SummaryStrip';

interface DashboardStepProps {
  project: Project;
  calc: CalculatedProject;
  onUpdateObservations: (text: string) => void;
}

export function DashboardStep({ project, calc, onUpdateObservations }: DashboardStepProps) {
  const { operating: op } = calc;

  const kpis: Array<[string, string]> = [
    ['Total project investment', formatCompact(calc.cost.total)],
    ['Available investment', formatCompact(calc.capital)],
    ['Funding gap', formatCompact(calc.gap)],
    ['Construction cost', formatCompact(calc.cost.coreConstruction)],
    ['Annual revenue', formatCompact(op.revenue)],
    ['Indicative EBITDA', formatCompact(op.ebitda)],
    ['EBITDA margin', `${formatNumber(op.margin)}%`],
    ['Indicative ROI (annual EBITDA / project cost)', `${formatNumber(calc.metrics.roi)}%`],
    ['Simple payback', op.payback ? `${formatNumber(op.payback)} years` : '—'],
  ];

  return (
    <>
      <Notice>
        {project.sample && (
          <>
            <b>Sample data:</b> This preview uses illustrative assumptions. Edit each value to
            create a project-specific plan.{' '}
          </>
        )}
        Simple payback is total project investment divided by annual EBITDA. It is a simplified
        screening measure, not a full investment-return calculation. Indicative ROI is annual
        EBITDA divided by total project cost; it is a screening yield, not a full investment-return
        calculation. No IRR or NPV is presented.
      </Notice>

      <div className="toolbar">
        <span className="eyebrow">PROJECT RECORD</span>
        <div className="toolbar-actions">
          <button
            type="button"
            className="button quiet"
            onClick={() => exportProjectCsv(project, calc)}
          >
            Export detailed CSV
          </button>
          <button type="button" className="button quiet" onClick={() => exportProjectJson(project)}>
            Download project JSON
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        {kpis.map(([label, value]) => (
          <div key={label} className="kpi">
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="visual-grid">
        <div className="visual">
          <h3>Investment distribution</h3>
          <p>
            Each donut color matches a cost category below. Values add to the total project cost.
          </p>
          <DonutChart items={calc.allocations} total={calc.cost.total} />
          <div className="legend">
            {calc.allocations.map((item, index) => (
              <div key={item.name} className="legend-row">
                <i style={{ background: CHART_PALETTE[index % CHART_PALETTE.length] }} />
                <span>{item.name}</span>
                <span className="legend-val">
                  {formatCompact(item.value)} · {formatNumber(item.percent)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="visual">
          <h3>Annual revenue and operating costs</h3>
          <p>Expected scenario · each bar is an annual INR amount.</p>
          <BarChart
            height={220}
            ariaLabel="Annual revenue and operating costs chart"
            labels={['Expected case']}
            series={[
              { name: 'Revenue', values: [op.revenue], color: '#b76b50' },
              { name: 'Operating expenses', values: [op.expenses], color: '#c5a06d' },
              { name: 'EBITDA', values: [op.ebitda], color: '#365a48' },
            ]}
          />
          <div className="legend">
            <div className="legend-row">
              <i style={{ background: '#b76b50' }} />
              <span>Revenue</span>
            </div>
            <div className="legend-row">
              <i style={{ background: '#c5a06d' }} />
              <span>Operating expenses</span>
            </div>
            <div className="legend-row">
              <i style={{ background: '#365a48' }} />
              <span>EBITDA</span>
            </div>
          </div>
        </div>

        <div className="visual">
          <h3>Scenario comparison</h3>
          <p>For each scenario, compare annual revenue with EBITDA. Values are labelled above the bars.</p>
          <BarChart
            height={220}
            ariaLabel="Scenario comparison chart"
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
          <div className="legend">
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

        <div className="visual">
          <h3>Phase investment requirement</h3>
          <p>Each bar is the INR investment assigned to the phase named below it.</p>
          <BarChart
            height={220}
            ariaLabel="Phase investment requirement chart"
            emptyMessage="Add phases in Step 07 to compare staged investment."
            labels={project.phases.map((phase) => phase.name.replace(/ ·.*/, ''))}
            series={[
              {
                name: 'Phase investment',
                values: project.phases.map((phase) => (calc.cost.total * phase.allocation) / 100),
                color: '#365a48',
              },
            ]}
          />
        </div>
      </div>

      <Panel title="Investment indicators">
        <SummaryStrip
          items={[
            { label: 'Project cost per guest room', value: formatCompact(calc.metrics.costPerRoom) },
            { label: 'Construction cost per sq.ft.', value: formatMoney(calc.metrics.costPerSqft) },
            { label: 'Revenue per available room (RevPAR)', value: formatMoney(op.revpar) },
            { label: 'Indicative ROI', value: `${formatNumber(calc.metrics.roi)}%` },
            { label: 'Annual operating expenditure', value: formatCompact(op.expenses) },
          ]}
        />
      </Panel>

      <Panel
        title="Assumptions & observations"
        description="Notes entered here appear in Section 11 of the prepared report."
      >
        <Field label="Planner notes" htmlFor="dashboard-observations">
          <textarea
            id="dashboard-observations"
            value={project.observations}
            placeholder="Record key assumptions, site risks or open questions for review..."
            onChange={(event) => onUpdateObservations(event.target.value)}
          />
        </Field>
      </Panel>

      <Notice>{DISCLAIMER}</Notice>
    </>
  );
}
