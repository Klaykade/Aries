export type C = CanvasRenderingContext2D;

export const TAU = Math.PI * 2;

export type GradientStops = [number, string][];

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const value = Number.parseInt(full, 16);
  if (!Number.isFinite(value) || full.length !== 6) return hex;
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

export function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function roundRectPath(ctx: C, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function polygonPath(ctx: C, points: [number, number][], close = true): void {
  if (points.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  if (close) ctx.closePath();
}

export function linearGradient(
  ctx: C,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: GradientStops,
): CanvasGradient {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

export function radialGradient(
  ctx: C,
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  stops: GradientStops,
): CanvasGradient {
  const gradient = ctx.createRadialGradient(cx, cy, Math.max(0, r0), cx, cy, Math.max(r0 + 0.001, r1));
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

export const GOLD_STOPS: GradientStops = [
  [0, '#6A3F0E'],
  [0.2, '#D4AF37'],
  [0.42, '#FFF0B0'],
  [0.56, '#F5C542'],
  [0.8, '#B07C1A'],
  [1, '#5E360B'],
];

export const GOLD_BRIGHT_STOPS: GradientStops = [
  [0, '#C28A1E'],
  [0.25, '#F5C542'],
  [0.5, '#FFF6D5'],
  [0.74, '#F5C542'],
  [1, '#9E6A14'],
];

export const CRIMSON_STOPS: GradientStops = [
  [0, '#43070C'],
  [0.35, '#8E121A'],
  [0.6, '#D92630'],
  [0.82, '#8E121A'],
  [1, '#36060A'],
];

export const FIRE_STOPS: GradientStops = [
  [0, '#4A0B0A'],
  [0.28, '#B81D24'],
  [0.55, '#FF6A1A'],
  [0.82, '#FFC447'],
  [1, '#FFF2B0'],
];

export function goldGradient(ctx: C, x0: number, y0: number, x1: number, y1: number, bright = false): CanvasGradient {
  return linearGradient(ctx, x0, y0, x1, y1, bright ? GOLD_BRIGHT_STOPS : GOLD_STOPS);
}

export function crimsonGradient(ctx: C, x0: number, y0: number, x1: number, y1: number): CanvasGradient {
  return linearGradient(ctx, x0, y0, x1, y1, CRIMSON_STOPS);
}

export function drawDiamond(ctx: C, cx: number, cy: number, w: number, h: number): void {
  polygonPath(ctx, [
    [cx, cy - h / 2],
    [cx + w / 2, cy],
    [cx, cy + h / 2],
    [cx - w / 2, cy],
  ]);
}

/** Four-point sparkle. */
export function drawStar4(ctx: C, cx: number, cy: number, r: number, color: string, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.12, cy - r * 0.12, cx + r * 0.62, cy);
  ctx.quadraticCurveTo(cx + r * 0.12, cy + r * 0.12, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.12, cy + r * 0.12, cx - r * 0.62, cy);
  ctx.quadraticCurveTo(cx - r * 0.12, cy - r * 0.12, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawSpark(ctx: C, cx: number, cy: number, r: number, color: string, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawSpacedText(
  ctx: C,
  text: string,
  centerX: number,
  y: number,
  spacing: number,
): number {
  const chars = Array.from(text);
  if (chars.length === 0) return 0;
  const previousAlign = ctx.textAlign;
  const previousBaseline = ctx.textBaseline;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const widths = chars.map((char) => ctx.measureText(char).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + spacing * (chars.length - 1);
  let cursor = centerX - total / 2;
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], cursor, y);
    cursor += widths[i] + spacing;
  }
  ctx.textAlign = previousAlign;
  ctx.textBaseline = previousBaseline;
  return total;
}

export function wrapText(ctx: C, text: string, maxWidth: number, maxLines = 8): string[] {
  const paragraphs = text.replace(/\r/g, '').split('\n');
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      if (paragraphs.length > 1 && lines.length < maxLines) lines.push('');
      continue;
    }
    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) {
        if (lines.length < maxLines) lines.push(line);
        line = '';
      }
      // A single word longer than the line: split it by characters.
      if (ctx.measureText(word).width > maxWidth) {
        let chunk = '';
        for (const char of Array.from(word)) {
          if (chunk && ctx.measureText(chunk + char).width > maxWidth) {
            if (lines.length < maxLines) lines.push(chunk);
            chunk = char;
          } else {
            chunk += char;
          }
        }
        line = chunk;
      } else {
        line = word;
      }
    }
    if (line && lines.length < maxLines) lines.push(line);
  }
  return lines.length > 0 ? lines : [''];
}

export interface FitTextOptions {
  maxWidth: number;
  maxLines: number;
  startSize: number;
  minSize?: number;
  maxHeight?: number;
  lineHeight?: number;
  font: (size: number) => string;
  step?: number;
}

