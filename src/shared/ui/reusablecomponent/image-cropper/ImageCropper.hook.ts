import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CROPPER_TEXT } from "@/shared/config/constants";
import {
  CROPPER_ALL_MODES,
  CROPPER_DEFAULT_BACKGROUND,
  CROPPER_DEFAULT_MAX_ZOOM,
  CROPPER_DEFAULT_QUALITY,
  CROPPER_MAX_OUTPUT_WIDTH,
  CROPPER_STAGE_MAX_HEIGHT,
} from "./ImageCropper.config";
import type {
  CropMode,
  FitBackground,
  ImageCropperProps,
  Size,
} from "./ImageCropper.types";
import {
  drawRect,
  fitFrame,
  fitImage,
  outputSize,
  reduceRatio,
  snapToRatio,
} from "./lib/cropGeometry";
import { canvasToFile } from "./lib/exportCanvas";
import { renderFit, renderPlaced, renderSelection } from "./lib/render";
import { usePanZoom } from "./model/usePanZoom";
import { useSelectionBox } from "./model/useSelectionBox";

const NO_SIZE: Size = { width: 0, height: 0 };

export function useImageCropper({
  file,
  aspectRatio,
  modes = CROPPER_ALL_MODES,
  backgroundColor = CROPPER_DEFAULT_BACKGROUND,
  maxZoom = CROPPER_DEFAULT_MAX_ZOOM,
  output,
  onCrop,
}: ImageCropperProps) {
  const ratio = useMemo(() => reduceRatio(aspectRatio), [aspectRatio]);
  const [mode, setMode] = useState<CropMode>(modes[0] ?? "crop");
  const [fitBackground, setFitBackground] = useState<FitBackground>("color");
  const [color, setColor] = useState(backgroundColor);

  /* ---------- source image ---------- */
  // Created and revoked by the same effect: a memoised URL would be revoked by StrictMode's
  // dev double-mount cleanup while still in use ("This image could not be loaded").
  const [imageUrl, setImageUrl] = useState("");
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const sourceRef = useRef<HTMLImageElement>(null);
  const [natural, setNatural] = useState<Size | null>(null);
  const [loadError, setLoadError] = useState(false);
  useEffect(() => {
    setNatural(null);
    setLoadError(false);
  }, [imageUrl]);

  /* ---------- available width ---------- */
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(0);
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    setStageWidth(el.clientWidth);
    const observer = new ResizeObserver(() => setStageWidth(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const ready = natural !== null && stageWidth > 0;
  const frame = useMemo(
    () =>
      stageWidth > 0
        ? fitFrame(stageWidth, CROPPER_STAGE_MAX_HEIGHT, ratio)
        : NO_SIZE,
    [stageWidth, ratio],
  );
  const display = useMemo(
    () =>
      ready ? fitImage(stageWidth, CROPPER_STAGE_MAX_HEIGHT, natural) : NO_SIZE,
    [ready, stageWidth, natural],
  );

  /* ---------- modes ---------- */
  const frameRef = useRef<HTMLDivElement>(null);
  const panZoom = usePanZoom(
    frameRef,
    natural,
    frame,
    maxZoom,
    mode === "drag",
  );
  const box = useSelectionBox(
    natural,
    ratio,
    natural ? display.width / natural.width : 0,
  );

  const outSize = useMemo((): Size | null => {
    if (!ready) return null;
    const cap = (width: number) =>
      output?.width ?? Math.min(Math.round(width), CROPPER_MAX_OUTPUT_WIDTH);
    if (mode === "crop")
      return box.selection
        ? snapToRatio(ratio, cap(box.selection.width))
        : null;
    if (mode === "fit")
      return snapToRatio(
        ratio,
        cap(
          Math.max(
            natural.width,
            (natural.height * ratio.width) / ratio.height,
          ),
        ),
      );
    return outputSize(
      ratio,
      natural,
      frame,
      panZoom.zoom,
      output?.width,
      CROPPER_MAX_OUTPUT_WIDTH,
    );
  }, [
    ready,
    mode,
    box.selection,
    natural,
    ratio,
    frame,
    panZoom.zoom,
    output?.width,
  ]);

  /* ---------- export ---------- */
  const [isProcessing, setProcessing] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const crop = async () => {
    const img = sourceRef.current;
    if (!ready || !img || !outSize || isProcessing) return;
    setProcessing(true);
    setExportError(null);
    try {
      const canvas =
        mode === "crop"
          ? box.selection && renderSelection(img, box.selection, ratio, outSize)
          : mode === "fit"
            ? renderFit(img, outSize, fitBackground, color)
            : renderPlaced(
                img,
                frame,
                panZoom.zoom,
                panZoom.offset,
                outSize,
                color,
              );
      if (!canvas) throw new Error(CROPPER_TEXT.exportError);
      const type = output?.type ?? "image/jpeg";
      const result = await canvasToFile(
        canvas,
        file.name,
        type,
        output?.quality ?? CROPPER_DEFAULT_QUALITY,
        output?.maxSizeBytes,
      );
      if (!result) throw new Error(CROPPER_TEXT.exportError);
      onCrop(result);
    } catch {
      setExportError(CROPPER_TEXT.exportError);
    } finally {
      setProcessing(false);
    }
  };

  const resetMode = () => {
    if (mode === "crop") box.reset();
    else if (mode === "drag") panZoom.reset();
    else setColor(backgroundColor);
  };

  return {
    stageRef,
    frameRef,
    sourceRef,
    imageUrl,
    ratio,
    ready,
    loadError,
    modes,
    mode,
    setMode,
    fitBackground,
    setFitBackground,
    color,
    setColor,
    frame,
    display,
    selection: box.selection,
    selectionScale: natural ? display.width / natural.width : 0,
    box,
    panZoom,
    placedRect: ready
      ? drawRect(natural, frame, panZoom.zoom, panZoom.offset, frame)
      : null,
    outSize,
    isProcessing,
    exportError,
    resetMode,
    handleImageLoad: () => {
      const img = sourceRef.current;
      if (img)
        setNatural({ width: img.naturalWidth, height: img.naturalHeight });
    },
    handleImageError: () => setLoadError(true),
    crop,
  };
}
