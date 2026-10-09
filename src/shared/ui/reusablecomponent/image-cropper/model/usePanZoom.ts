import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { CROPPER_PAN_STEP, CROPPER_ZOOM_STEP } from "../ImageCropper.config";
import type { Offset, Size } from "../ImageCropper.types";
import { clampOffset, zoomBounds } from "../lib/cropGeometry";

const CENTER: Offset = { x: 0, y: 0 };
const WHEEL_FACTOR = 1.08;

/** Drag mode: pan with one pointer, pinch / wheel / slider to zoom. The image may be smaller than the frame. */
export function usePanZoom(
  frameRef: RefObject<HTMLDivElement | null>,
  natural: Size | null,
  frame: Size,
  maxZoom: number,
  active: boolean,
) {
  const ready = natural !== null && frame.width > 0;
  const [rawZoom, setRawZoom] = useState(1);
  const [rawOffset, setRawOffset] = useState<Offset>(CENTER);

  const bounds = useMemo(
    () =>
      ready
        ? zoomBounds(natural, frame, false, maxZoom)
        : { min: 1, max: maxZoom },
    [ready, natural, frame, maxZoom],
  );
  const zoom = Math.min(Math.max(rawZoom, bounds.min), bounds.max);
  const offset = ready ? clampOffset(rawOffset, zoom, natural, frame) : CENTER;

  const reset = useCallback(() => {
    setRawZoom(1);
    setRawOffset(CENTER);
  }, []);
  useEffect(reset, [natural, reset]);

  const setZoom = (next: number) =>
    setRawZoom(Math.min(Math.max(next, bounds.min), bounds.max));
  const panBy = (dx: number, dy: number) =>
    setRawOffset((prev) =>
      ready
        ? clampOffset({ x: prev.x + dx, y: prev.y + dy }, zoom, natural, frame)
        : prev,
    );

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchStart = useRef<{ distance: number; zoom: number } | null>(null);
  const pinchDistance = () => {
    const [a, b] = [...pointers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const end = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;
  };

  const pointerHandlers = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.current.size === 2)
        pinchStart.current = { distance: pinchDistance(), zoom };
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const last = pointers.current.get(e.pointerId);
      if (!last || !ready) return;
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.current.size === 2 && pinchStart.current) {
        setZoom(
          (pinchStart.current.zoom * pinchDistance()) /
            pinchStart.current.distance,
        );
      } else if (pointers.current.size === 1) {
        panBy(
          (e.clientX - last.x) / frame.width,
          (e.clientY - last.y) / frame.height,
        );
      }
    },
    onPointerUp: end,
    onPointerCancel: end,
  };

  // Wheel needs a non-passive listener to stop the page from scrolling.
  useEffect(() => {
    const el = frameRef.current;
    if (!el || !active) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setRawZoom((z) =>
        Math.min(
          Math.max(
            z * (e.deltaY < 0 ? WHEEL_FACTOR : 1 / WHEEL_FACTOR),
            bounds.min,
          ),
          bounds.max,
        ),
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [frameRef, active, bounds.min, bounds.max]);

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

  return {
    zoom,
    offset,
    bounds,
    setZoom,
    zoomIn: () => setZoom(zoom + CROPPER_ZOOM_STEP),
    zoomOut: () => setZoom(zoom - CROPPER_ZOOM_STEP),
    reset,
    canReset: zoom !== 1 || offset.x !== 0 || offset.y !== 0,
    pointerHandlers,
    handleKeyDown,
  };
}
