// @ts-nocheck
// 
import { describe, expect, it } from 'vitest';
import { formatValueNode } from '../src/json-extraction/value-formatter.js';

describe('shared token value formatting', () => {
  it('formats omitted color channels and dimension values using DSDB zero omission', () => {
    expect(formatValueNode({ alpha: 1 })).toBe('#000000');
    expect(formatValueNode({ unit: 'DIPS' })).toBe('0dp');
  });
});
