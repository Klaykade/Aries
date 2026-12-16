import type { BannerTemplateId } from '../../types';
import {
  TAU,
  drawDiamond,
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

const W = 1500;
const H = 500;
const DISPLAY = '"Cinzel", Georgia, "Times New Roman", serif';
const SANS = '"Inter", system-ui, sans-serif';

function drawCoin(ctx: C, x: number, y: number, r: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(4, r * 0.82, r * 0.95, r * 0.28, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = goldGradient(ctx, -r, -r, r, r);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#3A2207';
  ctx.lineWidth = Math.max(2, r * 0.09);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#FFF1B8', 0.65);
  ctx.lineWidth = Math.max(1.2, r * 0.05);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.76, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#2A1706';
  ctx.fillRect(-r * 0.24, -r * 0.24, r * 0.48, r * 0.48);
  ctx.strokeStyle = hexToRgba('#FFF1B8', 0.55);
  ctx.lineWidth = Math.max(1, r * 0.04);
  ctx.strokeRect(-r * 0.24, -r * 0.24, r * 0.48, r * 0.48);
  ctx.restore();
}

function drawForgedScene(ctx: C): void {
  ctx.fillStyle = radialGradient(ctx, 1030, 250, 30, 900, [
    [0, '#33261B'],
    [0.34, '#1B1618'],
    [0.7, '#0B0B0F'],
    [1, '#050507'],
  ]);
  ctx.fillRect(0, 0, W, H);

  // Forge glow under the arena.
  ctx.fillStyle = radialGradient(ctx, 780, 540, 20, 520, [
    [0, 'rgba(255,120,36,0.38)'],
    [0.5, 'rgba(184,55,22,0.13)'],
    [1, 'rgba(184,55,22,0)'],
  ]);
  ctx.fillRect(0, 220, W, 280);

  drawRays(ctx, 1040, 252, 120, 900, 36, '#F5C542', 0.06, 2024, 0.03);

  // Grand arena rings.
  for (const [radius, alpha, width] of [
    [308, 0.11, 10],
    [270, 0.07, 4],
    [214, 0.09, 8],
    [182, 0.05, 3],
  ] as const) {
    ctx.strokeStyle = hexToRgba('#D4AF37', alpha);
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.ellipse(1045, 268, radius, radius, 0, Math.PI * 0.98, Math.PI * 2.02);
    ctx.stroke();
  }

  // Floor plane.
  ctx.fillStyle = linearGradient(ctx, 0, 372, 0, H, [
    [0, 'rgba(8,8,11,0)'],
    [0.35, 'rgba(18,15,14,0.78)'],
    [1, '#050507'],
  ]);
  ctx.fillRect(0, 372, W, 128);
  ctx.strokeStyle = hexToRgba('#D4AF37', 0.22);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 405);
  ctx.lineTo(W, 405);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#D4AF37', 0.08);
  ctx.lineWidth = 2;
  for (let i = -8; i <= 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(1045 + i * 45, 405);
    ctx.lineTo(1045 + i * 150, H);
    ctx.stroke();
  }

  // PFP platform hint on the left.
  ctx.save();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.14);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(178, 402, 132, 34, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.08);
  ctx.beginPath();
  ctx.ellipse(178, 402, 172, 46, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();

  // Crossing spears behind the title.
  ctx.save();
  ctx.strokeStyle = hexToRgba('#D4AF37', 0.2);
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(660, 472);
  ctx.lineTo(1190, 52);
  ctx.moveTo(1434, 472);
  ctx.lineTo(940, 52);
  ctx.stroke();
  for (const [x, y, angle] of [
    [1190, 52, -0.68],
    [940, 52, 0.68],
  ] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = hexToRgba('#D4AF37', 0.34);
    polygonPath(ctx, [
      [28, 0],
      [-16, -14],
      [-6, 0],
      [-16, 14],
    ]);
    ctx.fill();
    ctx.restore();
  }
  ctx.lineCap = 'butt';
  ctx.restore();

  // Columns framing the scene.
  const stone = { dark: '#09090D', mid: '#1A181D', light: '#35303A', trim: '#D4AF37' };
  drawColumn(ctx, 560, 96, 48, 316, { ...stone, light: '#2B2730' });
  drawColumn(ctx, 1214, 104, 42, 308, { ...stone, light: '#25222A' });
  drawColumn(ctx, 1402, 66, 54, 346, stone);

  // Aries constellation.
  const stars: [number, number][] = [
    [986, 86],
    [1050, 52],
    [1124, 76],
    [1188, 42],
    [1248, 86],
    [1220, 132],
    [1328, 106],
    [1368, 62],
  ];
  const links: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [2, 5],
    [5, 6],
    [6, 7],
  ];
  ctx.save();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.42);
  ctx.lineWidth = 2;
  for (const [a, b] of links) {
    ctx.beginPath();
    ctx.moveTo(stars[a][0], stars[a][1]);
    ctx.lineTo(stars[b][0], stars[b][1]);
    ctx.stroke();
  }
  for (const [x, y] of stars) drawStar4(ctx, x, y, 12, '#FFF4C9', 0.96);
  ctx.restore();

  // Faint ram-horn sigil behind the title area.
  ctx.save();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.13);
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(1030, 290);
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(65, 74);
    ctx.bezierCurveTo(195, 66, 310, -4, 280, -108);
    ctx.bezierCurveTo(256, -188, 138, -196, 78, -126);
    ctx.stroke();
    ctx.restore();
  }
  ctx.lineCap = 'butt';
  ctx.restore();

  // Floating embers.
  const random = makeRng(88);
  ctx.save();
  for (let i = 0; i < 72; i += 1) {
    const x = 560 + random() * 920;
    const y = 40 + random() * 440;
    const r = 1.2 + random() * 3.4;
    ctx.globalAlpha = 0.2 + random() * 0.6;
    ctx.fillStyle = random() > 0.35 ? '#FFB347' : '#FF6A22';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.65, r * 1.7, random() * Math.PI, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  drawGoldParticles(ctx, 501, 55, 0, 0, W, H, ['#F5C542', '#FFE7A0', '#D4AF37'], 1, 3.6, 0.7);
  drawVignette(ctx, W, H, 0.7);
}

