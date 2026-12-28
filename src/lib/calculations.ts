import { COST_CATEGORY_GROUP_MAP, FAR, SCENARIO_KEYS, SQM_TO_SQFT } from '../data/constants';
import type {
  AllocationItem,
  CalculatedProject,
  CostGroupKey,
  CostSummary,
  ExpenseDetail,
  OperatingSummary,
  Project,
  ScenarioInputs,
  ScenarioKey,
  SpaceSummary,
} from '../types/project';
import { nonNegative, safeDiv } from './format';

export { FAR, SQM_TO_SQFT };

/**
 * Target built-up area in sq.ft derived from site area in sq.m using 1.75 FAR.
 */
export function builtUpArea(siteAreaSqm: number | string): number {
  return nonNegative(siteAreaSqm) * FAR * SQM_TO_SQFT;
}

/**
 * Computes development cost totals and category group subtotals.
 * Only the active method ('itemised' or 'area') contributes to the total.
 */
export function calculateCosts(project: Pick<Project, 'cost' | 'spaces'>): CostSummary {
  const items = project.cost.items ?? [];
  const rows = items.map((item) => {
    const quantity = nonNegative(item.quantity);
    const rate = nonNegative(item.rate);
    return { ...item, quantity, rate, amount: quantity * rate };
  });

  const groups: Record<CostGroupKey, number> = {
    core: 0,
    site: 0,
    services: 0,
    interior: 0,
    fees: 0,
    preopening: 0,
    contingency: 0,
    other: 0,
    land: 0,
  };

  if (project.cost.mode === 'area') {
    const allocated = Object.values(project.spaces.areas ?? {}).reduce(
      (sum, value) => sum + nonNegative(value),
      0
    );
    const builtArea = Math.max(nonNegative(project.spaces.totalArea), allocated);
    const base = builtArea * nonNegative(project.cost.blendedRate);

    groups.core = base;
    groups.services = (base * nonNegative(project.cost.serviceAllowance)) / 100;
    groups.interior = (base * nonNegative(project.cost.interiorAllowance)) / 100;
    groups.site = (base * nonNegative(project.cost.externalAllowance)) / 100;
    groups.fees = (base * nonNegative(project.cost.professionalFeePct)) / 100;
    groups.other = nonNegative(project.cost.otherAllowance);
    groups.contingency = 0;
    groups.preopening = 0;
    groups.land = nonNegative(project.cost.landAllowance);
  } else {
    rows.forEach((row) => {
      const groupKey = COST_CATEGORY_GROUP_MAP[row.category] ?? 'other';
      groups[groupKey] += row.amount;
    });
  }

  const total = Object.values(groups).reduce((sum, value) => sum + value, 0);

  return {
    rows,
    groups,
    total,
    coreConstruction: groups.core,
    siteDevelopment: groups.site,
    services: groups.services,
    interior: groups.interior,
    professional: groups.fees,
    contingency: groups.contingency,
  };
}

/**
 * Reconciles space programme areas so total built-up area is never below allocated sum.
 */
export function calculateSpaces(project: Pick<Project, 'spaces'>): SpaceSummary {
  const spaceConfig = project.spaces;
  const areas = Object.fromEntries(
    Object.entries(spaceConfig.areas ?? {}).map(([key, value]) => [key, nonNegative(value)])
  );
  const sum = Object.values(areas).reduce((acc, value) => acc + value, 0);
  const total = Math.max(nonNegative(spaceConfig.totalArea), sum);

  return {
    areas,
    entered: sum,
    total,
    allocated: sum,
    unallocated: Math.max(0, total - sum),
    perKey: spaceConfig.rooms ? safeDiv(total, spaceConfig.rooms) : 0,
    percent: Object.fromEntries(
      Object.entries(areas).map(([key, value]) => [key, total ? safeDiv(value, total) * 100 : 0])
    ),
  };
}

/**
 * Computes annual room revenue, ancillary revenue, operating expenses, EBITDA and payback.
 */
