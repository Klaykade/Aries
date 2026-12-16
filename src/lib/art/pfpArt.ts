import type { PresetId } from '../../types';
import { PRESET_MAP, TRAIT_MAP } from '../constants';
import { drawImageCover, getBackgroundImage } from '../backgrounds';
import { getTraitImage } from '../stickers';
import {
  TAU,
  CRIMSON_STOPS,
  FIRE_STOPS,
  drawArcText,
  drawDiamond,
  drawFlame,
  drawLeaf,
  drawRays,
  drawSpark,
  drawStar4,
  drawVignette,
  goldGradient,
  hexToRgba,
  linearGradient,
  makeRng,
  polygonPath,
  radialGradient,
  roundRectPath,
  type C,
} from './primitives';
import { RAM_PALETTES, drawRamMascot } from './ram';
import {
  drawAuspiciousCloud,
  drawColumn,
  drawGoldParticles,
  drawLantern,
} from './ornaments';

const FONT_DISPLAY = '"Cinzel", Georgia, "Times New Roman", serif';

/* -------------------------------------------------------------------------- */
/*                               PRESET BASES                                 */
/* -------------------------------------------------------------------------- */

function drawHangingBanner(ctx: C, x: number, y: number, w: number, h: number, mirror = false): void {
  ctx.save();
  ctx.translate(x + (mirror ? w : 0), y);
  ctx.scale(mirror ? -1 : 1, 1);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, h);
  ctx.lineTo(w / 2, h - 34);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = linearGradient(ctx, 0, 0, w, h, [
    [0, '#7A1018'],
    [0.5, '#B81D24'],
    [1, '#4A080D'],
  ]);
  ctx.fill();
  ctx.strokeStyle = hexToRgba('#D4AF37', 0.7);
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.5);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, 8);
  ctx.lineTo(10, h - 18);
  ctx.moveTo(w - 10, 8);
  ctx.lineTo(w - 10, h - 18);
  ctx.stroke();
  drawDiamond(ctx, w / 2, h * 0.36, 30, 42);
  ctx.fillStyle = goldGradient(ctx, w / 2 - 15, h * 0.36 - 21, w / 2 + 15, h * 0.36 + 21, true);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,18,5,0.7)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

function drawArenaPreset(ctx: C): void {
  ctx.fillStyle = radialGradient(ctx, 500, 480, 40, 780, [
    [0, '#2E251A'],
    [0.38, '#18151A'],
    [0.74, '#0B0B0F'],
    [1, '#040406'],
  ]);
  ctx.fillRect(0, 0, 1000, 1000);

  drawRays(ctx, 500, 500, 230, 690, 34, '#F5C542', 0.055, 21, 0.04);

  // Colosseum arches.
  for (const [rx, alpha, width] of [
    [474, 0.11, 12],
    [436, 0.07, 4],
    [362, 0.09, 10],
    [326, 0.05, 3],
  ] as const) {
    ctx.save();
    ctx.strokeStyle = hexToRgba('#D4AF37', alpha);
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.ellipse(500, 570, rx, rx * 0.92, 0, Math.PI * 1.04, Math.PI * 1.96);
    ctx.stroke();
    ctx.restore();
  }

  // Tiered stone floor.
  ctx.fillStyle = linearGradient(ctx, 0, 760, 0, 1000, [
    [0, 'rgba(8,8,11,0)'],
    [0.4, 'rgba(20,17,15,0.85)'],
    [1, '#060608'],
  ]);
  ctx.fillRect(0, 760, 1000, 240);
  ctx.save();
  ctx.strokeStyle = hexToRgba('#D4AF37', 0.1);
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.ellipse(500, 880 + i * 22, 300 + i * 55, 20 + i * 4, 0, 0, Math.PI);
    ctx.stroke();
  }
  for (let i = -5; i <= 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(500 + i * 28, 870);
    ctx.lineTo(500 + i * 160, 1010);
    ctx.stroke();
  }
  ctx.restore();

  // Pedestal glow.
  ctx.fillStyle = radialGradient(ctx, 500, 875, 20, 360, [
    [0, 'rgba(245,197,66,0.22)'],
    [0.55, 'rgba(245,197,66,0.06)'],
    [1, 'rgba(245,197,66,0)'],
  ]);
  ctx.beginPath();
  ctx.ellipse(500, 875, 360, 150, 0, 0, TAU);
  ctx.fill();

  drawHangingBanner(ctx, 66, 175, 92, 250);
  drawHangingBanner(ctx, 842, 175, 92, 250, true);

  const stone = { dark: '#0A0A0E', mid: '#1B1A20', light: '#36323A', trim: '#D4AF37' };
  drawColumn(ctx, 34, 150, 48, 755, stone);
  drawColumn(ctx, 918, 150, 48, 755, stone);
  drawColumn(ctx, 108, 235, 36, 640, { ...stone, mid: '#16151A', light: '#29262D' });
  drawColumn(ctx, 856, 235, 36, 640, { ...stone, mid: '#16151A', light: '#29262D' });

  // Pedestal rim.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(500, 884, 305, 52, 0, 0, TAU);
  ctx.fillStyle = radialGradient(ctx, 500, 870, 20, 320, [
    [0, '#2A2621'],
    [0.55, '#131116'],
    [1, '#070709'],
  ]);
  ctx.fill();
  ctx.strokeStyle = hexToRgba('#D4AF37', 0.55);
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(500, 884, 268, 42, 0, 0, TAU);
  ctx.strokeStyle = hexToRgba('#F5C542', 0.28);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  drawRamMascot(ctx, 500, 548, 286, RAM_PALETTES.arena, { haloStrength: 1.05 });

  // Light shafts and dust.
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = linearGradient(ctx, 500, 0, 500, 700, [
    [0, 'rgba(255,224,160,0.12)'],
    [1, 'rgba(255,224,160,0)'],
  ]);
  polygonPath(ctx, [
    [430, 0],
    [570, 0],
    [760, 700],
    [240, 700],
  ]);
  ctx.fill();
  ctx.restore();

  drawGoldParticles(ctx, 101, 85, 20, 60, 960, 880, ['#F5C542', '#FFE7A0', '#FF8A3D', '#D4AF37'], 1.2, 4.2, 0.8);
  drawVignette(ctx, 1000, 1000, 0.72);
}

