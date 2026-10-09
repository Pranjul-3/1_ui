import { useCallback, useState, type Dispatch } from "react";
import { LOG_TEXT, RCS_VALIDATION_TEXT as V } from "@/shared/config/constants";
import { logger } from "@/shared/lib/logger";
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
import {
  cardRule,
  readSlot,
  slotKey,
  type MediaSlot,
} from "../lib/templateData";
import type { EditorAction, SlotExpectation } from "./editorReducer";

export interface CropRequest {
  slot: MediaSlot;
  /** Set when the file came from a slow step (URL download): applied only if the slot is unchanged. */
  expect?: SlotExpectation;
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
export function useMediaPicker(
  data: RcsRichTemplateData,
  dispatch: Dispatch<EditorAction>,
) {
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

  // Busy marker per slot; a finished step only clears its own marker.
  const endBusy = (key: string) =>
    setBusySlot((current) => (current === key ? null : current));

  const commit = useCallback(
    async (slot: MediaSlot, file: File, expect?: SlotExpectation) => {
      const url = URL.createObjectURL(file);
      dispatch({ type: "setSlotFile", slot, file, url, expect });
      if (slot.kind !== "cardMedia") return;
      const thumbnailSlot: MediaSlot = {
        kind: "cardThumbnail",
        card: slot.card,
      };
      const kind = mediaKindOf(file);
      if (kind !== "video") {
        dispatch({ type: "clearSlot", slot: thumbnailSlot });
        return;
      }
      const rule = cardRule(data);
      if (!rule) return;
      const busyKey = slotKey(thumbnailSlot);
      setBusySlot(busyKey);
      try {
        const thumbnail = await generateVideoThumbnail(
          file,
          rule.thumbnailRatio,
        );
        // Only onto the card that still shows this video (not one picked over it, or a card that moved here).
        if (!thumbnail) logger.warn(LOG_TEXT.rcs.thumbnailFailed(file.name));
        if (thumbnail)
          dispatch({
            type: "setSlotFile",
            slot: thumbnailSlot,
            file: thumbnail,
            url: URL.createObjectURL(thumbnail),
            expect: { slot, url },
          });
      } finally {
        endBusy(busyKey);
      }
    },
    [data, dispatch],
  );

  const pick = async (
    slot: MediaSlot,
    file: File,
    expect?: SlotExpectation,
  ) => {
    setError(slot, null);
    const kind = mediaKindOf(file);
    const kindLabel =
      kind === "image" || kind === "video" || kind === "pdf" || kind === "audio"
        ? V.mediaKinds[kind]
        : file.type;
    const rule = cardRule(data);
    if (!rule) return;

    if (slot.kind === "cardThumbnail") {
      if (!RCS_THUMBNAIL_FORMATS.includes(file.type))
        return setError(slot, V.thumbnailImageOnly);
      if (file.size > RCS_THUMBNAIL_MAX_BYTES) {
        return setError(
          slot,
          V.thumbnailTooLarge(
            Math.round(file.size / KB),
            Math.round(RCS_THUMBNAIL_MAX_BYTES / KB),
          ),
        );
      }
      if (await needsCrop(file, rule.thumbnailRatio)) {
        return setCrop({
          slot,
          expect,
          file,
          ratio: rule.thumbnailRatio,
          maxBytes: RCS_THUMBNAIL_MAX_BYTES,
          rule,
        });
      }
      return commit(slot, file, expect);
    }

    // Card media: image, video or PDF.
    if (!RCS_CARD_ACCEPT.includes(file.type))
      return setError(slot, V.formatNotAllowed(file.name));
    const max =
      kind === "video"
        ? rule.maxVideoBytes
        : kind === "pdf"
          ? RCS_PDF_MAX_BYTES
          : rule.maxImageBytes;
    if (file.size > max)
      return setError(
        slot,
        V.mediaTooLarge(
          kindLabel,
          formatMb(file.size),
          formatMbRounded(max),
          file.name,
        ),
      );
    if (kind === "image" && (await needsCrop(file, rule.ratio))) {
      return setCrop({
        slot,
        expect,
        file,
        ratio: rule.ratio,
        outputWidth: rule.optimal.width,
        maxBytes: rule.maxImageBytes,
        rule,
      });
    }
    return commit(slot, file, expect);
  };

  return {
    pick,
    crop,
    errors,
    busySlot,
    clear: (slot: MediaSlot) => {
      setError(slot, null);
      dispatch({ type: "clearSlot", slot });
      if (slot.kind === "cardMedia")
        dispatch({
          type: "clearSlot",
          slot: { kind: "cardThumbnail", card: slot.card },
        });
    },
    completeCrop: (file: File) => {
      if (crop) void commit(crop.slot, file, crop.expect);
      setCrop(null);
    },
    cancelCrop: () => setCrop(null),
    /** "Upload from URL": downloaded and checked like an upload when possible (as warcs); otherwise the URL is used as-is. */
    pickUrl: async (slot: MediaSlot, url: string) => {
      setError(slot, null);
      // What the slot holds now: the download only lands if nothing else was put there meanwhile.
      const expect: SlotExpectation = { slot, url: readSlot(data, slot).url };
      const busyKey = slotKey(slot);
      setBusySlot(busyKey);
      let file: File | null = null;
      try {
        file = await fetchAsFile(url);
      } finally {
        endBusy(busyKey);
      }
      if (file && file.type) return pick(slot, file, expect);
      logger.warn(LOG_TEXT.rcs.urlFetchFailed(url));
      dispatch({ type: "setSlotUrl", slot, url, expect });
    },
    /** "Variable Media URL": resolved per recipient at send time, so it is stored as the URL. */
    setVariableUrl: (slot: MediaSlot, url: string) => {
      setError(slot, null);
      dispatch({ type: "setSlotUrl", slot, url });
    },
  };
}
