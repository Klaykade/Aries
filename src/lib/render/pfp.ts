import type { OverlayItem, PfpState, Point, TraitDef } from '../../types';
import { BASE_MAP, PRESET_MAP, TRAIT_MAP } from '../constants';
import { getBackgroundImage } from '../backgrounds';
import { getBaseImage } from '../bases';
import { drawPreset, drawTraitArt, drawWatermark } from '../art/pfpArt';
import { drawDiamond, roundRectPath, type C } from '../art/primitives';

interface BaseCacheEntry {
  key: string;
  canvas: HTMLCanvasElement;
}

let baseCache: BaseCacheEntry | null = null;

function filterString(filters: PfpState['filters']): string {
  return `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%)`;
}

function filtersAreNeutral(filters: PfpState['filters']): boolean {
  return filters.brightness === 100 && filters.contrast === 100 && filters.saturation === 100 && !filters.forged;
}

function drawCover(ctx: C, image: HTMLImageElement, x: number, y: number, w: number, h: number): void {
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (image.naturalWidth - sw) / 2;
  const sy = (image.naturalHeight - sh) / 2;
  ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h);
}

/** Warms highlights, deepens shadows, and layers gold + fire tones inside opaque pixels. */
function applyForgedGrade(ctx: C, w: number, h: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';

  const tint = ctx.createLinearGradient(0, 0, w, h);
  tint.addColorStop(0, 'rgba(255,190,80,0.26)');
  tint.addColorStop(0.4, 'rgba(200,80,30,0.15)');
  tint.addColorStop(0.72, 'rgba(115,45,90,0.13)');
  tint.addColorStop(1, 'rgba(255,205,95,0.24)');
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'soft-light';
  const goldGlow = ctx.createRadialGradient(w * 0.5, h * 0.32, w * 0.05, w * 0.5, h * 0.42, w * 0.75);
  goldGlow.addColorStop(0, 'rgba(255,214,110,0.6)');
  goldGlow.addColorStop(0.55, 'rgba(245,165,60,0.22)');
  goldGlow.addColorStop(1, 'rgba(60,20,40,0.4)');
  ctx.fillStyle = goldGlow;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'screen';
  const fireGlow = ctx.createRadialGradient(w * 0.5, h * 1.02, w * 0.04, w * 0.5, h * 1.02, w * 0.72);
  fireGlow.addColorStop(0, 'rgba(255,118,30,0.42)');
  fireGlow.addColorStop(0.55, 'rgba(220,55,25,0.15)');
  fireGlow.addColorStop(1, 'rgba(180,40,20,0)');
  ctx.fillStyle = fireGlow;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

function applyFiltersInPlace(canvas: HTMLCanvasElement, filters: PfpState['filters']): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const temp = document.createElement('canvas');
  temp.width = canvas.width;
  temp.height = canvas.height;
  const tempCtx = temp.getContext('2d');
  if (!tempCtx) return;
  tempCtx.filter = filterString(filters);
  tempCtx.drawImage(canvas, 0, 0);
  tempCtx.filter = 'none';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(temp, 0, 0);
  if (filters.forged) applyForgedGrade(ctx, canvas.width, canvas.height);
}

