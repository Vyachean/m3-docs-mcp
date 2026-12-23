// @ts-nocheck
// 
import { describe, expect, it } from 'vitest';
import { extractContentPageToMaterialPage } from '../src/json-extraction/extract-content-page.js';

const LONG_TEXT = 'Material components use explicit structure, hierarchy, semantics, and interaction guidance so applications remain understandable and consistent across supported platforms.';

function contentPage(title = 'Buttons') {
  return {
    title,
    sections: [
      {
        title: 'Overview',
        blocks: [{ title: 'Usage', chunks: [{ htmlValue: `<p>${LONG_TEXT}</p>` }] }]
      }
    ]
  };
}

const noResource = async () => null;

describe('extractContentPageToMaterialPage page composition', () => {
  it('honors title overrides, selected section indices, and capturedAt', async () => {
    const capturedAt = '2026-08-17T00:00:00.000Z';
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/components/buttons/specs',
      pageData: { title: 'Page-data title' },
      contentPage: {
        title: 'Original title',
        sections: [
          { title: 'Overview', blocks: [{ chunks: [{ htmlValue: `<p>${LONG_TEXT}</p>` }] }] },
          { title: 'Specifications', blocks: [{ title: 'Sizing', chunks: [{ htmlValue: `<p>${LONG_TEXT} Specifications are selected for this tab.</p>` }] }] }
        ]
      },
      capturedAt,
      fetchResource: noResource,
      sectionIndices: [1, 99],
      titleOverride: 'Button specifications'
    });

    expect(result.fallbackReason).toBeNull();
    expect(result.page.title).toBe('Button specifications');
    expect(result.page.headings).toEqual(['Button specifications', 'Specifications']);
    expect(result.page.capturedAt).toBe(capturedAt);
    expect(result.page.path).toBe('components/buttons/specs.md');
    expect(result.page.markdown).toContain('# Button specifications');
    expect(result.page.markdown).toContain('## Specifications');
    expect(result.page.markdown).toContain('### Sizing');
    expect(result.page.markdown).not.toContain('## Overview');
    expect(result.pageDiagnostic.noSections).toBe(false);
    expect(result.pageDiagnostic.hasTitle).toBe(true);
  });

  it('renders fallback HTML but still reports that structured sections are missing', async () => {
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/foundations/fallback',
      pageData: null,
      contentPage: { title: 'Fallback page', htmlValue: `<p>${LONG_TEXT}</p>` },
      fetchResource: noResource
    });

    expect(result.page.markdown).toContain(LONG_TEXT);
    expect(result.pageDiagnostic.noSections).toBe(true);
    expect(result.fallbackReason).toBe('json-no-sections');
    expect(result.pageDiagnostic.suspiciousReasons).toContain('json-no-sections');
  });
});

