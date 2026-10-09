import {
  CROPPER_BLUR_DARKEN,
  CROPPER_BLUR_PER_1000PX,
} from "../ImageCropper.config";
import type {
  AspectRatio,
  FitBackground,
  Offset,
  Selection,
  Size,
} from "../ImageCropper.types";
import {
  containScale,
  coverScale,
  drawRect,
  selectionHeight,
} from "./cropGeometry";

const naturalOf = (img: HTMLImageElement): Size => ({
  width: img.naturalWidth,
  height: img.naturalHeight,
});

function createCanvas(size: Size) {
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

/** Crop mode: the selected area scaled to the output size. */
export function renderSelection(
  img: HTMLImageElement,
  sel: Selection,
  ratio: AspectRatio,
  out: Size,
) {
  const { canvas, ctx } = createCanvas(out);
  if (!ctx) return null;
  ctx.drawImage(
    img,
    sel.x,
    sel.y,
    sel.width,
    selectionHeight(sel, ratio),
    0,
    0,
    out.width,
    out.height,
  );
  return canvas;
}

/** Paints the fit background: a flat colour, or the image covering the frame, blurred and darkened. */
function paintBackground(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  out: Size,
  kind: FitBackground,
  color: string,
) {
  if (kind === "color") {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, out.width, out.height);
    return;
  }
  const scale = coverScale(naturalOf(img), out);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  ctx.filter = `blur(${Math.round((out.width / 1000) * CROPPER_BLUR_PER_1000PX)}px)`;
  ctx.drawImage(img, (out.width - w) / 2, (out.height - h) / 2, w, h);
  ctx.filter = "none";
  ctx.fillStyle = `rgba(0, 0, 0, ${CROPPER_BLUR_DARKEN})`;
  ctx.fillRect(0, 0, out.width, out.height);
}

/** Fit mode: the whole image, centred, over the chosen background. */
export function renderFit(
  img: HTMLImageElement,
  out: Size,
  kind: FitBackground,
  color: string,
) {
  const { canvas, ctx } = createCanvas(out);
  if (!ctx) return null;
  paintBackground(ctx, img, out, kind, color);
  const scale = containScale(naturalOf(img), out);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  ctx.drawImage(img, (out.width - w) / 2, (out.height - h) / 2, w, h);
  return canvas;
}

/** Drag mode: the image where the user placed it; gaps get the colour. */
export function renderPlaced(
  img: HTMLImageElement,
  frame: Size,
  zoom: number,
  offset: Offset,
  out: Size,
  color: string,
) {
  const { canvas, ctx } = createCanvas(out);
  if (!ctx) return null;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, out.width, out.height);
  const r = drawRect(naturalOf(img), frame, zoom, offset, out);
  ctx.drawImage(img, r.x, r.y, r.width, r.height);
  return canvas;
}