function buildBaseLayer(
  state: PfpState,
  image: HTMLImageElement | null,
  isWarlord: boolean,
): HTMLCanvasElement {
  const size = 1000;
  // A VIP preset that is not unlocked falls back to the free Arena scene.
  const requestedPreset = state.base.kind === 'preset' ? state.base.presetId : null;
  const presetId =
    requestedPreset && !(PRESET_MAP[requestedPreset]?.vip && !isWarlord) ? requestedPreset : null;
  const presetImage = presetId ? getBackgroundImage(PRESET_MAP[presetId].imageUrl) : null;
  const baseId = BASE_MAP[state.baseId] ? state.baseId : 'ivory';
  const mascotImage = getBaseImage(baseId);
  const baseKey =
    (state.base.kind === 'preset'
      ? `preset:${presetId ?? 'arena'}:${presetImage ? 'img' : 'art'}:${isWarlord ? 'v' : 'p'}`
      : `upload:${state.base.imageDataUrl.length}:${state.base.imageDataUrl.slice(-64)}:${image?.naturalWidth ?? 0}x${image?.naturalHeight ?? 0}`) +
    `|character:${baseId}:${mascotImage ? 'img' : 'none'}`;
  const key = `${baseKey}|${JSON.stringify(state.filters)}`;
  if (baseCache && baseCache.key === key) return baseCache.canvas;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not create the PFP canvas.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (state.base.kind === 'preset') {
    drawPreset(ctx, presetId ?? 'arena');
    if (!filtersAreNeutral(state.filters)) applyFiltersInPlace(canvas, state.filters);
  } else if (image) {
    ctx.fillStyle = '#08080B';
    ctx.fillRect(0, 0, size, size);
    ctx.save();
    if (filtersAreNeutral(state.filters)) {
      drawCover(ctx, image, 0, 0, size, size);
    } else {
      ctx.filter = `brightness(${state.filters.brightness}%) contrast(${state.filters.contrast}%) saturate(${state.filters.saturation}%)`;
      drawCover(ctx, image, 0, 0, size, size);
      ctx.filter = 'none';
      if (state.filters.forged) applyForgedGrade(ctx, size, size);
    }
    ctx.restore();
  } else {
    ctx.fillStyle = '#0F0F14';
    ctx.fillRect(0, 0, size, size);
  }

  // The mascot base always draws in front of the background layer and under stickers.
  if (mascotImage) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    drawCover(ctx, mascotImage, 0, 0, size, size);
    ctx.restore();
  }

  baseCache = { key, canvas };
  return canvas;
}

export function drawOverlayItem(ctx: C, item: OverlayItem, def: TraitDef): void {
  ctx.save();
  ctx.globalAlpha *= item.opacity;
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation);
  ctx.scale(item.flipX ? -item.scale : item.scale, item.scale);
  ctx.translate(-def.artW / 2, -def.artH / 2);
  drawTraitArt(ctx, item.traitId);
  ctx.restore();
}

/** Draws the clean composition. The same function is used for preview and export. */
export function drawPfpScene(
  ctx: C,
  state: PfpState,
  image: HTMLImageElement | null,
  isWarlord: boolean,
): void {
  const base = buildBaseLayer(state, image, isWarlord);
  ctx.drawImage(base, 0, 0, 1000, 1000);

  for (const item of state.items) {
    const def = TRAIT_MAP[item.traitId];
    if (!def) continue;
    if (def.vip && !isWarlord) continue;
    drawOverlayItem(ctx, item, def);
  }

  if (!isWarlord) drawWatermark(ctx, 1000, 1000, 'pfp');
}

export type SelectionHandle = 'rotate' | 'nw' | 'ne' | 'sw' | 'se' | 'body' | null;

/**
 * Picks the rotate-handle position in item-local coordinates. It normally sits
 * above the box, falls back to below when the top is off-canvas, and sits just
 * inside the top edge for full-bleed frames where neither outside point is visible.
 */
export function getRotateHandleY(item: OverlayItem, def: TraitDef, handleScale: number): number {
  const h = def.artH * item.scale;
  const margin = 10 * handleScale;
  const cos = Math.cos(item.rotation);
  const sin = Math.sin(item.rotation);
  const isVisible = (localY: number): boolean => {
    const worldX = item.x - localY * sin;
    const worldY = item.y + localY * cos;
    return worldX >= margin && worldX <= 1000 - margin && worldY >= margin && worldY <= 1000 - margin;
  };

  const above = -h / 2 - 36 * handleScale;
  if (isVisible(above)) return above;
  const below = h / 2 + 36 * handleScale;
  if (isVisible(below)) return below;
  return -h / 2 + 34 * handleScale;
}

