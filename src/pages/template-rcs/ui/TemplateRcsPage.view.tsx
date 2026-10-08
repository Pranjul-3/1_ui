import { Plus } from "lucide-react";
import { RCS_LIST_TEXT as T } from "@/shared/config/constants";
import {
  Button,
  ConfirmationModal,
  Table,
  TitleBar,
} from "@/shared/ui/reusablecomponent";
import { RcsSenderSelect } from "@/features/rcs-sender";
import { useTemplateRcsPage } from "./TemplateRcsPage.hook";
import styles from "./TemplateRcsPage.module.scss";

export function TemplateRcsPage() {
  const p = useTemplateRcsPage();

  return (
    <div className={styles.root}>
      <TitleBar
        title={T.title}
        subtitle={T.subtitle}
        actions={
          <Button
            icon={<Plus size={16} />}
            onClick={p.create}
            disabled={p.noProfiles}
            disabledReason={T.createNeedsProfile}
          >
            {T.create}
          </Button>
        }
      />

      {/* The sender profile + message type pickers sit in the table header (far left). */}
      <Table
        data={p.rows}
        columns={p.columns}
        getRowId={(row) => row.id}
        isLoading={p.isLoading}
        emptyMessage={
          p.noProfiles
            ? T.noProfiles
            : p.hasSelection
              ? T.empty
              : T.selectProfileFirst
        }
        downloadFileName={T.downloadFileName}
        serverSidePagination={p.pagination}
        serverSideSorting={p.sorting}
        serverSideFiltering={p.filtering}
        leftHeaderComponent={<RcsSenderSelect sender={p.sender} compact />}
      />

      <ConfirmationModal
        variant="danger"
        isOpen={!!p.toDelete}
        onClose={p.closeDelete}
        onConfirm={p.confirmDelete}
        title={T.deleteTitle}
        message={
          p.toDelete ? T.deleteMessage(p.toDelete.template_name) : undefined
        }
        warning={T.deleteWarning}
        confirmLabel={T.delete}
      />
    </div>
  );
}
