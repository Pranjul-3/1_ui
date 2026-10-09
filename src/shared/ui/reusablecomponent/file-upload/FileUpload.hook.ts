import {
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import { FILE_UPLOAD_TEXT } from "@/shared/config/constants";
import type { FileRejection, FileUploadProps } from "./FileUpload.types";
import {
  formatBytes,
  isImageFile,
  matchesAccept,
  sameFile,
} from "./lib/fileValidation";

const NO_RULES: string[] = [];

export function useFileUpload({
  value,
  onChange,
  accept = NO_RULES,
  maxSizeBytes,
  multiple = false,
  maxFiles,
  validateFile,
  onReject,
  showPreview = true,
  disabled = false,
}: FileUploadProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [rejections, setRejections] = useState<FileRejection[]>([]);
  /** Counter, because dragenter/dragleave also fire for child elements. */
  const [dragDepth, setDragDepth] = useState(0);

  const limit = multiple ? maxFiles : 1;

  /* ---------- validation ---------- */
  const addFiles = async (incoming: File[]) => {
    if (disabled || incoming.length === 0) return;
    const rejected: FileRejection[] = [];
    const accepted: File[] = [];

    for (const file of incoming) {
      if (!matchesAccept(file, accept)) {
        rejected.push({ file, reason: FILE_UPLOAD_TEXT.wrongType(file.name) });
        continue;
      }
      if (maxSizeBytes !== undefined && file.size > maxSizeBytes) {
        rejected.push({
          file,
          reason: FILE_UPLOAD_TEXT.tooLarge(
            file.name,
            formatBytes(file.size),
            formatBytes(maxSizeBytes),
          ),
        });
        continue;
      }
      if (multiple && [...value, ...accepted].some((f) => sameFile(f, file))) {
        rejected.push({ file, reason: FILE_UPLOAD_TEXT.duplicate(file.name) });
        continue;
      }
      const custom = await validateFile?.(file);
      if (custom) {
        rejected.push({ file, reason: custom });
        continue;
      }
      accepted.push(file);
    }

    // Single mode: the newest accepted file replaces the current one.
    const lastAccepted = accepted[accepted.length - 1];
    let next = multiple
      ? [...value, ...accepted]
      : lastAccepted
        ? [lastAccepted]
        : value;
    if (limit !== undefined && next.length > limit) {
      next
        .slice(limit)
        .forEach((file) =>
          rejected.push({ file, reason: FILE_UPLOAD_TEXT.tooMany(limit) }),
        );
      next = next.slice(0, limit);
    }

    setRejections(rejected);
    if (rejected.length) onReject?.(rejected);
    if (accepted.length) onChange(next);
  };

  const removeFile = (file: File) => {
    onChange(value.filter((f) => f !== file));
    setRejections([]);
  };

  /* ---------- picking ---------- */
  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openPicker();
    }
  };

  const handleInputChange = (files: FileList | null) => {
    void addFiles(files ? Array.from(files) : []);
    // Allow selecting the same file again after removing it.
    if (inputRef.current) inputRef.current.value = "";
  };

  /* ---------- drag & drop ---------- */
  const dropHandlers = {
    onDragEnter: (e: DragEvent) => {
      e.preventDefault();
      if (!disabled) setDragDepth((d) => d + 1);
    },
    onDragLeave: (e: DragEvent) => {
      e.preventDefault();
      setDragDepth((d) => Math.max(0, d - 1));
    },
    onDragOver: (e: DragEvent) => e.preventDefault(),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setDragDepth(0);
      void addFiles(Array.from(e.dataTransfer.files));
    },
  };

  /* ---------- image previews (object URLs are revoked when no longer needed) ---------- */
  // URLs are created and revoked by the same effect (StrictMode-safe).
  const [previews, setPreviews] = useState<Map<File, string>>(() => new Map());
  useEffect(() => {
    const next = new Map(
      showPreview
        ? value
            .filter(isImageFile)
            .map((f) => [f, URL.createObjectURL(f)] as const)
        : [],
    );
    setPreviews(next);
    return () => next.forEach((url) => URL.revokeObjectURL(url));
  }, [value, showPreview]);

  const hints = [
    accept.length ? FILE_UPLOAD_TEXT.accepted(accept.join(", ")) : null,
    maxSizeBytes !== undefined
      ? FILE_UPLOAD_TEXT.maxSize(formatBytes(maxSizeBytes))
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return {
    inputId: `${id}-input`,
    messageId: `${id}-message`,
    inputRef,
    isDragging: dragDepth > 0,
    rejections,
    previews,
    hints,
    acceptAttr: accept.join(","),
    openPicker,
    handleKeyDown,
    handleInputChange,
    dropHandlers,
    removeFile,
  };
}
