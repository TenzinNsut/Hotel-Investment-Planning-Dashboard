import { COST_CATALOG, COST_GROUP_LABELS, QUALITY_BANDS } from '../data/constants';
import { formatCompact, formatMoney, formatNumber, nonNegative } from '../lib/format';
import type { CalculatedProject, CostGroupKey, CostItem, Project, QualityBand } from '../types/project';
import { CurrencyInput } from '../components/ui/CurrencyInput';
import { Field } from '../components/ui/Field';
import { Notice } from '../components/ui/Notice';
import { NumberInput } from '../components/ui/NumberInput';
import { Panel } from '../components/ui/Panel';
import { SummaryStrip } from '../components/ui/SummaryStrip';
import { ToggleGroup } from '../components/ui/ToggleGroup';

interface CostStepProps {
  project: Project;
  calc: CalculatedProject;
  onUpdateCostField: <K extends keyof Project['cost']>(
    key: K,
    value: Project['cost'][K]
  ) => void;
  onUpdateCostItem: (index: number, patch: Partial<CostItem>) => void;
  onAddCostItem: () => void;
  onDeleteCostItem: (index: number) => void;
  onToggleChecklist: (index: number, checked: boolean) => void;
  onAddChecklistItem: () => void;
}

export function CostStep({
  project,
  calc,
  onUpdateCostField,
  onUpdateCostItem,
  onAddCostItem,
  onDeleteCostItem,
  onToggleChecklist,
  onAddChecklistItem,
}: CostStepProps) {
  const { cost } = project;
  const costCalc = calc.cost;
  const base = nonNegative(project.spaces.totalArea) * nonNegative(cost.blendedRate);

  const nonZeroGroups = (Object.entries(costCalc.groups) as Array<[CostGroupKey, number]>).filter(
    ([, amount]) => amount > 0
  );

  return (
    <>
      <Panel
        title="Choose an estimation approach"
        description="Select one method. The active method alone contributes to the total, so costs are not counted twice."
      >
        <ToggleGroup
          ariaLabel="Cost estimation method"
          value={cost.mode}
          onChange={(mode) => onUpdateCostField('mode', mode)}
          options={[
            { value: 'itemised', label: 'Itemised plan' },
            { value: 'area', label: 'Built-up area × rate' },
          ]}
        />

        {cost.mode === 'area' ? (
          <div className="cost-mode-body">
            <div className="form-grid three">
              <Field label="Construction quality" htmlFor="cost-quality">
                <select
                  id="cost-quality"
                  value={cost.quality ?? 'Standard'}
                  onChange={(event) => onUpdateCostField('quality', event.target.value as QualityBand)}
                >
                  {QUALITY_BANDS.map((band) => (
                    <option key={band} value={band}>
                      {band}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Blended construction rate (₹ / sq.ft)"
                htmlFor="cost-blendedRate"
                help="Editable rate for the selected quality band."
              >
                <CurrencyInput
                  id="cost-blendedRate"
                  value={cost.blendedRate}
                  onChange={(value) => onUpdateCostField('blendedRate', value)}
                />
              </Field>

              <Field label="Services allowance (% of base)" htmlFor="cost-serviceAllowance">
                <NumberInput
                  id="cost-serviceAllowance"
                  min={0}
                  step="any"
                  placeholder="0"
                  value={cost.serviceAllowance ?? 0}
                  onChange={(value) => onUpdateCostField('serviceAllowance', value)}
                />
              </Field>

              <Field label="Interiors and FF&E allowance (% of base)" htmlFor="cost-interiorAllowance">
                <NumberInput
                  id="cost-interiorAllowance"
                  min={0}
                  step="any"
                  placeholder="0"
                  value={cost.interiorAllowance ?? 0}
                  onChange={(value) => onUpdateCostField('interiorAllowance', value)}
                />
              </Field>

              <Field label="External works allowance (% of base)" htmlFor="cost-externalAllowance">
                <NumberInput
                  id="cost-externalAllowance"
                  min={0}
                  step="any"
                  placeholder="0"
                  value={cost.externalAllowance ?? 0}
                  onChange={(value) => onUpdateCostField('externalAllowance', value)}
                />
              </Field>

              <Field label="Professional fees (% of base)" htmlFor="cost-professionalFeePct">
                <NumberInput
                  id="cost-professionalFeePct"
                  min={0}
                  step={0.5}
                  placeholder="0"
                  value={cost.professionalFeePct ?? 8}
                  onChange={(value) => onUpdateCostField('professionalFeePct', value)}
                />
              </Field>

              <Field label="Land acquisition (₹)" htmlFor="cost-landAllowance">
                <CurrencyInput
                  id="cost-landAllowance"
                  value={cost.landAllowance}
                  onChange={(value) => onUpdateCostField('landAllowance', value)}
                />
              </Field>

              <Field label="Other development expenditure (₹)" htmlFor="cost-otherAllowance">
                <CurrencyInput
                  id="cost-otherAllowance"
                  value={cost.otherAllowance}
                  onChange={(value) => onUpdateCostField('otherAllowance', value)}
                />
              </Field>
            </div>

            <Notice>
              <b>Rate note:</b> Quality-band rates are illustrative starting points only. Select a
              band, then edit the rate to match the actual specification and a current local
              estimate. No tier is a market benchmark.
              <br />
              <b>How this estimate is built:</b> {formatNumber(project.spaces.totalArea)} sq.ft ×{' '}
              {formatMoney(cost.blendedRate)} = {formatMoney(base)} base construction. Services:{' '}
              {cost.serviceAllowance ?? 0}% × base = {formatMoney(costCalc.services)}. Interiors and
              FF&amp;E: {cost.interiorAllowance ?? 0}% × base = {formatMoney(costCalc.interior)}.
              External works: {cost.externalAllowance ?? 0}% × base ={' '}
              {formatMoney(costCalc.siteDevelopment)}. Professional fees:{' '}
              {cost.professionalFeePct ?? 8}% × base = {formatMoney(costCalc.professional)}. Land
              acquisition: {formatMoney(costCalc.groups.land)}. Other allowance:{' '}
              {formatMoney(cost.otherAllowance)}. These are planning allowances, not measured
              estimates.
            </Notice>
            <p className="panel-desc">
              The itemised schedule is kept for reference but excluded while area mode is active.
            </p>
          </div>
        ) : (
          <div className="cost-mode-body">
            <h3>Editable cost plan</h3>
            <p className="panel-desc">
              Each row is quantity × rate. Choose a category to see where it rolls up in the
              summary.
            </p>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Cost category</th>
                    <th>Description</th>
                    <th>Quantity</th>
                    <th>Unit</th>
                    <th>Rate (₹)</th>
                    <th>Amount</th>
                    <th>Notes</th>
                    <th aria-label="Remove" />
                  </tr>
                </thead>
                <tbody>
                  {cost.items.map((row, index) => (
                    <tr key={row.id ?? `cost-${index}`}>
                      <td>
                        <select
                          aria-label="Cost category"
                          value={row.category}
                          onChange={(event) =>
                            onUpdateCostItem(index, { category: event.target.value })
                          }
                        >
                          {COST_CATALOG.map(([key, label]) => (
                            <option key={key} value={key}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="text"
                          aria-label="Description"
                          value={row.description}
                          onChange={(event) =>
                            onUpdateCostItem(index, { description: event.target.value })
                          }
                        />
                      </td>
                      <td>
                        <NumberInput
                          min={0}
                          step="any"
                          ariaLabel="Quantity"
                          value={row.quantity}
                          onChange={(quantity) => onUpdateCostItem(index, { quantity })}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          aria-label="Unit"
                          value={row.unit}
                          onChange={(event) => onUpdateCostItem(index, { unit: event.target.value })}
                        />
                      </td>
                      <td>
                        <CurrencyInput
                          ariaLabel="Rate in INR"
                          value={row.rate}
                          onChange={(rate) => onUpdateCostItem(index, { rate })}
                        />
                      </td>
                      <td className="amount-cell">
                        {formatMoney(nonNegative(row.quantity) * nonNegative(row.rate))}
                      </td>
                      <td>
                        <input
                          type="text"
                          aria-label="Notes"
                          value={row.notes ?? ''}
                          onChange={(event) => onUpdateCostItem(index, { notes: event.target.value })}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label="Delete cost row"
                          onClick={() => onDeleteCostItem(index)}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="button" className="add-row" onClick={onAddCostItem}>
              ＋ Add cost item
            </button>
          </div>
        )}
      </Panel>

      <SummaryStrip
        items={[
          { label: 'Core construction', value: formatCompact(costCalc.coreConstruction) },
          { label: 'Land acquisition', value: formatCompact(costCalc.groups.land) },
          { label: 'External / site works', value: formatCompact(costCalc.siteDevelopment) },
          { label: 'Services / MEP', value: formatCompact(costCalc.services) },
          { label: 'Interior & FF&E', value: formatCompact(costCalc.interior) },
          { label: 'Professional fees', value: formatCompact(costCalc.professional) },
          { label: 'Contingency', value: formatCompact(costCalc.contingency) },
          { label: 'Total development cost', value: formatCompact(costCalc.total) },
        ]}
      />

      <Panel
        title="Cost summary by category"
        description="Each subtotal comes from the active method. Area mode uses the blended base and listed allowances; itemised mode adds the cost schedule."
      >
        {nonZeroGroups.length === 0 ? (
          <p className="empty">No costs entered yet. Add line items or switch to area mode.</p>
        ) : (
          <div className="table-wrap">
            <table className="data compact-table">
              <thead>
                <tr>
                  <th>Cost category</th>
                  <th>Amount (INR)</th>
                  <th>Included in total</th>
                </tr>
              </thead>
              <tbody>
                {nonZeroGroups.map(([key, amount]) => (
                  <tr key={key}>
                    <td>{COST_GROUP_LABELS[key]}</td>
                    <td className="amount-cell">{formatMoney(amount)}</td>
                    <td>Yes</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel
        title="Himalayan site considerations"
        description="Mark relevant conditions for discussion. They do not automatically change the cost estimate; add a cost-plan row if an allowance is needed."
      >
        <div className="check-grid">
          {project.checklist.map((item, index) => (
            <label key={item.id ?? `check-${index}`} className="check">
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(event) => onToggleChecklist(index, event.target.checked)}
              />
              <span>{item.name}</span>
            </label>
          ))}
        </div>
        <button type="button" className="add-row" onClick={onAddChecklistItem}>
          ＋ Add site consideration
        </button>
      </Panel>
    </>
  );
}
