/** Use whole numbers, e.g. `{ width: 3, height: 1 }`, to get pixel-exact output. */
export interface AspectRatio {
  width: number;
  height: number;
}

export type CropOutputType = "image/jpeg" | "image/png" | "image/webp";

/**
 * - `crop`: pick a ratio-locked area of the image (move / resize the box).
 * - `fit`: the whole image fits inside the frame; the empty space is filled with a colour or a blurred copy.
 * - `drag`: pan and zoom the image freely inside the frame; gaps are filled with the colour.
 */
export type CropMode = "crop" | "fit" | "drag";
export type FitBackground = "color" | "blur";

export interface CropOutputOptions {
  /** Exact output width; it is snapped to a multiple of the ratio so the height is a whole number. */
  width?: number;
  type?: CropOutputType;
  /** 0–1, for jpeg/webp. */
  quality?: number;
  /** Lowers jpeg/webp quality until the file fits (if possible). */
  maxSizeBytes?: number;
}

/** One fact shown above the image, e.g. `{ label: "Media ratio", value: "3:1" }`. */
export interface CropperDetail {
  label: string;
  value: string;
}

export interface ImageCropperProps {
  file: File;
  aspectRatio: AspectRatio;
  /** Modes offered, in order; the first one is selected. Defaults to all three. */
  modes?: CropMode[];
  /** Default colour for the fit / drag background. */
  backgroundColor?: string;
  maxZoom?: number;
  output?: CropOutputOptions;
  /** Requirements shown to the user (ratio, recommended size, limits…). */
  details?: CropperDetail[];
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

/** Crop box in source-image pixels; its height always follows the ratio. */
export interface Selection {
  x: number;
  y: number;
  width: number;
}

export type SelectionHandle = "move" | "nw" | "ne" | "sw" | "se";
