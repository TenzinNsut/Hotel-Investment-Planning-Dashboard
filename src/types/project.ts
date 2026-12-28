export type CostCategory =
  | 'land'
  | 'site'
  | 'structure'
  | 'envelope'
  | 'roof'
  | 'openings'
  | 'finishes'
  | 'electrical'
  | 'plumbing'
  | 'heating'
  | 'fire'
  | 'wastewater'
  | 'external'
  | 'landscape'
  | 'ffe'
  | 'kitchen'
  | 'professional'
  | 'approvals'
  | 'preopening'
  | 'contingency'
  | 'finance'
  | 'other';

export type CostGroupKey =
  | 'core'
  | 'site'
  | 'services'
  | 'interior'
  | 'fees'
  | 'preopening'
  | 'contingency'
  | 'other'
  | 'land';

export type QualityBand = 'Basic' | 'Standard' | 'Premium' | 'Luxury';
export type CostMode = 'itemised' | 'area';
export type ExpenseMode = 'detailed' | 'overall';
export type ExpenseBasis = 'fixed' | 'percent';
export type ScenarioKey = 'conservative' | 'expected' | 'optimistic';

export interface ProjectProfile {
  projectName: string;
  clientName: string;
  location: string;
  category: string;
  ownership: string;
  siteArea: number | string;
  timeline: number | string;
  capital: number | string;
  funding: string;
}

export interface ProjectSpaces {
  totalArea: number;
  targetOverride?: boolean;
  rooms: number;
  areas: Record<string, number>;
}

export interface CostItem {
  id?: string;
  category: CostCategory | string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
  notes?: string;
}

export interface CostItemComputed extends CostItem {
  quantity: number;
  rate: number;
  amount: number;
}

export interface ProjectCost {
  mode: CostMode;
  quality?: QualityBand;
  qualityRates?: Record<QualityBand, number>;
  blendedRate?: number;
  serviceAllowance?: number;
  interiorAllowance?: number;
  externalAllowance?: number;
  professionalFeePct?: number;
  landAllowance?: number;
  otherAllowance?: number;
  items: CostItem[];
}

export interface ProjectRevenue {
  rooms: number;
  days: number;
  otherPct: number;
}

export interface ScenarioInputs {
  rooms?: number;
  adr: number;
  occupancy: number;
  expenseMultiplier?: number;
}

export interface ExpenseItem {
  id?: string;
  name: string;
  type: ExpenseBasis;
  value: number;
}

export interface ExpenseDetail extends ExpenseItem {
  amount: number;
}

export interface ProjectExpenses {
  mode?: ExpenseMode;
  overallPct?: number;
  items: ExpenseItem[];
}

export interface PhaseItem {
  id?: string;
  name: string;
  description: string;
  allocation: number;
  date: string;
  rooms: number;
}

export interface ChecklistItem {
  id?: string;
  name: string;
  checked: boolean;
}

export interface Project {
  version: number;
  profile: ProjectProfile;
  spaces: ProjectSpaces;
  cost: ProjectCost;
  distribution: number[] | null;
  revenue: ProjectRevenue;
  scenarios: Record<ScenarioKey, ScenarioInputs>;
  expenses: ProjectExpenses;
  phases: PhaseItem[];
  checklist: ChecklistItem[];
  observations: string;
  sample?: boolean;
}

export interface CostSummary {
  rows: CostItemComputed[];
  groups: Record<CostGroupKey, number>;
  total: number;
  coreConstruction: number;
  siteDevelopment: number;
  services: number;
  interior: number;
  professional: number;
  contingency: number;
}

export interface SpaceSummary {
  areas: Record<string, number>;
  entered: number;
  total: number;
  allocated: number;
  unallocated: number;
  perKey: number;
  percent: Record<string, number>;
}

export interface OperatingSummary {
  rooms: number;
  days: number;
  occupancy: number;
  adr: number;
  available: number;
  occupied: number;
  roomRevenue: number;
  ancillary: number;
  revenue: number;
  monthly: number;
  revpar: number;
  expenses: number;
  detail: ExpenseDetail[];
  ebitda: number;
  margin: number;
  payback: number | null;
}

export interface AllocationItem {
  name: string;
  value: number;
  percent: number;
}

export interface ProjectMetrics {
  costPerRoom: number;
  costPerSqft: number;
  payback: number | null;
  roi: number;
}

export interface CalculatedProject {
  cost: CostSummary;
  operating: OperatingSummary;
  spaces: SpaceSummary;
  capital: number;
  gap: number;
  allocations: AllocationItem[];
  scenarios: Record<ScenarioKey, OperatingSummary>;
  metrics: ProjectMetrics;
}

export interface StepDefinition {
  id: string;
  title: string;
  intro: string;
}

export type SaveState = 'unsaved' | 'saved' | 'loaded' | 'modified';
