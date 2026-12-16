import { useEffect, useState } from 'react';
import { TRAIT_MAP, TRAITS } from './constants';
import { cacheImage, getLoadedImage, loadImageElement } from './images';

/** Traits that draw a PNG sticker instead of procedural canvas art. */
export const STICKER_TRAITS = TRAITS.filter((trait) => Boolean(trait.imageUrl));
export const STICKER_URLS = STICKER_TRAITS.map((trait) => trait.imageUrl as string);

const WHITE_MIN = 240;

/** URLs that finished loading and any white-backdrop clean-up pass. */
const processed = new Set<string>();
const pendingLoads = new Map<string, Promise<HTMLImageElement | null>>();

/**
 * Removes a solid white backdrop from a sticker PNG on an offscreen canvas.
 * Returns null when the image already has transparency (or cannot be read).
 * Only near-white pixels (R, G, B > 240) that connect to the image border are
 * cleared, so bright highlights inside the artwork stay intact.
 */
async function stripWhiteBackdrop(image: HTMLImageElement): Promise<HTMLImageElement | null> {
  const w = image.naturalWidth;
  const h = image.naturalHeight;
  if (!w || !h) return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0);
  let pixels: ImageData;
  try {
    pixels = ctx.getImageData(0, 0, w, h);
  } catch {
    // Canvas is tainted or unreadable. Draw the original image instead.
    return null;
  }
  const data = pixels.data;

  // A transparent corner means the PNG already carries a real alpha channel.
  const corners = [0, w - 1, (h - 1) * w, w * h - 1];
  if (corners.some((i) => data[i * 4 + 3] < 250)) return null;

  const isWhite = (i: number): boolean =>
    data[i * 4] > WHITE_MIN && data[i * 4 + 1] > WHITE_MIN && data[i * 4 + 2] > WHITE_MIN;

  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  const push = (x: number, y: number): void => {
    const i = y * w + x;
    if (!seen[i] && isWhite(i)) {
      seen[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < w; x += 1) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y += 1) {
    push(0, y);
    push(w - 1, y);
  }

  let removed = 0;
  while (stack.length) {
    const i = stack.pop() as number;
    data[i * 4] = 0;
    data[i * 4 + 1] = 0;
    data[i * 4 + 2] = 0;
    data[i * 4 + 3] = 0;
    removed += 1;
    const x = i % w;
    const y = (i - x) / w;
    if (x > 0) push(x - 1, y);
    if (x < w - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < h - 1) push(x, y + 1);
  }

  // No real white backdrop: leave the artwork untouched.
  if (removed < w * h * 0.01) return null;

  // Soften the pale fringe next to the stripped backdrop.
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = y * w + x;
      if (data[i * 4 + 3] === 0) continue;
      const nearClear =
        (x > 0 && data[(i - 1) * 4 + 3] === 0) ||
        (x < w - 1 && data[(i + 1) * 4 + 3] === 0) ||
        (y > 0 && data[(i - w) * 4 + 3] === 0) ||
        (y < h - 1 && data[(i + w) * 4 + 3] === 0);
      if (
        nearClear &&
        data[i * 4] > 190 &&
        data[i * 4 + 1] > 190 &&
        data[i * 4 + 2] > 190
      ) {
        data[i * 4] = 0;
        data[i * 4 + 1] = 0;
        data[i * 4 + 2] = 0;
        data[i * 4 + 3] = 0;
      }
    }
  }

  ctx.putImageData(pixels, 0, 0);
  const dataUrl = canvas.toDataURL('image/png');
  const cleaned = new Image();
  cleaned.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    cleaned.onload = () => resolve();
    cleaned.onerror = () => reject(new Error('The sticker image could not be prepared.'));
    cleaned.src = dataUrl;
  });
  return cleaned;
}

/**
 * Loads a sticker PNG and stores the canvas-ready image in the shared cache.
 * PNGs with a solid white background are cleaned onto an offscreen canvas so
 * they blend over the user's PFP and exports stay untainted.
 */
export function loadStickerImage(url: string): Promise<HTMLImageElement | null> {
  if (processed.has(url)) {
    const cached = getLoadedImage(url);
    if (cached) return Promise.resolve(cached);
    processed.delete(url);
  }
  const inFlight = pendingLoads.get(url);
  if (inFlight) return inFlight;

  const task = (async (): Promise<HTMLImageElement | null> => {
    try {
      const raw = await loadImageElement(url);
      const cleaned = await stripWhiteBackdrop(raw);
      if (cleaned) cacheImage(url, cleaned);
      processed.add(url);
      return getLoadedImage(url) ?? raw;
    } catch {
      return null;
    } finally {
      pendingLoads.delete(url);
    }
  })();
  pendingLoads.set(url, task);
  return task;
}

/** Returns the loaded sticker image for a trait, or null when it is not ready yet. */
export function getTraitImage(traitId: string): HTMLImageElement | null {
  const url = TRAIT_MAP[traitId]?.imageUrl;
  if (!url || !processed.has(url)) return null;
  return getLoadedImage(url);
}

function isStickerReady(url: string): boolean {
  return processed.has(url) && Boolean(getLoadedImage(url));
}

/** Loads every sticker PNG into the shared image cache. Never rejects. */
export async function preloadStickerImages(): Promise<void> {
  await Promise.all(STICKER_URLS.map((url) => loadStickerImage(url)));
}

/** True once every sticker PNG is decoded and ready for canvas drawing. */
export function useStickerImagesReady(): boolean {
  const [ready, setReady] = useState(() => STICKER_URLS.every(isStickerReady));

  useEffect(() => {
    if (ready) return;
    let active = true;
    void preloadStickerImages().then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [ready]);

  return ready;
}
