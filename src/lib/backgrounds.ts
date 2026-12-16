import { useEffect, useState } from 'react';
import { BANNER_BACKGROUNDS, PRESETS } from './constants';
import { getLoadedImage, loadImageElement } from './images';
import type { C } from './art/primitives';

export const PFP_BACKGROUND_URLS = PRESETS.map((preset) => preset.imageUrl);
export const BANNER_BACKGROUND_URLS = BANNER_BACKGROUNDS.map((bg) => bg.imageUrl);
const ALL_BACKGROUND_URLS = Array.from(new Set([...PFP_BACKGROUND_URLS, ...BANNER_BACKGROUND_URLS]));

/** Returns the decoded background image, or null while it is still loading. */
export function getBackgroundImage(url: string | undefined): HTMLImageElement | null {
  if (!url) return null;
  const cached = getLoadedImage(url);
  if (cached && cached.complete && cached.naturalWidth > 0) return cached;
  return null;
}

/** Draws the image over the given box, cropping the overflow like CSS `object-fit: cover`. */
export function drawImageCover(
  ctx: C,
  image: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const nw = image.naturalWidth;
  const nh = image.naturalHeight;
  if (!nw || !nh) return;
  const scale = Math.max(w / nw, h / nh);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (nw - sw) / 2;
  const sy = (nh - sh) / 2;
  ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h);
}

let preloadPromise: Promise<void> | null = null;

/** Loads every background image into the shared image cache. Never rejects. */
export function preloadBackgroundImages(): Promise<void> {
  if (!preloadPromise) {
    preloadPromise = Promise.all(
      ALL_BACKGROUND_URLS.map((url) =>
        loadImageElement(url).then(
          () => undefined,
          () => undefined,
        ),
      ),
    ).then(() => undefined);
  }
  return preloadPromise;
}

/** True once every background image is decoded and ready for canvas drawing. */
export function useBackgroundImagesReady(): boolean {
  const [ready, setReady] = useState(() =>
    ALL_BACKGROUND_URLS.every((url) => Boolean(getBackgroundImage(url))),
  );

  useEffect(() => {
    if (ready) return;
    let active = true;
    void preloadBackgroundImages().then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [ready]);

  return ready;
}
