import { useMemo } from "react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import type { CampaignDraftFile } from "@/shared/slices";
import {
  Modal,
  Table,
  Tooltip,
  type TableColumn,
} from "@/shared/ui/reusablecomponent";
import { columnLabel } from "../../lib/columns";
import { FILE_NAME_MAX, shortName } from "../../lib/fileName";
import styles from "./Recipients.module.scss";

type PreviewRow = { index: number; cells: string[] };

/** The first rows of a file in the shared Table (header row = columns; no toolbar or paging). */
export function FilePreviewModal({
  file,
  onClose,
}: {
  file: CampaignDraftFile;
  onClose: () => void;
}) {
  const rows = useMemo<PreviewRow[]>(
    () => file.preview.slice(1).map((cells, index) => ({ index, cells })),
    [file.preview],
  );
  const columns = useMemo<TableColumn<PreviewRow>[]>(
    () =>
      file.columns.map((_, i) => ({
        id: `c${i}`,
        header: columnLabel(file.columns, i),
        accessorFn: (row) => row.cells[i] ?? "",
        sortable: false,
      })),
    [file.columns],
  );

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="lg"
      title={T.previewModal.title}
      subtitle={
        <Tooltip
          content={file.name}
          disabled={file.name.length <= FILE_NAME_MAX}
        >
          <span>{shortName(file.name)}</span>
        </Tooltip>
      }
      footer={
        <p className={styles.previewTotal}>
          <strong>{T.previewModal.total}</strong>{" "}
          {T.previewModal.recipients(file.totalLines)}
        </p>
      }
    >
      <Table
        data={rows}
        columns={columns}
        getRowId={(row) => row.index}
        emptyMessage={T.previewModal.noRows}
        showSearchInput={false}
        showFilterButton={false}
        showDownloadButton={false}
        pagination={false}
        fitToViewport={false}
      />
    </Modal>
  );
}
