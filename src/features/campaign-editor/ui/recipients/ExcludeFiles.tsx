import { useState } from "react";
import { Ban, TableProperties, Trash2 } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import type { CampaignDraftFile } from "@/shared/slices";
import {
  Checkbox,
  Chip,
  FileUpload,
  Tooltip,
} from "@/shared/ui/reusablecomponent";
import { FILE_NAME_MAX, shortName } from "../../lib/fileName";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { FileBadge, IconAction } from "./FileParts";
import { FilePreviewModal } from "./FilePreviewModal";
import { UPLOAD_ACCEPT } from "./UploadBody";
import styles from "./Recipients.module.scss";

/**
 * "Exclude numbers" (warcs): files whose numbers are left out of the campaign. Upload only
 * (fileType "exclude"): no primary, recipient column, mapping or processing; each row has preview + delete.
 */
export function ExcludeFiles({ editor: e }: { editor: CampaignEditorState }) {
  const { draft, files } = e;
  const [previewId, setPreviewId] = useState<string | null>(null);
  const previewFile = draft.excludeFiles.find((f) => f.id === previewId);
  const total = draft.excludeFiles.reduce((n, f) => n + f.totalLines, 0);

  return (
    <div className={styles.exclude}>
      <div className={styles.excludeHead}>
        <Checkbox
          checked={draft.excludeNumbers}
          onChange={files.toggleExclude}
          name="exclude-numbers"
          label={
            <span className={styles.excludeTitle}>
              <Ban size={13} aria-hidden />
              {T.exclude.title}
            </span>
          }
          description={T.exclude.hint}
        />
        {draft.excludeNumbers && draft.excludeFiles.length > 0 && (
          <span className={styles.stats}>
            <Chip
              size="sm"
              tone="neutral"
              label={T.summary.filesChip(draft.excludeFiles.length)}
              tooltip={T.summary.files}
            />
            <Chip
              size="sm"
              tone="danger"
              label={T.exclude.numbersChip(total)}
              tooltip={T.exclude.numbersTitle}
            />
          </span>
        )}
      </div>

      {draft.excludeNumbers &&
        (draft.excludeFiles.length === 0 ? (
          <FileUpload
            value={[]}
            onChange={files.addExclude}
            accept={UPLOAD_ACCEPT}
            multiple
            showPreview={false}
          />
        ) : (
          <>
            <div className={styles.strips}>
              {draft.excludeFiles.map((file) => (
                <ExcludeRow
                  key={file.id}
                  editor={e}
                  file={file}
                  onPreview={() => setPreviewId(file.id)}
                />
              ))}
            </div>
            <FileUpload
              value={[]}
              onChange={files.addExclude}
              accept={UPLOAD_ACCEPT}
              multiple
              showPreview={false}
              variant="button"
              buttonLabel={T.exclude.uploadMore}
            />
          </>
        ))}

      {previewFile && (
        <FilePreviewModal
          file={previewFile}
          onClose={() => setPreviewId(null)}
        />
      )}
    </div>
  );
}

function ExcludeRow({
  editor: e,
  file,
  onPreview,
}: {
  editor: CampaignEditorState;
  file: CampaignDraftFile;
  onPreview: () => void;
}) {
  const ready = file.status === "ready";
  const meta =
    file.status === "failed"
      ? T.failedHint
      : file.status === "uploading"
        ? T.uploading
        : [T.exclude.rows(file.totalLines), T.fileSize(file.size)].join(" · ");

  return (
    <div className={styles.strip} data-status={file.status}>
      <div className={styles.excludeRow}>
        <FileBadge name={file.name} />
        <span className={styles.stripText}>
          <Tooltip
            content={file.name}
            disabled={file.name.length <= FILE_NAME_MAX}
          >
            <span className={styles.stripName}>{shortName(file.name)}</span>
          </Tooltip>
          <span className={styles.stripMeta}>{meta}</span>
        </span>
        <span className={styles.actionGroup} role="group">
          <IconAction
            label={T.preview}
            icon={<TableProperties size={15} />}
            onClick={onPreview}
            disabledReason={ready ? undefined : T.uploading}
          />
          <span className={styles.actionDivider} aria-hidden />
          <IconAction
            label={T.remove}
            icon={<Trash2 size={15} />}
            onClick={() => e.files.removeExclude(file.id)}
            disabledReason={
              file.status === "uploading" ? T.uploading : undefined
            }
            danger
          />
        </span>
      </div>
      {file.status === "uploading" && (
        <span className={styles.progress} aria-hidden>
          <span />
        </span>
      )}
    </div>
  );
}
