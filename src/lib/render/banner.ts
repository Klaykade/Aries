import type { BannerColor, BannerFont, BannerState, Rect } from '../../types';
import { BANNER_BACKGROUND_MAP } from '../constants';
import { drawImageCover, getBackgroundImage } from '../backgrounds';
import { drawBannerScene } from '../art/bannerArt';
import { drawWatermark } from '../art/pfpArt';
import {
  drawDiamond,
  fitWrappedText,
  goldGradient,
  roundRectPath,
  type C,
  type GradientStops,
} from '../art/primitives';

export const BANNER_W = 1500;
export const BANNER_H = 500;

const DISPLAY = '"Cinzel", Georgia, "Times New Roman", serif';
const SANS = '"Inter", system-ui, sans-serif';
const IMPACT = 'Impact, "Arial Black", "Helvetica Neue", sans-serif';

function headlineFont(size: number, font: BannerFont): string {
  return font === 'impact' ? `900 ${size}px ${IMPACT}` : `900 ${size}px ${DISPLAY}`;
}

function headlineStops(color: BannerColor): GradientStops {
  if (color === 'white') {
    return [
      [0, '#FFFFFF'],
      [0.55, '#F8F9FA'],
      [1, '#DADDE2'],
    ];
  }
  if (color === 'crimson') {
    return [
      [0, '#FFB0A0'],
      [0.3, '#FF5B52'],
      [0.64, '#D92630'],
      [1, '#8E121A'],
    ];
  }
  return [
    [0, '#FFF6D5'],
    [0.28, '#F5C542'],
    [0.52, '#FFE08A'],
    [0.76, '#D4AF37'],
    [1, '#9E6A14'],
  ];
}

function solidColor(color: BannerColor): string {
  if (color === 'white') return '#F8F9FA';
  if (color === 'crimson') return '#FF7A70';
  return '#F5C542';
}

function normalizeHandle(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

export interface BannerDrawOptions {
  preview: boolean;
  safeZone: boolean;
  isWarlord: boolean;
}

/** Draws just the editable text block and returns its draggable bounds. */
export function drawBannerText(ctx: C, state: BannerState): Rect {
  const maxWidth = state.templateId === 'charts' ? 800 : 900;
  const headline = state.headline.replace(/\s+/g, ' ').trim().toUpperCase();
  const subheadline = state.subheadline.replace(/\s+/g, ' ').trim();
  const handle = normalizeHandle(state.handle);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Headline layout.
  let headlineSize = 0;
  let headlineLines: string[] = [];
  let headlineStep = 0;
  if (headline) {
    const fitted = fitWrappedText(ctx, headline, {
      maxWidth,
      maxLines: 3,
      startSize: state.font === 'impact' ? 94 : 84,
      minSize: 34,
      maxHeight: 238,
      lineHeight: 1.04,
      step: 2,
      font: (size) => headlineFont(size, state.font),
    });
    headlineSize = fitted.size;
    headlineLines = fitted.lines;
    headlineStep = headlineSize * 1.06;
  }

  // Subheadline layout.
  let subSize = 0;
  let subLines: string[] = [];
  let subStep = 0;
  if (subheadline) {
    const fittedSub = fitWrappedText(ctx, subheadline, {
      maxWidth: maxWidth - 30,
      maxLines: 2,
      startSize: 27,
      minSize: 17,
      maxHeight: 72,
      lineHeight: 1.3,
      step: 1,
      font: (size) => `600 ${size}px ${SANS}`,
    });
    subSize = fittedSub.size;
    subLines = fittedSub.lines;
    subStep = subSize * 1.3;
  }

  // Handle size: shrink a long handle to fit.
  let handleSize = 0;
  if (handle) {
    handleSize = 25;
    ctx.font = `800 ${handleSize}px ${DISPLAY}`;
    while (ctx.measureText(handle).width > maxWidth * 0.72 && handleSize > 15) {
      handleSize -= 1;
      ctx.font = `800 ${handleSize}px ${DISPLAY}`;
    }
  }

  const headlineH = headlineLines.length * headlineStep;
  const subH = subLines.length * subStep;
  const handleH = handleSize;
  const gapHeadSub = headlineLines.length && (subLines.length || handle) ? 14 : 0;
  const gapSubHandle = subLines.length && handle ? 11 : 0;
  const gapHeadHandle = !subLines.length && headlineLines.length && handle ? 14 : 0;
  const dividerH = handle ? 20 : 0;
  const totalH = headlineH + gapHeadSub + subH + gapSubHandle + (handle ? gapHeadHandle : 0) + dividerH + handleH;

  const desiredX = state.textPos.x * BANNER_W;
  const desiredY = state.textPos.y * BANNER_H;
  const centerX = Math.max(maxWidth / 2 + 18, Math.min(BANNER_W - maxWidth / 2 - 18, desiredX));
  const top = Math.max(14, Math.min(BANNER_H - 14 - totalH, desiredY - totalH / 2));
  let cursor = top;

  // Headline.
  if (headlineLines.length) {
    const font = headlineFont(headlineSize, state.font);
    ctx.font = font;
    ctx.lineJoin = 'round';
    const fill = ctx.createLinearGradient(0, top, 0, top + headlineH);
    for (const [offset, color] of headlineStops(state.color)) fill.addColorStop(offset, color);

    // Dark outline for contrast on every template.
    ctx.strokeStyle = 'rgba(4,4,7,0.8)';
    ctx.lineWidth = state.font === 'impact' ? 11 : 7;
    headlineLines.forEach((line, index) => {
      ctx.strokeText(line, centerX, cursor + headlineStep * index + headlineStep / 2, maxWidth + 8);
    });

    ctx.save();
    if (state.shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.72)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 7;
    }
    ctx.fillStyle = fill;
    headlineLines.forEach((line, index) => {
      ctx.fillText(line, centerX, cursor + headlineStep * index + headlineStep / 2, maxWidth + 8);
    });
    ctx.restore();
    cursor += headlineH + gapHeadSub;
  }

  // Subheadline.
  if (subLines.length) {
    ctx.font = `600 ${subSize}px ${SANS}`;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(4,4,7,0.62)';
    ctx.lineWidth = 4.5;
    subLines.forEach((line, index) => {
      ctx.strokeText(line, centerX, cursor + subStep * index + subStep / 2, maxWidth);
    });
    ctx.save();
    if (state.shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 9;
      ctx.shadowOffsetY = 3;
    }
    ctx.fillStyle = 'rgba(248,249,250,0.95)';
    subLines.forEach((line, index) => {
      ctx.fillText(line, centerX, cursor + subStep * index + subStep / 2, maxWidth);
    });
    ctx.restore();
    cursor += subH;
    if (handle) cursor += gapSubHandle;
  } else if (handle && headlineLines.length) {
    cursor += gapHeadHandle;
  }

  // Handle + divider.
  if (handle) {
    ctx.strokeStyle = goldGradient(ctx, centerX - 110, 0, centerX + 110, 0, true);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(centerX - 105, cursor + 9);
    ctx.lineTo(centerX - 15, cursor + 9);
    ctx.moveTo(centerX + 15, cursor + 9);
    ctx.lineTo(centerX + 105, cursor + 9);
    ctx.stroke();
    drawDiamond(ctx, centerX, cursor + 9, 10, 14);
    ctx.fillStyle = '#F5C542';
    ctx.fill();
    cursor += dividerH;

    ctx.font = `800 ${handleSize}px ${DISPLAY}`;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(4,4,7,0.75)';
    ctx.lineWidth = 5;
    ctx.strokeText(handle, centerX, cursor + handleSize / 2 + 1);
    ctx.save();
    if (state.shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 7;
      ctx.shadowOffsetY = 2;
    }
    ctx.fillStyle = solidColor(state.color);
    ctx.fillText(handle, centerX, cursor + handleSize / 2 + 1);
    ctx.restore();
  }

  ctx.restore();

  const boundsHeight = Math.max(totalH, 120);
  const bounds = {
    x: centerX - maxWidth / 2,
    y: Math.max(0, Math.min(BANNER_H - boundsHeight, desiredY - boundsHeight / 2)),
    w: maxWidth,
    h: boundsHeight,
  };
  return bounds;
}