describe('extractContentPageToMaterialPage route identity', () => {
  it('accepts source, canonical, and virtual routes supplied by the route plan', async () => {
    for (const pathname of ['/components/buttons', '/components/buttons/overview', '/components/buttons/specs']) {
      const result = await extractContentPageToMaterialPage({
        url: 'https://m3.material.io/components/buttons/specs',
        pageData: { title: 'Buttons', path: pathname },
        contentPage: contentPage(),
        fetchResource: noResource,
        routeValidation: {
          sourceRoute: '/components/buttons',
          canonicalRoute: '/components/buttons/overview',
          virtualRoute: '/components/buttons/specs'
        }
      });

      expect(result.pageDiagnostic.actualRoute).toBe(pathname);
      expect(result.pageDiagnostic.expectedRoute).toBe('/components/buttons/specs');
      expect(result.pageDiagnostic.routeTitlePathMismatch).toBe(false);
      expect(result.fallbackReason).toBeNull();
    }
  });

  it('reports a route mismatch when neither route nor page identity matches', async () => {
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/components/buttons/specs',
      pageData: { title: 'Dialogs', path: '/components/dialogs', pageCanonId: 'dialogs-canon' },
      contentPage: contentPage('Dialogs'),
      fetchResource: noResource,
      routeValidation: {
        sourceRoute: '/components/buttons',
        canonicalRoute: '/components/buttons/overview',
        virtualRoute: '/components/buttons/specs',
        expectedPageCanonId: 'buttons-canon'
      }
    });

    expect(result.pageDiagnostic.routeTitlePathMismatch).toBe(true);
    expect(result.pageDiagnostic.actualRoute).toBe('/components/dialogs');
    expect(result.pageDiagnostic.pageCanonId).toBe('dialogs-canon');
    expect(result.fallbackReason).toBe('json-route-mismatch');
  });

  it('accepts a mismatched route when the canonical page identity matches case-insensitively', async () => {
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/components/buttons/specs',
      pageData: { title: 'Dialogs', path: '/components/dialogs', pageCanonId: 'BUTTONS-CANON' },
      contentPage: contentPage('Dialogs'),
      fetchResource: noResource,
      routeValidation: { expectedPageCanonId: 'buttons-canon' }
    });

    expect(result.pageDiagnostic.routeTitlePathMismatch).toBe(false);
    expect(result.pageDiagnostic.pageCanonId).toBe('BUTTONS-CANON');
    expect(result.fallbackReason).toBeNull();
  });

  it('uses exportedCarbonFileId as the fallback expected page identity', async () => {
    const page = contentPage('Dialogs') as Record<string, unknown>;
    page.pageCanonicalId = 'BUTTONS-CANON';
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/components/buttons/specs',
      pageData: { title: 'Dialogs', path: '/components/dialogs' },
      contentPage: page,
      fetchResource: noResource,
      routeValidation: { exportedCarbonFileId: 'buttons-canon.json' }
    });

    expect(result.pageDiagnostic.pageCanonId).toBe('BUTTONS-CANON');
    expect(result.pageDiagnostic.exportedCarbonFileId).toBe('buttons-canon.json');
    expect(result.pageDiagnostic.routeTitlePathMismatch).toBe(false);
    expect(result.fallbackReason).toBeNull();
  });
});