export function fitWrappedText(
  ctx: C,
  text: string,
  options: FitTextOptions,
): { size: number; lines: string[] } {
  const { maxWidth, maxLines, startSize, font, step = 2 } = options;
  const minSize = options.minSize ?? 20;
  const lineHeight = options.lineHeight ?? 1.1;

  for (let size = startSize; size >= minSize; size -= step) {
    ctx.font = font(size);
    const candidate = wrapText(ctx, text, maxWidth, 12);
    const tooWide = candidate.some((line) => ctx.measureText(line).width > maxWidth + 0.5);
    const totalHeight = candidate.length * size * lineHeight;
    const heightOk = options.maxHeight === undefined || totalHeight <= options.maxHeight;
    if (!tooWide && candidate.length <= maxLines && heightOk) {
      return { size, lines: candidate };
    }
  }
  ctx.font = font(minSize);
  return { size: minSize, lines: wrapText(ctx, text, maxWidth, maxLines) };
}

/**
 * Draws text along a circle. Caller sets font, fillStyle, and optional shadow.
 * For "top", characters read left-to-right around the top arc.
 * For "bottom", characters read left-to-right around the bottom arc.
 */
export function drawArcText(
  ctx: C,
  text: string,
  cx: number,
  cy: number,
  radius: number,
  centerAngle: number,
  position: 'top' | 'bottom',
  letterSpacing = 0,
): void {
  const chars = Array.from(text);
  if (chars.length === 0) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const widths = chars.map((char) => ctx.measureText(char).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + letterSpacing * (chars.length - 1);
  const arc = total / radius;
  let cursor = 0;
  for (let i = 0; i < chars.length; i += 1) {
    const centerDistance = cursor + widths[i] / 2;
    const fraction = centerDistance / total;
    const angle =
      position === 'top'
        ? centerAngle - arc / 2 + fraction * arc
        : centerAngle + arc / 2 - fraction * arc;
    const rotation = position === 'top' ? angle + Math.PI / 2 : angle - Math.PI / 2;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
    cursor += widths[i] + letterSpacing;
  }
  ctx.restore();
}

/** Flame teardrop pointing upward. Base is at (x, y), tip at (x, y - h). */
export function drawFlame(
  ctx: C,
  x: number,
  y: number,
  w: number,
  h: number,
  outer: string,
  inner: string,
  sway = 0,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-w * 0.62, -h * 0.2, -w * 0.5, -h * 0.62, sway * w, -h);
  ctx.bezierCurveTo(w * 0.22 + sway * w, -h * 0.64, w * 0.62, -h * 0.32, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.06);
  ctx.bezierCurveTo(-w * 0.3, -h * 0.22, -w * 0.22, -h * 0.5, sway * w * 0.7, -h * 0.74);
  ctx.bezierCurveTo(w * 0.18 + sway * w * 0.7, -h * 0.5, w * 0.32, -h * 0.28, 0, -h * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawLeaf(ctx: C, x: number, y: number, length: number, width: number, angle: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(length * 0.3, -width, length * 0.78, -width * 0.8, length, 0);
  ctx.bezierCurveTo(length * 0.76, width * 0.75, length * 0.28, width, 0, 0);
  ctx.closePath();
  ctx.restore();
}

/** Soft vignette that darkens the edges of a rectangle. */
export function drawVignette(ctx: C, w: number, h: number, strength = 0.55, color = '#030305'): void {
  const inner = Math.min(w, h) * 0.22;
  const outer = Math.hypot(w, h) * 0.62;
  const gradient = ctx.createRadialGradient(w / 2, h / 2, inner, w / 2, h / 2, outer);
  gradient.addColorStop(0, hexToRgba(color, 0));
  gradient.addColorStop(0.62, hexToRgba(color, strength * 0.35));
  gradient.addColorStop(1, hexToRgba(color, strength));
  ctx.save();
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/** A thin gold light-ray burst radiating from a point. */
export function drawRays(
  ctx: C,
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  count: number,
  color: string,
  alpha: number,
  seed = 7,
  width = 0.035,
): void {
  const random = makeRng(seed);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < count; i += 1) {
    const baseAngle = (i / count) * TAU + random() * 0.12;
    const spread = width * (0.5 + random());
    const streakLength = outer * (0.6 + random() * 0.4);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(baseAngle) * inner, cy + Math.sin(baseAngle) * inner);
    ctx.lineTo(cx + Math.cos(baseAngle - spread) * streakLength, cy + Math.sin(baseAngle - spread) * streakLength);
    ctx.lineTo(cx + Math.cos(baseAngle + spread) * streakLength, cy + Math.sin(baseAngle + spread) * streakLength);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
