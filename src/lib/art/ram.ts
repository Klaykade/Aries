import type { PresetId } from '../../types';
import {
  TAU,
  drawDiamond,
  goldGradient,
  hexToRgba,
  linearGradient,
  polygonPath,
  radialGradient,
  type C,
} from './primitives';

export interface RamPalette {
  furTop: string;
  furMid: string;
  furBottom: string;
  furDark: string;
  muzzle: string;
  hornOuter: string;
  hornMid: string;
  hornLight: string;
  armorLight: string;
  armorMid: string;
  armorDark: string;
  trimLight: string;
  eyeGlow: string;
  eyeCore: string;
  gem: string;
  cloth: string;
  clothDark: string;
}

export const RAM_PALETTES: Record<PresetId, RamPalette> = {
  arena: {
    furTop: '#454552',
    furMid: '#262631',
    furBottom: '#0E0E14',
    furDark: '#0A0A0F',
    muzzle: '#2C2C37',
    hornOuter: '#1B140E',
    hornMid: '#8C6625',
    hornLight: '#F5C542',
    armorLight: '#FFE08A',
    armorMid: '#D4AF37',
    armorDark: '#6E4A12',
    trimLight: '#FFF1B8',
    eyeGlow: '#FFC93C',
    eyeCore: '#FFF2B0',
    gem: '#E0323C',
    cloth: '#A31820',
    clothDark: '#45090D',
  },
  temple: {
    furTop: '#58323A',
    furMid: '#321A20',
    furBottom: '#12090C',
    furDark: '#0D0608',
    muzzle: '#3A2026',
    hornOuter: '#260D0F',
    hornMid: '#9A6424',
    hornLight: '#F7CC58',
    armorLight: '#FFE49A',
    armorMid: '#D4AF37',
    armorDark: '#6A3D12',
    trimLight: '#FFF4C8',
    eyeGlow: '#FFB23E',
    eyeCore: '#FFE9B0',
    gem: '#FF3B45',
    cloth: '#C41E2A',
    clothDark: '#53080D',
  },
  forge: {
    furTop: '#4E382C',
    furMid: '#2B1B14',
    furBottom: '#100907',
    furDark: '#0C0605',
    muzzle: '#38241B',
    hornOuter: '#2C1307',
    hornMid: '#B0651D',
    hornLight: '#FFD36B',
    armorLight: '#FFD37A',
    armorMid: '#D9952E',
    armorDark: '#6A3510',
    trimLight: '#FFF0BE',
    eyeGlow: '#FF8A2A',
    eyeCore: '#FFE3AE',
    gem: '#FF6A1A',
    cloth: '#7E200E',
    clothDark: '#3A0D07',
  },
  celestial: {
    furTop: '#3A3F7B',
    furMid: '#1D2050',
    furBottom: '#090A1D',
    furDark: '#060715',
    muzzle: '#272A58',
    hornOuter: '#151732',
    hornMid: '#A9A8C8',
    hornLight: '#FFF1C2',
    armorLight: '#FFF7DE',
    armorMid: '#D9C27A',
    armorDark: '#5A4B2A',
    trimLight: '#FFFBEA',
    eyeGlow: '#FFE27A',
    eyeCore: '#FFF9DC',
    gem: '#FF4D6D',
    cloth: '#44339A',
    clothDark: '#17113F',
  },
};

export interface RamMascotOptions {
  halo?: boolean;
  haloStrength?: number;
}

const HORN_RIDGES: [number, number, number, number, number, number][] = [
  [0.47, -0.42, 0.43, -0.33, 0.41, -0.25],
  [0.67, -0.5, 0.6, -0.4, 0.55, -0.3],
  [0.9, -0.45, 0.79, -0.36, 0.71, -0.27],
  [1.1, -0.26, 0.97, -0.24, 0.88, -0.19],
  [1.16, -0.03, 1.02, -0.06, 0.93, -0.02],
  [1.14, 0.2, 0.99, 0.15, 0.9, 0.17],
  [1.02, 0.4, 0.9, 0.32, 0.83, 0.3],
  [0.84, 0.5, 0.78, 0.43, 0.73, 0.36],
];

