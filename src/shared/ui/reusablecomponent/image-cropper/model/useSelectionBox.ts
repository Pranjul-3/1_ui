import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  CROPPER_INITIAL_SELECTION,
  CROPPER_MIN_SELECTION_PX,
  CROPPER_SELECTION_STEP,
} from "../ImageCropper.config";
import type {
  AspectRatio,
  Selection,
  SelectionHandle,
  Size,
} from "../ImageCropper.types";
import {
  defaultSelection,
  moveSelection,
  resizeSelection,
} from "../lib/cropGeometry";

const HANDLES: SelectionHandle[] = ["move", "nw", "ne", "sw", "se"];
const isHandle = (value: string | undefined): value is SelectionHandle =>
  HANDLES.some((h) => h === value);

/** Crop mode: a ratio-locked box over the whole image; drag inside to move, drag a corner to resize. */
export function useSelectionBox(
  natural: Size | null,
  ratio: AspectRatio,
  displayScale: number,
) {
  const [selection, setSelection] = useState<Selection | null>(null);
  const drag = useRef<{
    handle: SelectionHandle;
    startX: number;
    startY: number;
    start: Selection;
  } | null>(null);

  const reset = useCallback(() => {
    setSelection(
      natural
        ? defaultSelection(natural, ratio, CROPPER_INITIAL_SELECTION)
        : null,
    );
  }, [natural, ratio]);
  useEffect(reset, [reset]);

  const pointerHandlers = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      const handle = (e.target as HTMLElement).dataset.handle;
      if (!selection || !isHandle(handle)) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = {
        handle,
        startX: e.clientX,
        startY: e.clientY,
        start: selection,
      };
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d || !natural || displayScale <= 0) return;
      const dx = (e.clientX - d.startX) / displayScale;
      const dy = (e.clientY - d.startY) / displayScale;
      setSelection(
        d.handle === "move"
          ? moveSelection(d.start, dx, dy, natural, ratio)
          : resizeSelection(
              d.start,
              d.handle,
              dx,
              dy,
              natural,
              ratio,
              CROPPER_MIN_SELECTION_PX / displayScale,
            ),
      );
    },
    onPointerUp: () => {
      drag.current = null;
    },
    onPointerCancel: () => {
      drag.current = null;
    },
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!selection || !natural) return;
    const step = natural.width * CROPPER_SELECTION_STEP;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (!moves[e.key]) return;
    e.preventDefault();
    setSelection(moveSelection(selection, ...moves[e.key], natural, ratio));
  };

  return { selection, reset, pointerHandlers, handleKeyDown };
}
