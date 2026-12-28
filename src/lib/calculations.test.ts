import { describe, expect, it } from 'vitest';
import { STEPS } from '../data/constants';
import { createBlankProject, createSampleProject } from '../data/defaults';
import type { Project } from '../types/project';
import {
  builtUpArea,
  calculateCosts,
  calculateOperating,
  calculateProject,
  calculateSpaces,
} from './calculations';
import { formatCompact, formatMoney, formatNumber, safeDiv } from './format';
import { validateProject } from './storage';

const baseProject: Project = {
  version: 1,
  profile: {
    projectName: 'Test Hotel',
    clientName: 'Client',
    location: 'Manali',
    category: 'Boutique hotel',
    ownership: 'Owned',
    siteArea: 1000,
    timeline: 18,
    capital: 100,
    funding: 'Self-funded',
  },
  spaces: {
    totalArea: 1000,
    rooms: 10,
    areas: { rooms: 700, common: 300 },
  },
  cost: {
    mode: 'itemised',
    items: [
      { category: 'structure', description: 'Structure', quantity: 100, unit: 'item', rate: 20 },
      { category: 'professional', description: 'Fees', quantity: 1, unit: 'item', rate: 50 },
    ],
  },
  distribution: null,
  revenue: { rooms: 10, days: 300, otherPct: 20 },
  scenarios: {
    conservative: { rooms: 10, adr: 80, occupancy: 40, expenseMultiplier: 1.1 },
    expected: { rooms: 10, adr: 100, occupancy: 50, expenseMultiplier: 1 },
    optimistic: { rooms: 10, adr: 120, occupancy: 60, expenseMultiplier: 0.9 },
  },
  expenses: {
    mode: 'detailed',
    items: [
      { name: 'Staff', type: 'fixed', value: 1000 },
      { name: 'OTA', type: 'percent', value: 10 },
    ],
  },
  phases: [],
  checklist: [],
  observations: '',
};

