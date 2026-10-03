import type { CropMode } from "./ImageCropper.types";

export const CROPPER_DEFAULT_MAX_ZOOM = 4;
export const CROPPER_ZOOM_STEP = 0.1;
/** Keyboard arrow pan step, as a fraction of the frame. */
export const CROPPER_PAN_STEP = 0.02;
/** Cap for the default output width when no explicit width is requested. */
export const CROPPER_MAX_OUTPUT_WIDTH = 2048;
export const CROPPER_DEFAULT_BACKGROUND = "#000000";
export const CROPPER_DEFAULT_QUALITY = 0.92;
export const CROPPER_MIN_QUALITY = 0.4;
export const CROPPER_ALL_MODES: CropMode[] = ["crop", "fit", "drag"];
/** Tallest the working area may get (px); wide ratios simply use less. */
export const CROPPER_STAGE_MAX_HEIGHT = 360;
/** Initial crop box size, as a share of the largest box that fits. */
export const CROPPER_INITIAL_SELECTION = 0.9;
/** Smallest crop box side on screen (px). */
export const CROPPER_MIN_SELECTION_PX = 40;
/** Keyboard move step for the crop box, as a fraction of the image width. */
export const CROPPER_SELECTION_STEP = 0.01;
/** Blur radius (output px per 1000 px width) and darkening for the "blur" fit background. */
export const CROPPER_BLUR_PER_1000PX = 24;
export const CROPPER_BLUR_DARKEN = 0.35;
