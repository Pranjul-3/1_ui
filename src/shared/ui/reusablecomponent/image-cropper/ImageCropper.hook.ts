import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { CROPPER_TEXT } from "@/shared/config/constants";
import {
  CROPPER_DEFAULT_BACKGROUND,
  CROPPER_DEFAULT_MAX_ZOOM,
  CROPPER_DEFAULT_QUALITY,
  CROPPER_MAX_OUTPUT_WIDTH,
  CROPPER_PAN_STEP,
  CROPPER_ZOOM_STEP,
} from "./ImageCropper.config";
import type { ImageCropperProps, Offset, Size } from "./ImageCropper.types";
import { clampOffset, drawRect, frameSizeFor, outputSize, reduceRatio, zoomBounds } from "./lib/cropGeometry";
import { canvasToFile } from "./lib/exportCanvas";

const CENTER: Offset = { x: 0, y: 0 };

export function useImageCropper({
  file,
  aspectRatio,
  maintainAspectRatio = true,
  backgroundColor = CROPPER_DEFAULT_BACKGROUND,
  maxZoom = CROPPER_DEFAULT_MAX_ZOOM,
  output,
  onCrop,
}: ImageCropperProps) {
  const ratio = useMemo(() => reduceRatio(aspectRatio), [aspectRatio]);
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  /* ---------- image + frame sizes ---------- */
  const imageUrl = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(imageUrl), [imageUrl]);

  const [natural, setNatural] = useState<Size | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [frameWidth, setFrameWidth] = useState(0);

  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    setFrameWidth(el.clientWidth);
    const observer = new ResizeObserver(() => setFrameWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const frame = useMemo(() => frameSizeFor(frameWidth, ratio), [frameWidth, ratio]);
  const ready = natural !== null && frameWidth > 0;

  /* ---------- zoom + pan (always clamped) ---------- */
  const [rawZoom, setRawZoom] = useState(1);
  const [rawOffset, setRawOffset] = useState<Offset>(CENTER);

  const bounds = useMemo(
    () => (ready ? zoomBounds(natural, frame, maintainAspectRatio, maxZoom) : { min: 1, max: maxZoom }),
    [ready, natural, frame, maintainAspectRatio, maxZoom],
  );
  const zoom = Math.min(Math.max(rawZoom, bounds.min), bounds.max);
  const offset = ready ? clampOffset(rawOffset, zoom, natural, frame) : CENTER;

  const reset = useCallback(() => {
    setRawZoom(1);
    setRawOffset(CENTER);
  }, []);

  // New image or ratio: start centred again.
  useEffect(() => {
    setNatural(null);
    setLoadError(false);
    reset();
  }, [imageUrl, reset]);
  useEffect(reset, [ratio.width, ratio.height, reset]);

  const setZoom = (next: number) => setRawZoom(Math.min(Math.max(next, bounds.min), bounds.max));
  const panBy = (dx: number, dy: number) =>
    setRawOffset((prev) => (ready ? clampOffset({ x: prev.x + dx, y: prev.y + dy }, zoom, natural, frame) : prev));

  /* ---------- pointer: drag with one finger/mouse, pinch with two ---------- */
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchStart = useRef<{ distance: number; zoom: number } | null>(null);

  const pinchDistance = () => {
    const [a, b] = [...pointers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  const pointerHandlers = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.current.size === 2) pinchStart.current = { distance: pinchDistance(), zoom };
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const last = pointers.current.get(e.pointerId);
      if (!last || !ready) return;
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.current.size === 2 && pinchStart.current) {
        setZoom((pinchStart.current.zoom * pinchDistance()) / pinchStart.current.distance);
      } else if (pointers.current.size === 1) {
        panBy((e.clientX - last.x) / frame.width, (e.clientY - last.y) / frame.height);
      }
    },
    onPointerUp: (e: PointerEvent<HTMLDivElement>) => {
      pointers.current.delete(e.pointerId);
      if (pointers.current.size < 2) pinchStart.current = null;
    },
  };
  const endPointer = pointerHandlers.onPointerUp;

  // Wheel needs a non-passive listener to stop the page from scrolling.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setRawZoom((z) => Math.min(Math.max(z * (e.deltaY < 0 ? 1.08 : 1 / 1.08), bounds.min), bounds.max));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [bounds.min, bounds.max]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-CROPPER_PAN_STEP, 0],
      ArrowRight: [CROPPER_PAN_STEP, 0],
      ArrowUp: [0, -CROPPER_PAN_STEP],
      ArrowDown: [0, CROPPER_PAN_STEP],
    };
    if (moves[e.key]) {
      e.preventDefault();
      panBy(...moves[e.key]);
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      setZoom(zoom + CROPPER_ZOOM_STEP);
    } else if (e.key === "-") {
      e.preventDefault();
      setZoom(zoom - CROPPER_ZOOM_STEP);
    }
  };

  /* ---------- preview placement (same maths as the export) ---------- */
  const previewRect = ready ? drawRect(natural, frame, zoom, offset, frame) : null;
  const outSize = ready ? outputSize(ratio, natural, frame, zoom, output?.width, CROPPER_MAX_OUTPUT_WIDTH) : null;

  /* ---------- export ---------- */
  const [isProcessing, setProcessing] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const crop = async () => {
    const img = imageRef.current;
    if (!ready || !img || !outSize || isProcessing) return;
    setProcessing(true);
    setExportError(null);
    try {
      const type = output?.type ?? "image/jpeg";
      const canvas = document.createElement("canvas");
      canvas.width = outSize.width;
      canvas.height = outSize.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error(CROPPER_TEXT.exportError);
      // JPEG has no transparency, so always paint a background; PNG/WebP keep it only when gaps are allowed.
      if (type === "image/jpeg" || maintainAspectRatio) {
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.imageSmoothingQuality = "high";
      const r = drawRect(natural, frame, zoom, offset, outSize);
      ctx.drawImage(img, r.x, r.y, r.width, r.height);
      const result = await canvasToFile(canvas, file.name, type, output?.quality ?? CROPPER_DEFAULT_QUALITY, output?.maxSizeBytes);
      if (!result) throw new Error(CROPPER_TEXT.exportError);
      onCrop(result);
    } catch {
      setExportError(CROPPER_TEXT.exportError);
    } finally {
      setProcessing(false);
    }
  };

  return {
    frameRef,
    imageRef,
    imageUrl,
    ratio,
    ready,
    loadError,
    previewRect,
    outSize,
    zoom,
    bounds,
    isProcessing,
    exportError,
    canReset: zoom !== 1 || offset.x !== 0 || offset.y !== 0,
    handleImageLoad: () => {
      const img = imageRef.current;
      if (img) setNatural({ width: img.naturalWidth, height: img.naturalHeight });
    },
    handleImageError: () => setLoadError(true),
    pointerHandlers: { ...pointerHandlers, onPointerCancel: endPointer },
    handleKeyDown,
    setZoom,
    zoomIn: () => setZoom(zoom + CROPPER_ZOOM_STEP),
    zoomOut: () => setZoom(zoom - CROPPER_ZOOM_STEP),
    reset,
    crop,
  };
}
