import { useEffect, useRef, useState, type Dispatch } from "react";
import {
  WA_EDITOR_TEXT,
  WA_VALIDATION_TEXT as V,
  LOG_TEXT,
} from "@/shared/config/constants";
import { logger } from "@/shared/lib/logger";
import { useUploadWaMedia } from "@/shared/api/wa-media";
import { useToast } from "@/shared/slices";
import { WA_MEDIA_RULES, type WaMediaFormat } from "@/entities/wa-template";
import type { WaEditorAction } from "./editorReducer";

/** Where an upload goes: the template header, or a carousel card (by id). */
export type MediaTarget = "header" | { cardId: string };
const keyOf = (target: MediaTarget) =>
  target === "header" ? "header" : target.cardId;

/** Header / card media: warcs MediaUpload checks, then upload to meta_media_handler for the Meta handle. */
export function useMediaUpload(
  wabaId: string | null,
  dispatch: Dispatch<WaEditorAction>,
) {
  const upload = useUploadWaMedia();
  const toast = useToast();
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Slots uploading right now (header and each card upload on their own).
  const [uploading, setUploading] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const urls = useRef(new Map<string, string>());
  // The upload in flight per slot: a newer pick, clear or reset cancels it, and only the latest one may
  // write its result (a request can still finish just before it is cancelled).
  const inFlight = useRef(new Map<string, AbortController>());

  const setBusy = (key: string, busy: boolean) =>
    setUploading((prev) => {
      const next = new Set(prev);
      if (busy) next.add(key);
      else next.delete(key);
      return next;
    });

  /** Cancels the slot's upload, if any; returns nothing to apply for it any more. */
  const cancel = (key: string) => {
    inFlight.current.get(key)?.abort();
    inFlight.current.delete(key);
    setBusy(key, false);
  };

  // Leaving the editor: stop uploads and free the local preview URLs.
  useEffect(() => {
    const map = urls.current;
    const running = inFlight.current;
    return () => {
      running.forEach((controller) => controller.abort());
      map.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const setError = (key: string, message: string | null) =>
    setErrors((prev) => {
      const next = { ...prev };
      if (message) next[key] = message;
      else delete next[key];
      return next;
    });

  const apply = (
    target: MediaTarget,
    patch: { handle: string; previewUrl: string; fileName: string },
  ) =>
    target === "header"
      ? dispatch({ type: "setHeader", patch })
      : dispatch({ type: "updateCard", id: target.cardId, patch });

  const release = (key: string) => {
    const old = urls.current.get(key);
    if (old) URL.revokeObjectURL(old);
    urls.current.delete(key);
  };

  const pick = async (
    format: WaMediaFormat,
    file: File,
    target: MediaTarget = "header",
  ) => {
    const key = keyOf(target);
    cancel(key); // a newer pick replaces whatever was still uploading here
    setError(key, null);
    const rule = WA_MEDIA_RULES[format];
    if (file.size > rule.maxBytes)
      return setError(key, V.mediaTooLarge(rule.maxLabel));
    if (!rule.accept.includes(file.type))
      return setError(key, V.mediaType(rule.accept.join(",")));
    if (!wabaId) return setError(key, WA_EDITOR_TEXT.media.needsWaba);
    const controller = new AbortController();
    inFlight.current.set(key, controller);
    const isLatest = () => inFlight.current.get(key) === controller;
    setBusy(key, true);
    try {
      const { h } = await upload.mutateAsync({
        body: { wabaId, file },
        signal: controller.signal,
      });
      if (!isLatest()) return; // replaced, cleared or reset meanwhile
      release(key);
      const previewUrl = URL.createObjectURL(file);
      urls.current.set(key, previewUrl);
      apply(target, { handle: h, previewUrl, fileName: file.name });
    } catch (error) {
      if (!isLatest()) return; // cancelled on purpose: not a failure
      logger.error(LOG_TEXT.wa.mediaUploadFailed(file.name), error);
      setError(key, V.mediaUploadFailed);
      toast.error(V.mediaUploadFailed);
    } finally {
      if (isLatest()) {
        inFlight.current.delete(key);
        setBusy(key, false);
      }
    }
  };

  const clear = (target: MediaTarget = "header") => {
    const key = keyOf(target);
    cancel(key);
    setError(key, null);
    release(key);
    apply(target, { handle: "", previewUrl: "", fileName: "" });
  };

  /** A fresh draft (back to step 1): every upload still running is cancelled and nothing of it is kept. */
  const reset = () => {
    inFlight.current.forEach((controller) => controller.abort());
    inFlight.current.clear();
    urls.current.forEach((url) => URL.revokeObjectURL(url));
    urls.current.clear();
    setUploading(new Set());
    setErrors({});
  };

  return {
    pick,
    clear,
    reset,
    errorOf: (target: MediaTarget) => errors[keyOf(target)] ?? null,
    isUploading: (target: MediaTarget) => uploading.has(keyOf(target)),
  };
}
