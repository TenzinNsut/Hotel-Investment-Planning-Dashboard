import { useCallback, useEffect, useRef, useState } from 'react';
import { STEPS } from './data/constants';
import { useProject } from './hooks/useProject';
import { hasSavedDraft } from './lib/storage';

const STEP_STORAGE_KEY = 'ddl-hospitality-step';

function getInitialStep(): number {
  try {
    const raw = localStorage.getItem(STEP_STORAGE_KEY);
    if (raw === null) return 0;
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed < STEPS.length) {
      return parsed;
    }
  } catch {
    // Ignore storage errors and start at step 0.
  }
  return 0;
}
import { MobileStepDrawer } from './components/layout/MobileStepDrawer';
import { Sidebar } from './components/layout/Sidebar';
import { StepFooter } from './components/layout/StepFooter';
import { Topbar } from './components/layout/Topbar';
import { ReportView } from './components/report/ReportView';
import { ClearDataModal, type ClearScope } from './components/ui/ClearDataModal';
import { Toast } from './components/ui/Toast';
import { CostStep } from './steps/CostStep';
import { DashboardStep } from './steps/DashboardStep';
import { DistributionStep } from './steps/DistributionStep';
import { PhasesStep } from './steps/PhasesStep';
import { ProfileStep } from './steps/ProfileStep';
import { RevenueStep } from './steps/RevenueStep';
import { ScenariosStep } from './steps/ScenariosStep';
import { SpacesStep } from './steps/SpacesStep';

export default function App() {
  const planner = useProject();
  const [step, setStep] = useState<number>(getInitialStep);
  const [showReport, setShowReport] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleConfirmClear = useCallback(
    (scope: ClearScope) => {
      if (scope === 'step') {
        planner.clearStep(step, STEPS[step].title);
      } else {
        planner.resetBlank();
        setStep(0);
        try {
          localStorage.removeItem(STEP_STORAGE_KEY);
        } catch {
          // Ignore storage errors.
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [planner, step]
  );

  const goToStep = useCallback((nextIndex: number) => {
    const bounded = Math.max(0, Math.min(STEPS.length - 1, nextIndex));
    setShowReport(false);
    setStep(bounded);
    try {
      localStorage.setItem(STEP_STORAGE_KEY, String(bounded));
    } catch {
      // Ignore storage errors.
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenDraft = useCallback(() => {
    if (hasSavedDraft()) {
      planner.openSavedDraft();
    } else {
      fileInputRef.current?.click();
    }
  }, [planner]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  const activeStep = STEPS[step];

  if (showReport) {
    return (
      <>
        <ReportView
          project={planner.project}
          calc={planner.calc}
          onBack={() => {
            setShowReport(false);
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
        />
        <Toast message={planner.toastMessage} />
      </>
    );
  }

  return (
    <div className="app-root">
      <Topbar
        saveState={planner.saveState}
        onGoHome={() => goToStep(0)}
        onSave={planner.saveDraft}
        onOpen={handleOpenDraft}
        onLoadSample={planner.loadSample}
        onClearData={() => setClearModalOpen(true)}
        onPrepareReport={() => {
          setShowReport(true);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onOpenMobileMenu={() => setDrawerOpen(true)}
        showMenuButton
      />

      <div className="shell">
        <Sidebar currentStep={step} onSelectStep={goToStep} />

        <main className="main">
          <div className="mobile-step-bar">
            <span className="mobile-step">
              STEP {step + 1} OF {STEPS.length} · {activeStep.title.toUpperCase()}
            </span>
            <div className="mobile-progress-track" aria-hidden="true">
              <span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </div>
          </div>

          <header className="workspace-head">
            <div>
              <div className="eyebrow">
                STEP {String(step + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}
              </div>
              <h1>{activeStep.title}</h1>
              <p className="intro">{activeStep.intro}</p>
            </div>
            <div className="project-chip">
              <span className="chip-dot" aria-hidden="true" />
              <span>{planner.project.profile.projectName || 'New project'}</span>
            </div>
          </header>

          <div className="step-content">
            {step === 0 && (
              <ProfileStep
                project={planner.project}
                onUpdateProfile={planner.updateProfile}
                onLoadSample={planner.loadSample}
              />
            )}
            {step === 1 && (
              <SpacesStep
                project={planner.project}
                calc={planner.calc}
                onUpdateTotalArea={planner.updateTotalArea}
                onUpdateRooms={planner.updateSpaceRooms}
                onUpdateSpaceArea={planner.updateSpaceArea}
              />
            )}
            {step === 2 && (
              <CostStep
                project={planner.project}
                calc={planner.calc}
                onUpdateCostField={planner.updateCostField}
                onUpdateCostItem={planner.updateCostItem}
                onAddCostItem={planner.addCostItem}
                onDeleteCostItem={planner.deleteCostItem}
                onToggleChecklist={planner.toggleChecklist}
                onAddChecklistItem={planner.addChecklistItem}
              />
            )}
            {step === 3 && (
              <DistributionStep
                project={planner.project}
                calc={planner.calc}
                onUpdateDistribution={planner.updateDistribution}
                onResetDistribution={planner.resetDistribution}
              />
            )}
            {step === 4 && (
              <RevenueStep
                project={planner.project}
                calc={planner.calc}
                onUpdateRevenueField={planner.updateRevenueField}
                onUpdateScenario={planner.updateScenario}
                onUpdateExpenseField={planner.updateExpenseField}
                onUpdateExpenseItem={planner.updateExpenseItem}
                onAddExpenseItem={planner.addExpenseItem}
                onDeleteExpenseItem={planner.deleteExpenseItem}
              />
            )}
            {step === 5 && (
              <ScenariosStep
                project={planner.project}
                calc={planner.calc}
                onUpdateScenario={planner.updateScenario}
              />
            )}
            {step === 6 && (
              <PhasesStep
                project={planner.project}
                calc={planner.calc}
                onUpdatePhase={planner.updatePhase}
                onAddPhase={planner.addPhase}
                onDeletePhase={planner.deletePhase}
              />
            )}
            {step === 7 && (
              <DashboardStep
                project={planner.project}
                calc={planner.calc}
                onUpdateObservations={planner.updateObservations}
              />
            )}
          </div>

          <StepFooter
            currentStep={step}
            onBack={() => goToStep(step - 1)}
            onNext={() =>
              step === STEPS.length - 1
                ? setShowReport(true)
                : goToStep(step + 1)
            }
          />
        </main>
      </div>

      <MobileStepDrawer
        open={drawerOpen}
        currentStep={step}
        onClose={() => setDrawerOpen(false)}
        onSelectStep={goToStep}
        onSave={planner.saveDraft}
        onOpen={handleOpenDraft}
        onLoadSample={planner.loadSample}
        onResetBlank={() => setClearModalOpen(true)}
      />

      <ClearDataModal
        open={clearModalOpen}
        currentStep={step}
        onClose={() => setClearModalOpen(false)}
        onConfirm={handleConfirmClear}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            void planner.importProjectFile(file);
          }
          event.target.value = '';
        }}
      />

      <Toast message={planner.toastMessage} />
    </div>
  );
}