function drawTemplePreset(ctx: C): void {
  ctx.fillStyle = radialGradient(ctx, 500, 360, 30, 780, [
    [0, '#70131C'],
    [0.34, '#3A0B12'],
    [0.72, '#16070A'],
    [1, '#070507'],
  ]);
  ctx.fillRect(0, 0, 1000, 1000);

  // Lunar disc.
  ctx.fillStyle = radialGradient(ctx, 500, 318, 30, 330, [
    [0, 'rgba(255,214,130,0.38)'],
    [0.5, 'rgba(245,197,66,0.17)'],
    [0.82, 'rgba(184,29,36,0.12)'],
    [1, 'rgba(184,29,36,0)'],
  ]);
  ctx.beginPath();
  ctx.arc(500, 318, 332, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.3);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(500, 318, 246, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.14);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(500, 318, 226, 0, TAU);
  ctx.stroke();

  drawRays(ctx, 500, 318, 250, 680, 28, '#F5C542', 0.05, 33, 0.05);

  // Auspicious clouds.
  drawAuspiciousCloud(ctx, 250, 230, 0.94, hexToRgba('#F5C542', 0.72), 'rgba(245,197,66,0.07)', 0.9);
  drawAuspiciousCloud(ctx, 760, 200, 0.86, hexToRgba('#F5C542', 0.65), 'rgba(245,197,66,0.06)', 0.9);
  drawAuspiciousCloud(ctx, 810, 360, 0.55, hexToRgba('#F5C542', 0.5), 'rgba(245,197,66,0.04)', 0.9);
  drawAuspiciousCloud(ctx, 185, 395, 0.6, hexToRgba('#F5C542', 0.5), 'rgba(245,197,66,0.04)', 0.9);
  drawAuspiciousCloud(ctx, 560, 900, 0.72, hexToRgba('#F5C542', 0.42), 'rgba(184,29,36,0.16)', 0.9);

  // Temple roof and crimson pillars.
  const pillar = { dark: '#1C070B', mid: '#4A0E16', light: '#7E1A23', trim: '#D4AF37' };
  drawColumn(ctx, 28, 160, 68, 790, pillar);
  drawColumn(ctx, 904, 160, 68, 790, pillar);

  ctx.fillStyle = linearGradient(ctx, 0, 92, 0, 156, [
    [0, '#3B0A10'],
    [0.45, '#6A121B'],
    [1, '#26070B'],
  ]);
  ctx.fillRect(0, 92, 1000, 62);
  ctx.fillStyle = goldGradient(ctx, 0, 0, 1000, 0);
  ctx.fillRect(0, 88, 1000, 9);
  ctx.fillRect(0, 150, 1000, 7);
  for (let x = 42; x < 1000; x += 58) {
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.beginPath();
    ctx.arc(x, 123, 19, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = hexToRgba('#F5C542', 0.25);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, 123, 19, 0, Math.PI);
    ctx.stroke();
  }

  // Floor glow.
  ctx.fillStyle = radialGradient(ctx, 500, 900, 30, 460, [
    [0, 'rgba(245,197,66,0.2)'],
    [0.5, 'rgba(184,29,36,0.13)'],
    [1, 'rgba(0,0,0,0)'],
  ]);
  ctx.beginPath();
  ctx.ellipse(500, 900, 470, 175, 0, 0, TAU);
  ctx.fill();

  drawLantern(ctx, 168, 48, 74, { glowStrength: 0.9 });
  drawLantern(ctx, 832, 48, 74, { glowStrength: 0.9 });
  drawLantern(ctx, 292, 8, 46, { glowStrength: 0.65 });
  drawLantern(ctx, 708, 8, 46, { glowStrength: 0.65 });

  drawRamMascot(ctx, 500, 548, 286, RAM_PALETTES.temple, { haloStrength: 0.9 });

  // Gold petals and embers.
  drawGoldParticles(ctx, 202, 70, 20, 80, 960, 860, ['#F5C542', '#FFE3A0', '#FF6B57', '#D4AF37'], 1.4, 5, 0.76);
  drawVignette(ctx, 1000, 1000, 0.7, '#040203');
}

