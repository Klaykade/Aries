import type { BannerTemplateId, MemeTemplateId, PresetId } from '../../types';
import { TRAIT_MAP } from '../constants';
import { drawBannerScene } from '../art/bannerArt';
import { drawMemeScene } from '../art/memeArt';
import { drawPreset, drawTraitArt } from '../art/pfpArt';
import type { C } from '../art/primitives';
import { getTraitImage } from '../stickers';

export function drawPresetThumbnail(ctx: C, presetId: PresetId, w: number, h: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.scale(w / 1000, h / 1000);
  drawPreset(ctx, presetId);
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

export function drawBannerThumbnail(ctx: C, templateId: BannerTemplateId, w: number, h: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.scale(w / 1500, h / 500);
  drawBannerScene(ctx, templateId);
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
