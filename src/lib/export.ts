import { SCENARIO_KEYS } from '../data/constants';
import type { CalculatedProject, Project } from '../types/project';
import { slugifyFilename } from './format';

function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportProjectJson(project: Project): void {
  const filename = `${slugifyFilename(project.profile.projectName)}.json`;
  triggerDownload(filename, JSON.stringify(project, null, 2), 'application/json');
}

export function exportProjectCsv(project: Project, calc: CalculatedProject): void {
  const rows: Array<Array<string | number>> = [
    ['Section', 'Item', 'Value', 'Unit', 'Notes'],
    ['Project', 'Name', project.profile.projectName, '', ''],
    ['Project', 'Client', project.profile.clientName, '', ''],
    ['Project', 'Location', project.profile.location, '', ''],
    ['Space', 'Total built-up area', project.spaces.totalArea, 'sq.ft', ''],
    ...Object.entries(project.spaces.areas).map(([name, value]) => ['Space', name, value, 'sq.ft', '']),
    ...(project.cost.mode === 'area'
      ? [
          [
            'Cost',
            'Base construction (area mode)',
            calc.cost.groups.core,
            'INR',
            `${calc.spaces.total} sq.ft @ ${project.cost.blendedRate ?? 0}/sq.ft`,
          ],
          ['Cost', 'Services / MEP', calc.cost.groups.services, 'INR', `${project.cost.serviceAllowance ?? 0}% of base`],
          ['Cost', 'Interior & FF&E', calc.cost.groups.interior, 'INR', `${project.cost.interiorAllowance ?? 0}% of base`],
          ['Cost', 'External works', calc.cost.groups.site, 'INR', `${project.cost.externalAllowance ?? 0}% of base`],
          ['Cost', 'Professional fees', calc.cost.groups.fees, 'INR', `${project.cost.professionalFeePct ?? 0}% of base`],
          ['Cost', 'Other development expenditure', calc.cost.groups.other, 'INR', 'Allowance'],
        ]
      : calc.cost.rows.map((row) => [
          'Cost',
          row.description,
          row.amount,
          'INR',
          `Quantity ${row.quantity} ${row.unit}; rate ${row.rate}; ${row.notes ?? ''}`,
        ])),
    ['Cost', 'Total project cost', calc.cost.total, 'INR', ''],
    ['Investment', 'Available capital', calc.capital, 'INR', ''],
    ['Investment', 'Funding gap', calc.gap, 'INR', ''],
    ...SCENARIO_KEYS.flatMap((key) => [
      [`Scenario ${key}`, 'Annual revenue', calc.scenarios[key].revenue, 'INR', ''],
      [`Scenario ${key}`, 'Operating expenditure', calc.scenarios[key].expenses, 'INR', ''],
      [`Scenario ${key}`, 'EBITDA', calc.scenarios[key].ebitda, 'INR', ''],
      [`Scenario ${key}`, 'EBITDA margin', calc.scenarios[key].margin, '%', ''],
    ]),
    ...project.phases.map((phase) => [
      'Phase',
      phase.name,
      phase.allocation,
      '% of budget',
      `${phase.rooms} rooms; ${phase.date}; ${phase.description}`,
    ]),
  ];

  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\r\n');

  const filename = `${slugifyFilename(project.profile.projectName, 'ddl-project')}-detail.csv`;
  triggerDownload(filename, `\ufeff${csv}`, 'text/csv;charset=utf-8');
}
