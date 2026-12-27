import type { SaveState } from '../../types/project';

interface TopbarProps {
  saveState: SaveState;
  onGoHome: () => void;
  onSave: () => void;
  onOpen: () => void;
  onLoadSample: () => void;
  onClearData: () => void;
  onPrepareReport: () => void;
  onOpenMobileMenu: () => void;
  showMenuButton: boolean;
}

const SAVE_LABELS: Record<SaveState, string> = {
  unsaved: 'Draft not saved',
  saved: 'Auto-saved',
  loaded: 'Draft loaded',
  modified: 'Unsaved changes',
};

export function Topbar({
  saveState,
  onGoHome,
  onSave,
  onOpen,
  onLoadSample,
  onClearData,
  onPrepareReport,
  onOpenMobileMenu,
  showMenuButton,
}: TopbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        {showMenuButton && (
          <button
            type="button"
            className="menu-button"
            aria-label="Open planning steps"
            onClick={onOpenMobileMenu}
          >
            <span />
            <span />
            <span />
          </button>
        )}
        <a
          className="brand"
          href="#planner"
          aria-label="DdL home"
          onClick={(event) => {
            event.preventDefault();
            onGoHome();
          }}
        >
          <img className="brand-logo" src="/ddl-logo.jpg" alt="DdL logo" />
          <span>
            DORJE DESIGN LAB
            <small>MANALI · INDIA</small>
          </span>
        </a>
      </div>

      <div className="top-actions">
        <span className={`save-state save-state-${saveState}`}>{SAVE_LABELS[saveState]}</span>
        <button type="button" className="button quiet hide-mobile" onClick={onLoadSample}>
          Load sample
        </button>
        <button type="button" className="button quiet danger-quiet hide-mobile" onClick={onClearData}>
          Clear data
        </button>
        <button type="button" className="button quiet hide-mobile" onClick={onSave}>
          Save draft
        </button>
        <button type="button" className="button quiet hide-mobile" onClick={onOpen}>
          Open draft
        </button>
        <button type="button" className="button dark" onClick={onPrepareReport}>
          Prepare report ↗
        </button>
      </div>
    </header>
  );
}
