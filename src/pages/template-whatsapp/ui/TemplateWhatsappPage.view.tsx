import { Plus } from "lucide-react";
import { WA_LIST_TEXT as T } from "@/shared/config/constants";
import { Button, ConfirmationModal, Dropdown, Table, TitleBar } from "@/shared/ui/reusablecomponent";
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
          <Button icon={<Plus size={16} />} onClick={p.create} disabled={!p.wabaId} disabledReason={T.selectWabaFirst}>
            {T.create}
          </Button>
        }
      />

      <Dropdown
        className={styles.waba}
        label={T.waba}
        placeholder={T.wabaPlaceholder}
        options={p.wabaOptions}
        value={p.wabaId}
        onChange={p.selectWaba}
        searchable
        clearable={false}
        disabled={p.isWabaLoading || !p.hasWabas}
        disabledReason={p.isWabaLoading ? undefined : T.noWabas}
        name="waba"
      />

      {!p.isWabaLoading && !p.hasWabas ? (
        <p className={styles.notice}>{T.noWabas}</p>
      ) : (
        <Table
          data={p.rows}
          columns={p.columns}
          getRowId={(row) => row.id}
          isLoading={p.isLoading}
          emptyMessage={p.hasSelection ? T.empty : T.selectWabaFirst}
          downloadFileName={T.downloadFileName}
          serverSidePagination={p.pagination}
          serverSideSorting={p.sorting}
          serverSideFiltering={p.filtering}
        />
      )}

      <ConfirmationModal
        variant="danger"
        isOpen={!!p.toDelete}
        onClose={p.closeDelete}
        onConfirm={p.confirmDelete}
        title={T.deleteTitle}
        message={p.toDelete ? <strong>{p.toDelete.template_name}</strong> : undefined}
        warning={T.deleteMessage}
        acknowledgement={T.deleteAcknowledge}
        confirmLabel={T.confirmDelete}
      />
    </div>
  );
}
