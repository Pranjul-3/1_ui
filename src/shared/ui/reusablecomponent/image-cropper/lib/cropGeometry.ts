import type {
  AspectRatio,
  Offset,
  Rect,
  Selection,
  SelectionHandle,
  Size,
} from "../ImageCropper.types";

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** 1440:480 -> 3:1 (whole-number ratios only). */
export function reduceRatio({ width, height }: AspectRatio): AspectRatio {
  if (!Number.isInteger(width) || !Number.isInteger(height))
    return { width, height };
  const d = gcd(width, height);
  return { width: width / d, height: height / d };
}

/** Frame height derived from its width and the ratio, so measured rounding never skews the ratio. */
export const frameSizeFor = (frameWidth: number, ratio: AspectRatio): Size => ({
  width: frameWidth,
  height: (frameWidth * ratio.height) / ratio.width,
});

/** Scale at which the image exactly covers the frame. Zoom is measured relative to this. */
export const coverScale = (image: Size, frame: Size) =>
  Math.max(frame.width / image.width, frame.height / image.height);
export const containScale = (image: Size, frame: Size) =>
  Math.min(frame.width / image.width, frame.height / image.height);

export function zoomBounds(
  image: Size,
  frame: Size,
  maintainAspectRatio: boolean,
  maxZoom: number,
) {
  const min = maintainAspectRatio
    ? 1
    : containScale(image, frame) / coverScale(image, frame);
  return { min, max: Math.max(min, maxZoom) };
}

/**
 * Keeps the image in place:
 * - larger than the frame: its edges can't move inside the frame (no gaps)
 * - smaller than the frame: it can't leave the frame
 */
export function clampOffset(
  offset: Offset,
  zoom: number,
  image: Size,
  frame: Size,
): Offset {
  const scale = coverScale(image, frame) * zoom;
  const maxX = Math.abs(image.width * scale - frame.width) / 2 / frame.width;
  const maxY = Math.abs(image.height * scale - frame.height) / 2 / frame.height;
  return { x: clamp(offset.x, -maxX, maxX), y: clamp(offset.y, -maxY, maxY) };
}

/** Largest exact multiple of the (reduced) ratio not wider than `targetWidth`. */
export function snapToRatio(ratio: AspectRatio, targetWidth: number): Size {
  const r = reduceRatio(ratio);
  const multiple = Math.max(1, Math.floor(targetWidth / r.width));
  return {
    width: Math.round(r.width * multiple),
    height: Math.round(r.height * multiple),
  };
}

/** Output size for the pan/zoom frame: what is visible, at source resolution. */
export function outputSize(
  ratio: AspectRatio,
  image: Size,
  frame: Size,
  zoom: number,
  requestedWidth: number | undefined,
  maxWidth: number,
): Size {
  const visibleSourceWidth = frame.width / (coverScale(image, frame) * zoom);
  return snapToRatio(
    ratio,
    requestedWidth ?? Math.min(Math.round(visibleSourceWidth), maxWidth),
  );
}

/** Ratio-locked frame that fits the available width and the max height. */
export function fitFrame(
  availableWidth: number,
  maxHeight: number,
  ratio: AspectRatio,
): Size {
  const width = Math.min(
    availableWidth,
    (maxHeight * ratio.width) / ratio.height,
  );
  return frameSizeFor(width, ratio);
}

/** The whole image shown as large as it fits (crop mode). */
export function fitImage(
  availableWidth: number,
  maxHeight: number,
  image: Size,
): Size {
  const scale = Math.min(
    availableWidth / image.width,
    maxHeight / image.height,
  );
  return { width: image.width * scale, height: image.height * scale };
}

/* ---------- crop box (source-image pixels) ---------- */

const ratioOf = (ratio: AspectRatio) => ratio.width / ratio.height;
export const selectionHeight = (sel: Selection, ratio: AspectRatio) =>
  sel.width / ratioOf(ratio);

/** Centred box, `share` of the largest box that fits. */
export function defaultSelection(
  image: Size,
  ratio: AspectRatio,
  share: number,
): Selection {
  const r = ratioOf(ratio);
  const width = Math.min(image.width, image.height * r) * share;
  return {
    x: (image.width - width) / 2,
    y: (image.height - width / r) / 2,
    width,
  };
}

export function moveSelection(
  sel: Selection,
  dx: number,
  dy: number,
  image: Size,
  ratio: AspectRatio,
): Selection {
  const h = selectionHeight(sel, ratio);
  return {
    ...sel,
    x: clamp(sel.x + dx, 0, image.width - sel.width),
    y: clamp(sel.y + dy, 0, image.height - h),
  };
}

/** Resizes from a corner; the opposite corner stays put and the ratio is kept. */
export function resizeSelection(
  start: Selection,
  handle: Exclude<SelectionHandle, "move">,
  dx: number,
  dy: number,
  image: Size,
  ratio: AspectRatio,
  minWidth: number,
): Selection {
  const r = ratioOf(ratio);
  const sx = handle.includes("e") ? 1 : -1;
  const sy = handle.includes("s") ? 1 : -1;
  const startH = start.width / r;
  const ax = sx > 0 ? start.x : start.x + start.width;
  const ay = sy > 0 ? start.y : start.y + startH;
  // Follow whichever direction moved more, so diagonal drags feel natural.
  const dw = Math.abs(dx) >= Math.abs(dy * r) ? sx * dx : sy * dy * r;
  const maxWidth = Math.min(
    sx > 0 ? image.width - ax : ax,
    (sy > 0 ? image.height - ay : ay) * r,
  );
  const width = clamp(start.width + dw, Math.min(minWidth, maxWidth), maxWidth);
  return {
    x: sx > 0 ? ax : ax - width,
    y: sy > 0 ? ay : ay - width / r,
    width,
  };
}

/** Where to draw the full image on the output canvas. */
export function drawRect(
  image: Size,
  frame: Size,
  zoom: number,
  offset: Offset,
  output: Size,
): Rect {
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
