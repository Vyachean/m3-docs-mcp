// @ts-nocheck
// 
import { describe, expect, it } from 'vitest';
import {
  createMaterialPageFromBody,
  extractMaterialPageFromHtml,
  markdownTable,
  preferLargeImageUrl,
  renderDecodedSections,
  renderHtmlToMarkdown,
  renderImageMarkdown,
  renderResourcePlaceholder,
  renderStatusTableMarkdown,
  renderVideoMarkdown,
  stripMarkdown
} from '../src/json-extraction/render-markdown.js';
import type { DecodedContentSection } from '../src/json-extraction/schemas.js';

describe('createMaterialPageFromBody', () => {
  it('builds stable page metadata, frontmatter, path, section, and plain text', () => {
    const page = createMaterialPageFromBody({
      url: 'https://m3.material.io/components/buttons/specs',
      capturedAt: '2026-08-17T00:00:00.000Z',
      title: 'Buttons "specs"',
      headings: ['Buttons', 'Sizing'],
      body: '  # Buttons\n\nUse **strong** [guidance](https://example.test) and ![diagram](https://example.test/image).  '
    });

    expect(page).toMatchObject({
      title: 'Buttons "specs"',
      url: 'https://m3.material.io/components/buttons/specs',
      path: 'components/buttons/specs.md',
      section: 'components/buttons',
      headings: ['Buttons', 'Sizing'],
      text: 'Buttons Use strong guidance and diagram.',
      capturedAt: '2026-08-17T00:00:00.000Z'
    });
    expect(page.id).toMatch(/^[a-f0-9]{16}$/);
    expect(page.markdown).toContain('title: "Buttons \\"specs\\""');
    expect(page.markdown).toContain('sourceUrl: https://m3.material.io/components/buttons/specs');
    expect(page.markdown).toContain('section: components/buttons');
    expect(page.markdown).toContain('capturedAt: 2026-08-17T00:00:00.000Z');
    expect(page.markdown).toContain('\n\n# Buttons\n');
  });
});

describe('standalone media and placeholder rendering', () => {
  it('renders images with preferred sizing, captions, and empty-url handling', () => {
    expect(renderImageMarkdown(' https://example.test/image=w40 ', 'Diagram', ' Caption ')).toBe(
      '[Image: Diagram]\n\nCaption'
    );
    expect(renderImageMarkdown('https://example.test/image=w1200', null, null)).toBe(
      ''
    );
    expect(renderImageMarkdown('   ', 'Ignored')).toBe('[Image: Ignored]');
    expect(renderImageMarkdown(null)).toBe('');
  });

  it('renders videos using title/alt fallback order without exposing media URLs', () => {
    expect(renderVideoMarkdown({
      url: ' https://example.test/demo.mp4 ',
      title: ' Demo ',
      altText: 'Alternative',
      footer: ' Footer '
    })).toBe('[Video: Demo]\n\nFooter');

    expect(renderVideoMarkdown({ title: ' ', altText: ' Alternative ' })).toBe('[Video: Alternative]');
    expect(renderVideoMarkdown({})).toBe('[Video: Video]');
  });

  it('renders resource placeholders with an explicit label and compact details', () => {
    expect(renderResourcePlaceholder('UNKNOWN_RESOURCE', { resource: 'button', reason: 'missing' })).toBe(
      '> Material resource placeholder: UNKNOWN_RESOURCE\n> {"resource":"button","reason":"missing"}'
    );
  });
});

describe('presentational HTML conversion', () => {
  it('converts paragraphs, breaks, emphasis, and lists while keeping table cells intact', () => {
    expect(renderHtmlToMarkdown('<p>One<br>two <strong>bold</strong></p><ol><li>First</li><li>Second</li></ol><span>plain</span>')).toContain('One\ntwo **bold**\n\n1. First\n2. Second\n\nplain');
    expect(renderHtmlToMarkdown('<table><tr><td><p>One</p><p>Two</p></td></tr></table>')).toContain('| One / Two |');
  });
});

