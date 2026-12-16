import { useEffect, useState } from 'react';
import { getLoadedImage, loadImageElement } from '../lib/images';

/** Keeps an HTMLImageElement in sync for canvas drawing. Uses the shared image cache. */
export function useLoadedImage(src: string | null | undefined): HTMLImageElement | null {
  const [image, setImage] = useState<HTMLImageElement | null>(() => getLoadedImage(src));

  useEffect(() => {
    let active = true;
    const cached = getLoadedImage(src);
    if (cached) {
      setImage(cached);
      return;
    }
    setImage(null);
    if (!src) return;
    loadImageElement(src)
      .then((loaded) => {
        if (active) setImage(loaded);
      })
      .catch(() => {
        if (active) setImage(null);
      });
    return () => {
      active = false;
    };
  }, [src]);

  return image;
}
