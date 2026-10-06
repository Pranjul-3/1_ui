import { useState } from "react";
import { CircleCheck, Files, Users } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { Chip, FileUpload } from "@/shared/ui/reusablecomponent";
import { primaryFile } from "@/entities/campaign";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { FilePreviewModal } from "./FilePreviewModal";
import { FileStrip } from "./FileStrip";
import styles from "./Recipients.module.scss";

/** warcs: .txt, .xlsx and .csv only. */
export const UPLOAD_ACCEPT = [".txt", ".xlsx", ".csv"];

/**
 * Upload method: drop zone until the first file, then "Included files" (totals + one compact row per
 * file, recipient column and header mapping inline) with an upload button under the list.
 */
export function UploadBody({ editor: e }: { editor: CampaignEditorState }) {
  const { draft, files } = e;
  const [previewId, setPreviewId] = useState<string | null>(null);
  const primary = primaryFile(draft);
  const counts = draft.counts;
  const total = counts ? counts.reduce((n, c) => n + c.totalCount, 0) : null;
  const valid = counts ? counts.reduce((n, c) => n + c.validCount, 0) : null;

  const previewFile = draft.files.find((f) => f.id === previewId);

  if (!draft.files.length) {
    return (
      <FileUpload
        value={[]}
        onChange={files.add}
        accept={UPLOAD_ACCEPT}
        multiple
        showPreview={false}
        label={T.uploadLabel}
        info={T.primaryHint}
      />
    );
  }

  return (
    <div className={styles.included}>
      <div className={styles.includedHead}>
        <span className={styles.includedTitle}>{T.includedFiles}</span>
        {/* Totals as the shared Chip. */}
        <span className={styles.stats}>
          <Chip
            size="sm"
            tone="neutral"
            icon={<Files size={12} />}
            label={T.summary.filesChip(draft.files.length)}
            tooltip={T.summary.files}
          />
          <Chip
            size="sm"
            tone="neutral"
            icon={<Users size={12} />}
            label={T.summary.recipientsChip(total)}
            tooltip={T.summary.recipients}
          />
          <Chip
            size="sm"
            tone="success"
            icon={<CircleCheck size={12} />}
            label={T.summary.validChip(valid)}
            tooltip={T.summary.valid}
          />
        </span>
      </div>

      <div className={styles.strips}>
        {draft.files.map((file) => (
          <FileStrip
            key={file.id}
            editor={e}
            file={file}
            primary={primary}
            onPreview={() => setPreviewId(file.id)}
          />
        ))}
      </div>
      {files.isProcessing && <p className={styles.hint}>{T.processing}</p>}

      {/* Shared FileUpload in button mode: same accept rules, no hidden input of our own. */}
      <FileUpload
        value={[]}
        onChange={files.add}
        accept={UPLOAD_ACCEPT}
        multiple
        showPreview={false}
        variant="button"
        buttonLabel={T.uploadMore}
      />

      {previewFile && (
        <FilePreviewModal
          file={previewFile}
          onClose={() => setPreviewId(null)}
        />
      )}
    </div>
  );
}
