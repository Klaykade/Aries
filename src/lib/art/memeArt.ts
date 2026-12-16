import type { MemeTemplateId } from '../../types';
import {
  TAU,
  drawArcText,
  drawDiamond,
  drawFlame,
  drawRays,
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
import { RAM_PALETTES, drawRamMascot, type RamPalette } from './ram';
import { drawAuspiciousCloud, drawColumn, drawGoldParticles } from './ornaments';

const DISPLAY = '"Cinzel", Georgia, "Times New Roman", serif';
const SANS = '"Inter", system-ui, sans-serif';

const GOAT_PALETTE: RamPalette = {
  furTop: '#F4EAD0',
  furMid: '#D0C19F',
  furBottom: '#7C6E55',
  furDark: '#5B4F3B',
  muzzle: '#E2D4B6',
  hornOuter: '#402B10',
  hornMid: '#B88A2E',
  hornLight: '#FFE7A0',
  armorLight: '#D8FFEF',
  armorMid: '#42C79B',
  armorDark: '#0E5B48',
  trimLight: '#F4FFFB',
  eyeGlow: '#7DFFD8',
  eyeCore: '#EAFFF8',
  gem: '#1FA67E',
  cloth: '#0E7A5E',
  clothDark: '#073A2D',
};

function drawRaidScene(ctx: C): void {
  const S = 1080;
  ctx.fillStyle = radialGradient(ctx, 540, 560, 40, 780, [
    [0, '#5A171A'],
    [0.35, '#2A0C11'],
    [0.7, '#10090C'],
    [1, '#060508'],
  ]);
  ctx.fillRect(0, 0, S, S);
  drawRays(ctx, 540, 560, 180, 800, 38, '#F5C542', 0.065, 114, 0.028);

  // Crossed spears behind the medallion.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(540, 560);
    ctx.scale(side, 1);
    ctx.rotate(0.02);
    const shaft = linearGradient(ctx, 0, 0, 0, -460, [
      [0, '#3A2410'],
      [0.5, '#B58A2C'],
      [1, '#FFE7A0'],
    ]);
    ctx.strokeStyle = '#160C04';
    ctx.lineWidth = 26;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(370, 470);
    ctx.lineTo(300, -300);
    ctx.stroke();
    ctx.strokeStyle = shaft;
    ctx.lineWidth = 15;
    ctx.stroke();
    // Spearhead.
    ctx.save();
    ctx.translate(300, -300);
    ctx.rotate(0.17);
    ctx.beginPath();
    ctx.moveTo(10, -120);
    ctx.quadraticCurveTo(56, -34, 24, 34);
    ctx.lineTo(0, 10);
    ctx.lineTo(-24, 34);
    ctx.quadraticCurveTo(-56, -34, -10, -120);
    ctx.closePath();
    ctx.fillStyle = goldGradient(ctx, -40, -120, 40, 40, true);
    ctx.fill();
    ctx.strokeStyle = '#2A1706';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.restore();
    // Crimson pennant.
    ctx.beginPath();
    ctx.moveTo(280, -248);
    ctx.quadraticCurveTo(186, -280, 116, -208);
    ctx.quadraticCurveTo(196, -196, 286, -160);
    ctx.closePath();
    ctx.fillStyle = linearGradient(ctx, 120, -280, 290, -160, [
      [0, '#D92630'],
      [0.6, '#9E141D'],
      [1, '#56090E'],
    ]);
    ctx.fill();
    ctx.strokeStyle = hexToRgba('#F5C542', 0.7);
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }

  // Lightning forks.
  ctx.save();
  ctx.lineJoin = 'miter';
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(540, 0);
    ctx.scale(side, 1);
    ctx.strokeStyle = 'rgba(255,190,90,0.34)';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(-402, 70);
    ctx.lineTo(-450, 168);
    ctx.lineTo(-410, 174);
    ctx.lineTo(-468, 282);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,236,180,0.85)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Medallion.
  ctx.fillStyle = radialGradient(ctx, 540, 560, 60, 330, [
    [0, 'rgba(245,197,66,0.34)'],
    [0.6, 'rgba(245,140,50,0.1)'],
    [1, 'rgba(245,140,50,0)'],
  ]);
  ctx.beginPath();
  ctx.arc(540, 560, 330, 0, TAU);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(540, 552, 258, 0, TAU);
  ctx.fillStyle = '#170B0C';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.65)';
  ctx.lineWidth = 26;
  ctx.stroke();
  ctx.strokeStyle = goldGradient(ctx, 250, 260, 830, 850);
  ctx.lineWidth = 16;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(540, 552, 238, 0, TAU);
  ctx.strokeStyle = 'rgba(184,29,36,0.95)';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(540, 552, 224, 0, TAU);
  ctx.strokeStyle = hexToRgba('#FFF1B8', 0.55);
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner battle glow + mascot, clipped to the medallion.
  ctx.save();
  ctx.beginPath();
  ctx.arc(540, 552, 220, 0, TAU);
  ctx.clip();
  ctx.fillStyle = radialGradient(ctx, 540, 570, 20, 260, [
    [0, '#6A2A1A'],
    [0.45, '#311513'],
    [1, '#0B0709'],
  ]);
  ctx.fillRect(300, 300, 500, 520);
  drawRays(ctx, 540, 560, 60, 420, 24, '#F5C542', 0.09, 71, 0.05);
  drawRamMascot(ctx, 540, 535, 192, RAM_PALETTES.forge, { haloStrength: 1.25 });
  ctx.restore();

  // Banner ribbon below the medallion.
  ctx.save();
  roundRectPath(ctx, 356, 812, 368, 64, 12);
  ctx.fillStyle = linearGradient(ctx, 356, 0, 724, 0, [
    [0, '#6E0E16'],
    [0.5, '#C41E2A'],
    [1, '#6E0E16'],
  ]);
  ctx.fill();
  ctx.strokeStyle = goldGradient(ctx, 356, 0, 724, 0);
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.font = `800 28px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = goldGradient(ctx, 400, 0, 680, 0, true);
  ctx.fillText('$ARIES · XRPL', 540, 845);
  ctx.restore();

  drawRays(ctx, 540, 560, 300, 780, 28, '#F5C542', 0.05, 59, 0.022);
  const random = makeRng(141);
  ctx.save();
  for (let i = 0; i < 85; i += 1) {
    const angle = random() * TAU;
    const radius = 300 + random() * 500;
    const x = 540 + Math.cos(angle) * radius;
    const y = 560 + Math.sin(angle) * radius * 0.95;
    if (x < -10 || x > S + 10 || y < 210 || y > 910) continue;
    const r = 1.6 + random() * 4;
    ctx.globalAlpha = 0.25 + random() * 0.55;
    ctx.fillStyle = random() > 0.4 ? '#FFB347' : '#FF6A22';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.65, r * 1.8, random() * Math.PI, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // Readability gradients for top and bottom text.
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, 260, [
    [0, 'rgba(5,4,6,0.82)'],
    [1, 'rgba(5,4,6,0)'],
  ]);
  ctx.fillRect(0, 0, S, 260);
  ctx.fillStyle = linearGradient(ctx, 0, 820, 0, S, [
    [0, 'rgba(5,4,6,0)'],
    [1, 'rgba(5,4,6,0.88)'],
  ]);
  ctx.fillRect(0, 820, S, 260);
  drawVignette(ctx, S, S, 0.56);
}

function drawBurnScene(ctx: C): void {
  const S = 1080;
  ctx.fillStyle = radialGradient(ctx, 540, 620, 40, 820, [
    [0, '#5A1D0A'],
    [0.34, '#2A100A'],
    [0.7, '#110808'],
    [1, '#060506'],
  ]);
  ctx.fillRect(0, 0, S, S);
  drawRays(ctx, 540, 580, 190, 820, 36, '#FF8A2A', 0.07, 82, 0.03);

  // Furnace glow.
  ctx.fillStyle = radialGradient(ctx, 540, 720, 40, 480, [
    [0, 'rgba(255,144,42,0.44)'],
    [0.48, 'rgba(220,70,24,0.16)'],
    [1, 'rgba(220,70,24,0)'],
  ]);
  ctx.beginPath();
  ctx.arc(540, 720, 480, 0, TAU);
  ctx.fill();

  // Flames behind the coin.
  const backFlames: [number, number, number, number, number][] = [
    [250, 790, 220, 460, 0.12],
    [360, 770, 250, 600, -0.1],
    [520, 780, 300, 680, 0.06],
    [690, 780, 260, 580, 0.1],
    [830, 800, 220, 420, -0.12],
  ];
  for (const [x, y, w, h, sway] of backFlames) {
    drawFlame(ctx, x, y, w, h, 'rgba(214,54,20,0.82)', 'rgba(255,178,64,0.86)', sway);
  }

  // The burning $ARIES coin.
  ctx.save();
  ctx.translate(540, 584);
  ctx.rotate(-0.075);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(8, 16, 232, 232, 0, 0, TAU);
  ctx.fill();

  // Ridged outer rim.
  ctx.fillStyle = linearGradient(ctx, -232, -232, 232, 232, [
    [0, '#5E360B'],
    [0.25, '#D4AF37'],
    [0.5, '#FFF0B0'],
    [0.74, '#C28A1E'],
    [1, '#4A2A08'],
  ]);
  ctx.beginPath();
  ctx.arc(0, 0, 232, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#2A1705';
  ctx.lineWidth = 9;
  ctx.stroke();
  for (let i = 0; i < 72; i += 1) {
    const angle = (i / 72) * TAU;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(70,38,8,0.5)' : 'rgba(255,240,190,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * 214, Math.sin(angle) * 214);
    ctx.lineTo(Math.cos(angle) * 229, Math.sin(angle) * 229);
    ctx.stroke();
  }

  // Coin face.
  ctx.beginPath();
  ctx.arc(0, 0, 204, 0, TAU);
  ctx.fillStyle = radialGradient(ctx, -50, -70, 20, 260, [
    [0, '#FFF0B8'],
    [0.42, '#E8BC54'],
    [0.8, '#B47E22'],
    [1, '#6C4310'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#3A2207';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 190, 0, TAU);
  ctx.strokeStyle = 'rgba(255,244,200,0.55)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Embossed ram portrait.
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 186, 0, TAU);
  ctx.clip();
  ctx.fillStyle = radialGradient(ctx, 0, 20, 20, 220, [
    [0, 'rgba(255,224,140,0.4)'],
    [1, 'rgba(110,62,12,0.32)'],
  ]);
  ctx.fillRect(-200, -200, 400, 400);
  ctx.globalAlpha = 0.9;
  drawRamMascot(ctx, 0, 26, 130, RAM_PALETTES.forge, { halo: false });
  ctx.restore();

  // Engraved lettering.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 46px ${DISPLAY}`;
  ctx.fillStyle = 'rgba(58,31,6,0.92)';
  drawArcText(ctx, '$ARIES', 0, 3, 164, -Math.PI / 2, 'top', 9);
  ctx.font = `800 24px ${DISPLAY}`;
  drawArcText(ctx, '· FORGED IN FIRE ·', 0, 2, 163, Math.PI / 2, 'bottom', 4);

  // Scorched cracks along the edge.
  ctx.strokeStyle = 'rgba(50,20,6,0.85)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2, x3, y3] of [
    [168, -156, 140, -136, 150, -114],
    [-166, 142, -136, 126, -142, 102],
    [30, -228, 44, -204, 32, -190],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.stroke();
  }
  ctx.restore();

  // Flames and embers licking over the coin's lower edge.
  const frontFlames: [number, number, number, number, number][] = [
    [326, 902, 150, 280, 0.16],
    [446, 920, 170, 330, -0.1],
    [560, 924, 200, 360, 0.12],
    [680, 914, 160, 300, -0.1],
    [790, 896, 130, 240, 0.12],
  ];
  for (const [x, y, w, h, sway] of frontFlames) {
    drawFlame(ctx, x, y, w, h, 'rgba(255,84,20,0.88)', 'rgba(255,204,96,0.95)', sway);
  }

  // Sparks.
  const random = makeRng(232);
  ctx.save();
  for (let i = 0; i < 95; i += 1) {
    const x = 140 + random() * 800;
    const y = 160 + random() * 760;
    const r = 1.6 + random() * 4.2;
    ctx.globalAlpha = 0.25 + random() * 0.65;
    ctx.fillStyle = random() > 0.4 ? '#FFC14D' : '#FF6A22';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.65, r * 1.7, random() * Math.PI, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, 250, [
    [0, 'rgba(6,5,6,0.84)'],
    [1, 'rgba(6,5,6,0)'],
  ]);
  ctx.fillRect(0, 0, S, 250);
  ctx.fillStyle = linearGradient(ctx, 0, 830, 0, S, [
    [0, 'rgba(6,5,6,0)'],
    [1, 'rgba(6,5,6,0.9)'],
  ]);
  ctx.fillRect(0, 830, S, 250);
  drawVignette(ctx, S, S, 0.58, '#030203');
}

