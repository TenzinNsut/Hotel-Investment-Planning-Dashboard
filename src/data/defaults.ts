import type { CostCategory, Project } from '../types/project';
import { COST_CATALOG, DEFAULT_CHECKLIST_NAMES, QUALITY_DEFAULTS } from './constants';

const SAMPLE_RATES: Record<CostCategory, number> = {
  land: 7_000_000,
  site: 2_200_000,
  structure: 24_000_000,
  envelope: 5_500_000,
  roof: 2_100_000,
  openings: 2_400_000,
  finishes: 4_600_000,
  electrical: 3_000_000,
  plumbing: 2_600_000,
  heating: 2_400_000,
  fire: 650_000,
  wastewater: 1_300_000,
  external: 1_700_000,
  landscape: 1_000_000,
  ffe: 5_300_000,
  kitchen: 2_100_000,
  professional: 3_800_000,
  approvals: 700_000,
  preopening: 1_200_000,
  contingency: 5_000_000,
  finance: 1_500_000,
  other: 350_000,
};

let idCounter = 0;

export function createId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}-${Date.now().toString(36)}`;
}

export function createSampleProject(): Project {
  return {
    version: 1,
    profile: {
      projectName: 'Manali Valley Retreat · Sample',
      clientName: 'Sample client',
      location: 'Manali, Himachal Pradesh',
      category: 'Eco-retreat',
      ownership: 'Owned',
      siteArea: 982.1188,
      timeline: 24,
      capital: 45_000_000,
      funding: 'Mixed funding',
    },
    spaces: {
      totalArea: 18_500,
      targetOverride: false,
      rooms: 24,
      areas: {
        'Guest room area': 7200,
        'Reception and lobby': 950,
        'Restaurant and kitchen': 2600,
        'Common areas': 1800,
        'Service / back of house': 1900,
        'Staff facilities': 700,
        'Recreation and wellness': 1600,
        'Circulation and other': 1750,
      },
    },
    cost: {
      mode: 'itemised',
      quality: 'Standard',
      qualityRates: { ...QUALITY_DEFAULTS },
      blendedRate: QUALITY_DEFAULTS.Standard,
      serviceAllowance: 22,
      interiorAllowance: 18,
      externalAllowance: 12,
      professionalFeePct: 8,
      otherAllowance: 0,
      items: COST_CATALOG.map(([category, description]) => ({
        id: createId('cost'),
        category,
        description,
        quantity: 1,
        unit: 'item',
        rate: SAMPLE_RATES[category],
        notes: '',
      })),
    },
    distribution: null,
    revenue: {
      rooms: 24,
      days: 365,
      otherPct: 15,
    },
    scenarios: {
      conservative: { rooms: 24, adr: 4_000, occupancy: 50, expenseMultiplier: 1.12 },
      expected: { rooms: 24, adr: 6_000, occupancy: 50, expenseMultiplier: 1 },
      optimistic: { rooms: 24, adr: 7_000, occupancy: 55, expenseMultiplier: 0.94 },
    },
    expenses: {
      mode: 'detailed',
      overallPct: 40,
      items: [
        { id: createId('exp'), name: 'Staff salaries', type: 'fixed', value: 4_200_000 },
        { id: createId('exp'), name: 'Electricity', type: 'fixed', value: 840_000 },
        { id: createId('exp'), name: 'Heating and fuel', type: 'fixed', value: 660_000 },
        { id: createId('exp'), name: 'Water and wastewater', type: 'fixed', value: 240_000 },
        { id: createId('exp'), name: 'Housekeeping and laundry', type: 'percent', value: 2.5 },
        { id: createId('exp'), name: 'Food and beverage costs', type: 'percent', value: 6 },
        { id: createId('exp'), name: 'Repairs and maintenance', type: 'percent', value: 2 },
        { id: createId('exp'), name: 'Marketing', type: 'percent', value: 1.5 },
        { id: createId('exp'), name: 'OTA commissions', type: 'percent', value: 5 },
        { id: createId('exp'), name: 'Administration', type: 'fixed', value: 360_000 },
        { id: createId('exp'), name: 'Insurance', type: 'fixed', value: 180_000 },
        { id: createId('exp'), name: 'Other operational expenses', type: 'fixed', value: 240_000 },
      ],
    },
    phases: [
      {
        id: createId('phase'),
        name: 'Phase 1 · Essential opening',
        description: 'Site infrastructure, main building, essential services and first guest rooms.',
        allocation: 60,
        date: '',
        rooms: 14,
      },
      {
        id: createId('phase'),
        name: 'Phase 2 · Expanded stay',
        description: 'Additional accommodation, restaurant and landscape development.',
        allocation: 25,
        date: '',
        rooms: 7,
      },
      {
        id: createId('phase'),
        name: 'Phase 3 · Wellness',
        description: 'Wellness and premium recreational facilities.',
        allocation: 15,
        date: '',
        rooms: 3,
      },
    ],
    checklist: DEFAULT_CHECKLIST_NAMES.map((name) => ({
      id: createId('check'),
      name,
      checked: false,
    })),
    observations:
      'Sample figures only. Confirm Himalayan site conditions, market demand and all statutory and operating assumptions before decisions.',
    sample: true,
  };
}

export function createBlankProject(): Project {
  const base = createSampleProject();
  return {
    ...base,
    profile: {
      projectName: '',
      clientName: '',
      location: '',
      category: '',
      ownership: '',
      siteArea: '',
      timeline: '',
      capital: '',
      funding: '',
    },
    spaces: {
      totalArea: 0,
      targetOverride: false,
      rooms: 0,
      areas: Object.fromEntries(Object.keys(base.spaces.areas).map((k) => [k, 0])),
    },
    cost: {
      ...base.cost,
      mode: 'itemised',
      items: base.cost.items.map((row) => ({
        ...row,
        quantity: 0,
        rate: 0,
        notes: '',
      })),
    },
    distribution: null,
    revenue: {
      rooms: 0,
      days: 365,
      otherPct: 0,
    },
    scenarios: {
      conservative: { rooms: 0, adr: 0, occupancy: 0, expenseMultiplier: 1 },
      expected: { rooms: 0, adr: 0, occupancy: 0, expenseMultiplier: 1 },
      optimistic: { rooms: 0, adr: 0, occupancy: 0, expenseMultiplier: 1 },
    },
    expenses: {
      mode: 'detailed',
      overallPct: 0,
      items: base.expenses.items.map((item) => ({ ...item, value: 0 })),
    },
    phases: [],
    observations: '',
    sample: false,
  };
}