function drawLunarScene(ctx: C): void {
  ctx.fillStyle = radialGradient(ctx, 1040, 236, 30, 900, [
    [0, '#7A151E'],
    [0.3, '#4A0D15'],
    [0.64, '#1F080C'],
    [1, '#090507'],
  ]);
  ctx.fillRect(0, 0, W, H);

  // Big warm moon behind the title.
  ctx.fillStyle = radialGradient(ctx, 1060, 226, 20, 300, [
    [0, 'rgba(255,222,140,0.34)'],
    [0.55, 'rgba(245,197,66,0.14)'],
    [1, 'rgba(245,197,66,0)'],
  ]);
  ctx.beginPath();
  ctx.arc(1060, 226, 300, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.32);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1060, 226, 214, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.14);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1060, 226, 194, 0, TAU);
  ctx.stroke();
  drawRays(ctx, 1060, 226, 220, 840, 30, '#F5C542', 0.055, 66, 0.035);

  // Temple roof along the top.
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, 46, [
    [0, '#2A070C'],
    [0.55, '#591019'],
    [1, '#25060A'],
  ]);
  ctx.fillRect(0, 0, W, 44);
  ctx.fillStyle = goldGradient(ctx, 0, 0, W, 0);
  ctx.fillRect(0, 42, W, 6);
  for (let x = 26; x < W; x += 66) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.arc(x, 44, 22, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = hexToRgba('#F5C542', 0.24);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, 44, 22, Math.PI, 0);
    ctx.stroke();
  }
  // Upturned eaves.
  for (const mirror of [false, true] as const) {
    ctx.save();
    if (mirror) {
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
    }
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(190, 0);
    ctx.bezierCurveTo(150, 42, 88, 58, 24, 46);
    ctx.bezierCurveTo(54, 40, 48, 24, 0, 20);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 0, 0, 190, 60, [
      [0, '#3A0910'],
      [0.6, '#20060A'],
      [1, '#0F0406'],
    ]);
    ctx.fill();
    ctx.strokeStyle = goldGradient(ctx, 0, 0, 190, 0);
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }

  // Floor glow.
  ctx.fillStyle = linearGradient(ctx, 0, 350, 0, H, [
    [0, 'rgba(8,4,6,0)'],
    [1, 'rgba(8,4,6,0.88)'],
  ]);
  ctx.fillRect(0, 350, W, 150);

  // Clouds.
  drawAuspiciousCloud(ctx, 238, 424, 0.95, hexToRgba('#F5C542', 0.62), 'rgba(245,197,66,0.06)', 0.95);
  drawAuspiciousCloud(ctx, 1392, 448, 0.82, hexToRgba('#F5C542', 0.55), 'rgba(245,197,66,0.05)', 0.95);
  drawAuspiciousCloud(ctx, 1320, 370, 0.48, hexToRgba('#F5C542', 0.42), 'rgba(245,197,66,0.04)', 0.95);
  drawAuspiciousCloud(ctx, 650, 140, 0.46, hexToRgba('#F5C542', 0.5), 'rgba(245,197,66,0.04)', 0.95);
  drawAuspiciousCloud(ctx, 820, 430, 0.6, hexToRgba('#F5C542', 0.32), 'rgba(184,29,36,0.18)', 0.95);

  // Lanterns.
  drawLantern(ctx, 566, 2, 68, { glowStrength: 1 });
  drawLantern(ctx, 720, 26, 46, { glowStrength: 0.72 });
  drawLantern(ctx, 1308, 2, 72, { glowStrength: 1 });
  drawLantern(ctx, 1434, 30, 48, { glowStrength: 0.72 });

  // Gold coins.
  drawCoin(ctx, 512, 438, 20);
  drawCoin(ctx, 634, 458, 15);
  drawCoin(ctx, 1188, 462, 18);
  drawCoin(ctx, 1282, 420, 23);
  drawCoin(ctx, 1406, 392, 16);
  drawCoin(ctx, 302, 376, 14);

  // Gold line flourishes flanking the title zone.
  ctx.save();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.3);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(510, 96);
  ctx.quadraticCurveTo(540, 62, 590, 76);
  ctx.moveTo(1430, 112);
  ctx.quadraticCurveTo(1400, 82, 1350, 96);
  ctx.stroke();
  ctx.restore();

  drawGoldParticles(ctx, 303, 72, 0, 0, W, H, ['#F5C542', '#FFE3A0', '#FF6B57', '#D4AF37'], 1.2, 4.2, 0.82);
  drawVignette(ctx, W, H, 0.76, '#040203');
}

