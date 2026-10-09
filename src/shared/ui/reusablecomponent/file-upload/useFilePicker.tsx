import { useRef, type ReactElement } from "react";
import { matchesAccept } from "./lib/fileValidation";
import styles from "./FileUpload.module.scss";

interface FilePickerOptions {
  /** Same format as FileUpload's `accept` (MIME types and/or extensions). */
  accept?: string[];
  multiple?: boolean;
  onPick: (files: File[]) => void;
  /** Files that did not match `accept`. */
  onReject?: (files: File[]) => void;
}

/**
 * Opens the browser's file picker from any button (e.g. an icon inside a text field), with FileUpload's
 * type check. Render `input` once next to the button and call `open()` on click.
 */
export function useFilePicker({
  accept = [],
  multiple = false,
  onPick,
  onReject,
}: FilePickerOptions): { open: () => void; input: ReactElement } {
  const ref = useRef<HTMLInputElement>(null);
  const input = (
    <input
      ref={ref}
      type="file"
      className={styles.input}
      accept={accept.join(",") || undefined}
      multiple={multiple}
      tabIndex={-1}
      aria-hidden
      onChange={(event) => {
        const files = [...(event.target.files ?? [])];
        event.target.value = "";
        const ok = accept.length
          ? files.filter((f) => matchesAccept(f, accept))
          : files;
        const rejected = files.filter((f) => !ok.includes(f));
        if (rejected.length) onReject?.(rejected);
        if (ok.length) onPick(ok);
      }}
    />
  );
  return { open: () => ref.current?.click(), input };
}
