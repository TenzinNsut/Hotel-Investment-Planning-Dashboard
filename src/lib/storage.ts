import {
  LEGACY_QUALITY_RATES,
  QUALITY_BANDS,
  QUALITY_DEFAULTS,
  SCENARIO_KEYS,
  STORAGE_KEY,
} from '../data/constants';
import { createBlankProject, createId } from '../data/defaults';
import type { Project, QualityBand } from '../types/project';
import { builtUpArea } from './calculations';
import { nonNegative } from './format';

/**
 * Validates and migrates an imported or saved JSON draft into the current Project shape.
 */
export function validateProject(input: unknown): Project {
  const defaults = createBlankProject();
  const raw = (typeof input === 'object' && input !== null ? input : {}) as Partial<Project>;

  const profile = {
    ...defaults.profile,
    ...(raw.profile ?? {}),
  };
  if (profile.category === 'Homestay') {
    profile.category = '';
  }

  const rawSpaces = raw.spaces ?? { totalArea: 0, rooms: 0, areas: {} };
  const areas: Record<string, number> = { ...(rawSpaces.areas ?? {}) };
  const areaSum = Object.values(areas).reduce((sum, value) => sum + nonNegative(value), 0);
  const target = rawSpaces.targetOverride
    ? nonNegative(rawSpaces.totalArea)
    : profile.siteArea
      ? builtUpArea(profile.siteArea)
      : nonNegative(rawSpaces.totalArea);

  if (areaSum > target && areaSum > 0) {
    const scale = target / areaSum;
    Object.keys(areas).forEach((key) => {
      areas[key] = Math.floor(nonNegative(areas[key]) * scale);
    });
  }

  const rawCost = raw.cost ?? { mode: 'itemised', items: [] };
  const quality: QualityBand = QUALITY_BANDS.includes(rawCost.quality as QualityBand)
    ? (rawCost.quality as QualityBand)
    : 'Standard';

  let qualityRates: Record<QualityBand, number>;
  if (!rawCost.qualityRates) {
    qualityRates = { ...QUALITY_DEFAULTS };
    if (rawCost.blendedRate && rawCost.blendedRate !== LEGACY_QUALITY_RATES.Standard) {
      qualityRates[quality] = nonNegative(rawCost.blendedRate);
    }
  } else {
    qualityRates = { ...QUALITY_DEFAULTS, ...rawCost.qualityRates };
    QUALITY_BANDS.forEach((band) => {
      if (qualityRates[band] === LEGACY_QUALITY_RATES[band]) {
        qualityRates[band] = QUALITY_DEFAULTS[band];
      }
      qualityRates[band] = qualityRates[band] ?? QUALITY_DEFAULTS[band];
    });
  }

  let blendedRate = rawCost.blendedRate;
  if (blendedRate === LEGACY_QUALITY_RATES[quality]) {
    blendedRate = QUALITY_DEFAULTS[quality];
  }
  blendedRate = blendedRate ?? qualityRates[quality];

  const cost = {
    mode: rawCost.mode === 'area' ? 'area' : 'itemised',
    quality,
    qualityRates,
    blendedRate: nonNegative(blendedRate),
    serviceAllowance: rawCost.serviceAllowance ?? 0,
    interiorAllowance: rawCost.interiorAllowance ?? 0,
    externalAllowance: rawCost.externalAllowance ?? 0,
    landAllowance: rawCost.landAllowance ?? 0,
    otherAllowance: rawCost.otherAllowance ?? 0,
    professionalFeePct: rawCost.professionalFeePct ?? 8,
    items: (Array.isArray(rawCost.items) ? rawCost.items : []).map((item) => ({
      ...item,
      id: item.id || createId('cost'),
      quantity: nonNegative(item.quantity),
      rate: nonNegative(item.rate),
      unit: item.unit ?? 'item',
      description: item.description ?? '',
      notes: item.notes ?? '',
    })),
  } as Project['cost'];

  const revenue = {
    rooms: nonNegative(raw.revenue?.rooms ?? 0),
    days: raw.revenue?.days ?? 365,
    otherPct: nonNegative(raw.revenue?.otherPct ?? 0),
  };

  const scenarios = {} as Project['scenarios'];
  SCENARIO_KEYS.forEach((key) => {
    const existing = raw.scenarios?.[key];
    scenarios[key] = existing
      ? {
          rooms: existing.rooms ?? revenue.rooms,
          adr: nonNegative(existing.adr),
          occupancy: Math.min(100, nonNegative(existing.occupancy)),
          expenseMultiplier: existing.expenseMultiplier ?? 1,
        }
      : { rooms: revenue.rooms, adr: 0, occupancy: 0, expenseMultiplier: 1 };
  });

  const rawExpenses = raw.expenses ?? { mode: 'detailed', overallPct: 40, items: [] };
  const expenses: Project['expenses'] = {
    mode: rawExpenses.mode === 'overall' ? 'overall' : 'detailed',
    overallPct: rawExpenses.overallPct ?? 40,
    items: (Array.isArray(rawExpenses.items) ? rawExpenses.items : []).map((item) => ({
      ...item,
      id: item.id || createId('exp'),
      name: item.name ?? '',
      type: item.type === 'percent' ? 'percent' : 'fixed',
      value: nonNegative(item.value),
    })),
  };

  const phases = (Array.isArray(raw.phases) ? raw.phases : []).map((phase) => ({
    ...phase,
    id: phase.id || createId('phase'),
    name: phase.name ?? '',
    description: phase.description ?? '',
    allocation: nonNegative(phase.allocation),
    date: phase.date ?? '',
    rooms: nonNegative(phase.rooms),
  }));

  const checklist = (Array.isArray(raw.checklist) ? raw.checklist : []).map((item) => ({
    ...item,
    id: item.id || createId('check'),
    name: item.name ?? '',
    checked: Boolean(item.checked),
  }));

  return {
    version: raw.version ?? 1,
    profile,
    spaces: {
      totalArea: target,
      targetOverride: Boolean(rawSpaces.targetOverride),
      rooms: nonNegative(rawSpaces.rooms ?? 0),
      areas,
    },
    cost,
    distribution: Array.isArray(raw.distribution) ? raw.distribution.map(nonNegative) : null,
    revenue,
    scenarios,
    expenses,
    phases,
    checklist,
    observations: typeof raw.observations === 'string' ? raw.observations : '',
    sample: false,
  };
}

export function saveDraftToStorage(project: Project): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
}

export function loadDraftFromStorage(): Project | null {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return null;
  return validateProject(JSON.parse(saved));
}

export function hasSavedDraft(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function clearDraftFromStorage(): void {
  localStorage.removeItem(STORAGE_KEY);
}
