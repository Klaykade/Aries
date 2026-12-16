import type { MemeState } from '../../types';
import { drawMemeScene } from '../art/memeArt';
import { drawWatermark } from '../art/pfpArt';
import {
  fitWrappedText,
  linearGradient,
  type C,
  type GradientStops,
} from '../art/primitives';

export const MEME_W = 1080;
export const MEME_H = 1080;

const IMPACT = 'Impact, "Arial Black", "Haettenschweiler", "Arial Narrow Bold", sans-serif';

export interface MemeDrawOptions {
  preview: boolean;
  isWarlord: boolean;
  image: HTMLImageElement | null;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function drawMemeImage(ctx: C, image: HTMLImageElement, state: MemeState): void {
  const w = MEME_W;
  const h = MEME_H;
  const zoom = clamp(state.imageZoom, 1, 3);
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight) * zoom;
  const dw = image.naturalWidth * scale;
  const dh = image.naturalHeight * scale;
  const focusX = clamp(state.imageX, 0, 1);
  const focusY = clamp(state.imageY, 0, 1);
  let dx = w / 2 - focusX * dw;
  let dy = h / 2 - focusY * dh;
  dx = clamp(dx, w - dw, 0);
  dy = clamp(dy, h - dh, 0);

  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, dx, dy, dw, dh);
  ctx.restore();

  // Gentle top and bottom shades keep Impact text readable on bright uploads.
  ctx.fillStyle = linearGradient(ctx, 0, 0, 0, 230, [
    [0, 'rgba(0,0,0,0.52)'],
    [1, 'rgba(0,0,0,0)'],
  ]);
  ctx.fillRect(0, 0, w, 230);
  ctx.fillStyle = linearGradient(ctx, 0, 850, 0, h, [
    [0, 'rgba(0,0,0,0)'],
    [1, 'rgba(0,0,0,0.6)'],
  ]);
  ctx.fillRect(0, 850, w, 230);
}

function memeFill(ctx: C, top: boolean, themed: boolean): string | CanvasGradient {
  if (!themed) return '#FFFFFF';
  const stops: GradientStops = top
    ? [
        [0, '#FFF8DE'],
        [0.35, '#F5C542'],
        [0.68, '#FFE08A'],
        [1, '#D4AF37'],
      ]
    : [
        [0, '#FFFFFF'],
        [0.55, '#F8F9FA'],
        [1, '#D7DBE0'],
      ];
  const gradient = ctx.createLinearGradient(0, top ? 0 : 850, 0, top ? 200 : 1060);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  return gradient;
}

function drawImpactBlock(
  ctx: C,
  rawText: string,
  centerY: number,
  maxHeight: number,
  startSize: number,
  themed: boolean,
  top: boolean,
  shadow: boolean,
): void {
  const text = rawText.replace(/\s+/g, ' ').trim().toUpperCase();
  if (!text) return;

  const fitted = fitWrappedText(ctx, text, {
    maxWidth: 978,
    maxLines: 2,
    startSize,
    minSize: 42,
    maxHeight,
    lineHeight: 1.02,
    step: 2,
    font: (size) => `900 ${size}px ${IMPACT}`,
  });
  const step = fitted.size * 1.02;
  const blockH = fitted.lines.length * step;
  let y = centerY - blockH / 2;

  ctx.save();
  ctx.font = `900 ${fitted.size}px ${IMPACT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  const fill = memeFill(ctx, top, themed);
  const strokeWidth = Math.max(11, fitted.size * 0.135);

  for (const line of fitted.lines) {
    const lineY = y + step / 2;
    ctx.strokeStyle = 'rgba(0,0,0,0.96)';
    ctx.lineWidth = strokeWidth;
    ctx.strokeText(line, 540, lineY, 1000);
    y += step;
  }

  y = centerY - blockH / 2;
  ctx.save();
  if (shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
  }
  ctx.fillStyle = fill;
  for (const line of fitted.lines) {
    ctx.fillText(line, 540, y + step / 2, 1000);
    y += step;
  }
  ctx.restore();
  ctx.restore();
}

/** Draws the clean meme card. Used for both preview and PNG export. */
export function drawMeme(ctx: C, state: MemeState, options: MemeDrawOptions): void {
  ctx.save();
  const themed = state.templateId !== 'blank' && !state.imageDataUrl;

  if (state.imageDataUrl && options.image) {
    drawMemeImage(ctx, options.image, state);
  } else {
    drawMemeScene(ctx, state.templateId);
  }

  // Classic top and bottom Impact captions.
  drawImpactBlock(ctx, state.topText, 100, 178, 98, themed, true, themed);
  drawImpactBlock(ctx, state.bottomText, 950, 168, 92, themed, false, themed);

  if (!options.isWarlord) drawWatermark(ctx, MEME_W, MEME_H, 'meme');
  ctx.restore();
}
