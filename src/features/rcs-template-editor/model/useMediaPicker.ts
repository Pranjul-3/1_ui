import { useCallback, useState, type Dispatch } from "react";
import { RCS_VALIDATION_TEXT as V } from "@/shared/config/constants";
import type { RcsRichTemplateData } from "@/shared/api/rcs-template";
import {
  RCS_CARD_ACCEPT,
  RCS_PDF_MAX_BYTES,
  RCS_THUMBNAIL_FORMATS,
  RCS_THUMBNAIL_MAX_BYTES,
  formatMb,
  formatMbRounded,
  fetchAsFile,
  generateVideoThumbnail,
  mediaKindOf,
  needsCrop,
  type MediaRule,
  type Ratio,
} from "@/entities/rcs-template";
import { cardRule, slotKey, type MediaSlot } from "../lib/templateData";
import type { EditorAction } from "./editorReducer";

export interface CropRequest {
  slot: MediaSlot;
  file: File;
  ratio: Ratio;
  outputWidth?: number;
  maxBytes: number;
  /** Rules of the card layout, shown inside the cropper. */
  rule: MediaRule;
}

const KB = 1024;

/**
 * Upload pipeline per slot (same rules as warcs):
 * format + size check → crop when the image ratio is off → auto thumbnail for videos.
 */
export function useMediaPicker(data: RcsRichTemplateData, dispatch: Dispatch<EditorAction>) {
  const [crop, setCrop] = useState<CropRequest | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busySlot, setBusySlot] = useState<string | null>(null);

  const setError = (slot: MediaSlot, message: string | null) =>
    setErrors((prev) => {
      const next = { ...prev };
      if (message) next[slotKey(slot)] = message;
      else delete next[slotKey(slot)];
      return next;
    });

  const commit = useCallback(
    async (slot: MediaSlot, file: File) => {
      dispatch({ type: "setSlotFile", slot, file });
      if (slot.kind !== "cardMedia") return;
      const thumbnailSlot: MediaSlot = { kind: "cardThumbnail", card: slot.card };
      const kind = mediaKindOf(file);
      if (kind !== "video") {
        dispatch({ type: "clearSlot", slot: thumbnailSlot });
        return;
      }
      const rule = cardRule(data);
      if (!rule) return;
      setBusySlot(slotKey(thumbnailSlot));
      const thumbnail = await generateVideoThumbnail(file, rule.thumbnailRatio);
      setBusySlot(null);
      if (thumbnail) dispatch({ type: "setSlotFile", slot: thumbnailSlot, file: thumbnail });
    },
    [data, dispatch],
  );

  const pick = async (slot: MediaSlot, file: File) => {
    setError(slot, null);
    const kind = mediaKindOf(file);
    const kindLabel = kind === "image" || kind === "video" || kind === "pdf" || kind === "audio" ? V.mediaKinds[kind] : file.type;
    const rule = cardRule(data);
    if (!rule) return;

    if (slot.kind === "cardThumbnail") {
      if (!RCS_THUMBNAIL_FORMATS.includes(file.type)) return setError(slot, V.thumbnailImageOnly);
      if (file.size > RCS_THUMBNAIL_MAX_BYTES) {
        return setError(slot, V.thumbnailTooLarge(Math.round(file.size / KB), Math.round(RCS_THUMBNAIL_MAX_BYTES / KB)));
      }
      if (await needsCrop(file, rule.thumbnailRatio)) {
        return setCrop({ slot, file, ratio: rule.thumbnailRatio, maxBytes: RCS_THUMBNAIL_MAX_BYTES, rule });
      }
      return commit(slot, file);
    }

    // Card media: image, video or PDF.
    if (!RCS_CARD_ACCEPT.includes(file.type)) return setError(slot, V.formatNotAllowed(file.name));
    const max = kind === "video" ? rule.maxVideoBytes : kind === "pdf" ? RCS_PDF_MAX_BYTES : rule.maxImageBytes;
    if (file.size > max) return setError(slot, V.mediaTooLarge(kindLabel, formatMb(file.size), formatMbRounded(max), file.name));
    if (kind === "image" && (await needsCrop(file, rule.ratio))) {
      return setCrop({ slot, file, ratio: rule.ratio, outputWidth: rule.optimal.width, maxBytes: rule.maxImageBytes, rule });
    }
    return commit(slot, file);
  };

  return {
    pick,
    crop,
    errors,
    busySlot,
    clear: (slot: MediaSlot) => {
      setError(slot, null);
      dispatch({ type: "clearSlot", slot });
      if (slot.kind === "cardMedia") dispatch({ type: "clearSlot", slot: { kind: "cardThumbnail", card: slot.card } });
    },
    completeCrop: (file: File) => {
      if (crop) void commit(crop.slot, file);
      setCrop(null);
    },
    cancelCrop: () => setCrop(null),
    /** "Upload from URL": downloaded and checked like an upload when possible (as warcs); otherwise the URL is used as-is. */
    pickUrl: async (slot: MediaSlot, url: string) => {
      setError(slot, null);
      setBusySlot(slotKey(slot));
      const file = await fetchAsFile(url);
      setBusySlot(null);
      if (file && file.type) return pick(slot, file);
      dispatch({ type: "setSlotUrl", slot, url });
    },
    /** "Variable Media URL": resolved per recipient at send time, so it is stored as the URL. */
    setVariableUrl: (slot: MediaSlot, url: string) => {
      setError(slot, null);
      dispatch({ type: "setSlotUrl", slot, url });
    },
  };
}
