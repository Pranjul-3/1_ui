import { Download } from "lucide-react";
import { TABLE_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import type { DownloadButtonProps } from "./DownloadButton.types";
import styles from "./DownloadButton.module.scss";

export function DownloadButton({ onDownload, disabled = false, label = TABLE_TEXT.download, className }: DownloadButtonProps) {
  return (
    <button type="button" className={cx(styles.root, className)} onClick={onDownload} disabled={disabled} title={label}>
      <Download size={20} aria-hidden />
      <span>{label}</span>
    </button>
  );
}
