/** Shared formatter for decoded token values used by Markdown and graph output. */
// @ts-nocheck

// 

export function formatValueNode(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value !== 'object') return String(value);
  if (Array.isArray(value)) return value.map(formatValueNode).filter(Boolean).join(', ');
  if (!isRecord(value)) return '';

  const colorKeys = ['red', 'green', 'blue', 'alpha'];
  if (Object.keys(value).length > 0 && Object.keys(value).every((key) => colorKeys.includes(key))) {
    const red = readFiniteNumber(value, 'red', 0);
    const green = readFiniteNumber(value, 'green', 0);
    const blue = readFiniteNumber(value, 'blue', 0);
    const alpha = readFiniteNumber(value, 'alpha', 1);
    if (red === null || green === null || blue === null || alpha === null) return '';
    if (alpha < 0.9999) return `rgba(${Math.round(red * 255)}, ${Math.round(green * 255)}, ${Math.round(blue * 255)}, ${alpha.toFixed(2)})`;
    return `#${channelHex(red)}${channelHex(green)}${channelHex(blue)}`;
  }
  if (typeof value.unit === 'string' && Object.keys(value).every((key) => key === 'unit' || key === 'value')) {
    const raw = value.value;
    if (raw != null && (typeof raw !== 'number' || !Number.isFinite(raw))) return '';
    return `${raw == null ? 0 : raw}${normalizeUnit(value.unit)}`;
  }
  if ('values' in value && Array.isArray(value.values)) return value.values.map(formatValueNode).filter(Boolean).join(', ');
  if ('family' in value || 'defaultSize' in value || 'corners' in value) {
    return [typeof value.family === 'string' ? readableShapeFamily(value.family) : '', value.defaultSize ? formatValueNode(value.defaultSize) : '',
      Array.isArray(value.corners) ? value.corners.map(formatValueNode).filter(Boolean).join(', ') : ''].filter(Boolean).join(' ');
  }
  if ('fontNames' in value || 'fontWeight' in value || 'fontSize' in value || 'lineHeight' in value) {
    return [value.fontNames ? formatValueNode(value.fontNames) : '', typeof value.fontWeight === 'number' ? String(value.fontWeight) : '',
      value.fontSize ? formatValueNode(value.fontSize) : '', value.lineHeight ? formatValueNode(value.lineHeight) : ''].filter(Boolean).join(' ');
  }
  return '';
}

function readableShapeFamily(value: string): string {
  return value.replace(/^SHAPE_FAMILY_/, '').toLowerCase().replace(/_/g, ' ');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readFiniteNumber(value: Record<string, unknown>, key: string, fallback: number): number | null {
  if (!Object.prototype.hasOwnProperty.call(value, key) || value[key] == null) return fallback;
  return typeof value[key] === 'number' && Number.isFinite(value[key]) ? value[key] : null;
}

function normalizeUnit(unit: string): string {
  if (unit === 'DIPS') return 'dp';
  if (unit === 'POINTS' || unit === 'SP') return 'sp';
  return unit.toLowerCase();
}

function channelHex(value: number): string {
  return Math.round(value * 255).toString(16).padStart(2, '0');
}
