// Media rules — same numbers as warcs-ui config/mediaValidation.ts, ratios as whole numbers.
import type {
  RcsCardHeight,
  RcsCardOrientation,
  RcsCardWidth,
} from "@/shared/api/rcs-template";

export interface Ratio {
  width: number;
  height: number;
}

export interface MediaRule {
  ratio: Ratio;
  /** Output size the cropper produces. */
  optimal: { width: number; height: number };
  maxImageBytes: number;
  maxVideoBytes: number;
  thumbnailRatio: Ratio;
}

const KB = 1024;
const MB = KB * 1024;

export const RCS_IMAGE_FORMATS = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
];
export const RCS_VIDEO_FORMATS = [
  "video/mp4",
  "video/mpeg",
  "video/webm",
  "video/quicktime",
];
export const RCS_PDF_FORMAT = "application/pdf";
export const RCS_THUMBNAIL_FORMATS = ["image/jpeg", "image/jpg", "image/png"];
export const RCS_PDF_MAX_BYTES = 10 * MB;
export const RCS_THUMBNAIL_MAX_BYTES = 100 * KB;
/** Accepted file types for card media (image, video or PDF). */
export const RCS_CARD_ACCEPT = [
  ...RCS_IMAGE_FORMATS,
  ...RCS_VIDEO_FORMATS,
  RCS_PDF_FORMAT,
];

/** Two ratios match when they differ by less than this. */
export const ASPECT_RATIO_TOLERANCE = 0.001;

const STANDALONE_VERTICAL: Record<RcsCardHeight, MediaRule> = {
  SHORT_HEIGHT: {
    ratio: { width: 3, height: 1 },
    optimal: { width: 1440, height: 480 },
    maxImageBytes: 2 * MB,
    maxVideoBytes: 10 * MB,
    thumbnailRatio: { width: 3, height: 1 },
  },
  MEDIUM_HEIGHT: {
    ratio: { width: 2, height: 1 },
    optimal: { width: 1440, height: 720 },
    maxImageBytes: 2 * MB,
    maxVideoBytes: 10 * MB,
    thumbnailRatio: { width: 7, height: 3 },
  },
};

const STANDALONE_HORIZONTAL: MediaRule = {
  ratio: { width: 3, height: 4 },
  optimal: { width: 768, height: 1024 },
  maxImageBytes: 2 * MB,
  maxVideoBytes: 10 * MB,
  thumbnailRatio: { width: 25, height: 33 },
};

const CAROUSEL: Record<`${RcsCardWidth}:${RcsCardHeight}`, MediaRule> = {
  "SMALL_WIDTH:SHORT_HEIGHT": {
    ratio: { width: 5, height: 4 },
    optimal: { width: 960, height: 720 },
    maxImageBytes: 1 * MB,
    maxVideoBytes: 5 * MB,
    thumbnailRatio: { width: 5, height: 4 },
  },
  "SMALL_WIDTH:MEDIUM_HEIGHT": {
    ratio: { width: 4, height: 5 },
    optimal: { width: 576, height: 720 },
    maxImageBytes: 1 * MB,
    maxVideoBytes: 5 * MB,
    thumbnailRatio: { width: 4, height: 5 },
  },
  "MEDIUM_WIDTH:SHORT_HEIGHT": {
    ratio: { width: 2, height: 1 },
    optimal: { width: 1440, height: 720 },
    maxImageBytes: 1 * MB,
    maxVideoBytes: 5 * MB,
    thumbnailRatio: { width: 2, height: 1 },
  },
  "MEDIUM_WIDTH:MEDIUM_HEIGHT": {
    ratio: { width: 4, height: 3 },
    optimal: { width: 1440, height: 1080 },
    maxImageBytes: 1 * MB,
    maxVideoBytes: 5 * MB,
    thumbnailRatio: { width: 4, height: 3 },
  },
};

export const getStandaloneRule = (
  orientation: RcsCardOrientation,
  height: RcsCardHeight | undefined,
): MediaRule =>
  orientation === "HORIZONTAL"
    ? STANDALONE_HORIZONTAL
    : STANDALONE_VERTICAL[height ?? "SHORT_HEIGHT"];

export const getCarouselRule = (
  width: RcsCardWidth,
  height: RcsCardHeight,
): MediaRule => CAROUSEL[`${width}:${height}`];

export const ratioText = (r: Ratio) => `${r.width}:${r.height}`;
export const ratioValue = (r: Ratio) => r.width / r.height;
