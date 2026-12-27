import { CHART_PALETTE, DISCLAIMER, SCENARIO_KEYS } from '../../data/constants';
import { formatCompact, formatMoney, formatNumber } from '../../lib/format';
import type { CalculatedProject, Project } from '../../types/project';
import { BarChart } from '../charts/BarChart';
import { DonutChart } from '../charts/DonutChart';

interface ReportViewProps {
  project: Project;
  calc: CalculatedProject;
  onBack: () => void;
}

export function ReportView({ project, calc, onBack }: ReportViewProps) {
  const { profile } = project;
  const today = new Date().toLocaleDateString('en-IN');

  const costRows =
    project.cost.mode === 'area'
      ? (
          [
            [
              'Base construction',
              `${formatNumber(calc.spaces.total)} sq.ft`,
              `Blended rate ${formatMoney(project.cost.blendedRate)} / sq.ft`,
              calc.cost.groups.core,
              '',
            ],
            [
              'Services / MEP',
              `${formatNumber(project.cost.serviceAllowance)}% of base`,
              'Allowance',
              calc.cost.groups.services,
              '',
            ],
            [
              'Interiors and FF&E',
              `${formatNumber(project.cost.interiorAllowance)}% of base`,
              'Allowance',
              calc.cost.groups.interior,
              '',
            ],
            [
              'External works / site development',
              `${formatNumber(project.cost.externalAllowance)}% of base`,
              'Allowance',
              calc.cost.groups.site,
              '',
            ],
            [
              'Professional fees',
              `${formatNumber(project.cost.professionalFeePct)}% of base`,
              'Allowance',
              calc.cost.groups.fees,
              '',
            ],
            [
              'Other development expenditure',
              'User entered amount',
              'Allowance',
              calc.cost.groups.other,
              '',
            ],
          ] as Array<[string, string, string, number, string]>
        ).filter((row) => row[3] > 0)
      : calc.cost.rows.map(
          (row) =>
            [
              row.description,
              `${row.quantity} ${row.unit}`,
              formatMoney(row.rate),
              row.amount,
              row.notes ?? '',
            ] as [string, string, string, number, string]
        );

  const selectedConsiderations = project.checklist
    .filter((item) => item.checked)
    .map((item) => item.name);

  const totalPhaseAllocation = project.phases.reduce(
    (sum, phase) => sum + (Number(phase.allocation) || 0),
    0
  );
  const totalPhaseRooms = project.phases.reduce(
    (sum, phase) => sum + (Number(phase.rooms) || 0),
    0
  );
  const totalPhaseInvestment = project.phases.reduce(
    (sum, phase) => sum + (calc.cost.total * (Number(phase.allocation) || 0)) / 100,
    0
  );

  const expectedMultiplier = project.scenarios.expected.expenseMultiplier ?? 1;
  const roomSummary =
    project.spaces.rooms && project.spaces.rooms !== project.revenue.rooms
      ? `${formatNumber(project.revenue.rooms)} operational (${formatNumber(project.spaces.rooms)} proposed)`
      : formatNumber(project.revenue.rooms);

  return (
    <div className="report-shell">
      <div className="report-toolbar no-print">
        <button type="button" className="button quiet" onClick={onBack}>
          ← Back to planner
        </button>
        <div className="report-toolbar-actions">
          <button type="button" className="button dark" onClick={() => window.print()}>
            Print / Save PDF
          </button>
        </div>
      </div>

      <article className="report-document">
        <section className="report-cover">
          <div>
            <div className="report-brand">
              <img className="report-logo" src="/ddl-logo.jpg" alt="DdL logo" />
              <span>DORJE DESIGN LAB</span>
            </div>
            <div className="report-eyebrow">HOSPITALITY · DEVELOPMENT · INVESTMENT</div>
            <h1>
              Development &amp;
              <br />
              Investment Planning
            </h1>
            <p className="report-project-name">{profile.projectName || 'Untitled project'}</p>
            <p className="report-subtitle">
              {profile.location ? `${profile.location} · ` : ''}Prepared {today}
            </p>
          </div>
          <div>
            <div className="report-callout">Preliminary planning document · Currency: INR</div>
            <p className="report-muted">
              A considered starting point for early-stage architectural and investment discussions.
            </p>
          </div>
        </section>

        <section className="report-section page-break">
          <h2>Executive summary</h2>
          <div className="report-grid">
            {[
              ['Total project investment', formatMoney(calc.cost.total)],
              ['Available investment', formatMoney(calc.capital)],
              ['Funding gap', formatMoney(calc.gap)],
              ['Indicative annual EBITDA', formatMoney(calc.operating.ebitda)],
              ['Annual revenue', formatMoney(calc.operating.revenue)],
              ['Indicative ROI (EBITDA / project cost)', `${formatNumber(calc.metrics.roi)}%`],
              [
                'Simple payback',
                calc.operating.payback ? `${formatNumber(calc.operating.payback)} years` : 'Not available',
              ],
            ].map(([label, value]) => (
              <div key={label} className="report-metric">
                <span>{label}</span>
                <b>{value}</b>
              </div>
            ))}
          </div>

          <h2>1 · Project overview</h2>
          <div className="report-table-wrap">
            <table className="report-table report-table-kv">
              <tbody>
                {[
                  ['Project', profile.projectName || '—'],
                  ['Client', profile.clientName || '—'],
                  ['Location', profile.location || '—'],
                  ['Category', profile.category || '—'],
                  ['Land ownership', profile.ownership || '—'],
                  ['Timeline', profile.timeline ? `${profile.timeline} months` : '—'],
                  ['Funding arrangement', profile.funding || '—'],
                  ['Site area', `${formatNumber(profile.siteArea)} sq.m`],
                  ['Built-up area', `${formatNumber(calc.spaces.total)} sq.ft`],
                  ['Guest rooms', roomSummary],
                ].map(([label, value]) => (
                  <tr key={label}>
                    <th>{label}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>2 · Space programme</h2>
          <div className="report-table-wrap">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Space</th>
                  <th className="num">Area (sq.ft)</th>
                  <th className="num">Share</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(calc.spaces.areas).map(([name, area]) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td className="num">{formatNumber(area)}</td>
                    <td className="num">{formatNumber(calc.spaces.percent[name])}%</td>
                  </tr>
                ))}
                {calc.spaces.unallocated > 0 && (
                  <tr className="report-row-muted">
                    <td>Unallocated area</td>
                    <td className="num">{formatNumber(calc.spaces.unallocated)}</td>
                    <td className="num">
                      {formatNumber(
                        calc.spaces.total > 0
                          ? (calc.spaces.unallocated / calc.spaces.total) * 100
                          : 0
                      )}
                      %
                    </td>
                  </tr>
                )}
                <tr className="report-total-row">
                  <th>Total built-up area</th>
                  <th className="num">{formatNumber(calc.spaces.total)}</th>
                  <th className="num">{calc.spaces.total > 0 ? '100%' : '—'}</th>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>3 · Project cost estimate</h2>
          <p className="report-note">
            Estimation method:{' '}
            {project.cost.mode === 'area'
              ? `Area-based estimate · ${project.cost.quality ?? 'Custom'} quality band · ${formatMoney(project.cost.blendedRate)} per sq.ft`
              : 'Itemised cost plan'}
          </p>
          <div className="report-table-wrap">
            <table className="report-table report-table-stack">
              <thead>
                <tr>
                  <th>Cost category</th>
                  <th>Basis</th>
                  <th className="num">Rate / allowance</th>
                  <th className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {costRows.map(([label, basis, rate, amount, notes], index) => (
                  <tr key={`${label}-${index}`}>
                    <td data-label="Cost category">
                      <span>{label}</span>
                      {notes && <small className="report-cell-note">{notes}</small>}
                    </td>
                    <td data-label="Basis">{basis}</td>
                    <td data-label="Rate / allowance" className="num">
                      {rate}
                    </td>
                    <td data-label="Amount" className="num">
                      {formatMoney(amount)}
                    </td>
                  </tr>
                ))}
                <tr className="report-total-row">
                  <th colSpan={3}>Total project development cost</th>
                  <th className="num">{formatMoney(calc.cost.total)}</th>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>4 · Investment distribution</h2>
          {project.distribution && (
            <p className="report-note">Custom allocation shares applied; normalized to 100%.</p>
          )}
          <div className="report-visual-pair">
            <DonutChart
              items={calc.allocations}
              total={calc.cost.total}
              size={184}
              interactive={false}
            />
            <div className="report-legend">
              {calc.allocations.map((item, index) => (
                <div key={item.name} className="report-legend-row">
                  <i style={{ background: CHART_PALETTE[index % CHART_PALETTE.length] }} />
                  <span className="report-legend-label">{item.name}</span>
                  <b>
                    {formatCompact(item.value)} ({formatNumber(item.percent)}%)
                  </b>
                </div>
              ))}
            </div>
          </div>

          <h2>5 · Revenue assumptions &amp; operating expenditure</h2>
          <p className="report-note">
            {formatNumber(project.revenue.rooms)} operational rooms · ADR{' '}
            {formatMoney(project.scenarios.expected.adr)} · Occupancy{' '}
            {formatNumber(project.scenarios.expected.occupancy)}% ·{' '}
            {formatNumber(project.revenue.days)} operating days · Ancillary revenue{' '}
            {formatNumber(project.revenue.otherPct)}% of room revenue
            {expectedMultiplier !== 1
              ? ` · Expense multiplier ${formatNumber(expectedMultiplier)}×`
              : ''}
          </p>
          <div className="report-table-wrap">
            <table className="report-table report-table-stack">
              <thead>
                <tr>
                  <th>Operating item</th>
                  <th>Basis</th>
                  <th className="num">Annual amount</th>
                </tr>
              </thead>
              <tbody>
                {calc.operating.detail.map((item, index) => (
                  <tr key={item.id ?? `${item.name}-${index}`}>
                    <td data-label="Operating item">{item.name}</td>
                    <td data-label="Basis">
                      {item.type === 'percent' ? `${item.value}% of revenue` : 'Fixed'}
                    </td>
                    <td data-label="Annual amount" className="num">
                      {formatMoney(item.amount)}
                    </td>
                  </tr>
                ))}
                <tr className="report-total-row">
                  <th colSpan={2}>Total operating expenditure</th>
                  <th className="num">{formatMoney(calc.operating.expenses)}</th>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>6 · Financial indicators</h2>
          <div className="report-table-wrap">
            <table className="report-table report-table-kv">
              <tbody>
                {[
                  ['Room revenue', formatMoney(calc.operating.roomRevenue)],
                  ['Ancillary revenue', formatMoney(calc.operating.ancillary)],
                  ['Total annual revenue', formatMoney(calc.operating.revenue)],
                  ['Indicative EBITDA', formatMoney(calc.operating.ebitda)],
                  ['EBITDA margin', `${formatNumber(calc.operating.margin)}%`],
                  ['Indicative ROI (annual EBITDA / project cost)', `${formatNumber(calc.metrics.roi)}%`],
                  ['RevPAR', formatMoney(calc.operating.revpar)],
                  ['Cost per guest room', formatMoney(calc.metrics.costPerRoom)],
                  ['Cost per sq.ft.', formatMoney(calc.metrics.costPerSqft)],
                  [
                    'Simple payback',
                    calc.operating.payback
                      ? `${formatNumber(calc.operating.payback)} years`
                      : 'Not available',
                  ],
                ].map(([label, value]) => (
                  <tr key={label}>
                    <th>{label}</th>
                    <td className="num">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>7 · Scenario comparison</h2>
          <div className="report-table-wrap">
            <table className="report-table report-table-stack">
              <thead>
                <tr>
                  <th>Scenario</th>
                  <th className="num">Revenue</th>
                  <th className="num">Expenses</th>
                  <th className="num">EBITDA</th>
                  <th className="num">Margin</th>
                  <th className="num">Payback</th>
                </tr>
              </thead>
              <tbody>
                {SCENARIO_KEYS.map((key) => {
                  const input = project.scenarios[key];
                  const s = calc.scenarios[key];
                  const mult = input.expenseMultiplier ?? 1;
                  return (
                    <tr key={key}>
                      <td data-label="Scenario" className="report-scenario-cell">
                        <strong className="capitalize">{key}</strong>
                        <small className="report-cell-note">
                          {formatNumber(s.rooms)} rooms · {formatMoney(s.adr)} ADR ·{' '}
                          {formatNumber(input.occupancy)}% occ. · {formatNumber(mult)}× exp.
                        </small>
                      </td>
                      <td data-label="Revenue" className="num">
                        {formatMoney(s.revenue)}
                      </td>
                      <td data-label="Expenses" className="num">
                        {formatMoney(s.expenses)}
                      </td>
                      <td data-label="EBITDA" className="num">
                        {formatMoney(s.ebitda)}
                      </td>
                      <td data-label="Margin" className="num">
                        {formatNumber(s.margin)}%
                      </td>
                      <td data-label="Payback" className="num">
                        {s.payback ? `${formatNumber(s.payback)} yrs` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="report-chart-box">
            <BarChart
              height={185}
              interactive={false}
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
            <div className="report-inline-legend">
              <span>
                <i style={{ background: '#b76b50' }} /> Revenue
              </span>
              <span>
                <i style={{ background: '#365a48' }} /> EBITDA
              </span>
            </div>
          </div>

          <h2>8 · Phased development strategy</h2>
          {project.phases.length === 0 ? (
            <p className="report-muted">No development phases defined.</p>
          ) : (
            <div className="report-table-wrap">
              <table className="report-table report-table-stack">
                <thead>
                  <tr>
                    <th>Phase</th>
                    <th>Target</th>
                    <th className="num">Allocation</th>
                    <th className="num">Investment</th>
                    <th className="num">Rooms live</th>
                  </tr>
                </thead>
                <tbody>
                  {project.phases.map((phase, index) => (
                    <tr key={phase.id ?? `phase-${index}`}>
                      <td data-label="Phase">
                        <strong>{phase.name || `Phase ${index + 1}`}</strong>
                        {phase.description && (
                          <small className="report-cell-note">{phase.description}</small>
                        )}
                      </td>
                      <td data-label="Target">{phase.date || '—'}</td>
                      <td data-label="Allocation" className="num">
                        {formatNumber(phase.allocation)}%
                      </td>
                      <td data-label="Investment" className="num">
                        {formatMoney((calc.cost.total * phase.allocation) / 100)}
                      </td>
                      <td data-label="Rooms live" className="num">
                        {formatNumber(phase.rooms)} rooms
                      </td>
                    </tr>
                  ))}
                  <tr className="report-total-row">
                    <th colSpan={2}>Total phased plan</th>
                    <th className="num">{formatNumber(totalPhaseAllocation)}%</th>
                    <th className="num">{formatMoney(totalPhaseInvestment)}</th>
                    <th className="num">{formatNumber(totalPhaseRooms)} rooms</th>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          <h2>9 · Site considerations</h2>
          <p className="report-note">
            {selectedConsiderations.length > 0
              ? selectedConsiderations.join(' · ')
              : 'No site-specific considerations selected.'}
          </p>

          <h2>10 · Recommendations &amp; observations</h2>
          <p className="report-note">
            Confirm the project brief, site constraints and statutory pathway with the design team
            before fixing the development budget. Validate room rates, occupancy, seasonality and
            operating costs with local market research. Review phasing against access, utility
            capacity and viable operating scale.
          </p>

          <h2>11 · Assumptions &amp; limitations</h2>
          <p className="report-note">
            {project.observations ||
              'Estimates and projections are based on user-entered inputs. Values are indicative and should be independently verified.'}
          </p>

          <div className="report-callout">{DISCLAIMER}</div>

          <footer className="report-foot">
            DdL | Dorje Design Lab · Hospitality Development &amp; Investment Planning Report ·{' '}
            {today}
          </footer>
        </section>
      </article>
    </div>
  );
}
