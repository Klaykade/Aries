import type { BannerTemplateId, MemeTemplateId, PresetId } from '../../types';
import { TRAIT_MAP } from '../constants';
import { drawBannerScene } from '../art/bannerArt';
import { drawMemeScene } from '../art/memeArt';
import { drawPreset, drawTraitArt } from '../art/pfpArt';
import type { C } from '../art/primitives';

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
  const padding = 7;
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