function localPoint(item: OverlayItem, point: Point): Point {
  const dx = point.x - item.x;
  const dy = point.y - item.y;
  const cos = Math.cos(-item.rotation);
  const sin = Math.sin(-item.rotation);
  const lx = dx * cos - dy * sin;
  const ly = dx * sin + dy * cos;
  return { x: item.flipX ? -lx : lx, y: ly };
}

/** Returns which handle (if any) is under the pointer for the selected item. */
export function getHandleAtPoint(
  item: OverlayItem,
  def: TraitDef,
  point: Point,
  handleScale: number,
  hitScale = 1,
): SelectionHandle {
  const w = def.artW * item.scale;
  const h = def.artH * item.scale;
  const local = localPoint(item, point);
  const hitRadius = 17 * handleScale * hitScale;

  const rotateY = getRotateHandleY(item, def, handleScale);
  if (Math.hypot(local.x, local.y - rotateY) <= (hitRadius + 2 * handleScale) * hitScale) return 'rotate';

  const corners: [SelectionHandle, number, number][] = [
    ['nw', -w / 2, -h / 2],
    ['ne', w / 2, -h / 2],
    ['sw', -w / 2, h / 2],
    ['se', w / 2, h / 2],
  ];
  for (const [name, cx, cy] of corners) {
    if (Math.hypot(local.x - cx, local.y - cy) <= hitRadius) return name;
  }
  if (Math.abs(local.x) <= w / 2 && Math.abs(local.y) <= h / 2) {
    // Hollow frames only grab on their painted band, so the art underneath stays clickable.
    return hitTestOverlay(item, def, point) ? 'body' : null;
  }
  return null;
}

/** Trait-aware hit test, so hollow frames and corner pieces do not block the artwork. */
export function hitTestOverlay(item: OverlayItem, def: TraitDef, point: Point): boolean {
  const w = def.artW * item.scale;
  const h = def.artH * item.scale;
  const local = localPoint(item, point);
  const u = local.x / w + 0.5;
  const v = local.y / h + 0.5;
  if (u < 0 || u > 1 || v < 0 || v > 1) return false;

  switch (item.traitId) {
    case 'pfp-ring': {
      const r = Math.hypot(u - 0.5, v - 0.5);
      return r >= 0.405 && r <= 0.51;
    }
    case 'vip-aura-frame':
    case 'goat-frame':
      return u < 0.17 || u > 0.83 || v < 0.17 || v > 0.83;
    case 'golden-aura':
      return Math.hypot(u - 0.5, v - 0.5) > 0.35;
    case 'crimson-cape':
      return v > 0.28 && (u < 0.46 || u > 0.54);
    case 'pauldrons':
      // Sticker PNG: shoulders and crossed straps form one shape.
      return u > 0.02 && u < 0.98 && v > 0.17 && v < 0.84;
    case 'flaming-horns':
      return u > 0.05 && u < 0.95 && v > 0.05 && v < 0.83;
    case 'warlord-helmet':
      return u > 0.08 && u < 0.92 && v > 0.04 && v < 0.97;
    case 'vip-seal':
      return u > 0.03 && u < 0.97 && v > 0.1 && v < 0.94;
    case 'golden-eyes':
    case 'laser-eyes':
      return u > 0.03 && u < 0.97 && v > 0.08 && v < 0.94;
    case 'sticker-frame-warlord': {
      const r = Math.hypot(u - 0.5, v - 0.5);
      return r >= 0.285 && r <= 0.5;
    }
    case 'sticker-crown-laurel': {
      // Wide half-wreath: the leafy band around an open centre.
      if (u < 0.05 || u > 0.95 || v < 0.31 || v > 0.68) return false;
      return (u - 0.5) ** 2 / 0.045 + (v - 0.43) ** 2 / 0.014 > 1;
    }
    case 'sticker-eyes-fire':
      return u > 0.02 && u < 0.985 && v > 0.12 && v < 0.73;
    case 'sticker-horns-gold':
      return v > 0.25 && v < 0.78;
    default:
      return true;
  }
}

