import { useEffect, useState } from 'react';
import { BASES, BASE_MAP } from './constants';
import { getLoadedImage, loadImageElement } from './images';
import type { BaseId } from '../types';

export const BASE_URLS = BASES.map((base) => base.imageUrl);

/** Returns the decoded base character image, or null while it is still loading. */
export function getBaseImage(baseId: BaseId | undefined): HTMLImageElement | null {
  const url = baseId ? BASE_MAP[baseId]?.imageUrl : undefined;
  if (!url) return null;
  const cached = getLoadedImage(url);
  if (cached && cached.complete && cached.naturalWidth > 0) return cached;
  return null;
}

let preloadPromise: Promise<void> | null = null;

/** Loads every base character image into the shared image cache. Never rejects. */
export function preloadBaseImages(): Promise<void> {
  if (!preloadPromise) {
    preloadPromise = Promise.all(
      BASE_URLS.map((url) =>
        loadImageElement(url).then(
          () => undefined,
          () => undefined,
        ),
      ),
    ).then(() => undefined);
  }
  return preloadPromise;
}

/** True once every base character image is decoded and ready for canvas drawing. */
export function useBaseImagesReady(): boolean {
  const [ready, setReady] = useState(() => BASE_URLS.every((url) => Boolean(getLoadedImage(url))));

  useEffect(() => {
    if (ready) return;
    let active = true;
    void preloadBaseImages().then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [ready]);

  return ready;
}
