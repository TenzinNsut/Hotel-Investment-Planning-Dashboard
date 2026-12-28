import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ReportView } from '../components/report/ReportView';
import { createBlankProject, createSampleProject } from '../data/defaults';
import { calculateProject } from './calculations';

describe('ReportView rendering', () => {
  it('renders sample report (itemised + detailed) with sections 1–10 and no phasing', () => {
    const project = createSampleProject();
    const calc = calculateProject(project);
    const html = renderToStaticMarkup(
      <ReportView project={project} calc={calc} onBack={() => {}} />
    );

    expect(html).toContain('Executive summary');
    expect(html).toContain('1 · Project overview');
    expect(html).toContain('2 · Space programme');
    expect(html).toContain('3 · Project cost estimate');
    expect(html).toContain('4 · Investment distribution');
    expect(html).toContain('5 · Revenue assumptions &amp; operating expenditure');
    expect(html).toContain('6 · Financial indicators');
    expect(html).toContain('7 · Scenario comparison');
    expect(html).toContain('8 · Site considerations');
    expect(html).toContain('9 · Recommendations &amp; observations');
    expect(html).toContain('10 · Assumptions &amp; limitations');
    expect(html).not.toContain('Phased development');
    expect(html).not.toContain('NaN');
    expect(html).not.toContain('Infinity');
    expect(html).not.toContain('undefined');
    expect(html).toContain('Back to planner');
    expect(html).toContain('Print / Save PDF');
    expect(html).toContain('Planning a hospitality project in the Himalayas?');
    expect(html).toContain(
      'explore how your investment, site potential and architectural aspirations can come together.'
    );
    expect(html).toContain('Dorje Design Lab – Hospitality Development Consultancy.');
    expect(html).toContain('href="https://www.dorjedesignlab.com/"');
  });

  it('renders sample report in area + overall 40% mode cleanly', () => {
    const project = createSampleProject();
    project.cost.mode = 'area';
    project.expenses.mode = 'overall';
    project.expenses.overallPct = 40;
    const calc = calculateProject(project);
    const html = renderToStaticMarkup(
      <ReportView project={project} calc={calc} onBack={() => {}} />
    );

    expect(html).toContain('Area-based estimate');
    expect(html).toContain('Land acquisition');
    expect(html).toContain('Overall operating expense allowance');
    expect(html).not.toContain('Phased development');
    expect(html).not.toContain('NaN');
    expect(html).not.toContain('Infinity');
  });

  it('renders blank project report cleanly without NaN or errors', () => {
    const project = createBlankProject();
    const calc = calculateProject(project);
    const html = renderToStaticMarkup(
      <ReportView project={project} calc={calc} onBack={() => {}} />
    );

    expect(html).toContain('Untitled project');
    expect(html).toContain('Not available');
    expect(html).not.toContain('Phased development');
    expect(html).not.toContain('NaN');
    expect(html).not.toContain('Infinity');
  });
});
