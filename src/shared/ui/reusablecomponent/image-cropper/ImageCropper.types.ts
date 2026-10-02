/** Use whole numbers, e.g. `{ width: 3, height: 1 }`, to get pixel-exact output. */
export interface AspectRatio {
  width: number;
  height: number;
}

export type CropOutputType = "image/jpeg" | "image/png" | "image/webp";

export interface CropOutputOptions {
  /** Exact output width; it is snapped to a multiple of the ratio so the height is a whole number. */
  width?: number;
  type?: CropOutputType;
  /** 0–1, for jpeg/webp. */
  quality?: number;
  /** Lowers jpeg/webp quality until the file fits (if possible). */
  maxSizeBytes?: number;
}

export interface ImageCropperProps {
  file: File;
  aspectRatio: AspectRatio;
  /**
   * `true` (default): the image always fully covers the frame, so the output never has empty gaps.
   * `false`: the image can be zoomed out smaller than the frame; gaps are filled with `backgroundColor`.
   */
  maintainAspectRatio?: boolean;
  backgroundColor?: string;
  maxZoom?: number;
  output?: CropOutputOptions;
  onCrop: (file: File) => void;
  onCancel?: () => void;
  className?: string;
}

export interface Size {
  width: number;
  height: number;
}

/** Image centre offset from the frame centre, as a fraction of the frame size. */
export interface Offset {
  x: number;
  y: number;
}

export interface Rect extends Size {
  x: number;
  y: number;
}