/** Selection box, corner handles, rotate handle, and a small size readout. Preview only. */
export function drawPfpSelection(
  ctx: C,
  item: OverlayItem,
  def: TraitDef,
  handleScale: number,
): void {
  const w = def.artW * item.scale;
  const h = def.artH * item.scale;
  const k = handleScale;
  const rotateY = getRotateHandleY(item, def, k);
  const stemStart = rotateY < -h / 2 ? -h / 2 : rotateY > h / 2 ? h / 2 : null;

  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation);

  // Dashed bounding box.
  ctx.setLineDash([8 * k, 5 * k]);
  ctx.strokeStyle = 'rgba(0,0,0,0.65)';
  ctx.lineWidth = 5 * k;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = '#F5C542';
  ctx.lineWidth = 2.2 * k;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.setLineDash([]);

  // Stem to rotate handle when the handle sits outside the box.
  if (stemStart !== null) {
    const stemEnd = stemStart + Math.sign(rotateY - stemStart) * (Math.abs(rotateY - stemStart) - 13 * k);
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 5 * k;
    ctx.beginPath();
    ctx.moveTo(0, stemStart);
    ctx.lineTo(0, stemEnd);
    ctx.stroke();
    ctx.strokeStyle = '#F5C542';
    ctx.lineWidth = 2.2 * k;
    ctx.beginPath();
    ctx.moveTo(0, stemStart);
    ctx.lineTo(0, stemEnd);
    ctx.stroke();
  }

  // Rotate handle.
  ctx.beginPath();
  ctx.arc(0, rotateY, 14 * k, 0, Math.PI * 2);
  ctx.fillStyle = '#F5C542';
  ctx.fill();
  ctx.lineWidth = 2.5 * k;
  ctx.strokeStyle = '#2A1706';
  ctx.stroke();
  // Little rotation arrows.
  ctx.strokeStyle = '#2A1706';
  ctx.lineWidth = 2.2 * k;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, rotateY, 6.5 * k, -Math.PI * 0.85, Math.PI * 0.35);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6.5 * k, rotateY - 5 * k);
  ctx.lineTo(7 * k, rotateY + 0.5 * k);
  ctx.lineTo(2 * k, rotateY - 0.5 * k);
  ctx.stroke();

  // Corner handles.
  for (const [cx, cy] of [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [-w / 2, h / 2],
    [w / 2, h / 2],
  ] as const) {
    roundRectPath(ctx, cx - 8 * k, cy - 8 * k, 16 * k, 16 * k, 3.5 * k);
    ctx.fillStyle = '#FFF8E2';
    ctx.fill();
    ctx.strokeStyle = '#B8861B';
    ctx.lineWidth = 2.6 * k;
    ctx.stroke();
    drawDiamond(ctx, cx, cy, 5 * k, 5 * k);
    ctx.fillStyle = '#B8861B';
    ctx.fill();
  }

  // Size chip: under the bottom edge, or just inside it when the rotate handle is below.
  const label = `${Math.round(item.scale * 100)}%`;
  ctx.font = `700 ${12 * k}px "Inter", system-ui, sans-serif`;
  const pillW = ctx.measureText(label).width + 16 * k;
  const pillH = 22 * k;
  const chipTop = rotateY > h / 2 ? h / 2 - pillH - 14 * k : h / 2 + 12 * k;
  roundRectPath(ctx, -pillW / 2, chipTop, pillW, pillH, pillH / 2);
  ctx.fillStyle = 'rgba(10,10,12,0.86)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,197,66,0.65)';
  ctx.lineWidth = 1.4 * k;
  ctx.stroke();
  ctx.fillStyle = '#F5E3B0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, chipTop + pillH / 2 + 0.5 * k);

  ctx.restore();
}
