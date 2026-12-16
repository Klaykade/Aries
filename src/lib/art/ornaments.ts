import {
  TAU,
  drawDiamond,
  drawStar4,
  goldGradient,
  hexToRgba,
  linearGradient,
  makeRng,
  radialGradient,
  roundRectPath,
  type C,
} from './primitives';

export interface ColumnPalette {
  dark: string;
  mid: string;
  light: string;
  trim: string;
}

export function drawColumn(ctx: C, x: number, y: number, w: number, h: number, p: ColumnPalette): void {
  ctx.save();
  // Shaft.
  ctx.fillStyle = linearGradient(ctx, x, 0, x + w, 0, [
    [0, p.dark],
    [0.3, p.mid],
    [0.52, p.light],
    [0.8, p.mid],
    [1, p.dark],
  ]);
  ctx.fillRect(x, y, w, h);

  // Fluting.
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = Math.max(1.5, w * 0.035);
  for (const f of [0.2, 0.38, 0.56, 0.74, 0.88]) {
    ctx.beginPath();
    ctx.moveTo(x + w * f, y + 8);
    ctx.lineTo(x + w * f, y + h - 8);
    ctx.stroke();
  }
  ctx.strokeStyle = hexToRgba(p.trim, 0.22);
  ctx.lineWidth = Math.max(1, w * 0.02);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.46, y + 10);
  ctx.lineTo(x + w * 0.46, y + h - 10);
  ctx.stroke();

  // Capital and base.
  const capW = w * 1.34;
  const capH = Math.max(20, w * 0.34);
  ctx.fillStyle = goldGradient(ctx, x - capW * 0.2, 0, x + capW * 0.9, 0);
  ctx.strokeStyle = 'rgba(20,10,3,0.75)';
  ctx.lineWidth = Math.max(2, w * 0.04);
  roundRectPath(ctx, x - (capW - w) / 2, y - capH, capW, capH, capH * 0.18);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, x - (capW - w) / 2, y + h, capW, capH, capH * 0.18);
  ctx.fill();
  ctx.stroke();

  // Volutes.
  ctx.fillStyle = hexToRgba(p.trim, 0.75);
  for (const [cx, cy] of [
    [x - (capW - w) / 2 + capH * 0.35, y - capH * 0.5],
    [x + w + (capW - w) / 2 - capH * 0.35, y - capH * 0.5],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(3, capH * 0.24), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export interface LanternOptions {
  glow?: boolean;
  glowStrength?: number;
}

/** A crimson-and-gold Lunar New Year lantern. (x, y) is the top anchor. */
export function drawLantern(ctx: C, x: number, y: number, size: number, options: LanternOptions = {}): void {
  const s = size;
  const cy = y + s * 1.05;
  const glowStrength = options.glowStrength ?? 1;

  ctx.save();
  // Cord.
  ctx.strokeStyle = hexToRgba('#D4AF37', 0.75);
  ctx.lineWidth = Math.max(1.5, s * 0.035);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + s * 0.46);
  ctx.stroke();

  // Warm halo.
  if (options.glow !== false) {
    ctx.fillStyle = radialGradient(ctx, x, cy, s * 0.15, s * 1.75, [
      [0, `rgba(255,112,60,${0.34 * glowStrength})`],
      [0.45, `rgba(245,120,50,${0.12 * glowStrength})`],
      [1, 'rgba(245,120,50,0)'],
    ]);
    ctx.beginPath();
    ctx.arc(x, cy, s * 1.75, 0, TAU);
    ctx.fill();
  }

  // Top cap.
  ctx.fillStyle = goldGradient(ctx, x - s * 0.3, 0, x + s * 0.3, 0);
  ctx.strokeStyle = 'rgba(30,12,4,0.8)';
  ctx.lineWidth = Math.max(1.5, s * 0.03);
  roundRectPath(ctx, x - s * 0.3, y + s * 0.44, s * 0.6, s * 0.14, s * 0.04);
  ctx.fill();
  ctx.stroke();

  // Body.
  ctx.beginPath();
  ctx.ellipse(x, cy, s * 0.62, s * 0.56, 0, 0, TAU);
  ctx.fillStyle = radialGradient(ctx, x - s * 0.16, cy - s * 0.18, s * 0.04, s * 0.86, [
    [0, '#FFC26B'],
    [0.28, '#F2543C'],
    [0.62, '#B81D24'],
    [1, '#5C0A10'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#3B0609';
  ctx.lineWidth = Math.max(2, s * 0.04);
  ctx.stroke();

  // Gold ribs.
  ctx.strokeStyle = hexToRgba('#F5C542', 0.82);
  ctx.lineWidth = Math.max(1.2, s * 0.022);
  for (const k of [0.34, 0.66]) {
    ctx.beginPath();
    ctx.moveTo(x, cy - s * 0.56);
    ctx.bezierCurveTo(x + s * 0.72 * k, cy - s * 0.32, x + s * 0.72 * k, cy + s * 0.32, x, cy + s * 0.56);
    ctx.moveTo(x, cy - s * 0.56);
    ctx.bezierCurveTo(x - s * 0.72 * k, cy - s * 0.32, x - s * 0.72 * k, cy + s * 0.32, x, cy + s * 0.56);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x, cy - s * 0.56);
  ctx.lineTo(x, cy + s * 0.56);
  ctx.stroke();

  // Sunburst emblem on the front.
  drawDiamond(ctx, x, cy, s * 0.24, s * 0.32);
  ctx.fillStyle = hexToRgba('#FFE08A', 0.92);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,20,5,0.65)';
  ctx.lineWidth = Math.max(1, s * 0.02);
  ctx.stroke();

  // Bottom cap and tassel.
  ctx.fillStyle = goldGradient(ctx, x - s * 0.22, 0, x + s * 0.22, 0);
  roundRectPath(ctx, x - s * 0.22, y + s * 1.57, s * 0.44, s * 0.12, s * 0.035);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.85);
  ctx.lineWidth = Math.max(1.4, s * 0.028);
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * s * 0.055, y + s * 1.69);
    ctx.quadraticCurveTo(x + i * s * 0.075, y + s * 1.86, x + i * s * 0.09, y + s * 2.02);
    ctx.stroke();
  }
  ctx.restore();
}

