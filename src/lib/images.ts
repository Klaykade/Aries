const MAX_CACHED_IMAGES = 40;
const imageCache = new Map<string, HTMLImageElement>();
const pendingLoads = new Map<string, Promise<HTMLImageElement>>();

export function cacheImage(src: string, image: HTMLImageElement): void {
  imageCache.delete(src);
  imageCache.set(src, image);
  while (imageCache.size > MAX_CACHED_IMAGES) {
    const oldest = imageCache.keys().next().value;
    if (oldest === undefined) break;
    imageCache.delete(oldest);
  }
}

export function getLoadedImage(src: string | null | undefined): HTMLImageElement | null {
  if (!src) return null;
  const cached = imageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) return cached;
  return null;
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  const cached = getLoadedImage(src);
  if (cached) return Promise.resolve(cached);
  const pending = pendingLoads.get(src);
  if (pending) return pending;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.onload = () => {
      pendingLoads.delete(src);
      cacheImage(src, image);
      resolve(image);
    };
    image.onerror = () => {
      pendingLoads.delete(src);
      reject(new Error('The image could not be loaded.'));
    };
    image.src = src;
  });
  pendingLoads.set(src, promise);
  return promise;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('The file could not be read.'));
    };
    reader.onerror = () => reject(new Error('The file could not be read.'));
    reader.readAsDataURL(file);
  });
}

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
const MAX_FILE_BYTES = 18 * 1024 * 1024;

export interface ProcessedImage {
  dataUrl: string;
  name: string;
}

/** Validates, downscales to a safe working size, and caches an uploaded image. */
export async function processImageFile(file: File, maxDimension = 1800): Promise<ProcessedImage> {
  const typeOk = ALLOWED_TYPES.has(file.type) || (file.type === '' && ALLOWED_EXTENSIONS.test(file.name));
  if (!typeOk) throw new Error('Use a JPG, PNG, or WebP image.');
  if (file.size > MAX_FILE_BYTES) throw new Error('That image is too large. Use a file under 18 MB.');

  const original = await readFileAsDataUrl(file);
  const image = await loadImageElement(original);
  const longest = Math.max(image.naturalWidth, image.naturalHeight);
  if (!longest) throw new Error('That image has no readable pixels.');

  if (longest <= maxDimension) {
    return { dataUrl: original, name: file.name };
  }

  const ratio = maxDimension / longest;
  const width = Math.round(image.naturalWidth * ratio);
  const height = Math.round(image.naturalHeight * ratio);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not prepare the image.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, width, height);

  const keepPng = file.type === 'image/png' || file.type === 'image/webp';
  const dataUrl = keepPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.92);
  await loadImageElement(dataUrl);
  return { dataUrl, name: file.name };
}
