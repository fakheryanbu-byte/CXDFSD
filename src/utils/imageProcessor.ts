import { EvidencePhoto } from '../types/activity';

const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.88;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('تعذر قراءة الصورة المحددة'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('تعذر تحميل بيانات الصورة'));
      }
    };
    reader.onerror = () => reject(new Error('حدث خطأ أثناء قراءة الملف'));
    reader.readAsDataURL(file);
  });
}

/**
 * Processes an image selected from the device gallery/studio:
 * - Respects EXIF orientation via browser decode
 * - Preserves exact aspect ratio (portrait or landscape)
 * - Compresses oversized camera photos cleanly for sharp, lightweight PDF export
 */
export async function processEvidenceImage(
  file: File,
  existingCaption = ''
): Promise<EvidencePhoto> {
  const rawUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawUrl);

  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;

  let targetWidth = naturalWidth;
  let targetHeight = naturalHeight;

  if (naturalWidth > MAX_DIMENSION || naturalHeight > MAX_DIMENSION) {
    const ratio = Math.min(MAX_DIMENSION / naturalWidth, MAX_DIMENSION / naturalHeight);
    targetWidth = Math.round(naturalWidth * ratio);
    targetHeight = Math.round(naturalHeight * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('تعذر معالجة الصورة');
  }

  // White background in case of transparent PNG
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  const isPortrait = targetHeight > targetWidth;

  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    dataUrl,
    width: targetWidth,
    height: targetHeight,
    isPortrait,
    fitMode: 'contain',
    caption: existingCaption,
  };
}

/**
 * Rotates an already-uploaded evidence photo 90 degrees clockwise
 * while updating its width/height/isPortrait metadata accurately.
 */
export async function rotateEvidencePhoto(photo: EvidencePhoto): Promise<EvidencePhoto> {
  const img = await loadImageElement(photo.dataUrl);
  const w = img.naturalWidth || photo.width;
  const h = img.naturalHeight || photo.height;

  const canvas = document.createElement('canvas');
  canvas.width = h;
  canvas.height = w;

  const ctx = canvas.getContext('2d');
  if (!ctx) return photo;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(img, -w / 2, -h / 2);

  const newDataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);

  return {
    ...photo,
    dataUrl: newDataUrl,
    width: h,
    height: w,
    isPortrait: w > h,
  };
}

/**
 * Processes an uploaded signature image cleanly with transparent-friendly PNG output.
 */
export async function processSignatureImage(file: File): Promise<string> {
  const rawUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawUrl);

  const maxW = 420;
  const maxH = 160;
  const ratio = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1);
  const w = Math.max(1, Math.round(img.naturalWidth * ratio));
  const h = Math.max(1, Math.round(img.naturalHeight * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawUrl;

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/png');
}