/**
 * Draws the Armory's obsidian warlord ram bust in a local coordinate box of
 * roughly -1.35..1.35 horizontally and -0.8..1.3 vertically, scaled by `r`.
 */
export function drawRamMascot(
  ctx: C,
  cx: number,
  cy: number,
  r: number,
  p: RamPalette,
  options: RamMascotOptions = {},
): void {
  const halo = options.halo ?? true;
  const strength = options.haloStrength ?? 1;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(r, r);

  if (halo) {
    const glow = radialGradient(ctx, 0, 0.04, 0.2, 1.68, [
      [0, hexToRgba(p.eyeGlow, 0.26 * strength)],
      [0.45, hexToRgba(p.eyeGlow, 0.11 * strength)],
      [1, hexToRgba(p.eyeGlow, 0)],
    ]);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0.04, 1.68, 0, TAU);
    ctx.fill();
  }

  // Cape flowing behind the shoulders.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(0.48, 0.62);
    ctx.bezierCurveTo(0.94, 0.66, 1.16, 0.9, 1.34, 1.3);
    ctx.lineTo(0.6, 1.3);
    ctx.bezierCurveTo(0.72, 1.08, 0.64, 0.84, 0.48, 0.72);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 0.5, 0.62, 1.25, 1.28, [
      [0, p.cloth],
      [0.55, p.clothDark],
      [1, '#150507'],
    ]);
    ctx.fill();
    ctx.lineWidth = 0.022;
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.stroke();

    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 0.026;
    ctx.beginPath();
    ctx.moveTo(0.72, 0.72);
    ctx.bezierCurveTo(0.86, 0.88, 0.9, 1.08, 0.86, 1.28);
    ctx.moveTo(0.86, 0.72);
    ctx.bezierCurveTo(1.0, 0.88, 1.06, 1.06, 1.04, 1.26);
    ctx.stroke();

    ctx.strokeStyle = hexToRgba(p.armorMid, 0.78);
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.moveTo(0.55, 0.66);
    ctx.bezierCurveTo(0.94, 0.72, 1.14, 0.95, 1.3, 1.28);
    ctx.stroke();
    ctx.restore();
  }

  // Torso / obsidian cuirass.
  ctx.beginPath();
  ctx.moveTo(-0.86, 0.72);
  ctx.bezierCurveTo(-1.0, 0.9, -0.96, 1.1, -0.86, 1.3);
  ctx.lineTo(0.86, 1.3);
  ctx.bezierCurveTo(0.96, 1.1, 1.0, 0.9, 0.86, 0.72);
  ctx.bezierCurveTo(0.5, 0.64, 0.25, 0.69, 0, 0.72);
  ctx.bezierCurveTo(-0.25, 0.69, -0.5, 0.64, -0.86, 0.72);
  ctx.closePath();
  ctx.fillStyle = linearGradient(ctx, -0.8, 0.68, 0.8, 1.3, [
    [0, '#2A2933'],
    [0.45, '#15151B'],
    [1, '#08080C'],
  ]);
  ctx.fill();
  ctx.lineWidth = 0.035;
  ctx.strokeStyle = '#060509';
  ctx.stroke();

  // Chest trim.
  ctx.strokeStyle = hexToRgba(p.armorMid, 0.9);
  ctx.lineWidth = 0.036;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-0.46, 0.78);
  ctx.bezierCurveTo(-0.3, 0.9, -0.16, 0.98, -0.09, 1.08);
  ctx.moveTo(0.46, 0.78);
  ctx.bezierCurveTo(0.3, 0.9, 0.16, 0.98, 0.09, 1.08);
  ctx.stroke();
  ctx.lineCap = 'butt';

  // Layered gold pauldrons.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);

    // Top plate.
    ctx.beginPath();
    ctx.moveTo(0.5, 0.7);
    ctx.bezierCurveTo(0.62, 0.56, 0.96, 0.58, 1.1, 0.76);
    ctx.bezierCurveTo(1.06, 0.87, 0.86, 0.93, 0.56, 0.88);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 0.55, 0.58, 1.04, 0.96, [
      [0, p.armorLight],
      [0.32, p.armorMid],
      [0.7, p.armorDark],
      [1, '#2B1A08'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#1A0F05';
    ctx.lineWidth = 0.03;
    ctx.stroke();

    ctx.strokeStyle = hexToRgba(p.trimLight, 0.72);
    ctx.lineWidth = 0.022;
    ctx.beginPath();
    ctx.moveTo(0.64, 0.68);
    ctx.bezierCurveTo(0.78, 0.63, 0.95, 0.68, 1.04, 0.79);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(30,15,4,0.52)';
    ctx.beginPath();
    ctx.moveTo(0.6, 0.82);
    ctx.bezierCurveTo(0.78, 0.86, 0.94, 0.84, 1.05, 0.79);
    ctx.stroke();

    for (const [rx, ry] of [
      [0.66, 0.76],
      [0.86, 0.73],
      [0.98, 0.83],
    ]) {
      ctx.fillStyle = hexToRgba(p.trimLight, 0.95);
      ctx.beginPath();
      ctx.arc(rx, ry, 0.026, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(30,15,4,0.6)';
      ctx.lineWidth = 0.01;
      ctx.stroke();
    }

    // Second lame.
    ctx.beginPath();
    ctx.moveTo(0.58, 0.89);
    ctx.bezierCurveTo(0.82, 0.93, 1.04, 0.9, 1.11, 0.82);
    ctx.lineTo(1.13, 1.0);
    ctx.bezierCurveTo(1.06, 1.1, 0.82, 1.13, 0.62, 1.06);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 0.6, 0.88, 1.12, 1.12, [
      [0, p.armorMid],
      [0.55, p.armorDark],
      [1, '#241407'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#1A0F05';
    ctx.lineWidth = 0.03;
    ctx.stroke();

    // Third lame.
    ctx.beginPath();
    ctx.moveTo(0.63, 1.07);
    ctx.bezierCurveTo(0.84, 1.13, 1.04, 1.1, 1.13, 1.02);
    ctx.lineTo(1.13, 1.18);
    ctx.bezierCurveTo(1.04, 1.27, 0.84, 1.28, 0.67, 1.22);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 0.64, 1.05, 1.12, 1.28, [
      [0, p.armorDark],
      [0.6, '#4A2B0C'],
      [1, '#1A0E05'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#1A0F05';
    ctx.lineWidth = 0.03;
    ctx.stroke();

    ctx.strokeStyle = hexToRgba(p.trimLight, 0.5);
    ctx.lineWidth = 0.016;
    ctx.beginPath();
    ctx.moveTo(0.66, 1.075);
    ctx.bezierCurveTo(0.84, 1.12, 1.02, 1.095, 1.11, 1.035);
    ctx.stroke();

    ctx.restore();
  }

  // Chest medallion.
  ctx.fillStyle = radialGradient(ctx, 0, 0.98, 0.01, 0.15, [
    [0, p.armorLight],
    [0.55, p.armorMid],
    [1, p.armorDark],
  ]);
  ctx.beginPath();
  ctx.arc(0, 0.98, 0.12, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#211305';
  ctx.lineWidth = 0.028;
  ctx.stroke();
  drawDiamond(ctx, 0, 0.98, 0.1, 0.14);
  ctx.fillStyle = p.gem;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(p.trimLight, 0.85);
  ctx.lineWidth = 0.016;
  ctx.stroke();

  // Neck fur ruff.
  ctx.fillStyle = p.furDark;
  ctx.beginPath();
  ctx.moveTo(-0.36, 0.68);
  ctx.lineTo(-0.25, 0.8);
  ctx.lineTo(-0.15, 0.7);
  ctx.lineTo(0, 0.82);
  ctx.lineTo(0.15, 0.7);
  ctx.lineTo(0.25, 0.8);
  ctx.lineTo(0.36, 0.68);
  ctx.lineTo(0.24, 0.6);
  ctx.lineTo(-0.24, 0.6);
  ctx.closePath();
  ctx.fill();

  // Horns plus ears.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);

    // Ram horn.
    ctx.beginPath();
    ctx.moveTo(0.26, -0.32);
    ctx.bezierCurveTo(0.78, -0.78, 1.38, -0.28, 1.18, 0.28);
    ctx.bezierCurveTo(1.08, 0.58, 0.72, 0.58, 0.62, 0.3);
    ctx.bezierCurveTo(0.74, 0.4, 0.92, 0.34, 0.93, 0.12);
    ctx.bezierCurveTo(0.96, -0.2, 0.64, -0.48, 0.34, -0.18);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 0.3, -0.5, 1.2, 0.5, [
      [0, p.hornOuter],
      [0.42, p.hornMid],
      [0.78, p.hornLight],
      [1, p.hornOuter],
    ]);
    ctx.fill();
    ctx.lineWidth = 0.032;
    ctx.strokeStyle = '#100B07';
    ctx.stroke();

    ctx.strokeStyle = 'rgba(10,7,4,0.38)';
    ctx.lineWidth = 0.028;
    ctx.lineCap = 'round';
    for (const [sx, sy, c1x, c1y, c2x, c2y] of HORN_RIDGES) {
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(c1x, c1y, c2x, c2y);
      ctx.stroke();
    }
    ctx.strokeStyle = hexToRgba(p.trimLight, 0.5);
    ctx.lineWidth = 0.022;
    ctx.beginPath();
    ctx.moveTo(0.45, -0.4);
    ctx.bezierCurveTo(0.82, -0.62, 1.25, -0.28, 1.16, 0.12);
    ctx.stroke();
    ctx.lineCap = 'butt';

    // Gold band at the horn base.
    ctx.strokeStyle = p.armorMid;
    ctx.lineWidth = 0.06;
    ctx.beginPath();
    ctx.moveTo(0.27, -0.33);
    ctx.quadraticCurveTo(0.36, -0.27, 0.4, -0.16);
    ctx.stroke();
    ctx.strokeStyle = hexToRgba(p.trimLight, 0.7);
    ctx.lineWidth = 0.018;
    ctx.stroke();

    // Ear.
    ctx.beginPath();
    ctx.moveTo(0.4, -0.26);
    ctx.bezierCurveTo(0.55, -0.48, 0.73, -0.46, 0.79, -0.24);
    ctx.bezierCurveTo(0.68, -0.13, 0.53, -0.13, 0.4, -0.26);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 0.4, -0.45, 0.75, -0.15, [
      [0, p.furTop],
      [1, p.furDark],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#0A0709';
    ctx.lineWidth = 0.022;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.5, -0.275);
    ctx.bezierCurveTo(0.58, -0.39, 0.68, -0.38, 0.71, -0.27);
    ctx.bezierCurveTo(0.64, -0.22, 0.57, -0.22, 0.5, -0.275);
    ctx.closePath();
    ctx.fillStyle = hexToRgba(p.gem, 0.42);
    ctx.fill();

    ctx.restore();
  }

  // Head.
  ctx.beginPath();
  ctx.moveTo(0, -0.55);
  ctx.bezierCurveTo(0.3, -0.58, 0.5, -0.35, 0.5, -0.08);
  ctx.bezierCurveTo(0.6, 0.05, 0.56, 0.3, 0.43, 0.46);
  ctx.bezierCurveTo(0.36, 0.62, 0.24, 0.72, 0, 0.74);
  ctx.bezierCurveTo(-0.24, 0.72, -0.36, 0.62, -0.43, 0.46);
  ctx.bezierCurveTo(-0.56, 0.3, -0.6, 0.05, -0.5, -0.08);
  ctx.bezierCurveTo(-0.5, -0.35, -0.3, -0.58, 0, -0.55);
  ctx.closePath();
  ctx.fillStyle = linearGradient(ctx, 0, -0.56, 0, 0.75, [
    [0, p.furTop],
    [0.55, p.furMid],
    [1, p.furBottom],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#08070A';
  ctx.lineWidth = 0.035;
  ctx.stroke();

  // Fur tufts on the cheeks and temples.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);
    const tufts: [number, number, number, number][] = [
      [0.44, 0.04, 0.27, 0.3],
      [0.5, 0.18, 0.28, 0.68],
      [0.45, 0.33, 0.25, 0.98],
      [0.35, 0.46, 0.2, 1.22],
    ];
    for (const [tx, ty, len, angle] of tufts) {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, -0.07);
      ctx.quadraticCurveTo(len * 0.55, -0.06, len, 0.015);
      ctx.quadraticCurveTo(len * 0.45, 0.085, 0, 0.075);
      ctx.closePath();
      ctx.fillStyle = p.furDark;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 0.02;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Muzzle.
  ctx.beginPath();
  ctx.moveTo(-0.24, 0.2);
  ctx.bezierCurveTo(-0.34, 0.3, -0.3, 0.52, 0, 0.58);
  ctx.bezierCurveTo(0.3, 0.52, 0.34, 0.3, 0.24, 0.2);
  ctx.bezierCurveTo(0.12, 0.16, -0.12, 0.16, -0.24, 0.2);
  ctx.closePath();
  ctx.fillStyle = linearGradient(ctx, 0, 0.18, 0, 0.58, [
    [0, p.muzzle],
    [0.7, p.furMid],
    [1, p.furBottom],
  ]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 0.022;
  ctx.stroke();

  // Nose leather.
  ctx.beginPath();
  ctx.moveTo(-0.135, 0.39);
  ctx.quadraticCurveTo(0, 0.32, 0.135, 0.39);
  ctx.lineTo(0.095, 0.5);
  ctx.quadraticCurveTo(0, 0.56, -0.095, 0.5);
  ctx.closePath();
  ctx.fillStyle = '#0A080B';
  ctx.fill();
  ctx.strokeStyle = hexToRgba(p.trimLight, 0.35);
  ctx.lineWidth = 0.015;
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.ellipse(side * 0.055, 0.46, 0.022, 0.016, side * 0.3, 0, TAU);
    ctx.fill();
  }

  // Mouth line.
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 0.022;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0.54);
  ctx.lineTo(0, 0.58);
  ctx.moveTo(0, 0.58);
  ctx.quadraticCurveTo(-0.09, 0.55, -0.16, 0.52);
  ctx.moveTo(0, 0.58);
  ctx.quadraticCurveTo(0.09, 0.55, 0.16, 0.52);
  ctx.stroke();
  ctx.lineCap = 'butt';

  // Imperial brow crown.
  ctx.beginPath();
  ctx.moveTo(-0.5, -0.25);
  ctx.lineTo(-0.32, -0.43);
  ctx.lineTo(-0.13, -0.35);
  ctx.lineTo(0, -0.5);
  ctx.lineTo(0.13, -0.35);
  ctx.lineTo(0.32, -0.43);
  ctx.lineTo(0.5, -0.25);
  ctx.lineTo(0.43, -0.15);
  ctx.lineTo(0.25, -0.25);
  ctx.lineTo(0.1, -0.12);
  ctx.lineTo(0, -0.2);
  ctx.lineTo(-0.1, -0.12);
  ctx.lineTo(-0.25, -0.25);
  ctx.lineTo(-0.43, -0.15);
  ctx.closePath();
  ctx.fillStyle = goldGradient(ctx, -0.5, -0.5, 0.5, -0.1, true);
  ctx.fill();
  ctx.strokeStyle = '#2A1707';
  ctx.lineWidth = 0.03;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(p.trimLight, 0.65);
  ctx.lineWidth = 0.016;
  ctx.beginPath();
  ctx.moveTo(-0.4, -0.27);
  ctx.lineTo(-0.31, -0.37);
  ctx.lineTo(-0.14, -0.3);
  ctx.stroke();

  // Crown gem.
  drawDiamond(ctx, 0, -0.325, 0.15, 0.2);
  ctx.fillStyle = radialGradient(ctx, -0.02, -0.36, 0.01, 0.15, [
    [0, '#FFD7D7'],
    [0.35, p.gem],
    [1, '#4A070C'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#2A1707';
  ctx.lineWidth = 0.03;
  ctx.stroke();
  ctx.strokeStyle = hexToRgba(p.trimLight, 0.8);
  ctx.lineWidth = 0.014;
  ctx.stroke();
  drawSparkle(ctx, -0.028, -0.35, 0.045);

  // Gold cheek plates.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);
    polygonPath(ctx, [
      [0.42, -0.08],
      [0.56, 0.08],
      [0.5, 0.3],
      [0.37, 0.46],
      [0.31, 0.3],
      [0.37, 0.1],
    ]);
    ctx.fillStyle = linearGradient(ctx, 0.34, -0.05, 0.55, 0.45, [
      [0, p.armorLight],
      [0.45, p.armorMid],
      [1, p.armorDark],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#1E1105';
    ctx.lineWidth = 0.026;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.strokeStyle = 'rgba(35,18,5,0.5)';
    ctx.lineWidth = 0.02;
    ctx.beginPath();
    ctx.moveTo(0.43, 0.03);
    ctx.lineTo(0.48, 0.26);
    ctx.stroke();
    for (const [rx, ry] of [
      [0.455, 0.12],
      [0.43, 0.34],
    ]) {
      ctx.fillStyle = hexToRgba(p.trimLight, 0.92);
      ctx.beginPath();
      ctx.arc(rx, ry, 0.025, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // Glowing eyes.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);

    // Eye socket.
    ctx.beginPath();
    ctx.moveTo(0.09, -0.03);
    ctx.quadraticCurveTo(0.24, -0.16, 0.44, -0.085);
    ctx.quadraticCurveTo(0.36, 0.06, 0.2, 0.06);
    ctx.quadraticCurveTo(0.12, 0.045, 0.09, -0.03);
    ctx.closePath();
    ctx.fillStyle = '#060508';
    ctx.fill();
    ctx.strokeStyle = '#020203';
    ctx.lineWidth = 0.03;
    ctx.stroke();

    // Eye glow.
    ctx.fillStyle = radialGradient(ctx, 0.27, -0.025, 0.01, 0.22, [
      [0, hexToRgba(p.eyeGlow, 0.62)],
      [0.42, hexToRgba(p.eyeGlow, 0.25)],
      [1, hexToRgba(p.eyeGlow, 0)],
    ]);
    ctx.beginPath();
    ctx.arc(0.27, -0.025, 0.22, 0, TAU);
    ctx.fill();

    // Iris.
    ctx.beginPath();
    ctx.ellipse(0.27, -0.028, 0.08, 0.052, -0.12, 0, TAU);
    ctx.fillStyle = radialGradient(ctx, 0.255, -0.045, 0.004, 0.085, [
      [0, p.eyeCore],
      [0.45, p.eyeGlow],
      [1, '#8A4C08'],
    ]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,15,2,0.85)';
    ctx.lineWidth = 0.014;
    ctx.stroke();

    // Slit pupil and catch-light.
    ctx.beginPath();
    ctx.ellipse(0.27, -0.028, 0.022, 0.045, -0.12, 0, TAU);
    ctx.fillStyle = '#170B02';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0.248, -0.05, 0.013, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fill();

    ctx.restore();
  }

  // Beard.
  ctx.beginPath();
  ctx.moveTo(-0.22, 0.55);
  ctx.bezierCurveTo(-0.2, 0.68, -0.12, 0.82, -0.16, 0.92);
  ctx.lineTo(-0.03, 0.86);
  ctx.lineTo(0, 1.05);
  ctx.lineTo(0.04, 0.86);
  ctx.lineTo(0.18, 0.93);
  ctx.bezierCurveTo(0.12, 0.8, 0.22, 0.66, 0.22, 0.55);
  ctx.bezierCurveTo(0.12, 0.62, -0.12, 0.62, -0.22, 0.55);
  ctx.closePath();
  ctx.fillStyle = linearGradient(ctx, 0, 0.55, 0, 1.06, [
    [0, p.furMid],
    [1, p.furDark],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#07060A';
  ctx.lineWidth = 0.026;
  ctx.stroke();

  ctx.strokeStyle = hexToRgba(p.armorMid, 0.9);
  ctx.lineWidth = 0.04;
  ctx.beginPath();
  ctx.moveTo(-0.19, 0.61);
  ctx.quadraticCurveTo(0, 0.67, 0.19, 0.61);
  ctx.stroke();

  ctx.restore();
}

function drawSparkle(ctx: C, x: number, y: number, r: number): void {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}