describe('extractContentPageToMaterialPage fallback and inferred chunk contracts', () => {
  it('gives a missing title precedence over other quality failures', async () => {
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/foundations/untitled',
      pageData: null,
      contentPage: {
        sections: [{ title: 'Section', blocks: [{ chunks: [{ htmlValue: `<p>${LONG_TEXT}</p>` }] }] }]
      },
      fetchResource: noResource
    });

    expect(result.page.title).toBe('Material 3 page');
    expect(result.pageDiagnostic.hasTitle).toBe(false);
    expect(result.fallbackReason).toBe('json-title-missing');
  });

  it('reports short content before the general quality threshold', async () => {
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/foundations/short',
      pageData: null,
      contentPage: {
        title: 'Short page',
        sections: [{ title: 'Overview', blocks: [{ chunks: [{ htmlValue: '<p>Short.</p>' }] }] }]
      },
      fetchResource: noResource
    });

    expect(result.pageDiagnostic.hasTitle).toBe(true);
    expect(result.pageDiagnostic.noSections).toBe(false);
    expect(result.fallbackReason).toBe('json-suspicious-content');
  });

  it('infers text, image, video, resource, and unknown chunks when explicit type fields are absent', async () => {
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/foundations/inferred-content',
      pageData: null,
      contentPage: {
        title: 'Inferred content',
        sections: [{
          title: 'Media',
          blocks: [{
            chunks: [
              { htmlValue: `<p>${LONG_TEXT}</p>` },
              { src: 'https://example.test/image=w40', alt: 'Example image', caption: 'Image caption' },
              { embedUrl: 'https://example.test/video', title: 'Demo', description: 'Video footer' },
              { libraryModuleType: 'UNSUPPORTED_WIDGET', resourceName: 'resource-1' },
              { mystery: 'value' }
            ]
          }]
        }]
      },
      fetchResource: noResource
    });

    expect(result.page.markdown).toContain(LONG_TEXT);
    expect(result.page.markdown).toContain('Example image');
    expect(result.page.markdown).toContain('Image caption');
    expect(result.page.markdown).toContain('[Video: Demo]');
    expect(result.page.markdown).not.toContain('https://example.test/video');
    expect(result.page.markdown).toContain('Video footer');
    expect(result.page.markdown).toContain('Material resource placeholder: UNSUPPORTED_WIDGET');
    expect(result.page.markdown).toContain('Unsupported Material chunk: UNKNOWN_CHUNK');
    expect(result.pageDiagnostic.imageCount).toBe(1);
    expect(result.pageDiagnostic.videoCount).toBe(1);
    expect(result.pageDiagnostic.unknownResourceTypes).toContain('UNSUPPORTED_WIDGET');
    expect(result.pageDiagnostic.unknownChunkTypes).toContain('UNKNOWN_CHUNK');
    expect(result.pageDiagnostic.unresolvedResourceCount).toBe(2);
  });

  it('labels video captions and converts caption HTML to Markdown', async () => {
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/foundations/video-example',
      pageData: null,
      contentPage: {
        title: 'Video example',
        sections: [{ title: 'Examples', blocks: [{ chunks: [{
          contentChunkType: 'VIDEO',
          title: 'Demo',
          embedUrl: 'https://example.test/video',
          captionModifier: "DON'T",
          caption: '<p>Hide the control from users<br><strong>when unavailable</strong></p>'
        }] }] }]
      },
      fetchResource: noResource
    });

    expect(result.page.markdown).toContain("Don't: Hide the control from users\n**when unavailable**");
    expect(result.page.markdown).not.toMatch(/<\/?(?:p|br|strong|span)\b/i);
    expect(result.page.markdown).not.toContain('https://example.test/video');
  });

  it('labels image captions and converts list HTML in the caption', async () => {
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/foundations/image-example',
      pageData: null,
      contentPage: {
        title: 'Image example',
        sections: [{ title: 'Examples', blocks: [{ chunks: [{
          contentChunkType: 'IMAGE',
          imageUrl: 'https://example.test/image',
          altText: 'Example',
          captionModifier: 'DO',
          footer: '<p>Keep the control visible</p><ul><li>For keyboard users</li></ul>'
        }] }] }]
      },
      fetchResource: noResource
    });

    expect(result.page.markdown).toContain('Do: Keep the control visible\n\n- For keyboard users');
    expect(result.page.markdown).not.toMatch(/<\/?(?:p|li|ul)\b/i);
  });

  it.each([
    ['Do', 'Keep the control visible'],
    ["Don't", 'Hide the control from users'],
    ['Caution', 'This can cause confusion']
  ])('preserves the %s label on image captions', async (label, caption) => {
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/foundations/labeled-example',
      pageData: null,
      contentPage: {
        title: 'Labeled example',
        sections: [{ title: 'Examples', blocks: [{ chunks: [{
          contentChunkType: 'IMAGE', imageUrl: 'https://example.test/image', footer: caption, captionModifier: label.toUpperCase().replace('DON’T', "DON'T")
        }] }] }]
      },
      fetchResource: noResource
    });

    expect(result.page.markdown).toContain(`${label}: ${caption}`);
  });

  it('does not duplicate a Don’t label when an HTML caption starts with a curly apostrophe', async () => {
    const caption = '<p>Don’t hide the control from users</p>';
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/foundations/labeled-example',
      pageData: null,
      contentPage: {
        title: 'Labeled example',
        sections: [{ title: 'Examples', blocks: [{ chunks: [{
          contentChunkType: 'IMAGE', imageUrl: 'https://example.test/image', footer: caption, captionModifier: "DON'T"
        }] }] }]
      },
      fetchResource: noResource
    });

    expect(result.page.markdown).not.toContain("Don't: <p>");
    expect(result.page.markdown).toContain("Don’t hide the control from users");
  });

  it.each(['IMAGE', 'VIDEO'] as const)('keeps a caption label on the same line as a <p>-wrapped %s footer', async (contentChunkType) => {
    const result = await extractContentPageToMaterialPage({
      url: 'https://m3.material.io/foundations/labeled-media-example',
      pageData: null,
      contentPage: {
        title: 'Labeled media example',
        sections: [{ title: 'Examples', blocks: [{ chunks: [{
          contentChunkType,
          imageUrl: 'https://example.test/image',
          embedUrl: 'https://example.test/video',
          footer: '<p>Keep the guidance beside its label</p>',
          captionModifier: "DON'T"
        }] }] }]
      },
      fetchResource: noResource
    });

    expect(result.page.markdown).toContain("Don't: Keep the guidance beside its label");
    expect(result.page.markdown).not.toContain("Don't:\n\nKeep the guidance beside its label");
  });
});
