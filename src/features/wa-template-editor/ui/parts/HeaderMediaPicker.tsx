import { FileText, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { useRef } from "react";
import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import { Button, FileUpload } from "@/shared/ui/reusablecomponent";
import { WA_MEDIA_RULES, type WaMediaFormat } from "@/entities/wa-template";
import type { MediaTarget } from "../../model/useMediaUpload";
import type { WaTemplateEditorState } from "../../model/useWaTemplateEditor";
import styles from "../WaTemplateEditor.module.scss";

export interface MediaPickerProps {
  editor: WaTemplateEditorState;
  format: WaMediaFormat;
  /** Template header (default) or a carousel card. */
  target?: MediaTarget;
  /** Current media of that target. */
  media: { handle: string; previewUrl: string; fileName: string };
  /** Validation message for that target. */
  validationError?: string;
}

/** Upload area while empty; thumbnail + Replace / Remove once uploaded. */
export function HeaderMediaPicker({
  editor: e,
  format,
  target = "header",
  media: header,
  validationError,
}: MediaPickerProps) {
  const replaceRef = useRef<HTMLInputElement>(null);
  const rule = WA_MEDIA_RULES[format];
  const error = e.media.errorOf(target) ?? validationError;
  const isUploading = e.media.isUploading(target);

  if (!header.handle) {
    return (
      <div className={styles.stack}>
        <FileUpload
          value={[]}
          onChange={(files) =>
            files[0] && void e.media.pick(format, files[0], target)
          }
          accept={rule.accept}
          showPreview={false}
          disabled={isUploading}
          helperText={`${T.media.accepts[format]} · ${T.media.maxSize(rule.maxLabel)}`}
          error={error}
        />
        {isUploading && (
          <p className={styles.fieldHint}>
            <Loader2 size={12} className={styles.spin} aria-hidden />{" "}
            {T.media.uploading}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={styles.stack}>
      <div className={styles.mediaCard}>
        <span className={styles.mediaThumb}>
          {header.previewUrl && format === "IMAGE" ? (
            <img src={header.previewUrl} alt="" />
          ) : header.previewUrl && (format === "VIDEO" || format === "GIF") ? (
            <video src={header.previewUrl} muted playsInline />
          ) : (
            <FileText size={20} aria-hidden />
          )}
        </span>
        <span
          className={styles.mediaName}
          title={header.fileName || header.handle}
        >
          {header.fileName || T.media.uploaded}
        </span>
        <Button
          variant="outline"
          size="xs"
          icon={<RefreshCw size={12} />}
          loading={isUploading}
          onClick={() => replaceRef.current?.click()}
        >
          {T.media.replace}
        </Button>
        <Button
          variant="outline"
          size="xs"
          icon={<Trash2 size={12} />}
          onClick={() => e.media.clear(target)}
          disabled={isUploading}
          disabledReason={T.media.uploading}
        >
          {T.media.remove}
        </Button>
        <input
          ref={replaceRef}
          type="file"
          hidden
          name={`${typeof target === "string" ? target : target.cardId}-media-replace`}
          accept={rule.accept.join(",")}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void e.media.pick(format, file, target);
            event.target.value = "";
          }}
        />
      </div>
      {error && <p className={styles.fieldError}>{error}</p>}
    </div>
  );
}
