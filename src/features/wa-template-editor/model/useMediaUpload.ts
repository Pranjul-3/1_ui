import { useEffect, useRef, useState, type Dispatch } from "react";
import { WA_EDITOR_TEXT, WA_VALIDATION_TEXT as V } from "@/shared/config/constants";
import { useUploadWaMedia } from "@/shared/api/wa-media";
import { useToast } from "@/shared/slices";
import { WA_MEDIA_RULES, type WaMediaFormat } from "@/entities/wa-template";
import type { WaEditorAction } from "./editorReducer";

/** Header media: warcs MediaUpload checks, then upload to meta_media_handler for the Meta handle. */
export function useMediaUpload(wabaId: string | null, dispatch: Dispatch<WaEditorAction>) {
  const upload = useUploadWaMedia();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);

  // The local preview URL lives until it is replaced or the editor closes.
  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  const validate = (format: WaMediaFormat, file: File): string | null => {
    const rule = WA_MEDIA_RULES[format];
    if (file.size > rule.maxBytes) return V.mediaTooLarge(rule.maxLabel);
    if (!rule.accept.includes(file.type)) return V.mediaType(rule.accept.join(","));
    return null;
  };

  const pick = async (format: WaMediaFormat, file: File) => {
    setError(null);
    const problem = validate(format, file);
    if (problem) return setError(problem);
    if (!wabaId) return setError(WA_EDITOR_TEXT.media.needsWaba);
    try {
      const { h } = await upload.mutateAsync({ body: { wabaId, file } });
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = URL.createObjectURL(file);
      dispatch({ type: "setHeader", patch: { handle: h, previewUrl: urlRef.current, fileName: file.name } });
    } catch {
      setError(V.mediaUploadFailed);
      toast.error(V.mediaUploadFailed);
    }
  };

  const clear = () => {
    setError(null);
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    dispatch({ type: "setHeader", patch: { handle: "", previewUrl: "", fileName: "" } });
  };

  return { pick, clear, error, isUploading: upload.isPending, validate };
}
