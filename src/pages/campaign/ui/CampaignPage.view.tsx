import { Plus } from "lucide-react";
import { CAMPAIGN_LIST_TEXT as T } from "@/shared/config/constants";
import { Button, ConfirmationModal, Table, TitleBar } from "@/shared/ui/reusablecomponent";
import { CloneCampaignModal } from "./CloneCampaignModal";
import { useCampaignPage } from "./CampaignPage.hook";
import styles from "./CampaignPage.module.scss";

export function CampaignPage() {
  const p = useCampaignPage();

  return (
    <div className={styles.root}>
      <TitleBar
        title={T.title}
        subtitle={T.subtitle}
        actions={
          <Button icon={<Plus size={16} />} onClick={p.create}>
            {T.create}
          </Button>
        }
      />

      <Table
        data={p.rows}
        columns={p.columns}
        getRowId={(row) => row.campaign_id}
        isLoading={p.isLoading}
        emptyMessage={p.loadFailed ? T.loadFailed : T.empty}
        downloadFileName={T.downloadFileName}
      />

      {p.cloneSource && <CloneCampaignModal source={p.cloneSource} onClose={p.closeClone} onCloned={p.cloned} />}

      <ConfirmationModal
        variant="danger"
        isOpen={!!p.toDelete}
        onClose={p.closeDelete}
        onConfirm={p.confirmDelete}
        title={T.deleteTitle}
        message={p.toDelete ? <strong>{p.toDelete.title}</strong> : undefined}
        warning={T.deleteMessage}
        acknowledgement={T.deleteAcknowledge}
        confirmLabel={T.confirmDelete}
      />
    </div>
  );
}
