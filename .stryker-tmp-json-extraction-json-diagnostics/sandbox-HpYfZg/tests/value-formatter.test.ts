// @ts-nocheck
import { describe, expect, it } from 'vitest';
import { formatValueNode } from '../src/json-extraction/value-formatter.js';

describe('shared token value formatting', () => {
  it('formats RGB and translucent colors with clamped display precision', () => {
    expect(formatValueNode({ red: 1, green: 0.5, blue: 0 })).toBe('#ff8000');
    expect(formatValueNode({ red: 0, green: 0.5, blue: 1, alpha: 0.5 })).toBe('rgba(0, 128, 255, 0.50)');
    expect(formatValueNode({ red: 0, green: 0, blue: 0, alpha: 0.9999 })).toBe('#000000');
  });

  it('formats nested values, units, shapes, and typography into readable text', () => {
    expect(formatValueNode([{ values: ['first', { unit: 'POINTS', value: 12 }] }, { unit: 'SP', value: 14 }]))
      .toBe('first, 12sp, 14sp');
    expect(formatValueNode({ family: 'SHAPE_FAMILY_ROUNDED_CORNERS', defaultSize: { unit: 'DIPS', value: 8 }, corners: ['top'] }))
      .toBe('rounded corners 8dp top');
    expect(formatValueNode({ fontNames: ['Roboto', 'Arial'], fontWeight: 500, fontSize: { unit: 'SP', value: 16 }, lineHeight: { unit: 'SP', value: 24 } }))
      .toBe('Roboto, Arial 500 16sp 24sp');
  });

  it('omits unsupported and malformed values without throwing', () => {
    expect(formatValueNode({ red: 0, green: '0', blue: 1 })).toBe('');
    expect(formatValueNode({ unit: 'DIPS', value: Number.POSITIVE_INFINITY })).toBe('');
    expect(formatValueNode({ unrelated: true })).toBe('');
    expect(formatValueNode([null, undefined, {}, 'kept'])).toBe('kept');
  });

  it('formats omitted color channels and dimension values using DSDB zero omission', () => {
    expect(formatValueNode({ alpha: 1 })).toBe('#000000');
    expect(formatValueNode({ unit: 'DIPS' })).toBe('0dp');
  });
});
