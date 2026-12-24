import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

describe('package lifecycle scripts', () => {
  it('does not define scripts that make npm prepare Git dependencies', async () => {
    const packageJson: unknown = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
    expect(packageJson).toMatchObject({
      scripts: expect.not.objectContaining({
        build: expect.anything(),
        prepare: expect.anything(),
        prepack: expect.anything(),
        install: expect.anything(),
      }),
    });
  });
});
