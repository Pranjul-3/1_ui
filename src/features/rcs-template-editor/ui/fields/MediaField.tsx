import { FileText, Loader2, Music, RefreshCw, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { RCS_EDITOR_TEXT as T } from "@/shared/config/constants";
import {
  Button,
  FileUpload,
  SegmentedControl,
} from "@/shared/ui/reusablecomponent";
import { mediaKindOfName } from "@/entities/rcs-template";
import styles from "../RcsTemplateEditor.module.scss";
import { MediaUrlInput } from "./MediaUrlInput";

type MediaSource = "upload" | "url" | "variable";
const SOURCES: MediaSource[] = ["upload", "url", "variable"];

export interface MediaFieldProps {
  fieldKey: string;
  label: string;
  helperText?: string;
  accept: string[];
  fileName: string;
  url: string;
  error?: string;
  busy?: boolean;
  required?: boolean;
  onPick: (file: File) => void;
  onRemove: () => void;
  /** Enables "Upload from URL" / "Variable Media URL" next to "Upload" (card media). */
  onPickUrl?: (url: string) => void;
  onVariableUrl?: (url: string) => void;
}

/** One media slot: drop zone when empty; preview with Replace / Remove when filled. */
export function MediaField({
  fieldKey,
  label,
  helperText,
  accept,
  fileName,
  url,
  error,
  busy,
  required,
  onPick,
  onRemove,
  onPickUrl,
  onVariableUrl,
}: MediaFieldProps) {
  const replaceInput = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<MediaSource>("upload");
  const hasSources = !!onPickUrl && !!onVariableUrl;
  const hasMedia = !!(fileName || url);
  const kind = mediaKindOfName(fileName || url);
  const displayName = (fileName || url).split("/").pop() ?? "";

  return (
    <div data-field={fieldKey} className={styles.mediaField}>
      {!hasMedia && hasSources && (
        <div className={styles.mediaSourceBar}>
          <span className={styles.fieldLabel}>
            {label}
            {required && (
              <span className={styles.required} aria-hidden>
                {" "}
                *
              </span>
            )}
          </span>
          <SegmentedControl
            ariaLabel={T.mediaSource.label}
            size="sm"
            options={SOURCES.map((value) => ({
              value,
              label: T.mediaSource.options[value],
            }))}
            value={source}
            onChange={setSource}
          />
        </div>
      )}
      {!hasMedia && hasSources && source !== "upload" ? (
        <>
          <MediaUrlInput
            key={source}
            variant={source}
            busy={busy}
            onSubmit={(value) =>
              source === "url" ? onPickUrl?.(value) : onVariableUrl?.(value)
            }
          />
          {error && (
            <p className={styles.fieldError} role="alert">
              {error}
            </p>
          )}
        </>
      ) : !hasMedia ? (
        <FileUpload
          label={hasSources ? undefined : label}
          required={required}
          value={[]}
          onChange={(files) => files[0] && onPick(files[0])}
          accept={accept}
          helperText={helperText}
          error={error}
          showPreview={false}
        />
      ) : (
        <>
          <span className={styles.fieldLabel}>
            {label}
            {required && (
              <span className={styles.required} aria-hidden>
                {" "}
                *
              </span>
            )}
          </span>
          <div className={styles.mediaCard}>
            <span className={styles.mediaThumb}>
              {kind === "image" && url ? (
                <img src={url} alt="" />
              ) : kind === "video" && url ? (
                <video src={url} muted playsInline preload="metadata" />
              ) : kind === "audio" ? (
                <Music size={20} aria-hidden />
              ) : (
                <FileText size={20} aria-hidden />
              )}
            </span>
            <span className={styles.mediaName} title={displayName}>
              {displayName}
            </span>
            <Button
              variant="outline"
              size="xs"
              icon={<RefreshCw size={12} />}
              onClick={() => replaceInput.current?.click()}
            >
              {T.replace}
            </Button>
            <Button
              variant="outline"
              size="xs"
              icon={<Trash2 size={12} />}
              onClick={onRemove}
            >
              {T.remove}
            </Button>
            <input
              ref={replaceInput}
              type="file"
              name={`${fieldKey}-replace`}
              hidden
              accept={accept.join(",")}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onPick(file);
                e.target.value = "";
              }}
            />
          </div>
          {error && (
            <p className={styles.fieldError} role="alert">
              {error}
            </p>
          )}
        </>
      )}
      {busy && (
        <p className={styles.fieldHint}>
          <Loader2 size={12} className={styles.spin} aria-hidden />{" "}
          {T.generatingThumbnail}
        </p>
      )}
    </div>
  );
}
