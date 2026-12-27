import { formatCompact, formatMoney, formatNumber, safeDiv } from '../lib/format';
import type { CalculatedProject, ExpenseBasis, ExpenseItem, Project, ScenarioInputs, ScenarioKey } from '../types/project';
import { CurrencyInput } from '../components/ui/CurrencyInput';
import { Field } from '../components/ui/Field';
import { Notice } from '../components/ui/Notice';
import { NumberInput } from '../components/ui/NumberInput';
import { Panel } from '../components/ui/Panel';
import { SummaryStrip } from '../components/ui/SummaryStrip';
import { ToggleGroup } from '../components/ui/ToggleGroup';

interface RevenueStepProps {
  project: Project;
  calc: CalculatedProject;
  onUpdateRevenueField: <K extends keyof Project['revenue']>(
    key: K,
    value: Project['revenue'][K]
  ) => void;
  onUpdateScenario: (scenarioKey: ScenarioKey, patch: Partial<ScenarioInputs>) => void;
  onUpdateExpenseField: <K extends keyof Project['expenses']>(
    key: K,
    value: Project['expenses'][K]
  ) => void;
  onUpdateExpenseItem: (index: number, patch: Partial<ExpenseItem>) => void;
  onAddExpenseItem: () => void;
  onDeleteExpenseItem: (index: number) => void;
}