function drawForgePreset(ctx: C): void {
  ctx.fillStyle = radialGradient(ctx, 500, 700, 40, 840, [
    [0, '#5A240B'],
    [0.3, '#2C130A'],
    [0.65, '#120908'],
    [1, '#050405'],
  ]);
  ctx.fillRect(0, 0, 1000, 1000);

  // Furnace arch.
  ctx.beginPath();
  ctx.moveTo(118, 1000);
  ctx.lineTo(118, 560);
  ctx.arc(500, 560, 382, Math.PI, 0);
  ctx.lineTo(882, 1000);
  ctx.closePath();
  ctx.fillStyle = linearGradient(ctx, 0, 170, 0, 1000, [
    [0, '#2A1A14'],
    [0.45, '#1A0E0A'],
    [1, '#0B0605'],
  ]);
  ctx.fill();
  ctx.strokeStyle = hexToRgba('#D4AF37', 0.22);
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(205, 1000);
  ctx.lineTo(205, 600);
  ctx.arc(500, 600, 295, Math.PI, 0);
  ctx.lineTo(795, 1000);
  ctx.closePath();
  ctx.fillStyle = radialGradient(ctx, 500, 880, 30, 560, [
    [0, 'rgba(255,214,120,0.95)'],
    [0.28, 'rgba(255,122,28,0.82)'],
    [0.58, 'rgba(168,46,14,0.62)'],
    [1, 'rgba(20,7,5,0.2)'],
  ]);
  ctx.fill();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.42);
  ctx.lineWidth = 5;
  ctx.stroke();

  // Brick rings around the furnace mouth.
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  for (const radius of [322, 348, 372]) {
    ctx.beginPath();
    ctx.arc(500, 600, radius, Math.PI, 0);
    ctx.stroke();
  }
  for (let i = 0; i <= 18; i += 1) {
    const angle = Math.PI + (i / 18) * Math.PI;
    const outer = i % 2 === 0 ? 380 : 358;
    ctx.beginPath();
    ctx.moveTo(500 + Math.cos(angle) * 300, 600 + Math.sin(angle) * 300);
    ctx.lineTo(500 + Math.cos(angle) * outer, 600 + Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.restore();

  // Heat glow.
  ctx.fillStyle = radialGradient(ctx, 500, 760, 30, 520, [
    [0, 'rgba(255,150,50,0.34)'],
    [0.5, 'rgba(255,100,30,0.12)'],
    [1, 'rgba(255,100,30,0)'],
  ]);
  ctx.beginPath();
  ctx.arc(500, 760, 520, 0, TAU);
  ctx.fill();

  // Hanging chains.
  ctx.save();
  ctx.strokeStyle = hexToRgba('#D4AF37', 0.34);
  ctx.lineWidth = 5;
  for (const [x1, x2, y2] of [
    [70, 142, 315],
    [930, 858, 315],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(x1, 0);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    for (let t = 0.12; t < 1; t += 0.115) {
      const cx = x1 + (x2 - x1) * t;
      const cy = y2 * t;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 7, 13, -0.2, 0, TAU);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Forge pillars at the edges.
  drawColumn(ctx, 16, 190, 44, 720, { dark: '#170B07', mid: '#3D1D10', light: '#6E351B', trim: '#D4AF37' });
  drawColumn(ctx, 940, 190, 44, 720, { dark: '#170B07', mid: '#3D1D10', light: '#6E351B', trim: '#D4AF37' });

  // Floor.
  ctx.fillStyle = linearGradient(ctx, 0, 780, 0, 1000, [
    [0, 'rgba(8,5,5,0)'],
    [1, 'rgba(5,4,5,0.96)'],
  ]);
  ctx.fillRect(0, 780, 1000, 220);

  // Molten cracks.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,132,42,0.7)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const cracks: [number, number][][] = [
    [
      [40, 950],
      [150, 922],
      [230, 942],
      [330, 912],
    ],
    [
      [670, 920],
      [750, 946],
      [850, 925],
      [965, 955],
    ],
    [
      [120, 982],
      [220, 968],
      [300, 990],
    ],
    [
      [700, 986],
      [800, 970],
      [910, 992],
    ],
  ];
  for (const crack of cracks) {
    ctx.beginPath();
    crack.forEach(([x, y], index) => (index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  }
  ctx.restore();

  drawRamMascot(ctx, 500, 548, 286, RAM_PALETTES.forge, { haloStrength: 1.25 });

  // Sparks and embers rising from the forge.
  const random = makeRng(404);
  ctx.save();
  for (let i = 0; i < 95; i += 1) {
    const x = 80 + random() * 840;
    const y = 180 + random() * 800;
    const r = 1.2 + random() * 3.6;
    ctx.globalAlpha = 0.25 + random() * 0.65;
    ctx.fillStyle = random() > 0.4 ? '#FFB347' : '#FF6A1A';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.65, r * 1.6, random() * Math.PI, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  drawRays(ctx, 500, 900, 200, 660, 22, '#FF8A2A', 0.055, 77, 0.035);
  drawVignette(ctx, 1000, 1000, 0.76, '#030202');
}

function drawCelestialPreset(ctx: C): void {
  ctx.fillStyle = radialGradient(ctx, 500, 440, 50, 800, [
    [0, '#2D3474'],
    [0.34, '#13173C'],
    [0.7, '#090A1E'],
    [1, '#04040B'],
  ]);
  ctx.fillRect(0, 0, 1000, 1000);

  // Nebula clouds.
  for (const [cx, cy, r, color] of [
    [260, 300, 330, 'rgba(121,88,255,0.24)'],
    [760, 660, 350, 'rgba(64,120,255,0.2)'],
    [520, 150, 280, 'rgba(245,197,66,0.08)'],
  ] as const) {
    ctx.fillStyle = radialGradient(ctx, cx, cy, 10, r, [
      [0, color],
      [1, 'rgba(0,0,0,0)'],
    ]);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
  }

  // Star field.
  drawGoldParticles(ctx, 505, 150, 0, 0, 1000, 1000, ['#FFF6DA', '#C9D6FF', '#F5C542', '#FFFFFF'], 0.8, 3.1, 0.9);

  // Zodiac wheel.
  ctx.save();
  ctx.translate(500, 500);
  for (const [r, alpha, width] of [
    [438, 0.25, 4],
    [414, 0.16, 2],
    [304, 0.1, 2],
    [268, 0.08, 1.5],
  ] as const) {
    ctx.strokeStyle = hexToRgba('#F5C542', alpha);
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
  }
  for (let i = 0; i < 72; i += 1) {
    const angle = (i / 72) * TAU;
    const inner = i % 6 === 0 ? 414 : 424;
    const outer = i % 6 === 0 ? 452 : 438;
    ctx.strokeStyle = hexToRgba('#F5C542', i % 6 === 0 ? 0.46 : 0.22);
    ctx.lineWidth = i % 6 === 0 ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.stroke();
  }
  // Twelve constellation medallions.
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * TAU - Math.PI / 2;
    const x = Math.cos(angle) * 388;
    const y = Math.sin(angle) * 388;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);
    drawDiamond(ctx, 0, 0, 22, 30);
    ctx.fillStyle = hexToRgba('#0C0F2A', 0.8);
    ctx.fill();
    ctx.strokeStyle = hexToRgba('#F5C542', 0.55);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = hexToRgba('#FFF3C4', 0.8);
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // Aries glyph at the top of the wheel.
  ctx.strokeStyle = hexToRgba('#F5C542', 0.75);
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, -402);
  ctx.bezierCurveTo(-30, -446, -6, -460, 0, -432);
  ctx.bezierCurveTo(6, -460, 30, -446, 34, -402);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.restore();

  // Crescent moon.
  ctx.save();
  ctx.fillStyle = radialGradient(ctx, 156, 142, 8, 92, [
    [0, '#FFF6D0'],
    [0.55, '#F5C542'],
    [1, '#B57A1C'],
  ]);
  ctx.beginPath();
  ctx.arc(156, 150, 70, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#0B0D25';
  ctx.beginPath();
  ctx.arc(186, 130, 62, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Aries constellation, upper right.
  const stars: [number, number][] = [
    [698, 110],
    [760, 68],
    [836, 94],
    [906, 56],
    [958, 104],
    [908, 148],
    [974, 170],
  ];
  const links: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 6],
    [2, 5],
  ];
  ctx.save();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.44);
  ctx.lineWidth = 2;
  for (const [a, b] of links) {
    ctx.beginPath();
    ctx.moveTo(stars[a][0], stars[a][1]);
    ctx.lineTo(stars[b][0], stars[b][1]);
    ctx.stroke();
  }
  for (const [x, y] of stars) drawStar4(ctx, x, y, 13, '#FFF4C9', 0.95);
  ctx.restore();

  drawRamMascot(ctx, 500, 548, 286, RAM_PALETTES.celestial, { haloStrength: 1.0 });

  drawGoldParticles(ctx, 808, 55, 20, 20, 960, 900, ['#FFF7DD', '#F5C542', '#B8C7FF'], 1.4, 4.6, 0.85);
  drawVignette(ctx, 1000, 1000, 0.72, '#020208');
}

export function drawPreset(ctx: C, presetId: PresetId): void {
  ctx.save();
  const image = getBackgroundImage(PRESET_MAP[presetId]?.imageUrl);
  if (image) {
    ctx.fillStyle = '#08080B';
    ctx.fillRect(0, 0, 1000, 1000);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    drawImageCover(ctx, image, 0, 0, 1000, 1000);
    ctx.restore();
    return;
  }
  // Fallback art while the background image loads.
  switch (presetId) {
    case 'temple':
      drawTemplePreset(ctx);
      break;
    case 'forge':
      drawForgePreset(ctx);
      break;
    case 'constellation':
      drawCelestialPreset(ctx);
      break;
    case 'arena':
    default:
      drawArenaPreset(ctx);
      break;
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/*                              TRAIT ARTWORK                                 */
/* -------------------------------------------------------------------------- */

const GREAT_HORN_RIDGES: [number, number, number, number, number, number][] = [
  [140, 535, 128, 506, 110, 475],
  [220, 520, 204, 486, 180, 455],
  [305, 450, 284, 430, 250, 410],
  [365, 355, 332, 350, 290, 350],
  [375, 265, 350, 278, 310, 285],
  [340, 185, 322, 210, 290, 235],
  [255, 120, 242, 150, 225, 185],
  [175, 118, 180, 145, 175, 178],
];

function traceGreatHorn(ctx: C): void {
  ctx.beginPath();
  ctx.moveTo(70, 575);
  ctx.bezierCurveTo(140, 520, 260, 545, 340, 470);
  ctx.bezierCurveTo(430, 385, 415, 225, 305, 145);
  ctx.bezierCurveTo(215, 80, 100, 105, 60, 200);
  ctx.bezierCurveTo(110, 155, 190, 150, 242, 202);
  ctx.bezierCurveTo(302, 262, 290, 360, 220, 408);
  ctx.bezierCurveTo(160, 450, 110, 440, 70, 470);
  ctx.closePath();
}

function drawGreatHornPair(
  ctx: C,
  offsetY: number,
  fill: CanvasGradient,
  stroke: string,
  ridgeColor: string,
  highlightColor: string,
): void {
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(500, offsetY);
    ctx.scale(side, 1);
    traceGreatHorn(ctx);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 12;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.strokeStyle = ridgeColor;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    for (const [sx, sy, c1x, c1y, c2x, c2y] of GREAT_HORN_RIDGES) {
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(c1x, c1y, c2x, c2y);
      ctx.stroke();
    }
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(126, 530);
    ctx.bezierCurveTo(236, 520, 344, 454, 378, 346);
    ctx.bezierCurveTo(402, 266, 354, 172, 282, 134);
    ctx.stroke();

    // Forged band at the root.
    ctx.strokeStyle = '#7A4E12';
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.moveTo(66, 578);
    ctx.quadraticCurveTo(98, 528, 122, 468);
    ctx.stroke();
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(60, 566);
    ctx.quadraticCurveTo(88, 520, 110, 462);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.restore();
  }
}

function drawGoldenHorns(ctx: C): void {
  const fill = goldGradient(ctx, 60, 590, 420, 110);
  drawGreatHornPair(ctx, 0, fill, '#2B1807', 'rgba(74,40,7,0.45)', 'rgba(255,247,210,0.7)');
  for (const [x, y, r] of [
    [150, 420, 8],
    [840, 260, 7],
    [640, 120, 6],
  ] as const) {
    drawStar4(ctx, x, y, r * 2, '#FFF6D0', 0.85);
  }
}

function drawFlamingHorns(ctx: C): void {
  ctx.save();
  ctx.translate(0, 34);
  ctx.fillStyle = radialGradient(ctx, 500, 320, 40, 520, [
    [0, 'rgba(255,120,30,0.4)'],
    [0.5, 'rgba(210,50,20,0.16)'],
    [1, 'rgba(210,50,20,0)'],
  ]);
  ctx.beginPath();
  ctx.arc(500, 320, 520, 0, TAU);
  ctx.fill();

  ctx.globalCompositeOperation = 'lighter';
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(500, 0);
    ctx.scale(side, 1);
    const flames: [number, number, number, number, number][] = [
      [138, 470, 150, 350, 0.1],
      [228, 370, 170, 390, -0.12],
      [322, 258, 150, 360, 0.16],
      [96, 300, 118, 260, -0.08],
    ];
    for (const [x, y, w, h, sway] of flames) {
      drawFlame(ctx, x, y, w, h, 'rgba(255,84,20,0.86)', 'rgba(255,206,98,0.92)', sway);
    }
    ctx.restore();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(0, 34);
  const fill = linearGradient(ctx, 60, 600, 420, 100, FIRE_STOPS);
  drawGreatHornPair(ctx, 0, fill, '#2A0807', 'rgba(55,10,8,0.42)', 'rgba(255,240,176,0.8)');
  ctx.restore();

  drawGoldParticles(ctx, 707, 46, 100, 100, 800, 520, ['#FFD36B', '#FF7A1A', '#FFB347'], 1.8, 5.2, 0.9);
}

function drawWarlordHelmet(ctx: C): void {
  // Crimson horsehair plume.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(500, 0);
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(-52, 138);
    ctx.bezierCurveTo(-92, 34, -226, 14, -292, 88);
    ctx.bezierCurveTo(-210, 68, -150, 104, -104, 170);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, -292, 30, -52, 170, [
      [0, '#FF5A52'],
      [0.4, '#C41E2A'],
      [1, '#5A090F'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#2A0608';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,180,0.28)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-86, 126);
    ctx.bezierCurveTo(-126, 58, -212, 42, -268, 78);
    ctx.stroke();
    ctx.restore();
  }

  // Dome.
  ctx.beginPath();
  ctx.moveTo(286, 356);
  ctx.bezierCurveTo(284, 208, 380, 130, 500, 126);
  ctx.bezierCurveTo(620, 130, 716, 208, 714, 356);
  ctx.lineTo(678, 364);
  ctx.bezierCurveTo(658, 286, 592, 252, 500, 252);
  ctx.bezierCurveTo(408, 252, 342, 286, 322, 364);
  ctx.closePath();
  ctx.fillStyle = linearGradient(ctx, 300, 126, 700, 360, [
    [0, '#FFECB5'],
    [0.28, '#E4BC56'],
    [0.56, '#B5852D'],
    [0.8, '#6C4717'],
    [1, '#35210A'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#221305';
  ctx.lineWidth = 10;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Raised centre ridge.
  ctx.strokeStyle = hexToRgba('#FFF5D2', 0.7);
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(500, 138);
  ctx.quadraticCurveTo(510, 200, 500, 252);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(60,30,6,0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(454, 242);
  ctx.quadraticCurveTo(374, 186, 326, 300);
  ctx.moveTo(546, 242);
  ctx.quadraticCurveTo(626, 186, 674, 300);
  ctx.stroke();

  // Crest holder.
  ctx.fillStyle = goldGradient(ctx, 460, 0, 540, 0, true);
  drawDiamond(ctx, 500, 123, 62, 82);
  ctx.fill();
  ctx.strokeStyle = '#221305';
  ctx.lineWidth = 8;
  ctx.stroke();
  drawDiamond(ctx, 500, 123, 24, 34);
  ctx.fillStyle = '#B81D24';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,0.75)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Brow band.
  ctx.beginPath();
  ctx.moveTo(288, 330);
  ctx.bezierCurveTo(360, 294, 640, 294, 712, 330);
  ctx.lineTo(702, 388);
  ctx.bezierCurveTo(634, 354, 366, 354, 298, 388);
  ctx.closePath();
  ctx.fillStyle = goldGradient(ctx, 300, 290, 700, 390, true);
  ctx.fill();
  ctx.strokeStyle = '#221305';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(60,30,6,0.42)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(318, 370);
  ctx.bezierCurveTo(390, 338, 610, 338, 682, 370);
  ctx.stroke();

  // Brow gem.
  drawDiamond(ctx, 500, 332, 58, 76);
  ctx.fillStyle = radialGradient(ctx, 490, 318, 4, 46, [
    [0, '#FFD5D5'],
    [0.35, '#E0323C'],
    [1, '#54070D'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#221305';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#FFF1B8', 0.8);
  ctx.lineWidth = 3;
  ctx.stroke();

  // Rivets.
  for (const x of [344, 398, 602, 656]) {
    ctx.fillStyle = hexToRgba('#FFF1B8', 0.9);
    ctx.beginPath();
    ctx.arc(x, 342, 6, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(50,25,5,0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Cheek guards.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(500, 0);
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(204, 356);
    ctx.lineTo(180, 474);
    ctx.lineTo(112, 554);
    ctx.lineTo(82, 486);
    ctx.lineTo(120, 378);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 90, 350, 210, 560, [
      [0, '#FFE9AE'],
      [0.3, '#D4AF37'],
      [0.68, '#8D5F1E'],
      [1, '#3A240B'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#221305';
    ctx.lineWidth = 9;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.strokeStyle = 'rgba(60,30,6,0.45)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(160, 388);
    ctx.lineTo(134, 478);
    ctx.lineTo(166, 506);
    ctx.stroke();
    for (const [rx, ry] of [
      [118, 402],
      [98, 480],
    ] as const) {
      ctx.fillStyle = hexToRgba('#FFF4C8', 0.92);
      ctx.beginPath();
      ctx.arc(rx, ry, 7, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(40,20,5,0.65)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();
  }
}

function cubicAt(t: number, a: number, b: number, c: number, d: number): number {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
}

function cubicAngle(t: number, a: number, b: number, c: number, d: number): number {
  const u = 1 - t;
  return Math.atan2(
    3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c),
    3 * u * u * (b - a) + 6 * u * t * (c - b) + 3 * t * t * (d - c),
  );
}

function drawLaurelCrown(ctx: C): void {
  const seg1 = [10, 318, 110, 318, 232, 276, 286, 188] as const;
  const seg2 = [286, 188, 320, 132, 326, 86, 292, 38] as const;

  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(500, 0);
    ctx.scale(side, 1);

    // Stem.
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#3A2208';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(seg1[0], seg1[1]);
    ctx.bezierCurveTo(seg1[2], seg1[3], seg1[4], seg1[5], seg1[6], seg1[7]);
    ctx.bezierCurveTo(seg2[2], seg2[3], seg2[4], seg2[5], seg2[6], seg2[7]);
    ctx.stroke();
    ctx.strokeStyle = goldGradient(ctx, 0, 320, 320, 40);
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.strokeStyle = hexToRgba('#FFF4C8', 0.55);
    ctx.lineWidth = 3;
    ctx.stroke();

    // Leaves along both segments.
    for (let i = 0; i < 15; i += 1) {
      const onFirst = i < 9;
      const t = onFirst ? 0.1 + (i / 8) * 0.86 : 0.02 + ((i - 9) / 5) * 0.88;
      const seg = onFirst ? seg1 : seg2;
      const x = cubicAt(t, seg[0], seg[2], seg[4], seg[6]);
      const y = cubicAt(t, seg[1], seg[3], seg[5], seg[7]);
      const angle = cubicAngle(t, seg[0], seg[2], seg[4], seg[6]) + (i % 2 === 0 ? -0.82 : 0.82);
      const size = onFirst ? 64 - i * 2.2 : 50 - (i - 9) * 3;
      const width = onFirst ? 21 - i * 0.6 : 17 - (i - 9) * 0.8;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(size * 0.3, -width, size * 0.78, -width * 0.8, size, 0);
      ctx.bezierCurveTo(size * 0.76, width * 0.75, size * 0.28, width, 0, 0);
      ctx.closePath();
      ctx.fillStyle = goldGradient(ctx, 0, -width, size, width, i % 2 === 1);
      ctx.fill();
      ctx.strokeStyle = 'rgba(45,25,6,0.7)';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(80,45,8,0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(size * 0.82, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Berries.
    for (const [bx, by] of [
      [92, 270],
      [168, 252],
      [252, 196],
      [300, 118],
    ] as const) {
      ctx.fillStyle = radialGradient(ctx, bx - 3, by - 3, 1, 10, [
        [0, '#FFF3C4'],
        [0.5, '#F5C542'],
        [1, '#8C5B12'],
      ]);
      ctx.beginPath();
      ctx.arc(bx, by, 9, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(50,28,5,0.7)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Centre medallion.
  ctx.fillStyle = radialGradient(ctx, 500, 305, 4, 60, [
    [0, '#FFF3C4'],
    [0.55, '#D4AF37'],
    [1, '#704712'],
  ]);
  ctx.beginPath();
  ctx.arc(500, 314, 48, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#2A1706';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#FFF1B8', 0.7);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(500, 314, 36, 0, TAU);
  ctx.stroke();
  drawDiamond(ctx, 500, 314, 34, 52);
  ctx.fillStyle = radialGradient(ctx, 495, 302, 2, 28, [
    [0, '#FFD5D5'],
    [0.4, '#D92630'],
    [1, '#56080D'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#2A1706';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Small leaves fanning from the medallion.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(500, 326);
    drawLeaf(ctx, 0, 0, 54, 17, side === 1 ? -0.38 : Math.PI + 0.38);
    ctx.fillStyle = goldGradient(ctx, -40, -30, 40, 30, true);
    ctx.fill();
    ctx.strokeStyle = 'rgba(45,25,6,0.7)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
}

function drawEyeShape(ctx: C, cx: number, cy: number, halfWidth: number, height: number, stroke = '#2B1806'): void {
  ctx.beginPath();
  ctx.moveTo(cx - halfWidth, cy);
  ctx.quadraticCurveTo(cx, cy - height, cx + halfWidth, cy);
  ctx.quadraticCurveTo(cx, cy + height * 0.74, cx - halfWidth, cy);
  ctx.closePath();
  ctx.lineWidth = 10;
  ctx.strokeStyle = stroke;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.fillStyle = radialGradient(ctx, cx, cy + height * 0.1, 4, halfWidth * 1.06, [
    [0, '#FFF9E3'],
    [0.42, '#FFE08A'],
    [0.82, '#F5A623'],
    [1, '#8A4D0A'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#F5C542';
  ctx.lineWidth = 4;
  ctx.stroke();
}

function drawGoldenEyes(ctx: C): void {
  for (const cx of [390, 610]) {
    const cy = 150;
    // Halo.
    ctx.fillStyle = radialGradient(ctx, cx, cy, 10, 176, [
      [0, 'rgba(255,205,70,0.52)'],
      [0.45, 'rgba(255,180,40,0.18)'],
      [1, 'rgba(255,180,40,0)'],
    ]);
    ctx.beginPath();
    ctx.arc(cx, cy, 176, 0, TAU);
    ctx.fill();

    // Winged gold liner.
    const wingDir = cx < 500 ? -1 : 1;
    ctx.strokeStyle = goldGradient(ctx, cx - 100, cy - 50, cx + 100, cy + 20, true);
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + wingDir * 92, cy - 12);
    ctx.quadraticCurveTo(cx + wingDir * 136, cy - 26, cx + wingDir * 164, cy - 56);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + wingDir * 104, cy - 28);
    ctx.quadraticCurveTo(cx + wingDir * 126, cy - 54, cx + wingDir * 140, cy - 78);
    ctx.stroke();

    drawEyeShape(ctx, cx, cy, 102, 84);

    // Iris.
    ctx.beginPath();
    ctx.arc(cx, cy, 45, 0, TAU);
    ctx.fillStyle = radialGradient(ctx, cx - 8, cy - 10, 3, 52, [
      [0, '#FFFBE8'],
      [0.36, '#FFD95A'],
      [0.72, '#E89A14'],
      [1, '#834507'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#3B2206';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Slit pupil and glints.
    ctx.beginPath();
    ctx.ellipse(cx, cy, 13, 37, 0, 0, TAU);
    ctx.fillStyle = '#170B02';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 18, cy - 18, 9, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 17, cy + 14, 4.5, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fill();

    // Lower lash sparkle.
    ctx.strokeStyle = hexToRgba('#FFE7A0', 0.6);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 50, cy + 48);
    ctx.quadraticCurveTo(cx, cy + 76, cx + 50, cy + 48);
    ctx.stroke();
  }
}

function drawLaserEyes(ctx: C): void {
  const eyeY = 320;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const side of [-1, 1] as const) {
    const ex = 500 + side * 115;
    const tx = 500 + side * 474;
    const ty = 8;
    const drawBeam = (halfStart: number, halfEnd: number, color: string | CanvasGradient, alpha: number): void => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      polygonPath(ctx, [
        [ex - halfStart, eyeY],
        [tx - halfEnd, ty],
        [tx + halfEnd, ty],
        [ex + halfStart, eyeY],
      ]);
      ctx.fill();
      ctx.restore();
    };
    const beamGradient = linearGradient(ctx, ex, eyeY, tx, ty, [
      [0, 'rgba(255,240,210,0.95)'],
      [0.2, 'rgba(255,86,50,0.85)'],
      [0.65, 'rgba(255,36,42,0.44)'],
      [1, 'rgba(255,20,30,0)'],
    ]);
    drawBeam(22, 140, '#FF2A2A', 0.16);
    drawBeam(18, 104, '#FF3B2F', 0.3);
    drawBeam(10, 64, beamGradient, 0.95);
    drawBeam(4, 24, 'rgba(255,246,220,0.95)', 0.95);
  }
  ctx.restore();

  for (const ex of [385, 615]) {
    // Halo.
    ctx.fillStyle = radialGradient(ctx, ex, eyeY, 8, 180, [
      [0, 'rgba(255,70,40,0.65)'],
      [0.42, 'rgba(255,40,20,0.24)'],
      [1, 'rgba(255,40,20,0)'],
    ]);
    ctx.beginPath();
    ctx.arc(ex, eyeY, 180, 0, TAU);
    ctx.fill();

    // Socket.
    ctx.beginPath();
    ctx.moveTo(ex - 96, eyeY + 6);
    ctx.quadraticCurveTo(ex, eyeY - 78, ex + 96, eyeY + 6);
    ctx.quadraticCurveTo(ex, eyeY + 66, ex - 96, eyeY + 6);
    ctx.closePath();
    ctx.fillStyle = '#120405';
    ctx.fill();
    ctx.strokeStyle = '#3A0608';
    ctx.lineWidth = 10;
    ctx.stroke();

    // Burning iris.
    ctx.beginPath();
    ctx.ellipse(ex, eyeY + 2, 58, 38, 0, 0, TAU);
    ctx.fillStyle = radialGradient(ctx, ex, eyeY, 3, 62, [
      [0, '#FFFBE6'],
      [0.28, '#FFD36B'],
      [0.56, '#FF5A24'],
      [1, '#9A1116'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#FFB347';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ex, eyeY + 2, 11, 31, 0, 0, TAU);
    ctx.fillStyle = '#2A0608';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex - 15, eyeY - 10, 7, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fill();
  }
}

function drawBattleScar(ctx: C): void {
  const slashes: [number, number, number, number, number][] = [
    [352, 24, 54, 520, 26],
    [250, 48, 66, 548, 20],
    [158, 82, 62, 508, 15],
  ];
  // Soft crimson glow.
  for (const [x1, y1, x2, y2, width] of slashes) {
    ctx.save();
    ctx.strokeStyle = 'rgba(210,36,40,0.24)';
    ctx.lineWidth = width + 34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 + 26, (y1 + y2) / 2, x2, y2);
    ctx.stroke();
    ctx.restore();
  }
  for (const [x1, y1, x2, y2, width] of slashes) {
    const grad = linearGradient(ctx, x1, y1, x2, y2, [
      [0, '#FF8E7A'],
      [0.2, '#D92630'],
      [0.7, '#8E121A'],
      [1, '#48070B'],
    ]);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#230407';
    ctx.lineWidth = width + 9;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 + 26, (y1 + y2) / 2, x2, y2);
    ctx.stroke();
    ctx.strokeStyle = grad;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,190,170,0.55)';
    ctx.lineWidth = Math.max(3, width * 0.18);
    ctx.beginPath();
    ctx.moveTo(x1 - 5, y1 + 12);
    ctx.quadraticCurveTo((x1 + x2) / 2 + 20, (y1 + y2) / 2, x2 - 5, y2 - 22);
    ctx.stroke();
    ctx.restore();
  }
  // Stitch crosses over the main slash.
  ctx.save();
  ctx.strokeStyle = '#F3D4A0';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i += 1) {
    const t = 0.2 + i * 0.19;
    const x = 352 + (54 - 352) * t + 14;
    const y = 24 + (520 - 24) * t;
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 10);
    ctx.lineTo(x + 30, y + 16);
    ctx.stroke();
  }
  ctx.restore();
}

function glowRing(ctx: C, radius: number, phase: number, width: number, color: string, alpha: number, wobble = 14): void {
  ctx.save();
  for (const [extraWidth, extraAlpha] of [
    [width * 2.8, 0.12],
    [width, 0.54],
    [Math.max(3, width * 0.32), 0.92],
  ] as const) {
    ctx.globalAlpha = alpha * extraAlpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = extraWidth;
    ctx.beginPath();
    for (let i = 0; i <= 180; i += 1) {
      const theta = (i / 180) * TAU;
      const r = radius + Math.sin(theta * 9 + phase) * wobble + Math.sin(theta * 17 + phase * 1.7) * wobble * 0.38;
      const x = 500 + Math.cos(theta) * r;
      const y = 500 + Math.sin(theta) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawAuraRing(ctx: C, strength = 1): void {
  // Radiating ember petals.
  for (let i = 0; i < 44; i += 1) {
    const angle = (i / 44) * TAU;
    const radius = 436 + (i % 3) * 9;
    const size = 42 + ((i * 37) % 38);
    ctx.save();
    ctx.translate(500 + Math.cos(angle) * radius, 500 + Math.sin(angle) * radius);
    ctx.rotate(angle + Math.PI / 2);
    ctx.globalAlpha = (i % 2 === 0 ? 0.82 : 0.5) * strength;
    drawFlame(ctx, 0, 0, 24, size * 1.8, '#F5A623', '#FFF1B8', (i % 2 === 0 ? 1 : -1) * 0.12);
    ctx.restore();
  }
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glowRing(ctx, 452, 0.3, 13, '#F5C542', strength, 15);
  glowRing(ctx, 428, 2.1, 8, '#FF9A2E', 0.8 * strength, 11);
  glowRing(ctx, 470, 4.2, 5, '#FFE7A0', 0.66 * strength, 7);
  ctx.restore();
  drawGoldParticles(ctx, 1201, 46, 160, 160, 680, 680, ['#FFE7A0', '#F5C542', '#FF9A2E'], 1.2, 4.5, 0.8 * strength);
}

function drawGoldenAura(ctx: C): void {
  drawAuraRing(ctx, 1);
}

const PAULDRON_RIVETS: [number, number][] = [
  [242, 128],
  [330, 92],
  [428, 112],
  [472, 158],
  [260, 230],
  [372, 244],
  [448, 226],
  [292, 306],
  [398, 322],
  [454, 292],
];

function drawPauldrons(ctx: C): void {
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(500, 22);
    ctx.scale(side, 1);

    // Under-layer, dark leather.
    ctx.beginPath();
    ctx.moveTo(212, 154);
    ctx.bezierCurveTo(282, 86, 438, 86, 492, 148);
    ctx.lineTo(498, 340);
    ctx.bezierCurveTo(432, 372, 314, 364, 238, 322);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 230, 100, 470, 360, [
      [0, '#3A2614'],
      [0.5, '#1E130B'],
      [1, '#0D0806'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#120A05';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Top plate.
    ctx.beginPath();
    ctx.moveTo(204, 142);
    ctx.bezierCurveTo(248, 34, 414, 26, 488, 122);
    ctx.bezierCurveTo(470, 176, 340, 196, 204, 168);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 210, 40, 486, 190, [
      [0, '#5A5A66'],
      [0.22, '#2B2B34'],
      [0.48, '#C9A245'],
      [0.7, '#F5C542'],
      [1, '#6A4515'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#1A0F05';
    ctx.lineWidth = 9;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.strokeStyle = hexToRgba('#FFF1B8', 0.7);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(222, 134);
    ctx.bezierCurveTo(272, 54, 408, 48, 468, 114);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(21,12,5,0.55)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(212, 150);
    ctx.bezierCurveTo(340, 174, 450, 160, 486, 134);
    ctx.stroke();

    // Second lame.
    ctx.beginPath();
    ctx.moveTo(214, 180);
    ctx.bezierCurveTo(332, 200, 452, 182, 490, 146);
    ctx.lineTo(490, 226);
    ctx.bezierCurveTo(438, 268, 328, 274, 238, 250);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 220, 170, 490, 280, [
      [0, '#FFE08A'],
      [0.28, '#D4AF37'],
      [0.62, '#8D5F1E'],
      [1, '#3D260A'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#1A0F05';
    ctx.lineWidth = 9;
    ctx.stroke();

    // Third lame.
    ctx.beginPath();
    ctx.moveTo(240, 256);
    ctx.bezierCurveTo(332, 278, 440, 272, 488, 234);
    ctx.lineTo(480, 305);
    ctx.bezierCurveTo(436, 344, 326, 346, 264, 320);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 250, 245, 486, 350, [
      [0, '#B58A2C'],
      [0.38, '#E2BD5A'],
      [0.7, '#80541B'],
      [1, '#2E1C08'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#1A0F05';
    ctx.lineWidth = 9;
    ctx.stroke();

    // Gold trims.
    ctx.strokeStyle = hexToRgba('#FFF1B8', 0.62);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(232, 268);
    ctx.bezierCurveTo(328, 288, 426, 280, 474, 248);
    ctx.stroke();

    // Rivets.
    for (const [rx, ry] of PAULDRON_RIVETS) {
      ctx.fillStyle = radialGradient(ctx, rx - 2, ry - 2, 0.5, 10, [
        [0, '#FFF9E0'],
        [0.55, '#F5C542'],
        [1, '#7A4E12'],
      ]);
      ctx.beginPath();
      ctx.arc(rx, ry, 8, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(35,18,5,0.68)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Centre chest clasp.
  ctx.fillStyle = radialGradient(ctx, 500, 392, 4, 46, [
    [0, '#FFF3C4'],
    [0.55, '#D4AF37'],
    [1, '#6A4410'],
  ]);
  ctx.beginPath();
  ctx.arc(500, 386, 38, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#1E1105';
  ctx.lineWidth = 8;
  ctx.stroke();
  drawDiamond(ctx, 500, 386, 30, 44);
  ctx.fillStyle = '#B81D24';
  ctx.fill();
  ctx.strokeStyle = hexToRgba('#FFF1B8', 0.75);
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawCrimsonCape(ctx: C): void {
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(500, 0);
    ctx.scale(side, 1);

    ctx.beginPath();
    ctx.moveTo(250, 292);
    ctx.bezierCurveTo(162, 372, 106, 560, 22, 982);
    ctx.lineTo(362, 1000);
    ctx.bezierCurveTo(312, 840, 260, 700, 278, 580);
    ctx.bezierCurveTo(288, 482, 316, 398, 366, 328);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 250, 300, 150, 980, [
      [0, '#D32B34'],
      [0.26, '#A5161F'],
      [0.6, '#6A0C13'],
      [0.86, '#40070C'],
      [1, '#230408'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#1F0406';
    ctx.lineWidth = 9;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Folds.
    ctx.strokeStyle = 'rgba(20,3,5,0.36)';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(272, 342);
    ctx.bezierCurveTo(218, 486, 190, 696, 140, 958);
    ctx.moveTo(310, 360);
    ctx.bezierCurveTo(280, 516, 234, 722, 234, 976);
    ctx.moveTo(338, 402);
    ctx.bezierCurveTo(306, 572, 294, 790, 314, 980);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,120,110,0.2)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(246, 356);
    ctx.bezierCurveTo(186, 492, 144, 700, 74, 960);
    ctx.stroke();

    // Gold embroidered hem.
    ctx.strokeStyle = goldGradient(ctx, 20, 950, 360, 1000, true);
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(28, 970);
    ctx.lineTo(356, 988);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(45,25,6,0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(32, 978);
    ctx.lineTo(352, 996);
    ctx.stroke();

    // Outer edge trim.
    ctx.strokeStyle = goldGradient(ctx, 30, 300, 370, 980);
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(250, 296);
    ctx.bezierCurveTo(162, 376, 106, 562, 24, 980);
    ctx.stroke();

    // Collar clasp and chain.
    ctx.fillStyle = radialGradient(ctx, 310, 320, 3, 34, [
      [0, '#FFF3C4'],
      [0.55, '#D4AF37'],
      [1, '#6A4410'],
    ]);
    ctx.beginPath();
    ctx.arc(316, 326, 30, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#1E1105';
    ctx.lineWidth = 7;
    ctx.stroke();
    drawDiamond(ctx, 316, 326, 24, 34);
    ctx.fillStyle = '#B81D24';
    ctx.fill();

    // Embroidered diamonds on the lower cape.
    for (const [dx, dy] of [
      [212, 884],
      [286, 918],
    ] as const) {
      drawDiamond(ctx, dx, dy, 22, 34);
      ctx.fillStyle = hexToRgba('#F5C542', 0.72);
      ctx.fill();
      ctx.strokeStyle = 'rgba(45,25,6,0.65)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawCornerFlourish(ctx: C, ox: number, oy: number, sx: number, sy: number, scale = 1): void {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(sx * scale, sy * scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Drop shadow passes.
  for (const [width, color] of [
    [20, 'rgba(0,0,0,0.45)'],
    [13, '#D4AF37'],
    [5, '#FFF1B8'],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(22, 176);
    ctx.lineTo(22, 60);
    ctx.quadraticCurveTo(22, 22, 60, 22);
    ctx.lineTo(176, 22);
    ctx.stroke();
  }

  // Inner bracket.
  ctx.strokeStyle = goldGradient(ctx, 20, 20, 160, 160, true);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(48, 130);
  ctx.lineTo(48, 70);
  ctx.quadraticCurveTo(48, 48, 70, 48);
  ctx.lineTo(130, 48);
  ctx.stroke();

  // Curls.
  ctx.lineWidth = 7;
  for (const [startX, startY] of [
    [22, 100],
    [100, 22],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(startX + 34, startY + 4, startX + 42, startY - 26, startX + 24, startY - 32);
    ctx.bezierCurveTo(startX + 10, startY - 36, startX + 4, startY - 18, startX + 16, startY - 12);
    ctx.stroke();
  }

  // Corner jewel.
  drawDiamond(ctx, 66, 66, 36, 50);
  ctx.fillStyle = radialGradient(ctx, 60, 58, 2, 30, [
    [0, '#FFD5D5'],
    [0.4, '#C41E2A'],
    [1, '#4E060B'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#F5C542';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = '#FFF1B8';
  ctx.beginPath();
  ctx.arc(36, 36, 7, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawGoatFrame(ctx: C): void {
  // Outer gold border.
  ctx.save();
  roundRectPath(ctx, 24, 24, 952, 952, 34);
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 22;
  ctx.stroke();
  ctx.strokeStyle = goldGradient(ctx, 0, 24, 1000, 976);
  ctx.lineWidth = 12;
  ctx.stroke();
  roundRectPath(ctx, 22, 22, 956, 956, 36);
  ctx.strokeStyle = hexToRgba('#FFF3C4', 0.56);
  ctx.lineWidth = 3;
  ctx.stroke();
  roundRectPath(ctx, 42, 42, 916, 916, 26);
  ctx.strokeStyle = 'rgba(184,29,36,0.9)';
  ctx.lineWidth = 5;
  ctx.stroke();
  roundRectPath(ctx, 50, 50, 900, 900, 22);
  ctx.strokeStyle = hexToRgba('#F5C542', 0.42);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Corner flourishes.
  drawCornerFlourish(ctx, 0, 0, 1, 1, 1.12);
  drawCornerFlourish(ctx, 1000, 0, -1, 1, 1.12);
  drawCornerFlourish(ctx, 0, 1000, 1, -1, 1.12);
  drawCornerFlourish(ctx, 1000, 1000, -1, -1, 1.12);

  // Top plaque.
  ctx.save();
  roundRectPath(ctx, 150, 48, 700, 76, 36);
  ctx.fillStyle = 'rgba(10,10,12,0.84)';
  ctx.fill();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.75);
  ctx.lineWidth = 3;
  ctx.stroke();
  drawDiamond(ctx, 184, 86, 18, 26);
  ctx.fillStyle = '#D4AF37';
  ctx.fill();
  drawDiamond(ctx, 816, 86, 18, 26);
  ctx.fill();
  ctx.font = `900 38px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = goldGradient(ctx, 150, 0, 850, 0, true);
  drawSpacedCentered(ctx, 'YEAR OF THE GOAT', 500, 88, 5);
  ctx.restore();

  // Bottom plaque.
  ctx.save();
  roundRectPath(ctx, 290, 886, 420, 54, 27);
  ctx.fillStyle = 'rgba(10,10,12,0.84)';
  ctx.fill();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.65);
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = `800 25px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = goldGradient(ctx, 300, 0, 700, 0, true);
  drawSpacedCentered(ctx, '· FORGED IN FIRE ·', 500, 915, 4);
  ctx.restore();

  drawGoldParticles(ctx, 1515, 34, 60, 60, 880, 880, ['#F5C542', '#FFE7A0'], 1, 3.6, 0.75);
}

function drawSpacedCentered(ctx: C, text: string, centerX: number, y: number, spacing: number): void {
  const chars = Array.from(text);
  const widths = chars.map((char) => ctx.measureText(char).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + spacing * (chars.length - 1);
  let cursor = centerX - total / 2;
  const previous = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], cursor, y);
    cursor += widths[i] + spacing;
  }
  ctx.textAlign = previous;
}

function drawPfpRing(ctx: C): void {
  ctx.save();
  // Dark backing annulus.
  ctx.beginPath();
  ctx.arc(500, 500, 492, 0, TAU);
  ctx.arc(500, 500, 414, 0, TAU, true);
  ctx.fillStyle = 'rgba(7,7,10,0.6)';
  ctx.fill('evenodd');

  const ring = (radius: number, width: number, style: string | CanvasGradient): void => {
    ctx.beginPath();
    ctx.arc(500, 500, radius, 0, TAU);
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  ring(487, 14, 'rgba(0,0,0,0.65)');
  ring(487, 10, goldGradient(ctx, 14, 14, 986, 986));
  ring(476, 3, hexToRgba('#FFF3C4', 0.7));
  ring(460, 6, goldGradient(ctx, 986, 14, 14, 986, true));
  ring(440, 17, 'rgba(184,29,36,0.95)');
  ring(426, 5, goldGradient(ctx, 14, 986, 986, 14, true));
  ring(486, 2.5, hexToRgba('#5E360B', 0.8));

  // Engraved titles.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 46px ${FONT_DISPLAY}`;
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  drawArcText(ctx, '$ARIES WARLORD', 500, 502, 448, -Math.PI / 2, 'top', 11);
  ctx.fillStyle = goldGradient(ctx, 185, 40, 815, 150, true);
  drawArcText(ctx, '$ARIES WARLORD', 500, 500, 448, -Math.PI / 2, 'top', 11);

  ctx.font = `700 27px ${FONT_DISPLAY}`;
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  drawArcText(ctx, 'FORGED IN FIRE · XRPL', 500, 502, 447, Math.PI / 2, 'bottom', 5);
  ctx.fillStyle = goldGradient(ctx, 180, 860, 820, 960, true);
  drawArcText(ctx, 'FORGED IN FIRE · XRPL', 500, 500, 447, Math.PI / 2, 'bottom', 5);

  // Side medallions.
  for (const [cx, cy] of [
    [18, 500],
    [982, 500],
  ] as const) {
    ctx.fillStyle = radialGradient(ctx, cx, cy, 2, 32, [
      [0, '#FFF3C4'],
      [0.55, '#D4AF37'],
      [1, '#6A4410'],
    ]);
    ctx.beginPath();
    ctx.arc(cx, cy, 30, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#1E1105';
    ctx.lineWidth = 6;
    ctx.stroke();
    drawDiamond(ctx, cx, cy, 24, 36);
    ctx.fillStyle = '#B81D24';
    ctx.fill();
    ctx.strokeStyle = hexToRgba('#FFF1B8', 0.8);
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Small emblems at the top corners of the ring.
  for (const [dx, dy] of [
    [500 - 318, 500 - 318],
    [500 + 318, 500 - 318],
  ] as const) {
    ctx.fillStyle = goldGradient(ctx, dx - 20, dy - 20, dx + 20, dy + 20, true);
    drawStar4(ctx, dx, dy, 22, '#F5C542', 0.95);
  }
  ctx.restore();
}

function drawVipAuraFrame(ctx: C): void {
  drawAuraRing(ctx, 1.08);
  // Inner luminous border.
  ctx.save();
  roundRectPath(ctx, 26, 26, 948, 948, 42);
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 20;
  ctx.stroke();
  ctx.strokeStyle = goldGradient(ctx, 0, 26, 1000, 974);
  ctx.lineWidth = 10;
  ctx.stroke();
  roundRectPath(ctx, 44, 44, 912, 912, 32);
  ctx.strokeStyle = 'rgba(184,29,36,0.9)';
  ctx.lineWidth = 5;
  ctx.stroke();
  roundRectPath(ctx, 54, 54, 892, 892, 26);
  ctx.strokeStyle = hexToRgba('#FFF3C4', 0.56);
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  drawCornerFlourish(ctx, 0, 0, 1, 1, 1.35);
  drawCornerFlourish(ctx, 1000, 0, -1, 1, 1.35);
  drawCornerFlourish(ctx, 0, 1000, 1, -1, 1.35);
  drawCornerFlourish(ctx, 1000, 1000, -1, -1, 1.35);

  // Top crown-jewel badge.
  ctx.save();
  ctx.fillStyle = '#0A0A0C';
  ctx.beginPath();
  ctx.ellipse(500, 82, 116, 46, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = goldGradient(ctx, 384, 0, 616, 0, true);
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.font = `800 25px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = goldGradient(ctx, 400, 0, 600, 0, true);
  drawSpacedCentered(ctx, 'GOLD AURA', 500, 84, 5);
  ctx.restore();

  drawGoldParticles(ctx, 888, 60, 40, 40, 920, 920, ['#FFF1B8', '#F5C542', '#FF9A2E'], 1.2, 4.2, 0.85);
}

function drawVipSeal(ctx: C): void {
  ctx.save();
  ctx.translate(200, 200);

  // Sunburst rays.
  for (let i = 0; i < 40; i += 1) {
    const angle = (i / 40) * TAU;
    const inner = 170;
    const outer = i % 2 === 0 ? 198 : 186;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle - 0.035) * inner, Math.sin(angle - 0.035) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.lineTo(Math.cos(angle + 0.035) * inner, Math.sin(angle + 0.035) * inner);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? '#F5C542' : '#B07C1A';
    ctx.fill();
  }

  // Outer discs.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, 176, 0, TAU);
  ctx.fill();
  ctx.fillStyle = goldGradient(ctx, -176, -176, 176, 176);
  ctx.beginPath();
  ctx.arc(0, 0, 170, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#382008';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = radialGradient(ctx, -40, -60, 10, 190, [
    [0, '#7A131C'],
    [0.55, '#3E0A11'],
    [1, '#180509'],
  ]);
  ctx.beginPath();
  ctx.arc(0, 0, 150, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = hexToRgba('#FFF1B8', 0.72);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 138, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.45);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, TAU);
  ctx.stroke();

  // Top and bottom arcs.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 31px ${FONT_DISPLAY}`;
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  drawArcText(ctx, 'VERIFIED WARLORD', 0, 1.5, 148, -Math.PI / 2, 'top', 2.5);
  ctx.fillStyle = goldGradient(ctx, -140, -140, 140, -40, true);
  drawArcText(ctx, 'VERIFIED WARLORD', 0, 0, 148, -Math.PI / 2, 'top', 2.5);
  ctx.font = `700 23px ${FONT_DISPLAY}`;
  ctx.fillStyle = goldGradient(ctx, -140, 70, 140, 150, true);
  drawArcText(ctx, '· $ARIES · XRPL ·', 0, 0, 148, Math.PI / 2, 'bottom', 2.5);

  drawStar4(ctx, -112, 0, 18, '#F5C542', 0.95);
  drawStar4(ctx, 112, 0, 18, '#F5C542', 0.95);

  // Centre shield.
  ctx.beginPath();
  ctx.moveTo(0, -92);
  ctx.lineTo(64, -72);
  ctx.lineTo(56, -4);
  ctx.bezierCurveTo(48, 38, 22, 64, 0, 76);
  ctx.bezierCurveTo(-22, 64, -48, 38, -56, -4);
  ctx.lineTo(-64, -72);
  ctx.closePath();
  ctx.fillStyle = linearGradient(ctx, -64, -92, 64, 76, [
    [0, '#2C2C37'],
    [0.45, '#121218'],
    [1, '#07070A'],
  ]);
  ctx.fill();
  ctx.strokeStyle = goldGradient(ctx, -64, -92, 64, 76, true);
  ctx.lineWidth = 8;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.5);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -80);
  ctx.lineTo(0, 62);
  ctx.stroke();

  // Mini golden ram horns inside the shield.
  ctx.strokeStyle = goldGradient(ctx, -58, -64, 58, 42);
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.bezierCurveTo(-36, -68, -66, -18, -42, 20);
  ctx.bezierCurveTo(-32, 36, -16, 28, -18, 12);
  ctx.moveTo(0, -16);
  ctx.bezierCurveTo(36, -68, 66, -18, 42, 20);
  ctx.bezierCurveTo(32, 36, 16, 28, 18, 12);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#FFF3C4', 0.7);
  ctx.lineWidth = 4;
  ctx.stroke();

  drawStar4(ctx, 0, 22, 40, '#F5C542', 1);
  drawStar4(ctx, 0, 22, 22, '#FFF6D5', 1);
  drawDiamond(ctx, 0, 22, 18, 26);
  ctx.fillStyle = '#B81D24';
  ctx.fill();

  ctx.restore();
}

export function drawTraitArt(ctx: C, traitId: string): void {
  ctx.save();
  // Sticker traits draw a transparent PNG instead of procedural art.
  const sticker = getTraitImage(traitId);
  if (sticker) {
    const def = TRAIT_MAP[traitId];
    if (def) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sticker, 0, 0, def.artW, def.artH);
    }
    ctx.restore();
    return;
  }
  switch (traitId) {
    case 'golden-horns':
      drawGoldenHorns(ctx);
      break;
    case 'flaming-horns':
      drawFlamingHorns(ctx);
      break;
    case 'warlord-helmet':
      drawWarlordHelmet(ctx);
      break;
    case 'laurel-crown':
      drawLaurelCrown(ctx);
      break;
    case 'golden-eyes':
      drawGoldenEyes(ctx);
      break;
    case 'laser-eyes':
      drawLaserEyes(ctx);
      break;
    case 'battle-scar':
      drawBattleScar(ctx);
      break;
    case 'golden-aura':
      drawGoldenAura(ctx);
      break;
    case 'pauldrons':
      drawPauldrons(ctx);
      break;
    case 'crimson-cape':
      drawCrimsonCape(ctx);
      break;
    case 'goat-frame':
      drawGoatFrame(ctx);
      break;
    case 'pfp-ring':
      drawPfpRing(ctx);
      break;
    case 'vip-aura-frame':
      drawVipAuraFrame(ctx);
      break;
    case 'vip-seal':
      drawVipSeal(ctx);
      break;
    default:
      break;
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/*                                 WATERMARK                                  */
/* -------------------------------------------------------------------------- */

/**
 * Subtle corner watermark for the Public tier. Verified Warlords and Demo
 * Warlord Mode omit this completely.
 */
export function drawWatermark(
  ctx: C,
  width: number,
  height: number,
  variant: 'pfp' | 'banner' | 'meme',
): void {
  const fontSize = variant === 'pfp' ? 17 : 15;
  const label = 'THE WARLORD ARMORY · $ARIES';
  const marginX = variant === 'banner' ? 28 : 30;
  const y = variant === 'banner' ? 32 : height - 26;
  ctx.save();
  ctx.font = `700 ${fontSize}px "Inter", system-ui, sans-serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const textWidth = ctx.measureText(label).width;
  const right = width - marginX;
  const left = right - textWidth;
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = 'rgba(248,249,250,0.62)';
  ctx.fillText(label, right, y);
  drawDiamond(ctx, left - 13, y + 0.5, 9, 13);
  ctx.fillStyle = 'rgba(245,197,66,0.82)';
  ctx.fill();
  ctx.restore();
}

// Keep selected imports referenced when tree-shaking in dev builds.
void CRIMSON_STOPS;
void drawRays;
void drawSpark;
void drawAuspiciousCloud;
