import { CROPPER_MIN_QUALITY } from "../ImageCropper.config";
import type { CropOutputType } from "../ImageCropper.types";

const EXTENSION: Record<CropOutputType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const isLossy = (type: CropOutputType) => type !== "image/png";

const toBlob = (
  canvas: HTMLCanvasElement,
  type: CropOutputType,
  quality?: number,
) =>
  new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, isLossy(type) ? quality : undefined),
  );

/** Exports the canvas; for jpeg/webp with `maxSizeBytes`, finds the highest quality that fits. */
export async function canvasToFile(
  canvas: HTMLCanvasElement,
  baseName: string,
  type: CropOutputType,
  quality: number,
  maxSizeBytes?: number,
): Promise<File | null> {
  let blob = await toBlob(canvas, type, quality);

  if (
    blob &&
    maxSizeBytes !== undefined &&
    isLossy(type) &&
    blob.size > maxSizeBytes
  ) {
    let low = CROPPER_MIN_QUALITY;
    let high = quality;
    let best: Blob | null = null;
    for (let i = 0; i < 7; i++) {
      const mid = (low + high) / 2;
      const attempt = await toBlob(canvas, type, mid);
      if (!attempt) break;
      if (attempt.size <= maxSizeBytes) {
        best = attempt;
        low = mid;
      } else {
        high = mid;
      }
    }
    blob = best ?? (await toBlob(canvas, type, CROPPER_MIN_QUALITY));
  }

  if (!blob) return null;
  const name = `${baseName.replace(/\.[^/.]+$/, "")}.${EXTENSION[type]}`;
  return new File([blob], name, { type, lastModified: Date.now() });
}
