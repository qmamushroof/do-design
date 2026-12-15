// Minimal color parsing + WCAG contrast. Supports hex, rgb(a), hsl(a), oklch, oklab.
// Generated from src/skill/scripts/lib/color.mts in the do-design repo. Do not edit the .mjs.

/** sRGB color with channels in 0..1 and alpha in 0..1. */
export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}
export type Rgb = Pick<Rgba, 'r' | 'g' | 'b'>;
/** OKLCH: L 0..1, C chroma, H hue in degrees. */
export interface Oklch {
  L: number;
  C: number;
  H: number;
}
type Triple = [number, number, number];

const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));

function num(v: string | undefined, scale = 1): number {
  const t = String(v).trim();
  if (t.endsWith('%')) return (parseFloat(t) / 100) * scale;
  return parseFloat(t);
}

function srgbFromLinear(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

function oklabToSrgb(L: number, a: number, b: number): Triple {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const lin: Triple = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return [clamp(srgbFromLinear(lin[0])), clamp(srgbFromLinear(lin[1])), clamp(srgbFromLinear(lin[2]))];
}

function hslToRgb(h: number, s: number, l: number): Triple {
  const k = (n: number): number => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number): number => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
}

/** Parse a CSS color string → {r,g,b,a} with r,g,b in 0..1, or null. */
export function parseColor(input: unknown): Rgba | null {
  if (!input) return null;
  const s = String(input).trim().toLowerCase();
  if (s === 'white') return { r: 1, g: 1, b: 1, a: 1 };
  if (s === 'black') return { r: 0, g: 0, b: 0, a: 1 };
  if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  const hex = s.match(/^#([0-9a-f]{3,8})$/);
  if (hex) {
    let h = hex[1] ?? '';
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    const n = (i: number): number => parseInt(h.slice(i, i + 2), 16) / 255;
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) : 1 };
  }
  const m = s.match(/^(rgba?|hsla?|oklch|oklab)\(([^)]+)\)$/);
  if (!m) return null;
  const parts = (m[2] ?? '').replace(/\s*\/\s*/, ' / ').replace(/,/g, ' ').split(/\s+/).filter(Boolean);
  const slash = parts.indexOf('/');
  const alpha = slash >= 0 ? num(parts[slash + 1], 1) : parts.length === 4 ? num(parts[3], 1) : 1;
  const p0 = parts[0] ?? '', p1 = parts[1] ?? '', p2 = parts[2] ?? '';
  let rgb: Triple;
  switch (m[1]) {
    case 'rgb': case 'rgba': {
      const ch = (v: string): number => (v.endsWith('%') ? num(v, 1) : parseFloat(v) / 255);
      rgb = [ch(p0), ch(p1), ch(p2)];
      break;
    }
    case 'hsl': case 'hsla':
      rgb = hslToRgb(parseFloat(p0), num(p1.endsWith('%') ? p1 : p1 + '%', 1), num(p2.endsWith('%') ? p2 : p2 + '%', 1));
      break;
    case 'oklch': {
      const L = num(p0, 1), C = num(p1, 0.4), H = (parseFloat(p2) || 0) * (Math.PI / 180);
      rgb = oklabToSrgb(L, C * Math.cos(H), C * Math.sin(H));
      break;
    }
    default: // oklab
      rgb = oklabToSrgb(num(p0, 1), num(p1, 0.4), num(p2, 0.4));
      break;
  }
  return { r: rgb[0], g: rgb[1], b: rgb[2], a: alpha };
}

/** Composite fg over opaque bg. */
export function over(fg: Rgb & { a?: number }, bg: Rgb): Rgba {
  const a = fg.a ?? 1;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
}

const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

export function luminance({ r, g, b }: Rgb): number {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function contrast(fg: Rgba, bg: Rgba): number {
  const base = bg.a < 1 ? over(bg, { r: 1, g: 1, b: 1 }) : bg;
  const f = fg.a < 1 ? over(fg, base) : fg;
  const l1 = Math.max(luminance(f), luminance(base));
  const l2 = Math.min(luminance(f), luminance(base));
  return (l1 + 0.05) / (l2 + 0.05);
}

export function toHex({ r, g, b }: Rgb): string {
  return '#' + [r, g, b].map((c) => Math.round(clamp(c) * 255).toString(16).padStart(2, '0')).join('');
}

/** sRGB {r,g,b} (0..1) → { L, C, H } in OKLCH (H in degrees). */
export function toOklch({ r, g, b }: Rgb): Oklch {
  const R = toLinear(r), G = toLinear(g), B = toLinear(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(a, bb), H: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 };
}

export const COLOR_RE = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\([^)]*\)/g;