export function calculateOperating(
  project: Pick<Project, 'cost' | 'spaces' | 'revenue' | 'scenarios' | 'expenses'>,
  scenario?: ScenarioInputs
): OperatingSummary {
  const activeScenario = scenario ?? project.scenarios.expected;
  const rooms = nonNegative(activeScenario.rooms ?? project.revenue.rooms);
  const days = nonNegative(project.revenue.days);
  const occupancy = Math.min(100, nonNegative(activeScenario.occupancy)) / 100;
  const adr = nonNegative(activeScenario.adr);
  const otherPct = nonNegative(project.revenue.otherPct) / 100;
  const multiplier = activeScenario.expenseMultiplier ?? 1;

  const available = rooms * days;
  const occupied = available * occupancy;
  const roomRevenue = occupied * adr;
  const ancillary = roomRevenue * otherPct;
  const revenue = roomRevenue + ancillary;

  let expenses = 0;
  const detail: ExpenseDetail[] = [];

  if (project.expenses.mode === 'overall') {
    const overallPct = nonNegative(project.expenses.overallPct);
    expenses = ((revenue * overallPct) / 100) * multiplier;
    detail.push({
      name: 'Overall operating expense allowance',
      type: 'percent',
      value: overallPct,
      amount: expenses,
    });
  } else {
    (project.expenses.items ?? []).forEach((item) => {
      const baseAmount =
        item.type === 'percent'
          ? (revenue * nonNegative(item.value)) / 100
          : nonNegative(item.value);
      const amount = baseAmount * multiplier;
      expenses += amount;
      detail.push({ ...item, amount });
    });
  }

  const ebitda = revenue - expenses;
  const totalCost = calculateCosts(project).total;

  return {
    rooms,
    days,
    occupancy,
    adr,
    available,
    occupied,
    roomRevenue,
    ancillary,
    revenue,
    monthly: revenue / 12,
    revpar: safeDiv(roomRevenue, available),
    expenses,
    detail,
    ebitda,
    margin: safeDiv(ebitda, revenue) * 100,
    payback: ebitda > 0 ? nonNegative(totalCost) / ebitda : null,
  };
}

/**
 * Computes the complete project model used across steps, charts, exports and reports.
 */
export function calculateProject(project: Project): CalculatedProject {
  const cost = calculateCosts(project);
  const operating = calculateOperating(project);
  const spaces = calculateSpaces(project);
  const capital = nonNegative(project.profile.capital);
  const gap = Math.max(0, cost.total - capital);

  const rawAllocations: ReadonlyArray<readonly [string, number]> = [
    ['Civil construction', cost.groups.core],
    ['MEP services', cost.groups.services],
    ['Interior & FF&E', cost.groups.interior],
    ['External development', cost.groups.site],
    ['Professional fees', cost.groups.fees],
    ['Pre-opening', cost.groups.preopening],
    ['Contingency', cost.groups.contingency],
    ['Land acquisition', cost.groups.land],
    ['Other expenses', cost.groups.other],
  ];

  const allocations: AllocationItem[] = rawAllocations.map(([name, value], index) => ({
    name,
    value:
      project.distribution?.[index] != null
        ? Math.max(0, nonNegative(project.distribution[index]))
        : value,
    percent: 0,
  }));

  const allocationSum = allocations.reduce((sum, item) => sum + item.value, 0);
  allocations.forEach((item) => {
    item.percent = safeDiv(item.value, allocationSum) * 100;
    item.value = (cost.total * item.percent) / 100;
  });

  const scenarios = Object.fromEntries(
    SCENARIO_KEYS.map((key) => [key, calculateOperating(project, project.scenarios[key])])
  ) as Record<ScenarioKey, OperatingSummary>;

  return {
    cost,
    operating,
    spaces,
    capital,
    gap,
    allocations,
    scenarios,
    metrics: {
      costPerRoom: safeDiv(cost.total, nonNegative(project.revenue.rooms)),
      costPerSqft: safeDiv(cost.total, nonNegative(project.spaces.totalArea)),
      payback: operating.payback,
      roi: safeDiv(operating.ebitda, cost.total) * 100,
    },
  };
}