/** Stylised auspicious cloud with spiral curls. */
export function drawAuspiciousCloud(
  ctx: C,
  x: number,
  y: number,
  scale: number,
  stroke = '#F5C542',
  fill = 'rgba(245,197,66,0.07)',
  alpha = 1,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.arc(-56, 6, 38, Math.PI * 0.5, Math.PI * 1.85);
  ctx.arc(-8, -18, 46, Math.PI * 0.9, Math.PI * 1.95);
  ctx.arc(48, -6, 40, Math.PI * 0.95, Math.PI * 1.95);
  ctx.arc(92, 12, 28, Math.PI * 1.1, Math.PI * 2.05);
  ctx.lineTo(96, 34);
  ctx.lineTo(-70, 34);
  ctx.quadraticCurveTo(-88, 34, -86, 18);
  ctx.closePath();
  ctx.fill();

  // Spiral curls.
  ctx.beginPath();
  ctx.arc(-8, -14, 27, Math.PI * 0.1, Math.PI * 1.7);
  ctx.arc(48, -3, 22, Math.PI * 0.05, Math.PI * 1.55);
  ctx.stroke();

  // Tail.
  ctx.beginPath();
  ctx.moveTo(-88, 24);
  ctx.bezierCurveTo(-132, 24, -142, -10, -112, -16);
  ctx.bezierCurveTo(-92, -20, -84, 2, -102, 8);
  ctx.stroke();
  ctx.restore();
}

export function drawGoldParticles(
  ctx: C,
  seed: number,
  count: number,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: string[],
  minRadius: number,
  maxRadius: number,
  alpha = 1,
): void {
  const random = makeRng(seed);
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const px = x + random() * w;
    const py = y + random() * h;
    const radius = minRadius + random() * (maxRadius - minRadius);
    const color = colors[Math.floor(random() * colors.length)] ?? colors[0];
    const localAlpha = alpha * (0.3 + random() * 0.7);
    if (radius > maxRadius * 0.62 && random() > 0.55) {
      drawStar4(ctx, px, py, radius * 2.1, color, localAlpha);
    } else {
      ctx.globalAlpha = localAlpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}
