import { Plus, RefreshCw } from "lucide-react";
import { WA_LIST_TEXT as T } from "@/shared/config/constants";
import {
  Button,
  ConfirmationModal,
  Dropdown,
  Table,
  TitleBar,
  TEXT_MAX_CHARS,
} from "@/shared/ui/reusablecomponent";
import { useTemplateWhatsappPage } from "./TemplateWhatsappPage.hook";
import styles from "./TemplateWhatsappPage.module.scss";

export function TemplateWhatsappPage() {
  const p = useTemplateWhatsappPage();

  return (
    <div className={styles.root}>
      <TitleBar
        title={T.title}
        subtitle={T.subtitle}
        actions={
          <>
            <Button
              variant="outline"
              icon={
                <RefreshCw
                  size={16}
                  className={p.isSyncing ? styles.spin : undefined}
                />
              }
              onClick={() => void p.sync()}
              disabled={!p.wabaId || p.isSyncing}
              disabledReason={p.isSyncing ? undefined : T.syncNeedsWaba}
            >
              {T.sync}
            </Button>
            <Button
              icon={<Plus size={16} />}
              onClick={p.create}
              disabled={!p.wabaId}
              disabledReason={p.noWabas ? T.noWabas : T.selectWabaFirst}
            >
              {T.create}
            </Button>
          </>
        }
      />

      {/* The WABA picker sits in the table header (far left); changing it goes back to page 1. */}
      <Table
        data={p.rows}
        columns={p.columns}
        getRowId={(row) => row.id}
        isLoading={p.isLoading}
        emptyMessage={
          p.noWabas ? T.noWabas : p.hasSelection ? T.empty : T.selectWabaFirst
        }
        downloadFileName={T.downloadFileName}
        serverSidePagination={p.pagination}
        serverSideSorting={p.sorting}
        serverSideFiltering={p.filtering}
        leftHeaderComponent={
          <Dropdown
            className={styles.waba}
            placeholder={T.waba}
            options={p.wabaOptions}
            // Long WABA names are cut at 20 characters; the full name shows on hover.
            labelMaxChars={TEXT_MAX_CHARS}
            // "Name (Id)": cut in the middle so the end of the id (where they differ) stays visible.
            labelTruncateMode="middle"
            value={p.wabaId}
            onChange={p.selectWaba}
            searchable
            clearable={false}
            disabled={p.isWabaLoading || !p.hasWabas}
            disabledReason={p.isWabaLoading ? undefined : T.noWabas}
            name="waba"
          />
        }
      />

      <ConfirmationModal
        variant="danger"
        isOpen={!!p.toDelete}
        onClose={p.closeDelete}
        onConfirm={p.confirmDelete}
        title={T.deleteTitle}
        message={
          p.toDelete ? <strong>{p.toDelete.template_name}</strong> : undefined
        }
        warning={T.deleteMessage}
        acknowledgement={T.deleteAcknowledge}
        confirmLabel={T.confirmDelete}
      />
    </div>
  );
}