describe('DdL calculation engine', () => {
  it('itemised cost and categories reconcile', () => {
    const c = calculateCosts(baseProject);
    expect(c.total).toBe(2050);
    expect(c.coreConstruction).toBe(2000);
    expect(c.professional).toBe(50);
    expect(Object.values(c.groups).reduce((a, b) => a + b, 0)).toBe(c.total);
  });

  it('hotel revenue, RevPAR, expenses and EBITDA follow the stated formulas', () => {
    const o = calculateOperating(baseProject);
    expect(o.available).toBe(3000);
    expect(o.occupied).toBe(1500);
    expect(o.roomRevenue).toBe(150000);
    expect(o.ancillary).toBe(30000);
    expect(o.revenue).toBe(180000);
    expect(o.revpar).toBe(50);
    expect(o.expenses).toBe(19000);
    expect(o.ebitda).toBe(161000);
  });

  it('empty or zero denominators return zero without NaN or Infinity', () => {
    expect(safeDiv(20, 0)).toBe(0);
    const p: Project = {
      ...baseProject,
      revenue: { rooms: 0, days: 0, otherPct: 0 },
      scenarios: {
        conservative: { rooms: 0, adr: 0, occupancy: 0 },
        expected: { rooms: 0, adr: 0, occupancy: 0 },
        optimistic: { rooms: 0, adr: 0, occupancy: 0 },
      },
      expenses: { mode: 'detailed', items: [] },
    };
    const d = calculateProject(p);
    expect(d.operating.revpar).toBe(0);
    expect(d.operating.margin).toBe(0);
    expect(d.metrics.costPerRoom).toBe(0);
    expect(d.operating.payback).toBeNull();
  });

  it('area mode uses the blended base and allowances without adding itemised costs', () => {
    const p: Project = {
      ...baseProject,
      cost: {
        mode: 'area',
        blendedRate: 10,
        serviceAllowance: 20,
        interiorAllowance: 10,
        externalAllowance: 5,
        otherAllowance: 100,
        items: baseProject.cost.items,
      },
    };
    const c = calculateCosts(p);
    expect(c.total).toBe(13600);
    expect(c.coreConstruction).toBe(10000);
    expect(c.services).toBe(2000);
    expect(c.interior).toBe(1000);
    expect(c.siteDevelopment).toBe(500);
  });

  it('space totals cannot fall below allocated programme area', () => {
    const p: Project = {
      ...baseProject,
      spaces: { totalArea: 400, rooms: 10, areas: { rooms: 700, common: 300 } },
    };
    const s = calculateSpaces(p);
    expect(s.total).toBe(1000);
    expect(s.allocated).toBe(1000);
    expect(s.unallocated).toBe(0);
    expect(Object.values(s.percent).reduce((a, b) => a + b, 0)).toBe(100);
  });

  it('area estimate includes the editable professional-fee allowance', () => {
    const p: Project = {
      ...baseProject,
      spaces: { totalArea: 1000, rooms: 10, areas: { rooms: 800, common: 200 } },
      cost: {
        mode: 'area',
        blendedRate: 10,
        serviceAllowance: 20,
        interiorAllowance: 10,
        externalAllowance: 5,
        professionalFeePct: 8,
        otherAllowance: 0,
        items: [],
      },
    };
    const c = calculateCosts(p);
    expect(c.coreConstruction).toBe(10000);
    expect(c.professional).toBe(800);
    expect(c.total).toBe(14300);
  });

  it('area estimate includes the editable land acquisition allowance', () => {
    const p: Project = {
      ...baseProject,
      spaces: { totalArea: 1000, rooms: 10, areas: { rooms: 800, common: 200 } },
      cost: {
        mode: 'area',
        blendedRate: 10,
        serviceAllowance: 20,
        interiorAllowance: 10,
        externalAllowance: 5,
        professionalFeePct: 8,
        landAllowance: 5000,
        otherAllowance: 200,
        items: [],
      },
    };
    const c = calculateCosts(p);
    expect(c.groups.land).toBe(5000);
    expect(c.groups.other).toBe(200);
    expect(c.total).toBe(19500);
  });

  it('overall operating expense percentage is applied to total annual revenue', () => {
    const p: Project = {
      ...baseProject,
      expenses: { mode: 'overall', overallPct: 60, items: [] },
    };
    const o = calculateOperating(p);
    expect(o.revenue).toBe(180000);
    expect(o.expenses).toBe(108000);
    expect(o.ebitda).toBe(72000);
  });

  it('negative EBITDA remains visible as a negative value', () => {
    expect(formatMoney(-1000)).toMatch(/-/);
    expect(formatCompact(-2000000)).toBe('-₹20.00 L');
  });

  it('target built-up area uses 1.75 FAR and square-metre conversion', () => {
    expect(builtUpArea(1000)).toBe(18836.825);
  });

  it('display formatting is limited to two decimals and preserves negative percentages', () => {
    expect(formatNumber(9418.4125)).toBe('9,418.41');
    expect(formatNumber(-12.345)).toBe('-12.35');
  });

  it('distribution shares normalize to 100% and reconcile to total project cost', () => {
    const p: Project = {
      ...baseProject,
      distribution: [50, 25, 25, 0, 0, 0, 0, 0, 0],
    };
    const d = calculateProject(p);
    expect(d.allocations.reduce((sum, item) => sum + item.percent, 0)).toBeCloseTo(100, 6);
    expect(d.allocations.reduce((sum, item) => sum + item.value, 0)).toBeCloseTo(d.cost.total, 6);
    expect(d.allocations.some((item) => item.name === 'Land acquisition')).toBe(true);
  });

  it('allocations show Land acquisition separately from Other expenses', () => {
    const sample = createSampleProject();
    sample.cost.mode = 'area';
    sample.cost.landAllowance = 20_000_000;
    sample.cost.otherAllowance = 500_000;
    const d = calculateProject(sample);
    const land = d.allocations.find((item) => item.name === 'Land acquisition');
    const other = d.allocations.find((item) => item.name === 'Other expenses');
    expect(land?.value).toBeCloseTo(20_000_000, 4);
    expect(other?.value).toBeCloseTo(500_000, 4);
  });

  it('validates legacy JSON drafts and upgrades legacy quality rates', () => {
    const legacy = {
      profile: { category: 'Homestay', siteArea: 500 },
      spaces: { totalArea: 10000, areas: { 'Guest room area': 12000 } },
      cost: { mode: 'area', quality: 'Standard', blendedRate: 4500, items: [] },
    };
    const validated = validateProject(legacy);
    expect(validated.profile.category).toBe('');
    expect(validated.cost.blendedRate).toBe(1650);
    expect(validated.spaces.totalArea).toBeCloseTo(builtUpArea(500), 4);
    expect(Object.values(validated.spaces.areas)[0]).toBeLessThanOrEqual(validated.spaces.totalArea);
  });

  it('sample project reconciles area totals and produces positive metrics', () => {
    const sample = createSampleProject();
    const d = calculateProject(sample);
    expect(d.spaces.allocated).toBe(18500);
    expect(d.cost.total).toBe(93_400_000);
    expect(d.operating.ebitda).toBeGreaterThan(0);
    expect(d.operating.payback).not.toBeNull();
  });

  it('sample detailed operating expenses stay at or below 40% of expected annual revenue', () => {
    const sample = createSampleProject();
    const d = calculateProject(sample);
    expect(d.operating.available).toBe(8760);
    expect(d.operating.occupied).toBe(4380);
    expect(d.operating.revenue).toBe(30_222_000);
    expect(d.operating.revenue / sample.revenue.rooms).toBe(1_259_250);
    expect(d.operating.expenses / d.operating.revenue).toBeLessThanOrEqual(0.4);
    expect(d.scenarios.conservative.ebitda).toBeGreaterThan(0);
    expect(d.scenarios.optimistic.ebitda).toBeGreaterThan(d.operating.ebitda);
    expect(d.scenarios.optimistic.expenses / d.scenarios.optimistic.revenue).toBeLessThanOrEqual(0.4);
  });

  it('sample scenarios match target overall 40% expense benchmark', () => {
    const sample = createSampleProject();
    sample.expenses.mode = 'overall';
    sample.expenses.overallPct = 40;
    const d = calculateProject(sample);

    expect(formatCompact(d.scenarios.conservative.revenue)).toBe('₹2.01 Cr');
    expect(formatCompact(d.scenarios.conservative.ebitda)).toBe('₹1.11 Cr');
    expect(formatNumber(d.scenarios.conservative.margin)).toBe('55.2');
    expect(formatNumber(d.scenarios.conservative.payback)).toBe('8.4');

    expect(formatCompact(d.scenarios.expected.revenue)).toBe('₹3.02 Cr');
    expect(formatCompact(d.scenarios.expected.ebitda)).toBe('₹1.81 Cr');
    expect(formatNumber(d.scenarios.expected.margin)).toBe('60');
    expect(formatNumber(d.scenarios.expected.payback)).toBe('5.15');

    expect(formatCompact(d.scenarios.optimistic.revenue)).toBe('₹3.88 Cr');
    expect(formatCompact(d.scenarios.optimistic.ebitda)).toBe('₹2.42 Cr');
    expect(formatNumber(d.scenarios.optimistic.margin)).toBe('62.4');
    expect(formatNumber(d.scenarios.optimistic.payback)).toBe('3.86');
  });

  it('round-trips a saved draft through JSON validation without losing fields', () => {
    const sample = createSampleProject();
    sample.profile.projectName = 'Saved Manali Draft';
    sample.cost.mode = 'area';
    sample.cost.externalAllowance = 79;
    sample.expenses.mode = 'detailed';
    sample.observations = 'Verify winter heating quote.';
    const serialized = JSON.stringify(sample);
    const restored = validateProject(JSON.parse(serialized));

    expect(restored.profile.projectName).toBe('Saved Manali Draft');
    expect(restored.cost.mode).toBe('area');
    expect(restored.cost.externalAllowance).toBe(79);
    expect(restored.revenue.days).toBe(365);
    expect(restored.revenue.otherPct).toBe(15);
    expect(restored.scenarios.expected.adr).toBe(6000);
    expect(restored.expenses.overallPct).toBe(40);
    expect(restored.observations).toBe('Verify winter heating quote.');
    expect(restored.phases.length).toBe(0);
  });

  it('planner has 7 steps with no phased development step', () => {
    expect(STEPS.length).toBe(7);
    expect(STEPS.map((s) => s.id)).toEqual([
      'profile',
      'spaces',
      'cost',
      'distribution',
      'revenue',
      'scenarios',
      'dashboard',
    ]);
    expect(STEPS[6].title).toBe('Investment summary');
  });

  it('blank project initializes cleanly with zero values and no NaN', () => {
    const blank = createBlankProject();
    const d = calculateProject(blank);
    expect(d.cost.total).toBe(0);
    expect(d.operating.revenue).toBe(0);
    expect(Number.isNaN(d.metrics.roi)).toBe(false);
    expect(Number.isNaN(d.operating.margin)).toBe(false);
  });
});
