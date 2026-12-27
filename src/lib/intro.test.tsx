import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { IntroView } from '../components/layout/IntroView';

describe('IntroView', () => {
  it('renders the introduction, key points, note, and primary CTA', () => {
    const html = renderToStaticMarkup(
      <IntroView hasExistingDraft={false} onBegin={() => {}} onLoadSample={() => {}} />
    );

    expect(html).toContain('DORJE DESIGN LAB');
    expect(html).toContain('Hospitality Investment Planner');
    expect(html).toContain('Plan your project with financial clarity.');
    expect(html).toContain('About this tool');
    expect(html).toContain('What you can explore');
    expect(html).toContain('A note before you begin');
    expect(html).toContain('Estimated time: 5–10 minutes · All financial values in INR');
    expect(html).toContain('Begin Investment Planning →');
    expect(html).toContain('Load sample project');
  });

  it('shows Resume CTA when an existing draft is present', () => {
    const html = renderToStaticMarkup(
      <IntroView hasExistingDraft onBegin={() => {}} onLoadSample={() => {}} />
    );

    expect(html).toContain('Resume Investment Planning →');
  });
});
