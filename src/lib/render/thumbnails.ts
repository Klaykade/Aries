import type { BackgroundId, BannerState, BannerTemplateId, BaseId, MemeTemplateId, PresetId } from '../../types';
import { BANNER_BACKGROUND_MAP, BANNER_TEMPLATE_MAP, BASE_MAP, PRESET_MAP, TRAIT_MAP } from '../constants';
import { drawImageCover, getBackgroundImage } from '../backgrounds';
import { getBaseImage } from '../bases';
import { drawBannerScene } from '../art/bannerArt';
import { drawMemeScene } from '../art/memeArt';
import { drawPreset, drawTraitArt } from '../art/pfpArt';
import { drawBannerText } from './banner';
import type { C } from '../art/primitives';
import { getTraitImage } from '../stickers';

export function drawPresetThumbnail(ctx: C, presetId: PresetId, w: number, h: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.scale(w / 1000, h / 1000);
  const image = getBackgroundImage(PRESET_MAP[presetId]?.imageUrl);
  if (image) {
    ctx.fillStyle = '#08080B';
    ctx.fillRect(0, 0, 1000, 1000);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    drawImageCover(ctx, image, 0, 0, 1000, 1000);
  } else {
    drawPreset(ctx, presetId);
  }
  ctx.restore();
}

/** Character base preview for the PFP Studio base picker. */
export function drawBaseThumbnail(ctx: C, baseId: BaseId, w: number, h: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  const bg = ctx.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h / 2, Math.max(w, h) * 0.7);
  bg.addColorStop(0, '#3a3346');
  bg.addColorStop(1, '#0c0c10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  const image = getBaseImage(baseId);
  if (image) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    drawImageCover(ctx, image, 0, -h * 0.04, w, h * 1.06);
  } else {
    ctx.fillStyle = 'rgba(248,249,250,0.35)';
    ctx.font = `600 ${Math.max(10, Math.round(h * 0.11))}px "Inter", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(BASE_MAP[baseId]?.name ?? 'Base', w / 2, h / 2);
  }
  ctx.restore();
}

export function drawTraitThumbnail(ctx: C, traitId: string, w: number, h: number): void {
  const def = TRAIT_MAP[traitId];
  if (!def) return;
  const padding = def.imageUrl ? 2 : 7;
  // Sticker thumbnails crop to the painted area so the art fills the picker card.
  const image = def.imageUrl ? getTraitImage(traitId) : null;
  if (image && def.thumbCrop) {
    const [cx, cy, cw, ch] = def.thumbCrop;
    const sx = cx * image.naturalWidth;
    const sy = cy * image.naturalHeight;
    const sw = cw * image.naturalWidth;
    const sh = ch * image.naturalHeight;
    const scale = Math.min((w - padding * 2) / sw, (h - padding * 2) / sh);
    const drawW = sw * scale;
    const drawH = sh * scale;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, sx, sy, sw, sh, (w - drawW) / 2, (h - drawH) / 2, drawW, drawH);
    ctx.restore();
    return;
  }
  const scale = Math.min((w - padding * 2) / def.artW, (h - padding * 2) / def.artH);
  const drawW = def.artW * scale;
  const drawH = def.artH * scale;
  ctx.save();
  ctx.translate((w - drawW) / 2, (h - drawH) / 2);
  ctx.scale(scale, scale);
  drawTraitArt(ctx, traitId);
  ctx.restore();
}

/** 3:1 background preview for the Banner Forge background picker. */
export function drawBannerBackgroundThumbnail(ctx: C, backgroundId: BackgroundId, w: number, h: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.scale(w / 1500, h / 500);
  const image = getBackgroundImage(BANNER_BACKGROUND_MAP[backgroundId]?.imageUrl);
  if (image) {
    ctx.fillStyle = '#08080B';
    ctx.fillRect(0, 0, 1500, 500);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    drawImageCover(ctx, image, 0, 0, 1500, 500);
  } else {
    drawBannerScene(ctx, 'forged');
  }
  ctx.restore();
}

/** Text template preview: the current background with the template's default copy. */
export function drawBannerThumbnail(
  ctx: C,
  templateId: BannerTemplateId,
  backgroundId: BackgroundId,
  w: number,
  h: number,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.scale(w / 1500, h / 500);
  const bg = BANNER_BACKGROUND_MAP[backgroundId] ?? BANNER_BACKGROUND_MAP.arena;
  const image = getBackgroundImage(bg.imageUrl);
  if (image) {
    ctx.fillStyle = '#08080B';
    ctx.fillRect(0, 0, 1500, 500);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    drawImageCover(ctx, image, 0, 0, 1500, 500);
  } else {
    drawBannerScene(ctx, templateId);
  }
  const template = BANNER_TEMPLATE_MAP[templateId];
  const previewState: BannerState = {
    templateId,
    backgroundId,
    headline: template.headline,
    subheadline: template.subheadline,
    handle: template.handle,
    font: 'serif',
    color: template.defaultColor,
    shadow: true,
    textPos: { ...template.textPos },
  };
  drawBannerText(ctx, previewState);
  ctx.restore();
}

export function drawMemeThumbnail(ctx: C, templateId: MemeTemplateId, w: number, h: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.scale(w / 1080, h / 1080);
  drawMemeScene(ctx, templateId);
  ctx.restore();
}
