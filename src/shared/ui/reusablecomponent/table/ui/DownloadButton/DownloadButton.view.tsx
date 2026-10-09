import { Download } from "lucide-react";
import { TABLE_TEXT } from "@/shared/config/constants";
import { Button } from "../../../button";
import type { DownloadButtonProps } from "./DownloadButton.types";

/** The shared Button with the download icon. */
export function DownloadButton({
  onDownload,
  disabled = false,
  label = TABLE_TEXT.download,
  className,
}: DownloadButtonProps) {
  return (
    <Button
      variant="outline"
      icon={<Download size={16} />}
      onClick={onDownload}
      disabled={disabled}
      disabledReason={TABLE_TEXT.nothingToDownload}
      className={className}
    >
      {label}
    </Button>
  );
}