describe('markdown tables', () => {
  it('returns empty output for empty/zero-width tables and pads ragged rows', () => {
    expect(markdownTable([])).toBe('');
    expect(markdownTable([[]])).toBe('');
    expect(markdownTable([
      ['', 'Value'],
      ['Android'],
      ['Web', 'Available']
    ])).toBe(
      '\n\n| Column 1 | Value |\n| --- | --- |\n| Android |  |\n| Web | Available |\n\n'
    );
  });

  it('renders decoded status tables through the same table contract', () => {
    expect(renderStatusTableMarkdown({
      headers: ['Platform', 'Status'],
      rows: [['Android', 'Available']]
    })).toContain('| Android | Available |');
  });
});

describe('renderDecodedSections', () => {
  it('preserves section/block/chunk order and trims rendered chunks', async () => {
    const sections: DecodedContentSection[] = [{
      title: ' Overview ',
      blocks: [{
        title: ' Usage ',
        chunks: [
          { value: 'first' },
          { value: 'second' }
        ]
      }]
    }, {
      title: ' ',
      blocks: [{ title: null, chunks: [{ value: 'third' }] }]
    }];

    await expect(renderDecodedSections(sections, async (chunk) => `  ${chunk.value ?? ''}  `)).resolves.toEqual([
      '## Overview',
      '### Usage',
      'first',
      'second',
      'third'
    ]);
  });
});

describe('Markdown normalization utilities', () => {
  it.each(["Do", "Don't", 'Caution'])('keeps a %s caption and its text on one line after HTML rendering', (label) => {
    const page = extractMaterialPageFromHtml(
      `<main><h1>Example</h1><p>${label}:</p><p>Keep this guidance together.</p></main>`,
      'https://m3.material.io/foundations/example',
      '2026-08-17T00:00:00.000Z'
    );

    expect(page.markdown).toContain(`${label}: Keep this guidance together.`);
    expect(page.markdown).not.toContain(`${label}:\n\nKeep this guidance together.`);
  });

  it('only enlarges undersized Material image parameters', () => {
    expect(preferLargeImageUrl('https://example.test/a=w40')).toBe('https://example.test/a=w1600');
    expect(preferLargeImageUrl('https://example.test/a=w799-c')).toBe('https://example.test/a=w1600-c');
    expect(preferLargeImageUrl('https://example.test/a=w800')).toBe('https://example.test/a=w800');
    expect(preferLargeImageUrl('https://example.test/a=s0')).toBe('https://example.test/a=w1600');
  });

  it('strips Markdown presentation while retaining human-readable labels', () => {
    expect(stripMarkdown(
      '# Heading\n\nUse **bold**, `code`, [guidance](https://example.test), and ![diagram](https://example.test/image).'
    )).toBe('Heading\nUse bold, code, guidance, and diagram.');
  });

  it('normalizes known UI text and punctuation after HTML conversion', () => {
    const markdown = renderHtmlToMarkdown('<p>check do</p><p>close don\'t</p><p>Hello  ,  world !</p>');
    expect(markdown).toContain('Do');
    expect(markdown).toContain("Don't");
    expect(markdown).toContain('Hello, world!');
    expect(markdown).not.toContain('check do');
    expect(markdown).not.toContain('close don');
  });

  it('sanitizes unsafe HTML and honors trimmed metadata overrides', () => {
    const page = extractMaterialPageFromHtml(
      '<main><h1>Original</h1><script>danger()</script><style>.bad{}</style><noscript>noise</noscript><p>Safe text.</p></main>',
      'https://m3.material.io/foundations/safe',
      '2026-08-17T00:00:00.000Z',
      { title: ' Override ', headings: [' One ', ' ', 'Two '] }
    );

    expect(page.title).toBe('Override');
    expect(page.headings).toEqual(['One', 'Two']);
    expect(page.markdown).toContain('Safe text.');
    expect(page.markdown).not.toContain('danger');
    expect(page.markdown).not.toContain('.bad');
    expect(page.markdown).not.toContain('noise');
  });
});
