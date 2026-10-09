import {
  File as FileIcon,
  FileText,
  Film,
  Music,
  Upload,
  UploadCloud,
  X,
} from "lucide-react";
import { FILE_UPLOAD_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { Button } from "../button";
import { Tooltip } from "../tooltip";
import { useFileUpload } from "./FileUpload.hook";
import type { FileUploadProps } from "./FileUpload.types";
import { formatBytes } from "./lib/fileValidation";
import styles from "./FileUpload.module.scss";

const iconFor = (file: File) =>
  file.type.startsWith("video/")
    ? Film
    : file.type.startsWith("audio/")
      ? Music
      : file.type === "application/pdf" || file.type.startsWith("text/")
        ? FileText
        : FileIcon;

export function FileUpload(props: FileUploadProps) {
  const {
    value,
    multiple = false,
    label,
    helperText,
    error,
    required,
    disabled,
    info,
    className,
    variant = "dropzone",
    buttonLabel,
  } = props;
  const u = useFileUpload(props);
  const errorMessages = [error, ...u.rejections.map((r) => r.reason)].filter(
    Boolean,
  );

  return (
    <div className={cx(styles.root, className)}>
      {label && (
        <div className={styles.labelRow}>
          <label htmlFor={u.inputId} className={styles.label}>
            {label}
            {required && (
              <span className={styles.required} aria-hidden>
                {" "}
                *
              </span>
            )}
          </label>
          {info && <Tooltip isInfotip content={info} position="right" />}
        </div>
      )}

      {variant === "button" ? (
        <div className={styles.buttonMode}>
          <Button
            variant="outline"
            icon={<Upload size={16} />}
            onClick={u.openPicker}
            disabled={disabled}
            aria-describedby={u.messageId}
          >
            {buttonLabel ?? FILE_UPLOAD_TEXT.browse}
          </Button>
          <input
            ref={u.inputRef}
            id={u.inputId}
            type="file"
            className={styles.input}
            accept={u.acceptAttr || undefined}
            multiple={multiple}
            disabled={disabled}
            tabIndex={-1}
            onChange={(e) => u.handleInputChange(e.target.files)}
          />
        </div>
      ) : (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled || undefined}
          aria-describedby={u.messageId}
          className={cx(
            styles.dropzone,
            u.isDragging && styles.dragging,
            errorMessages.length > 0 && styles.invalid,
            disabled && styles.disabled,
          )}
          onClick={u.openPicker}
          onKeyDown={u.handleKeyDown}
          {...u.dropHandlers}
        >
          <UploadCloud size={28} className={styles.uploadIcon} aria-hidden />
          <p className={styles.primary}>
            {u.isDragging
              ? FILE_UPLOAD_TEXT.dropNow
              : multiple
                ? FILE_UPLOAD_TEXT.dropHereMultiple
                : FILE_UPLOAD_TEXT.dropHere}
          </p>
          <p className={styles.secondary}>{FILE_UPLOAD_TEXT.orBrowse}</p>
          {u.hints && <p className={styles.hints}>{u.hints}</p>}
          <input
            ref={u.inputRef}
            id={u.inputId}
            type="file"
            className={styles.input}
            accept={u.acceptAttr || undefined}
            multiple={multiple}
            disabled={disabled}
            tabIndex={-1}
            onChange={(e) => u.handleInputChange(e.target.files)}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <div id={u.messageId}>
        {errorMessages.length > 0 ? (
          <ul className={styles.errors} role="alert">
            {errorMessages.map((message, i) => (
              <li key={i}>{message}</li>
            ))}
          </ul>
        ) : (
          helperText && <p className={styles.helper}>{helperText}</p>
        )}
      </div>

      {value.length > 0 && (
        <ul className={styles.files}>
          {value.map((file) => {
            const preview = u.previews.get(file);
            const Icon = iconFor(file);
            return (
              <li
                key={`${file.name}-${file.lastModified}-${file.size}`}
                className={styles.file}
              >
                {preview ? (
                  <img src={preview} alt="" className={styles.thumb} />
                ) : (
                  <Icon size={20} className={styles.fileIcon} aria-hidden />
                )}
                <span className={styles.fileName} title={file.name}>
                  {file.name}
                </span>
                <span className={styles.fileSize}>
                  {formatBytes(file.size)}
                </span>
                {!disabled && (
                  <Button
                    variant="ghost"
                    size="xs"
                    icon={<X size={14} />}
                    aria-label={FILE_UPLOAD_TEXT.remove(file.name)}
                    onClick={() => u.removeFile(file)}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
