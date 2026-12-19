const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_INPUT_BYTES = 8 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 2 * 1024 * 1024;

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read that image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not open that image file.'));
    image.src = url;
  });
}

function approximateBytes(dataUrl: string): number {
  const base64 = dataUrl.split(',')[1] ?? '';
  return Math.floor((base64.length * 3) / 4);
}

/**
 * Prepares a logo for upload: validates type and size, center-crops to a
 * square and resizes to 512px. GIFs are passed through if they fit.
 */
export async function prepareLogo(file: File | Blob): Promise<string> {
  if (!ACCEPTED.includes(file.type)) {
    throw new Error('Use a PNG, JPG, WEBP or GIF image.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('Image must be 8 MB or smaller.');
  }

  const original = await readAsDataUrl(file);
  if (file.type === 'image/gif') {
    if (approximateBytes(original) > MAX_OUTPUT_BYTES) {
      throw new Error('GIF must be 2 MB or smaller.');
    }
    return original;
  }

  const image = await loadImage(original);
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser cannot resize this image.');

  const edge = Math.min(image.naturalWidth, image.naturalHeight);
  const sx = (image.naturalWidth - edge) / 2;
  const sy = (image.naturalHeight - edge) / 2;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, sx, sy, edge, edge, 0, 0, size, size);

  let dataUrl = canvas.toDataURL('image/webp', 0.9);
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL('image/png');
  }
  if (approximateBytes(dataUrl) > MAX_OUTPUT_BYTES) {
    dataUrl = canvas.toDataURL('image/webp', 0.72);
  }
  if (approximateBytes(dataUrl) > MAX_OUTPUT_BYTES) {
    throw new Error('Image is too large after resizing. Use a smaller file.');
  }
  return dataUrl;
}
