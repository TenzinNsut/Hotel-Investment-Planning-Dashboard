import type {
  CostCategory,
  CostGroupKey,
  QualityBand,
  ScenarioKey,
  StepDefinition,
} from '../types/project';

export const STORAGE_KEY = 'ddl-hospitality-project';
export const FAR = 1.75;
export const SQM_TO_SQFT = 10.7639;

export const CHART_PALETTE = [
  '#b76b50',
  '#365a48',
  '#c5a06d',
  '#82928a',
  '#d1b6a3',
  '#6c7767',
  '#d7c9b7',
  '#9e9b91',
] as const;

export const PROJECT_CATEGORIES = [
  '',
  'Boutique hotel',
  'Resort',
  'Luxury hotel',
  'Eco-retreat',
  'Other',
] as const;

export const LAND_OWNERSHIP_OPTIONS = [
  '',
  'Owned',
  'Leased',
  'To be purchased',
] as const;

export const FUNDING_OPTIONS = [
  '',
  'Self-funded',
  'Bank loan',
  'Investor partnership',
  'Mixed funding',
] as const;

export const QUALITY_BANDS: QualityBand[] = ['Basic', 'Standard', 'Premium', 'Luxury'];

export const QUALITY_DEFAULTS: Record<QualityBand, number> = {
  Basic: 1400,
  Standard: 1650,
  Premium: 2000,
  Luxury: 2500,
};

export const LEGACY_QUALITY_RATES: Record<QualityBand, number> = {
  Basic: 3500,
  Standard: 4500,
  Premium: 6500,
  Luxury: 8500,
};

export const SCENARIO_KEYS: ScenarioKey[] = ['conservative', 'expected', 'optimistic'];

export const COST_CATALOG: ReadonlyArray<readonly [CostCategory, string, string]> = [
  ['land', 'Land acquisition', 'INR'],
  ['site', 'Site preparation and excavation', 'INR'],
  ['structure', 'Foundation and structural work', 'INR'],
  ['envelope', 'Masonry and building envelope', 'INR'],
  ['roof', 'Roofing', 'INR'],
  ['openings', 'Doors and windows', 'INR'],
  ['finishes', 'Internal finishes', 'INR'],
  ['electrical', 'Electrical services', 'INR'],
  ['plumbing', 'Plumbing and sanitation', 'INR'],
  ['heating', 'Heating and hot water systems', 'INR'],
  ['fire', 'Fire safety', 'INR'],
  ['wastewater', 'Wastewater treatment', 'INR'],
  ['external', 'External development', 'INR'],
  ['landscape', 'Landscaping', 'INR'],
  ['ffe', 'Furniture, fixtures and equipment', 'INR'],
  ['kitchen', 'Kitchen equipment', 'INR'],
  ['professional', 'Professional consultancy fees', 'INR'],
  ['approvals', 'Approvals and statutory expenses', 'INR'],
  ['preopening', 'Pre-opening expenditure', 'INR'],
  ['contingency', 'Contingency', 'INR'],
  ['finance', 'Finance and construction-period interest', 'INR'],
  ['other', 'Other project-specific expenditure', 'INR'],
] as const;

export const COST_CATEGORY_GROUP_MAP: Record<string, CostGroupKey> = {
  land: 'land',
  site: 'site',
  structure: 'core',
  envelope: 'core',
  roof: 'core',
  openings: 'core',
  finishes: 'interior',
  electrical: 'services',
  plumbing: 'services',
  heating: 'services',
  fire: 'services',
  wastewater: 'services',
  external: 'site',
  landscape: 'site',
  ffe: 'interior',
  kitchen: 'interior',
  professional: 'fees',
  approvals: 'fees',
  preopening: 'preopening',
  contingency: 'contingency',
  finance: 'other',
  other: 'other',
};

export const COST_GROUP_LABELS: Record<CostGroupKey, string> = {
  land: 'Land acquisition',
  site: 'Site preparation, external works and landscape',
  core: 'Structure, envelope, roof and openings',
  services: 'Electrical, plumbing, heating, fire and wastewater',
  interior: 'Finishes, FF&E and kitchen',
  fees: 'Professional fees and approvals',
  preopening: 'Pre-opening',
  contingency: 'Contingency',
  other: 'Other expenditure',
};

export const DEFAULT_CHECKLIST_NAMES = [
  'Steep slope and terrain development',
  'Rock excavation',
  'Retaining walls',
  'Slope stabilisation',
  'Snow-load considerations',
  'Heavy rainfall and drainage',
  'Water storage',
  'Water treatment',
  'Sewage treatment',
  'Heating requirements',
  'High-performance glazing',
  'Thermal insulation',
  'Material transportation',
  'Restricted site accessibility',
  'Power backup',
  'Fire and emergency access',
  'Additional site-specific allowance',
] as const;

export const STEPS: StepDefinition[] = [
  {
    id: 'profile',
    title: 'Project profile',
    intro: 'Set out the project context and starting assumptions.',
  },
  {
    id: 'spaces',
    title: 'Space planning',
    intro: 'Shape the accommodation and shared spaces around the project brief.',
  },
  {
    id: 'cost',
    title: 'Cost estimation',
    intro: 'Build an indicative cost plan using itemised inputs or a blended area rate.',
  },
  {
    id: 'distribution',
    title: 'Investment distribution',
    intro: 'See how the development budget is distributed across key investment areas.',
  },
  {
    id: 'revenue',
    title: 'Revenue & operations',
    intro: 'Explore operating revenue and expense assumptions.',
  },
  {
    id: 'scenarios',
    title: 'Scenario analysis',
    intro: 'Compare editable conservative, expected and optimistic operating cases.',
  },
  {
    id: 'phases',
    title: 'Phased development',
    intro: 'Map investment and room openings across a staged programme.',
  },
  {
    id: 'dashboard',
    title: 'Investment summary',
    intro: 'Review the project economics and prepare a shareable report.',
  },
];

export const DISCLAIMER =
  'This tool provides preliminary architectural development and investment-planning estimates based on user-provided assumptions. It is intended to support early-stage project discussions and budget planning. It does not constitute a detailed quantity-surveyor estimate, market feasibility study, financial advisory service, investment recommendation or guarantee of project profitability. All costs, revenues, statutory requirements and operating assumptions must be independently verified by the relevant professionals.';