export function RevenueStep({
  project,
  calc,
  onUpdateRevenueField,
  onUpdateScenario,
  onUpdateExpenseField,
  onUpdateExpenseItem,
  onAddExpenseItem,
  onDeleteExpenseItem,
}: RevenueStepProps) {
  const { revenue, expenses, scenarios } = project;
  const op = calc.operating;
  const expenseMode = expenses.mode ?? 'detailed';

  return (
    <>
      <Panel
        title="Expected operating assumptions"
        description="Indicative projections only. Validate rates, occupancy, seasonality and ancillary revenue against local market research."
      >
        <div className="form-grid three">
          <Field label="Operational rooms" htmlFor="rev-rooms">
            <NumberInput
              id="rev-rooms"
              min={0}
              step={1}
              value={revenue.rooms}
              onChange={(value) => onUpdateRevenueField('rooms', value)}
            />
          </Field>

          <Field
            label="Average Daily Rate · ADR (₹)"
            htmlFor="rev-adr"
            tip="Average room charge for one occupied room night."
          >
            <CurrencyInput
              id="rev-adr"
              value={scenarios.expected.adr}
              onChange={(adr) => onUpdateScenario('expected', { adr })}
            />
          </Field>

          <Field
            label="Expected occupancy (%)"
            htmlFor="rev-occupancy"
            tip="Occupied room nights divided by available room nights."
          >
            <NumberInput
              id="rev-occupancy"
              min={0}
              max={100}
              step="any"
              value={scenarios.expected.occupancy}
              onChange={(occupancy) => onUpdateScenario('expected', { occupancy })}
            />
          </Field>

          <Field label="Operating days per year" htmlFor="rev-days">
            <NumberInput
              id="rev-days"
              min={0}
              max={366}
              step={1}
              value={revenue.days}
              onChange={(value) => onUpdateRevenueField('days', value)}
            />
          </Field>

          <Field
            label="Other revenue (% of room revenue)"
            htmlFor="rev-otherPct"
            tip="Ancillary revenue such as food, activities or spa, entered as a share of room revenue."
          >
            <NumberInput
              id="rev-otherPct"
              min={0}
              step="any"
              value={revenue.otherPct}
              onChange={(value) => onUpdateRevenueField('otherPct', value)}
            />
          </Field>

          <Field
            label="Average revenue per operational room"
            htmlFor="rev-per-room"
            tip="Annual total revenue divided by operational rooms."
          >
            <input
              id="rev-per-room"
              readOnly
              value={`${formatMoney(safeDiv(op.revenue, revenue.rooms))} / year`}
            />
          </Field>
        </div>
      </Panel>

      <SummaryStrip
        items={[
          {
            label: 'Available room nights',
            value: formatNumber(op.available),
            title: 'Operational rooms × operating days.',
          },
          {
            label: 'Occupied room nights',
            value: formatNumber(op.occupied),
            title: 'Available room nights × occupancy.',
          },
          {
            label: 'Annual room revenue',
            value: formatCompact(op.roomRevenue),
            title: 'Occupied room nights × average daily rate.',
          },
          {
            label: 'Annual ancillary revenue',
            value: formatCompact(op.ancillary),
            title: 'Other revenue percentage × room revenue.',
          },
          {
            label: 'Total annual revenue',
            value: formatCompact(op.revenue),
            title: 'Room revenue + ancillary revenue.',
          },
          {
            label: 'RevPAR',
            value: formatMoney(op.revpar),
            title: 'Revenue per available room night: annual room revenue divided by available room nights.',
          },
          {
            label: 'Monthly revenue estimate',
            value: formatCompact(op.monthly),
            title: 'Annual total revenue ÷ 12.',
          },
        ]}
      />

      <Panel
        title="Annual operating expenses"
        description="Choose detailed expense assumptions or estimate the total using one expense percentage. Loan principal, income tax and depreciation are excluded."
      >
        <ToggleGroup
          ariaLabel="Operating expense method"
          value={expenseMode}
          onChange={(mode) => onUpdateExpenseField('mode', mode)}
          options={[
            { value: 'detailed', label: 'Detailed expenses' },
            { value: 'overall', label: 'Overall expense percentage' },
          ]}
        />

        {expenseMode === 'overall' ? (
          <div className="cost-mode-body">
            <div className="form-grid">
              <Field
                label="Total operating expenses (% of total annual revenue)"
                htmlFor="exp-overallPct"
                help={`At this assumption, annual expenses are ${formatMoney(op.expenses)}. The selected scenario expense multiplier also applies.`}
              >
                <NumberInput
                  id="exp-overallPct"
                  min={0}
                  step="any"
                  placeholder="0"
                  value={expenses.overallPct ?? 40}
                  onChange={(value) => onUpdateExpenseField('overallPct', value)}
                />
              </Field>
              <Field label="Calculated annual operating expenses" htmlFor="exp-overallCalculated">
                <input id="exp-overallCalculated" readOnly value={formatMoney(op.expenses)} />
              </Field>
            </div>
            <Notice>
              This single percentage is a broad screening assumption. Use the detailed method when
              individual operating costs are known.
            </Notice>
          </div>
        ) : (
          <div className="cost-mode-body">
            <div className="table-wrap">
              <table className="data compact-table">
                <thead>
                  <tr>
                    <th>Expense</th>
                    <th>Basis</th>
                    <th>Input</th>
                    <th>Estimated annual amount</th>
                    <th aria-label="Remove" />
                  </tr>
                </thead>
                <tbody>
                  {expenses.items.map((item, index) => (
                    <tr key={item.id ?? `exp-${index}`}>
                      <td>
                        <input
                          type="text"
                          aria-label="Expense name"
                          value={item.name}
                          onChange={(event) =>
                            onUpdateExpenseItem(index, { name: event.target.value })
                          }
                        />
                      </td>
                      <td>
                        <select
                          aria-label="Expense basis"
                          value={item.type}
                          onChange={(event) =>
                            onUpdateExpenseItem(index, { type: event.target.value as ExpenseBasis })
                          }
                        >
                          <option value="fixed">Fixed annual</option>
                          <option value="percent">% of revenue</option>
                        </select>
                      </td>
                      <td>
                        {item.type === 'fixed' ? (
                          <CurrencyInput
                            ariaLabel={`${item.name} annual INR amount`}
                            value={item.value}
                            onChange={(value) => onUpdateExpenseItem(index, { value })}
                          />
                        ) : (
                          <NumberInput
                            min={0}
                            step="any"
                            placeholder="0"
                            ariaLabel={`${item.name} percent of revenue`}
                            value={item.value}
                            onChange={(value) => onUpdateExpenseItem(index, { value })}
                          />
                        )}
                      </td>
                      <td className="amount-cell">
                        {formatMoney(op.detail[index]?.amount ?? 0)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Delete ${item.name || 'expense'}`}
                          onClick={() => onDeleteExpenseItem(index)}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="button" className="add-row" onClick={onAddExpenseItem}>
              ＋ Add operating expense
            </button>
          </div>
        )}

        <SummaryStrip
          items={[
            { label: 'Total operating expenditure', value: formatCompact(op.expenses) },
            {
              label: 'Indicative EBITDA',
              value: formatCompact(op.ebitda),
              title: 'Revenue less operating expenditure, before interest, tax, depreciation and amortization.',
            },
            {
              label: 'EBITDA margin',
              value: `${formatNumber(op.margin)}%`,
              title: 'Indicative EBITDA divided by total annual revenue.',
            },
          ]}
        />
      </Panel>
    </>
  );
}