function drawGoatVsScene(ctx: C): void {
  const S = 1080;

  // Left half: jade Year of the Goat.
  ctx.fillStyle = linearGradient(ctx, 0, 0, 600, S, [
    [0, '#0E4A47'],
    [0.5, '#0C3A38'],
    [1, '#06191B'],
  ]);
  ctx.fillRect(0, 0, 600, S);
  ctx.fillStyle = radialGradient(ctx, 250, 520, 30, 500, [
    [0, 'rgba(108,255,206,0.24)'],
    [0.5, 'rgba(66,199,155,0.08)'],
    [1, 'rgba(66,199,155,0)'],
  ]);
  ctx.beginPath();
  ctx.arc(250, 520, 500, 0, TAU);
  ctx.fill();
  drawRays(ctx, 255, 560, 130, 680, 24, '#9CFFE0', 0.05, 43, 0.04);
  drawAuspiciousCloud(ctx, 150, 310, 0.8, 'rgba(190,255,236,0.4)', 'rgba(160,255,224,0.06)', 0.9);
  drawAuspiciousCloud(ctx, 430, 760, 0.72, 'rgba(245,197,66,0.42)', 'rgba(245,197,66,0.05)', 0.9);
  ctx.save();
  ctx.translate(255, 585);
  ctx.rotate(0.06);
  drawRamMascot(ctx, 0, 0, 176, GOAT_PALETTE, { haloStrength: 0.85 });
  ctx.restore();

  // Right half: obsidian Aries.
  ctx.fillStyle = linearGradient(ctx, 1080, 0, 480, S, [
    [0, '#5A1319'],
    [0.48, '#2A0B11'],
    [1, '#0B0609'],
  ]);
  ctx.fillRect(480, 0, 600, S);
  ctx.fillStyle = radialGradient(ctx, 830, 520, 30, 500, [
    [0, 'rgba(255,150,60,0.24)'],
    [0.5, 'rgba(184,29,36,0.1)'],
    [1, 'rgba(184,29,36,0)'],
  ]);
  ctx.beginPath();
  ctx.arc(830, 520, 500, 0, TAU);
  ctx.fill();
  drawRays(ctx, 825, 560, 130, 680, 24, '#F5C542', 0.06, 93, 0.04);
  ctx.save();
  ctx.translate(825, 585);
  ctx.rotate(-0.06);
  drawRamMascot(ctx, 0, 0, 176, RAM_PALETTES.arena, { haloStrength: 1.05 });
  ctx.restore();
  drawAuspiciousCloud(ctx, 900, 800, 0.62, 'rgba(245,197,66,0.36)', 'rgba(184,29,36,0.14)', 0.9);

  // Jagged gold seam.
  ctx.save();
  polygonPath(ctx, [
    [528, 0],
    [560, 0],
    [548, 140],
    [582, 300],
    [552, 470],
    [590, 650],
    [556, 840],
    [572, 1080],
    [510, 1080],
    [496, 850],
    [526, 660],
    [492, 480],
    [522, 300],
    [490, 150],
  ]);
  ctx.fillStyle = goldGradient(ctx, 480, 0, 600, 1080, true);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,5,0.8)';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,250,225,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(548, 10);
  ctx.lineTo(538, 140);
  ctx.lineTo(568, 300);
  ctx.lineTo(540, 470);
  ctx.stroke();
  ctx.restore();

  // VS medallion.
  ctx.save();
  ctx.translate(540, 566);
  ctx.fillStyle = radialGradient(ctx, 0, 0, 40, 250, [
    [0, 'rgba(245,197,66,0.38)'],
    [0.6, 'rgba(245,120,50,0.12)'],
    [1, 'rgba(245,120,50,0)'],
  ]);
  ctx.beginPath();
  ctx.arc(0, 0, 250, 0, TAU);
  ctx.fill();
  for (let i = 0; i < 28; i += 1) {
    const angle = (i / 28) * TAU;
    const inner = 122;
    const outer = i % 2 === 0 ? 160 : 144;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle - 0.045) * inner, Math.sin(angle - 0.045) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.lineTo(Math.cos(angle + 0.045) * inner, Math.sin(angle + 0.045) * inner);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? '#F5C542' : '#B07C1A';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 122, 0, TAU);
  ctx.fillStyle = radialGradient(ctx, -30, -40, 10, 160, [
    [0, '#3A1218'],
    [0.6, '#16080C'],
    [1, '#070508'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#1A0D04';
  ctx.lineWidth = 16;
  ctx.stroke();
  ctx.strokeStyle = goldGradient(ctx, -122, -122, 122, 122);
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 105, 0, TAU);
  ctx.strokeStyle = hexToRgba('#FFF1B8', 0.5);
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.font = `900 104px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(0,0,0,0.75)';
  ctx.lineWidth = 14;
  ctx.strokeText('VS', 0, 8);
  ctx.fillStyle = goldGradient(ctx, -100, -60, 100, 70, true);
  ctx.fillText('VS', 0, 8);
  drawStar4(ctx, -84, -68, 18, '#FFF3C4', 0.9);
  drawStar4(ctx, 86, 70, 16, '#FFF3C4', 0.9);
  ctx.restore();

  // Text readability gradients.
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, 260, [
    [0, 'rgba(4,5,6,0.86)'],
    [0.6, 'rgba(4,5,6,0.4)'],
    [1, 'rgba(4,5,6,0)'],
  ]);
  ctx.fillRect(0, 0, S, 260);
  ctx.fillStyle = linearGradient(ctx, 0, 820, 0, S, [
    [0, 'rgba(4,5,6,0)'],
    [0.45, 'rgba(4,5,6,0.74)'],
    [1, 'rgba(4,5,6,0.94)'],
  ]);
  ctx.fillRect(0, 820, S, 260);
  drawVignette(ctx, S, S, 0.55);
}

function drawGmScene(ctx: C): void {
  const S = 1080;
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, S, [
    [0, '#220B1B'],
    [0.28, '#5A1622'],
    [0.5, '#A63327'],
    [0.65, '#E07A2B'],
    [0.76, '#7A2A1B'],
    [1, '#140709'],
  ]);
  ctx.fillRect(0, 0, S, S);

  // Rising sun.
  drawRays(ctx, 540, 430, 250, 980, 44, '#FFE08A', 0.085, 57, 0.028);
  ctx.fillStyle = radialGradient(ctx, 540, 430, 20, 310, [
    [0, '#FFFBE6'],
    [0.32, '#FFE08A'],
    [0.64, '#FFB23E'],
    [0.88, '#F0622B'],
    [1, 'rgba(240,98,43,0)'],
  ]);
  ctx.beginPath();
  ctx.arc(540, 430, 310, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(122,42,27,0.55)';
  for (const [y, h] of [
    [470, 10],
    [506, 16],
    [548, 24],
  ] as const) {
    ctx.fillRect(300, y, 480, h);
  }

  // Temple silhouettes.
  const silhouette = { dark: '#1A0B12', mid: '#33141B', light: '#562126', trim: '#D4AF37' };
  drawColumn(ctx, 26, 130, 72, 660, silhouette);
  drawColumn(ctx, 982, 130, 72, 660, silhouette);
  drawColumn(ctx, 140, 220, 44, 570, { ...silhouette, light: '#3E1A20' });
  drawColumn(ctx, 896, 220, 44, 570, { ...silhouette, light: '#3E1A20' });
  ctx.fillStyle = linearGradient(ctx, 0, 88, 0, 132, [
    [0, '#431018'],
    [1, '#1C0A10'],
  ]);
  ctx.fillRect(0, 96, S, 40);
  ctx.fillStyle = goldGradient(ctx, 0, 0, S, 0);
  ctx.fillRect(0, 92, S, 7);

  drawAuspiciousCloud(ctx, 220, 340, 0.7, 'rgba(255,220,160,0.55)', 'rgba(255,200,130,0.08)', 0.9);
  drawAuspiciousCloud(ctx, 880, 322, 0.65, 'rgba(255,220,160,0.5)', 'rgba(255,200,130,0.07)', 0.9);

  // Horizon floor with sun reflection.
  ctx.fillStyle = linearGradient(ctx, 0, 770, 0, S, [
    [0, '#3A1317'],
    [0.4, '#1E0A0D'],
    [1, '#0A0507'],
  ]);
  ctx.fillRect(0, 770, S, 310);
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = linearGradient(ctx, 0, 770, 0, 980, [
    [0, '#FFD36B'],
    [1, 'rgba(255,150,60,0)'],
  ]);
  polygonPath(ctx, [
    [420, 790],
    [660, 790],
    [780, 990],
    [300, 990],
  ]);
  ctx.fill();
  ctx.restore();

  // Steam curls.
  ctx.save();
  ctx.lineCap = 'round';
  const steam = [
    [430, 458, 400, 300, 450, 190],
    [540, 448, 585, 330, 520, 214],
    [650, 458, 688, 320, 636, 196],
  ] as const;
  for (const [x, y, cx, cy, ex, ey] of steam) {
    ctx.strokeStyle = 'rgba(255,236,196,0.16)';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - 38, y - 70, cx + 36, cy + 54, cx, cy);
    ctx.bezierCurveTo(cx - 28, cy - 48, ex - 30, ey + 42, ex, ey);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,245,220,0.46)';
    ctx.lineWidth = 11;
    ctx.stroke();
  }
  ctx.restore();

  // Golden ram goblet.
  // Handle.
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#2A1706';
  ctx.lineWidth = 50;
  ctx.beginPath();
  ctx.moveTo(700, 520);
  ctx.bezierCurveTo(830, 500, 840, 660, 690, 656);
  ctx.stroke();
  ctx.strokeStyle = goldGradient(ctx, 690, 500, 840, 680);
  ctx.lineWidth = 34;
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#FFF3C4', 0.55);
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(716, 508);
  ctx.bezierCurveTo(806, 512, 812, 622, 706, 636);
  ctx.stroke();
  ctx.restore();

  // Stem and base.
  ctx.fillStyle = goldGradient(ctx, 480, 0, 600, 0);
  ctx.strokeStyle = '#2A1706';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(490, 700);
  ctx.lineTo(590, 700);
  ctx.lineTo(566, 782);
  ctx.lineTo(514, 782);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(540, 790, 86, 24, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(540, 828, 172, 40, 0, 0, TAU);
  ctx.fillStyle = goldGradient(ctx, 368, 0, 712, 0, true);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(540, 818, 132, 26, 0, 0, TAU);
  ctx.fillStyle = 'rgba(58,34,7,0.55)';
  ctx.fill();

  // Bowl.
  ctx.beginPath();
  ctx.moveTo(362, 468);
  ctx.bezierCurveTo(362, 640, 436, 720, 540, 722);
  ctx.bezierCurveTo(644, 720, 718, 640, 718, 468);
  ctx.closePath();
  ctx.fillStyle = linearGradient(ctx, 360, 450, 720, 730, [
    [0, '#6A4412'],
    [0.22, '#D4AF37'],
    [0.42, '#FFF3C4'],
    [0.62, '#E3B54B'],
    [0.82, '#9A6A1C'],
    [1, '#3C2409'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#2A1706';
  ctx.lineWidth = 10;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Bowl engraved bands.
  ctx.strokeStyle = 'rgba(58,34,7,0.5)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(384, 580);
  ctx.quadraticCurveTo(540, 636, 696, 580);
  ctx.moveTo(405, 646);
  ctx.quadraticCurveTo(540, 692, 675, 646);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#FFF6D8', 0.55);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(398, 522);
  ctx.bezierCurveTo(420, 610, 458, 664, 510, 690);
  ctx.stroke();

  // Embossed crimson jewel.
  drawDiamond(ctx, 540, 590, 78, 116);
  ctx.fillStyle = radialGradient(ctx, 525, 566, 4, 64, [
    [0, '#FFD5D5'],
    [0.35, '#D92630'],
    [1, '#56080D'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#3A2207';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = hexToRgba('#FFF3C4', 0.7);
  ctx.lineWidth = 3;
  ctx.stroke();

  // Rim.
  ctx.beginPath();
  ctx.ellipse(540, 468, 178, 44, 0, 0, TAU);
  ctx.fillStyle = goldGradient(ctx, 362, 420, 718, 512, true);
  ctx.fill();
  ctx.strokeStyle = '#2A1706';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(540, 468, 148, 31, 0, 0, TAU);
  ctx.fillStyle = radialGradient(ctx, 520, 458, 8, 150, [
    [0, '#5A2C10'],
    [0.6, '#2B1307'],
    [1, '#160904'],
  ]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,235,180,0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Small curling ram-horn handles on the rim.
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(540, 468);
    ctx.scale(side, 1);
    ctx.strokeStyle = '#2A1706';
    ctx.lineWidth = 26;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(150, 0);
    ctx.bezierCurveTo(238, -14, 268, 46, 222, 68);
    ctx.bezierCurveTo(196, 80, 182, 56, 198, 46);
    ctx.stroke();
    ctx.strokeStyle = goldGradient(ctx, 150, -20, 270, 80, true);
    ctx.lineWidth = 15;
    ctx.stroke();
    ctx.restore();
  }

  // Foreground embers.
  drawRays(ctx, 540, 760, 250, 720, 26, '#FFB347', 0.055, 151, 0.03);
  const random = makeRng(444);
  ctx.save();
  for (let i = 0; i < 65; i += 1) {
    const angle = random() * TAU;
    const radius = 180 + random() * 420;
    const x = 540 + Math.cos(angle) * radius;
    const y = 450 + Math.sin(angle) * radius * 0.8;
    if (y < 230 || y > 940) continue;
    const r = 1.4 + random() * 3.6;
    ctx.globalAlpha = 0.25 + random() * 0.5;
    ctx.fillStyle = random() > 0.4 ? '#FFE08A' : '#FF9A2E';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, 250, [
    [0, 'rgba(8,5,9,0.86)'],
    [1, 'rgba(8,5,9,0)'],
  ]);
  ctx.fillRect(0, 0, S, 250);
  ctx.fillStyle = linearGradient(ctx, 0, 830, 0, S, [
    [0, 'rgba(8,5,9,0)'],
    [1, 'rgba(8,5,9,0.92)'],
  ]);
  ctx.fillRect(0, 830, S, 250);
  drawVignette(ctx, S, S, 0.58, '#040205');
}

function drawBlankScene(ctx: C): void {
  const S = 1080;
  ctx.fillStyle = radialGradient(ctx, 540, 470, 40, 860, [
    [0, '#201D25'],
    [0.42, '#121116'],
    [0.8, '#0A0A0D'],
    [1, '#060608'],
  ]);
  ctx.fillRect(0, 0, S, S);
  drawRays(ctx, 540, 540, 120, 820, 30, '#F5C542', 0.035, 616, 0.035);
  // Subtle diagonal lattice.
  ctx.save();
  ctx.strokeStyle = 'rgba(245,197,66,0.05)';
  ctx.lineWidth = 2;
  for (let i = -S; i < S * 2; i += 84) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i - S, S);
    ctx.moveTo(i, 0);
    ctx.lineTo(i + S, S);
    ctx.stroke();
  }
  ctx.restore();
  // Faint horn sigil.
  ctx.save();
  ctx.strokeStyle = 'rgba(245,197,66,0.11)';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(540, 580);
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(60, 60);
    ctx.bezierCurveTo(190, 40, 270, -40, 236, -130);
    ctx.bezierCurveTo(206, -206, 100, -210, 58, -142);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = radialGradient(ctx, 540, 540, 80, 640, [
    [0, 'rgba(0,0,0,0)'],
    [1, 'rgba(0,0,0,0.55)'],
  ]);
  ctx.fillRect(0, 0, S, S);
  drawGoldParticles(ctx, 909, 36, 0, 0, S, S, ['#F5C542', '#FFE7A0'], 1, 3.2, 0.5);
  ctx.font = `700 22px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(248,249,250,0.26)';
  ctx.fillText('UPLOAD AN IMAGE OR USE IT AS A BLANK CANVAS', 540, 875);
}

export function drawMemeScene(ctx: C, templateId: MemeTemplateId): void {
  ctx.save();
  switch (templateId) {
    case 'burn':
      drawBurnScene(ctx);
      break;
    case 'goat':
      drawGoatVsScene(ctx);
      break;
    case 'gm':
      drawGmScene(ctx);
      break;
    case 'blank':
      drawBlankScene(ctx);
      break;
    case 'raid':
    default:
      drawRaidScene(ctx);
      break;
  }
  ctx.restore();
}

// Referenced by future scene extensions; keeps strict unused-import checks happy.
void roundRectPath;
void drawStar4;
