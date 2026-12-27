import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createBlankProject, createId, createSampleProject } from '../data/defaults';
import { builtUpArea, calculateProject } from '../lib/calculations';
import { nonNegative } from '../lib/format';
import {
  clearDraftFromStorage,
  loadDraftFromStorage,
  saveDraftToStorage,
  validateProject,
} from '../lib/storage';
import type {
  ChecklistItem,
  CostItem,
  ExpenseItem,
  PhaseItem,
  Project,
  QualityBand,
  SaveState,
  ScenarioInputs,
  ScenarioKey,
} from '../types/project';

function scaleAreas(areas: Record<string, number>, oldTotal: number, nextTotal: number): Record<string, number> {
  const ratio = oldTotal > 0 ? nextTotal / oldTotal : 0;
  return Object.fromEntries(
    Object.entries(areas).map(([key, value]) => [key, Math.round(nonNegative(value) * ratio)])
  );
}

function getInitialState(): { project: Project; saveState: SaveState } {
  try {
    const saved = loadDraftFromStorage();
    if (saved) {
      return { project: saved, saveState: 'saved' };
    }
  } catch {
    // Fall back to a blank project if storage is unavailable or corrupted.
  }
  return { project: createBlankProject(), saveState: 'unsaved' };
}

export function useProject() {
  const [initial] = useState(getInitialState);
  const [project, setProject] = useState<Project>(initial.project);
  const [saveState, setSaveState] = useState<SaveState>(initial.saveState);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastSavedProjectRef = useRef<Project>(initial.project);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (project === lastSavedProjectRef.current) {
      return;
    }
    try {
      saveDraftToStorage(project);
      lastSavedProjectRef.current = project;
      setSaveState('saved');
    } catch {
      setSaveState('modified');
    }
  }, [project]);

  const calc = useMemo(() => calculateProject(project), [project]);

  const mutate = useCallback((updater: (prev: Project) => Project, clearSample = true) => {
    setProject((prev) => {
      const next = updater(prev);
      return clearSample ? { ...next, sample: false } : next;
    });
    setSaveState((prev) => (prev === 'saved' || prev === 'loaded' ? 'modified' : prev));
  }, []);

  const updateProfile = useCallback(
    <K extends keyof Project['profile']>(key: K, value: Project['profile'][K]) => {
      mutate((prev) => {
        const nextProfile = { ...prev.profile, [key]: value };
        if (key === 'siteArea') {
          const oldTotal = nonNegative(prev.spaces.totalArea);
          const nextTotal = builtUpArea(value as number | string);
          return {
            ...prev,
            profile: nextProfile,
            spaces: {
              ...prev.spaces,
              totalArea: nextTotal,
              targetOverride: false,
              areas: scaleAreas(prev.spaces.areas, oldTotal, nextTotal),
            },
          };
        }
        return { ...prev, profile: nextProfile };
      });
    },
    [mutate]
  );

  const updateTotalArea = useCallback(
    (nextTotalRaw: number) => {
      const nextTotal = nonNegative(nextTotalRaw);
      mutate((prev) => {
        const oldTotal = nonNegative(prev.spaces.totalArea);
        return {
          ...prev,
          spaces: {
            ...prev.spaces,
            totalArea: nextTotal,
            targetOverride: true,
            areas: scaleAreas(prev.spaces.areas, oldTotal, nextTotal),
          },
        };
      });
    },
    [mutate]
  );

  const updateSpaceRooms = useCallback(
    (rooms: number) => {
      mutate((prev) => ({
        ...prev,
        spaces: { ...prev.spaces, rooms: nonNegative(rooms) },
      }));
    },
    [mutate]
  );

  const updateSpaceArea = useCallback(
    (key: string, requested: number) => {
      mutate((prev) => {
        const otherTotal = Object.entries(prev.spaces.areas).reduce(
          (sum, [entryKey, value]) => sum + (entryKey === key ? 0 : nonNegative(value)),
          0
        );
        const available = Math.max(0, nonNegative(prev.spaces.totalArea) - otherTotal);
        return {
          ...prev,
          spaces: {
            ...prev.spaces,
            areas: {
              ...prev.spaces.areas,
              [key]: Math.min(nonNegative(requested), available),
            },
          },
        };
      });
    },
    [mutate]
  );

  const updateCostField = useCallback(
    <K extends keyof Project['cost']>(key: K, value: Project['cost'][K]) => {
      mutate((prev) => {
        const nextCost = { ...prev.cost, [key]: value };
        if (key === 'quality') {
          const band = value as QualityBand;
          const rates = prev.cost.qualityRates ?? {
            Basic: 1400,
            Standard: 1650,
            Premium: 2000,
            Luxury: 2500,
          };
          nextCost.blendedRate = nonNegative(rates[band]);
        }
        if (key === 'blendedRate') {
          const band: QualityBand = prev.cost.quality ?? 'Standard';
          const rates = {
            ...(prev.cost.qualityRates ?? {
              Basic: 1400,
              Standard: 1650,
              Premium: 2000,
              Luxury: 2500,
            }),
            [band]: nonNegative(value as number),
          };
          nextCost.qualityRates = rates;
        }
        return { ...prev, cost: nextCost };
      });
    },
    [mutate]
  );

  const updateCostItem = useCallback(
    (index: number, patch: Partial<CostItem>) => {
      mutate((prev) => ({
        ...prev,
        cost: {
          ...prev.cost,
          items: prev.cost.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
        },
      }));
    },
    [mutate]
  );

  const addCostItem = useCallback(() => {
    mutate((prev) => ({
      ...prev,
      cost: {
        ...prev.cost,
        items: [
          ...prev.cost.items,
          {
            id: createId('cost'),
            category: 'other',
            description: 'Project-specific item',
            quantity: 1,
            unit: 'item',
            rate: 0,
            notes: '',
          },
        ],
      },
    }));
  }, [mutate]);

  const deleteCostItem = useCallback(
    (index: number) => {
      mutate((prev) => ({
        ...prev,
        cost: {
          ...prev.cost,
          items: prev.cost.items.filter((_, i) => i !== index),
        },
      }));
    },
    [mutate]
  );

  const toggleChecklist = useCallback(
    (index: number, checked: boolean) => {
      mutate((prev) => ({
        ...prev,
        checklist: prev.checklist.map((item, i) => (i === index ? { ...item, checked } : item)),
      }));
    },
    [mutate]
  );

  const updateChecklistName = useCallback(
    (index: number, name: string) => {
      mutate((prev) => ({
        ...prev,
        checklist: prev.checklist.map((item, i) => (i === index ? { ...item, name } : item)),
      }));
    },
    [mutate]
  );

  const addChecklistItem = useCallback(() => {
    mutate((prev) => ({
      ...prev,
      checklist: [
        ...prev.checklist,
        { id: createId('check'), name: 'Additional site-specific allowance', checked: false } as ChecklistItem,
      ],
    }));
  }, [mutate]);

  const deleteChecklistItem = useCallback(
    (index: number) => {
      mutate((prev) => ({
        ...prev,
        checklist: prev.checklist.filter((_, i) => i !== index),
      }));
    },
    [mutate]
  );

  const updateDistribution = useCallback(
    (index: number, value: number) => {
      mutate((prev) => {
        const currentCalc = calculateProject(prev);
        const nextDist = prev.distribution
          ? [...prev.distribution]
          : currentCalc.allocations.map((item) => Number(item.percent.toFixed(1)));
        nextDist[index] = nonNegative(value);
        return { ...prev, distribution: nextDist };
      });
    },
    [mutate]
  );

  const resetDistribution = useCallback(() => {
    mutate((prev) => ({ ...prev, distribution: null }));
    showToast('Distribution reset to cost plan');
  }, [mutate, showToast]);

  const updateRevenueField = useCallback(
    <K extends keyof Project['revenue']>(key: K, value: Project['revenue'][K]) => {
      const numeric = nonNegative(value);
      mutate((prev) => {
        const nextRevenue = { ...prev.revenue, [key]: numeric };
        if (key === 'rooms') {
          return {
            ...prev,
            revenue: nextRevenue,
            scenarios: {
              conservative: { ...prev.scenarios.conservative, rooms: numeric },
              expected: { ...prev.scenarios.expected, rooms: numeric },
              optimistic: { ...prev.scenarios.optimistic, rooms: numeric },
            },
          };
        }
        return { ...prev, revenue: nextRevenue };
      });
    },
    [mutate]
  );

  const updateExpenseField = useCallback(
    <K extends keyof Project['expenses']>(key: K, value: Project['expenses'][K]) => {
      mutate((prev) => ({
        ...prev,
        expenses: { ...prev.expenses, [key]: value },
      }));
    },
    [mutate]
  );

  const updateExpenseItem = useCallback(
    (index: number, patch: Partial<ExpenseItem>) => {
      mutate((prev) => ({
        ...prev,
        expenses: {
          ...prev.expenses,
          items: prev.expenses.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
        },
      }));
    },
    [mutate]
  );

  const addExpenseItem = useCallback(() => {
    mutate((prev) => ({
      ...prev,
      expenses: {
        ...prev.expenses,
        items: [
          ...prev.expenses.items,
          { id: createId('exp'), name: 'New operating expense', type: 'fixed', value: 0 },
        ],
      },
    }));
  }, [mutate]);

  const deleteExpenseItem = useCallback(
    (index: number) => {
      mutate((prev) => ({
        ...prev,
        expenses: {
          ...prev.expenses,
          items: prev.expenses.items.filter((_, i) => i !== index),
        },
      }));
    },
    [mutate]
  );

  const updateScenario = useCallback(
    (scenarioKey: ScenarioKey, patch: Partial<ScenarioInputs>) => {
      mutate((prev) => {
        const current = prev.scenarios[scenarioKey];
        const next: ScenarioInputs = { ...current, ...patch };
        if (patch.occupancy !== undefined) {
          next.occupancy = Math.min(100, nonNegative(patch.occupancy));
        }
        if (patch.adr !== undefined) next.adr = nonNegative(patch.adr);
        if (patch.rooms !== undefined) next.rooms = nonNegative(patch.rooms);
        if (patch.expenseMultiplier !== undefined) {
          next.expenseMultiplier = nonNegative(patch.expenseMultiplier);
        }
        return {
          ...prev,
          scenarios: { ...prev.scenarios, [scenarioKey]: next },
        };
      });
    },
    [mutate]
  );

  const updatePhase = useCallback(
    (index: number, patch: Partial<PhaseItem>) => {
      mutate((prev) => {
        const nextPhases = prev.phases.map((phase, i) =>
          i === index ? { ...phase, ...patch } : { ...phase }
        );
        if (patch.allocation !== undefined && nextPhases.length > 1) {
          const targetAlloc = nonNegative(patch.allocation);
          nextPhases[index].allocation = targetAlloc;
          const others = nextPhases.map((_, i) => i).filter((i) => i !== index);
          const remaining = Math.max(0, 100 - targetAlloc);
          const otherSum = others.reduce((sum, i) => sum + nonNegative(nextPhases[i].allocation), 0);
          others.forEach((i) => {
            nextPhases[i].allocation = otherSum
              ? (remaining * nonNegative(nextPhases[i].allocation)) / otherSum
              : remaining / others.length;
          });
        }
        return { ...prev, phases: nextPhases };
      });
    },
    [mutate]
  );

  const addPhase = useCallback(() => {
    mutate((prev) => ({
      ...prev,
      phases: [
        ...prev.phases,
        { id: createId('phase'), name: 'New phase', description: '', allocation: 0, date: '', rooms: 0 },
      ],
    }));
  }, [mutate]);

  const deletePhase = useCallback(
    (index: number) => {
      mutate((prev) => ({
        ...prev,
        phases: prev.phases.filter((_, i) => i !== index),
      }));
    },
    [mutate]
  );

  const updateObservations = useCallback(
    (observations: string) => {
      mutate((prev) => ({ ...prev, observations }));
    },
    [mutate]
  );

  const saveDraft = useCallback(() => {
    try {
      saveDraftToStorage(project);
      setSaveState('saved');
      showToast('Project saved in this browser');
    } catch {
      showToast('Could not save draft in this browser');
    }
  }, [project, showToast]);

  const openSavedDraft = useCallback((): boolean => {
    try {
      const loaded = loadDraftFromStorage();
      if (!loaded) return false;
      setProject(loaded);
      setSaveState('loaded');
      showToast('Saved browser draft opened');
      return true;
    } catch {
      showToast('Saved draft could not be read');
      return true;
    }
  }, [showToast]);

  const importProjectFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = validateProject(JSON.parse(text));
        setProject(parsed);
        setSaveState('loaded');
        showToast('Project opened');
      } catch {
        showToast('Could not open this project file');
      }
    },
    [showToast]
  );

  const loadSample = useCallback(() => {
    setProject(createSampleProject());
    setSaveState('unsaved');
    showToast('Sample project loaded');
  }, [showToast]);

  const resetBlank = useCallback(() => {
    const blank = createBlankProject();
    lastSavedProjectRef.current = blank;
    try {
      clearDraftFromStorage();
    } catch {
      // Ignore storage errors.
    }
    setProject(blank);
    setSaveState('unsaved');
    showToast('All project data cleared');
  }, [showToast]);

  const clearStep = useCallback(
    (stepIndex: number, stepTitle?: string) => {
      mutate((prev) => {
        switch (stepIndex) {
          case 0:
            return {
              ...prev,
              profile: createBlankProject().profile,
            };
          case 1:
            return {
              ...prev,
              spaces: {
                totalArea: 0,
                targetOverride: false,
                rooms: 0,
                areas: Object.fromEntries(Object.keys(prev.spaces.areas).map((key) => [key, 0])),
              },
            };
          case 2:
            return {
              ...prev,
              cost: {
                ...prev.cost,
                blendedRate: 0,
                serviceAllowance: 0,
                interiorAllowance: 0,
                externalAllowance: 0,
                professionalFeePct: 0,
                otherAllowance: 0,
                items: prev.cost.items.map((item) => ({
                  ...item,
                  quantity: 0,
                  rate: 0,
                  notes: '',
                })),
              },
              checklist: prev.checklist.map((item) => ({ ...item, checked: false })),
            };
          case 3:
            return {
              ...prev,
              distribution: null,
            };
          case 4:
            return {
              ...prev,
              revenue: { rooms: 0, days: 365, otherPct: 0 },
              scenarios: {
                ...prev.scenarios,
                expected: {
                  ...prev.scenarios.expected,
                  rooms: 0,
                  adr: 0,
                  occupancy: 0,
                },
              },
              expenses: {
                ...prev.expenses,
                overallPct: 0,
                items: prev.expenses.items.map((item) => ({ ...item, value: 0 })),
              },
            };
          case 5:
            return {
              ...prev,
              scenarios: {
                conservative: { rooms: 0, adr: 0, occupancy: 0, expenseMultiplier: 1 },
                expected: { rooms: 0, adr: 0, occupancy: 0, expenseMultiplier: 1 },
                optimistic: { rooms: 0, adr: 0, occupancy: 0, expenseMultiplier: 1 },
              },
            };
          case 6:
            return {
              ...prev,
              phases: [],
            };
          case 7:
            return {
              ...prev,
              observations: '',
            };
          default:
            return prev;
        }
      });
      showToast(stepTitle ? `Cleared ${stepTitle}` : 'Current step cleared');
    },
    [mutate, showToast]
  );

  return {
    project,
    calc,
    saveState,
    toastMessage,
    showToast,
    updateProfile,
    updateTotalArea,
    updateSpaceRooms,
    updateSpaceArea,
    updateCostField,
    updateCostItem,
    addCostItem,
    deleteCostItem,
    toggleChecklist,
    updateChecklistName,
    addChecklistItem,
    deleteChecklistItem,
    updateDistribution,
    resetDistribution,
    updateRevenueField,
    updateExpenseField,
    updateExpenseItem,
    addExpenseItem,
    deleteExpenseItem,
    updateScenario,
    updatePhase,
    addPhase,
    deletePhase,
    updateObservations,
    saveDraft,
    openSavedDraft,
    importProjectFile,
    loadSample,
    resetBlank,
    clearStep,
  };
}
