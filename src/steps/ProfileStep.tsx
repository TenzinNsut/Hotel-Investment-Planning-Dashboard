import {
  FUNDING_OPTIONS,
  LAND_OWNERSHIP_OPTIONS,
  PROJECT_CATEGORIES,
} from '../data/constants';
import { formatMoney } from '../lib/format';
import type { Project } from '../types/project';
import { CurrencyInput } from '../components/ui/CurrencyInput';
import { Field } from '../components/ui/Field';
import { Notice } from '../components/ui/Notice';
import { NumberInput } from '../components/ui/NumberInput';
import { Panel } from '../components/ui/Panel';

interface ProfileStepProps {
  project: Project;
  onUpdateProfile: <K extends keyof Project['profile']>(
    key: K,
    value: Project['profile'][K]
  ) => void;
  onLoadSample: () => void;
}

export function ProfileStep({ project, onUpdateProfile, onLoadSample }: ProfileStepProps) {
  const { profile } = project;
  const isEmpty =
    !profile.projectName && !profile.siteArea && !profile.capital && !project.sample;

  return (
    <>
      <Panel
        title="Project identity"
        description="Enter project details when available. You can save this as a blank draft and complete it later."
      >
        <div className="form-grid">
          <Field label="Project name" htmlFor="profile-projectName">
            <input
              id="profile-projectName"
              type="text"
              value={profile.projectName}
              onChange={(event) => onUpdateProfile('projectName', event.target.value)}
            />
          </Field>

          <Field label="Client name" htmlFor="profile-clientName">
            <input
              id="profile-clientName"
              type="text"
              value={profile.clientName}
              onChange={(event) => onUpdateProfile('clientName', event.target.value)}
            />
          </Field>

          <Field label="Project location" htmlFor="profile-location">
            <input
              id="profile-location"
              type="text"
              value={profile.location}
              onChange={(event) => onUpdateProfile('location', event.target.value)}
            />
          </Field>

          <Field label="Project category" htmlFor="profile-category">
            <select
              id="profile-category"
              value={profile.category}
              onChange={(event) => onUpdateProfile('category', event.target.value)}
            >
              {PROJECT_CATEGORIES.map((option) => (
                <option key={option || 'empty'} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Land ownership" htmlFor="profile-ownership">
            <select
              id="profile-ownership"
              value={profile.ownership}
              onChange={(event) => onUpdateProfile('ownership', event.target.value)}
            >
              {LAND_OWNERSHIP_OPTIONS.map((option) => (
                <option key={option || 'empty'} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Development timeline (months)" htmlFor="profile-timeline">
            <NumberInput
              id="profile-timeline"
              min={0}
              step={1}
              value={profile.timeline}
              onChange={(value) => onUpdateProfile('timeline', value)}
              onEmpty={() => onUpdateProfile('timeline', '')}
            />
          </Field>

          <Field
            label="Site area (sq.m)"
            htmlFor="profile-siteArea"
            help="Suggested built-up area = site area × FAR 1.75 × 10.7639 sq.ft/sq.m."
          >
            <NumberInput
              id="profile-siteArea"
              min={0}
              step="any"
              maxDecimals={4}
              value={profile.siteArea}
              onChange={(value) => onUpdateProfile('siteArea', value)}
              onEmpty={() => onUpdateProfile('siteArea', '')}
            />
          </Field>

          <Field
            label="Available investment (INR)"
            htmlFor="profile-capital"
            help={Number(profile.capital) > 0 ? formatMoney(profile.capital) : undefined}
          >
            <CurrencyInput
              id="profile-capital"
              value={profile.capital}
              onChange={(value) => onUpdateProfile('capital', value)}
            />
          </Field>

          <Field label="Funding arrangement" htmlFor="profile-funding">
            <select
              id="profile-funding"
              value={profile.funding}
              onChange={(event) => onUpdateProfile('funding', event.target.value)}
            >
              {FUNDING_OPTIONS.map((option) => (
                <option key={option || 'empty'} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </Panel>

      {project.sample && (
        <Notice>
          <b>Sample data:</b> Sample figures are illustrative. Replace them with project-specific
          inputs before using outputs.
        </Notice>
      )}

      {isEmpty && (
        <Notice className="notice-action">
          <div>
            <b>Exploring the planner?</b> Start with a pre-filled Manali Valley Retreat sample to
            preview charts, scenarios and the printable report.
          </div>
          <button type="button" className="button" onClick={onLoadSample}>
            Load sample project
          </button>
        </Notice>
      )}
    </>
  );
}
