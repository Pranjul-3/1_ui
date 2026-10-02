import type { AspectRatio, Offset, Rect, Size } from "../ImageCropper.types";

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** 1440:480 -> 3:1 (whole-number ratios only). */
export function reduceRatio({ width, height }: AspectRatio): AspectRatio {
  if (!Number.isInteger(width) || !Number.isInteger(height)) return { width, height };
  const d = gcd(width, height);
  return { width: width / d, height: height / d };
}

/** Frame height derived from its width and the ratio, so measured rounding never skews the ratio. */
export const frameSizeFor = (frameWidth: number, ratio: AspectRatio): Size => ({
  width: frameWidth,
  height: (frameWidth * ratio.height) / ratio.width,
});

/** Scale at which the image exactly covers the frame. Zoom is measured relative to this. */
export const coverScale = (image: Size, frame: Size) => Math.max(frame.width / image.width, frame.height / image.height);
export const containScale = (image: Size, frame: Size) => Math.min(frame.width / image.width, frame.height / image.height);

export function zoomBounds(image: Size, frame: Size, maintainAspectRatio: boolean, maxZoom: number) {
  const min = maintainAspectRatio ? 1 : containScale(image, frame) / coverScale(image, frame);
  return { min, max: Math.max(min, maxZoom) };
}

/**
 * Keeps the image in place:
 * - larger than the frame: its edges can't move inside the frame (no gaps)
 * - smaller than the frame: it can't leave the frame
 */
export function clampOffset(offset: Offset, zoom: number, image: Size, frame: Size): Offset {
  const scale = coverScale(image, frame) * zoom;
  const maxX = Math.abs(image.width * scale - frame.width) / 2 / frame.width;
  const maxY = Math.abs(image.height * scale - frame.height) / 2 / frame.height;
  return { x: clamp(offset.x, -maxX, maxX), y: clamp(offset.y, -maxY, maxY) };
}

/** Output size: an exact multiple of the (reduced) ratio. */
export function outputSize(ratio: AspectRatio, image: Size, frame: Size, zoom: number, requestedWidth: number | undefined, maxWidth: number): Size {
  const r = reduceRatio(ratio);
  const visibleSourceWidth = frame.width / (coverScale(image, frame) * zoom);
  const target = requestedWidth ?? Math.min(Math.round(visibleSourceWidth), maxWidth);
  const multiple = Math.max(1, Math.floor(target / r.width));
  return { width: Math.round(r.width * multiple), height: Math.round(r.height * multiple) };
}

/** Where to draw the full image on the output canvas. */
export function drawRect(image: Size, frame: Size, zoom: number, offset: Offset, output: Size): Rect {
  const k = output.width / frame.width;
  const scale = coverScale(image, frame) * zoom * k;
  const width = image.width * scale;
  const height = image.height * scale;
  return {
    x: output.width / 2 + offset.x * frame.width * k - width / 2,
    y: output.height / 2 + offset.y * frame.height * k - height / 2,
    width,
    height,
  };
}
