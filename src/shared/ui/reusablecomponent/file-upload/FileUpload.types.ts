import type { ReactNode } from "react";

export interface FileRejection {
  file: File;
  reason: string;
}

export interface FileUploadProps {
  /** Selected files (controlled). */
  value: File[];
  onChange: (files: File[]) => void;
  /** MIME types (`"image/*"`, `"application/pdf"`) and/or extensions (`".csv"`). Empty = anything. */
  accept?: string[];
  maxSizeBytes?: number;
  /** Allow several files. When false a new file replaces the current one. */
  multiple?: boolean;
  maxFiles?: number;
  /** Extra check per file; return a message to reject it. Can be async. */
  validateFile?: (
    file: File,
  ) => string | null | undefined | Promise<string | null | undefined>;
  onReject?: (rejections: FileRejection[]) => void;
  /** Image thumbnails in the file list. Default `true`. */
  showPreview?: boolean;
  label?: ReactNode;
  helperText?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  /**
   * `"dropzone"` (default): the drag-and-drop area. `"button"`: just a button that opens the picker
   * (same accept / size / validation rules), e.g. "Upload more files" under a file list.
   */
  variant?: "dropzone" | "button";
  /** Button text in `"button"` mode. */
  buttonLabel?: string;
  /** Adds an ⓘ infotip next to the label. */
  info?: ReactNode;
  className?: string;
}
