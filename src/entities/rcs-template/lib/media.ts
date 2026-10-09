import { RCS_VALIDATION_TEXT } from "@/shared/config/constants";
import {
  ASPECT_RATIO_TOLERANCE,
  RCS_PDF_FORMAT,
  ratioValue,
  type Ratio,
} from "../config/mediaRules";

export type MediaKind = "image" | "video" | "pdf" | "audio" | "other";

export const mediaKindOf = (file: File): MediaKind =>
  file.type.startsWith("image/")
    ? "image"
    : file.type.startsWith("video/")
      ? "video"
      : file.type === RCS_PDF_FORMAT
        ? "pdf"
        : file.type.startsWith("audio/")
          ? "audio"
          : "other";

/** Kind from a stored URL / file name (edit mode, where only the URL is known). */
export function mediaKindOfName(name: string): MediaKind {
  const s = name.toLowerCase();
  if (/\.(mp4|mpeg|mov|avi|webm)(\?|$)|video/.test(s)) return "video";
  if (/\.pdf(\?|$)/.test(s)) return "pdf";
  if (/\.(mp3|wav|ogg)(\?|$)/.test(s)) return "audio";
  return "image";
}

const MB = 1024 * 1024;
export const formatMb = (bytes: number) => `${(bytes / MB).toFixed(2)}MB`;
export const formatMbRounded = (bytes: number) => `${Math.round(bytes / MB)}MB`;

export function readImageSize(
  file: File,
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve(null);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

/** True when the image's ratio differs from the required one (warcs: needsCropping). */
export async function needsCrop(file: File, ratio: Ratio): Promise<boolean> {
  if (file.type === "image/gif") return false; // animated GIFs are never cropped
  const size = await readImageSize(file);
  if (!size) return false;
  return (
    Math.abs(size.width / size.height - ratioValue(ratio)) >
    ASPECT_RATIO_TOLERANCE
  );
}

/** Thumbnail from the first second of a video, centre-cropped to `ratio` (warcs generateVideoThumbnail). */
export function generateVideoThumbnail(
  video: File,
  ratio: Ratio,
  outputWidth = 720,
): Promise<File | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(video);
    const el = document.createElement("video");
    el.muted = true;
    el.playsInline = true;
    el.preload = "metadata";
    const done = (file: File | null) => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    el.onerror = () => done(null);
    el.onloadeddata = () => {
      el.currentTime = Math.min(1, (el.duration || 1) / 2);
    };
    el.onseeked = () => {
      const target = ratioValue(ratio);
      const sourceRatio = el.videoWidth / el.videoHeight;
      const sw = sourceRatio > target ? el.videoHeight * target : el.videoWidth;
      const sh = sourceRatio > target ? el.videoHeight : el.videoWidth / target;
      const canvas = document.createElement("canvas");
      canvas.width = outputWidth;
      canvas.height = Math.round(outputWidth / target);
      const ctx = canvas.getContext("2d");
      if (!ctx) return done(null);
      ctx.drawImage(
        el,
        (el.videoWidth - sw) / 2,
        (el.videoHeight - sh) / 2,
        sw,
        sh,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      canvas.toBlob(
        (blob) =>
          done(
            blob
              ? new File(
                  [blob],
                  `${video.name.replace(/\.[^/.]+$/, "")}_thumbnail.jpg`,
                  { type: "image/jpeg" },
                )
              : null,
          ),
        "image/jpeg",
        0.85,
      );
    };
    el.src = url;
  });
}

const VARIABLE = /\[[^[\]]+\]/;

/** "Upload from URL": a plain http(s) URL. Returns an error message or null. */
export function validateMediaUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return RCS_VALIDATION_TEXT.mediaUrlRequired;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? null
      : RCS_VALIDATION_TEXT.mediaUrlInvalid;
  } catch {
    return RCS_VALIDATION_TEXT.mediaUrlInvalid;
  }
}

/** "Variable Media URL" (warcs rules): no scheme (https:// is added), at least one [variable], variables only after the domain. */
export function validateVariableMediaUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return RCS_VALIDATION_TEXT.mediaUrlRequired;
  if (/^https?\s*[:/]+/i.test(value))
    return RCS_VALIDATION_TEXT.variableUrlNoScheme;
  if (!VARIABLE.test(value))
    return RCS_VALIDATION_TEXT.variableUrlNeedsVariable;
  const firstSlash = value.indexOf("/");
  const firstVariable = value.indexOf("[");
  if (firstSlash === -1 || firstVariable <= firstSlash)
    return RCS_VALIDATION_TEXT.variableUrlVariableInDomain;
  try {
    new URL(`https://${value.replace(/\[.*?\]/g, "placeholder")}`);
    return null;
  } catch {
    return RCS_VALIDATION_TEXT.mediaUrlInvalid;
  }
}

export const toVariableMediaUrl = (raw: string) => `https://${raw.trim()}`;

/** Downloads a remote file so it can go through the normal checks (ratio, size). Null when the server blocks it (CORS) or fails. */
export async function fetchAsFile(url: string): Promise<File | null> {
  try {
    const response = await fetch(url, { mode: "cors" });
    if (!response.ok) return null;
    const blob = await response.blob();
    const name =
      decodeURIComponent(new URL(url).pathname.split("/").pop() || "") ||
      "media";
    return new File([blob], name, {
      type: blob.type,
      lastModified: Date.now(),
    });
  } catch {
    return null;
  }
}
