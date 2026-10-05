import { useEffect, useRef, useState, type Dispatch } from "react";
import { WA_EDITOR_TEXT, WA_VALIDATION_TEXT as V } from "@/shared/config/constants";
import { useUploadWaMedia } from "@/shared/api/wa-media";
import { useToast } from "@/shared/slices";
import { WA_MEDIA_RULES, type WaMediaFormat } from "@/entities/wa-template";
import type { WaEditorAction } from "./editorReducer";

/** Where an upload goes: the template header, or a carousel card (by id). */
export type MediaTarget = "header" | { cardId: string };
const keyOf = (target: MediaTarget) => (target === "header" ? "header" : target.cardId);

/** Header / card media: warcs MediaUpload checks, then upload to meta_media_handler for the Meta handle. */
export function useMediaUpload(wabaId: string | null, dispatch: Dispatch<WaEditorAction>) {
  const upload = useUploadWaMedia();
  const toast = useToast();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState<string | null>(null);
  const urls = useRef(new Map<string, string>());

  // Local preview URLs live until replaced or until the editor closes.
  useEffect(() => {
    const map = urls.current;
    return () => map.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const setError = (key: string, message: string | null) =>
    setErrors((prev) => {
      const next = { ...prev };
      if (message) next[key] = message;
      else delete next[key];
      return next;
    });

  const apply = (target: MediaTarget, patch: { handle: string; previewUrl: string; fileName: string }) =>
    target === "header" ? dispatch({ type: "setHeader", patch }) : dispatch({ type: "updateCard", id: target.cardId, patch });

  const release = (key: string) => {
    const old = urls.current.get(key);
    if (old) URL.revokeObjectURL(old);
    urls.current.delete(key);
  };

  const pick = async (format: WaMediaFormat, file: File, target: MediaTarget = "header") => {
    const key = keyOf(target);
    setError(key, null);
    const rule = WA_MEDIA_RULES[format];
    if (file.size > rule.maxBytes) return setError(key, V.mediaTooLarge(rule.maxLabel));
    if (!rule.accept.includes(file.type)) return setError(key, V.mediaType(rule.accept.join(",")));
    if (!wabaId) return setError(key, WA_EDITOR_TEXT.media.needsWaba);
    setUploading(key);
    try {
      const { h } = await upload.mutateAsync({ body: { wabaId, file } });
      release(key);
      const previewUrl = URL.createObjectURL(file);
      urls.current.set(key, previewUrl);
      apply(target, { handle: h, previewUrl, fileName: file.name });
    } catch {
      setError(key, V.mediaUploadFailed);
      toast.error(V.mediaUploadFailed);
    } finally {
      setUploading(null);
    }
  };

  const clear = (target: MediaTarget = "header") => {
    const key = keyOf(target);
    setError(key, null);
    release(key);
    apply(target, { handle: "", previewUrl: "", fileName: "" });
  };

  return {
    pick,
    clear,
    errorOf: (target: MediaTarget) => errors[keyOf(target)] ?? null,
    isUploading: (target: MediaTarget) => uploading === keyOf(target),
  };
}