/** Subtle preview-only guide showing where the X profile picture overlaps the banner. */
export function drawBannerSafeZone(ctx: C): void {
  ctx.save();
  const x = 58;
  const y = 304;
  const w = 240;
  const h = 180;

  ctx.fillStyle = 'rgba(8,8,11,0.46)';
  roundRectPath(ctx, x, y, w, h, 26);
  ctx.fill();

  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = 'rgba(245,197,66,0.88)';
  ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, w, h, 26);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 82, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(245,197,66,0.08)';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 82, 0, Math.PI * 2);
  ctx.fill();

  // Crosshair lines.
  ctx.strokeStyle = 'rgba(245,197,66,0.36)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 116, y + h / 2);
  ctx.lineTo(x + w / 2 + 116, y + h / 2);
  ctx.moveTo(x + w / 2, y - 12);
  ctx.lineTo(x + w / 2, y + h + 12);
  ctx.stroke();

  // Label pill.
  roundRectPath(ctx, x + 4, y - 38, 184, 30, 15);
  ctx.fillStyle = 'rgba(8,8,11,0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,197,66,0.6)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.font = `700 12px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F5C542';
  ctx.fillText('PFP SAFE ZONE · X', x + 96, y - 22.5);

  ctx.font = `700 22px ${DISPLAY}`;
  ctx.fillStyle = 'rgba(245,197,66,0.82)';
  ctx.fillText('PROFILE', x + w / 2, y + h / 2 - 12);
  ctx.font = `600 13px ${SANS}`;
  ctx.fillStyle = 'rgba(248,249,250,0.76)';
  ctx.fillText('Keep key details out', x + w / 2, y + h / 2 + 14);
  ctx.fillText('of this circle', x + w / 2, y + h / 2 + 32);
  ctx.restore();
}

export function drawBanner(ctx: C, state: BannerState, options: BannerDrawOptions): Rect {
  ctx.save();
  const requested = BANNER_BACKGROUND_MAP[state.backgroundId] ?? BANNER_BACKGROUND_MAP.arena;
  // A VIP background that is not unlocked falls back to the free Arena scene.
  const bg = requested.vip && !options.isWarlord ? BANNER_BACKGROUND_MAP.arena : requested;
  const bgImage = getBackgroundImage(bg.imageUrl);
  if (bgImage) {
    ctx.fillStyle = '#08080B';
    ctx.fillRect(0, 0, BANNER_W, BANNER_H);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    drawImageCover(ctx, bgImage, 0, 0, BANNER_W, BANNER_H);
  } else {
    drawBannerScene(ctx, state.templateId);
  }
  const bounds = drawBannerText(ctx, state);
  if (options.preview && options.safeZone) drawBannerSafeZone(ctx);
  if (!options.isWarlord) drawWatermark(ctx, BANNER_W, BANNER_H, 'banner');
  ctx.restore();
  return bounds;
}