function drawChartsScene(ctx: C): void {
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, H, [
    [0, '#07070B'],
    [0.42, '#1A0B0F'],
    [0.8, '#3A1011'],
    [1, '#240B0C'],
  ]);
  ctx.fillRect(0, 0, W, H);

  // Blood-red sun.
  ctx.fillStyle = radialGradient(ctx, 1020, 264, 20, 250, [
    [0, '#FF7A52'],
    [0.32, '#E23434'],
    [0.66, '#A51620'],
    [0.9, '#5A0B12'],
    [1, 'rgba(70,10,14,0)'],
  ]);
  ctx.beginPath();
  ctx.arc(1020, 264, 250, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.fillStyle = 'rgba(26,10,13,0.72)';
  ctx.fillRect(770, 268, 500, 12);
  ctx.fillRect(770, 300, 500, 18);
  ctx.fillRect(770, 338, 500, 26);
  ctx.restore();
  drawRays(ctx, 1020, 264, 250, 980, 42, '#F5C542', 0.055, 909, 0.028);

  // Distant mountains.
  ctx.fillStyle = '#1B0A0D';
  polygonPath(ctx, [
    [0, 500],
    [0, 348],
    [120, 315],
    [250, 350],
    [390, 292],
    [520, 342],
    [650, 322],
    [780, 360],
    [900, 330],
    [1020, 372],
    [1160, 320],
    [1290, 356],
    [1390, 310],
    [1500, 342],
    [1500, 500],
  ]);
  ctx.fill();
  ctx.fillStyle = 'rgba(8,6,8,0.86)';
  polygonPath(ctx, [
    [0, 500],
    [0, 390],
    [180, 372],
    [320, 400],
    [520, 382],
    [700, 410],
    [900, 388],
    [1100, 412],
    [1280, 386],
    [1500, 400],
    [1500, 500],
  ]);
  ctx.fill();

  // Spears and banners of the charging army.
  const random = makeRng(1212);
  ctx.save();
  for (let i = 0; i < 22; i += 1) {
    const x = 600 + i * 40 + random() * 16;
    const topY = 318 + random() * 62;
    const lean = (random() - 0.5) * 26;
    ctx.strokeStyle = hexToRgba('#D4AF37', 0.2 + random() * 0.2);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x, 500);
    ctx.lineTo(x + lean, topY);
    ctx.stroke();
    polygonPath(ctx, [
      [x + lean, topY - 20],
      [x + lean - 6, topY + 2],
      [x + lean + 6, topY + 2],
    ]);
    ctx.fillStyle = hexToRgba('#E8C267', 0.36);
    ctx.fill();
  }
  ctx.restore();

  // War banners.
  for (const [x, y, w] of [
    [686, 274, 56],
    [1132, 262, 62],
  ] as const) {
    ctx.strokeStyle = 'rgba(60,35,18,0.8)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 196);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y + 16);
    ctx.lineTo(x, y + 54);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, x, y, x + w, y + 54, [
      [0, '#C41E2A'],
      [1, '#5A0B12'],
    ]);
    ctx.fill();
    ctx.strokeStyle = hexToRgba('#F5C542', 0.55);
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Lightning.
  ctx.save();
  ctx.strokeStyle = hexToRgba('#FFE3A0', 0.55);
  ctx.lineWidth = 5;
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  ctx.moveTo(742, 0);
  ctx.lineTo(706, 70);
  ctx.lineTo(738, 74);
  ctx.lineTo(692, 150);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,90,60,0.25)';
  ctx.lineWidth = 16;
  ctx.stroke();
  ctx.restore();

  // Ram warlord at the right edge.
  ctx.save();
  ctx.globalAlpha = 0.96;
  drawRamMascot(ctx, 1398, 262, 132, RAM_PALETTES.arena, { haloStrength: 0.9 });
  ctx.restore();

  // Spear of the warlord.
  ctx.save();
  const spearGrad = linearGradient(ctx, 1440, 460, 1370, 70, [
    [0, '#5B3B12'],
    [0.5, '#D4AF37'],
    [1, '#FFF1B8'],
  ]);
  ctx.strokeStyle = spearGrad;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1454, 472);
  ctx.lineTo(1378, 88);
  ctx.stroke();
  polygonPath(ctx, [
    [1370, 44],
    [1352, 102],
    [1378, 88],
    [1402, 106],
  ]);
  ctx.fillStyle = '#F5C542';
  ctx.fill();
  ctx.strokeStyle = '#3A2208';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Pennant.
  ctx.beginPath();
  ctx.moveTo(1382, 98);
  ctx.quadraticCurveTo(1330, 88, 1292, 114);
  ctx.quadraticCurveTo(1326, 124, 1376, 140);
  ctx.closePath();
  ctx.fillStyle = linearGradient(ctx, 1292, 98, 1382, 140, [
    [0, '#D92630'],
    [1, '#7A1018'],
  ]);
  ctx.fill();
  ctx.strokeStyle = hexToRgba('#F5C542', 0.6);
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Left foreground: crossed blade tips, keeping the PFP corner quiet.
  ctx.save();
  ctx.strokeStyle = hexToRgba('#D4AF37', 0.22);
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(360, 470);
  ctx.lineTo(498, 342);
  ctx.moveTo(522, 480);
  ctx.lineTo(396, 360);
  ctx.stroke();
  ctx.restore();

  // Ticker callout plaque.
  ctx.save();
  roundRectPath(ctx, 762, 412, 688, 58, 29);
  ctx.fillStyle = 'rgba(7,7,10,0.86)';
  ctx.fill();
  ctx.strokeStyle = goldGradient(ctx, 762, 0, 1450, 0);
  ctx.lineWidth = 3.5;
  ctx.stroke();
  roundRectPath(ctx, 770, 420, 52, 42, 21);
  ctx.fillStyle = 'rgba(184,29,36,0.88)';
  ctx.fill();
  // Small lightning glyph.
  polygonPath(ctx, [
    [800, 426],
    [788, 443],
    [797, 443],
    [792, 456],
    [806, 438],
    [797, 438],
  ]);
  ctx.fillStyle = '#FFE7A0';
  ctx.fill();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = `900 35px ${DISPLAY}`;
  ctx.fillStyle = goldGradient(ctx, 840, 0, 1000, 0, true);
  ctx.fillText('$ARIES', 840, 442);
  drawDiamond(ctx, 1010, 441, 14, 20);
  ctx.fillStyle = '#F5C542';
  ctx.fill();
  ctx.font = `700 17px ${SANS}`;
  ctx.fillStyle = 'rgba(248,249,250,0.82)';
  ctx.fillText('WARLORD OF THE CHARTS', 1030, 442);
  ctx.font = `700 15px ${SANS}`;
  ctx.fillStyle = 'rgba(245,197,66,0.86)';
  ctx.textAlign = 'right';
  ctx.fillText('XRPL', 1432, 442);
  ctx.restore();

  drawGoldParticles(ctx, 909, 60, 360, 20, 1140, 460, ['#FFE7A0', '#F5C542', '#FF8A3D'], 1.2, 3.8, 0.8);
  drawVignette(ctx, W, H, 0.68, '#030204');
}

export function drawBannerScene(ctx: C, templateId: BannerTemplateId): void {
  ctx.save();
  switch (templateId) {
    case 'lunar':
      drawLunarScene(ctx);
      break;
    case 'charts':
      drawChartsScene(ctx);
      break;
    case 'forged':
    default:
      drawForgedScene(ctx);
      break;
  }
  ctx.restore();
}

// Keep helper imports used by future scene extensions from tripping strict builds.
void drawSpark;
