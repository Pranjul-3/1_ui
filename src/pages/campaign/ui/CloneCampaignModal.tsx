import { useState } from "react";
import { Copy } from "lucide-react";
import {
  CAMPAIGN_CLONE_TEXT as T,
  CAMPAIGN_VALIDATION_TEXT as V,
} from "@/shared/config/constants";
import { isApiError } from "@/shared/api/core";
import {
  useCheckCampaignName,
  useCloneCampaign,
  type CampaignDetail,
} from "@/shared/api/campaign";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import { useToast } from "@/shared/slices";
import {
  Button,
  Modal,
  TextField,
  Tooltip,
} from "@/shared/ui/reusablecomponent";
import { CAMPAIGN_NAME_MIN } from "@/entities/campaign";
import styles from "./CampaignPage.module.scss";

interface CloneCampaignModalProps {
  source: CampaignDetail;
  onClose: () => void;
  /** The new campaign exists and holds a copy of the source: open it in the editor. */
  onCloned: (newCampaignId: string) => void;
}

/** warcs clone: name check (gives the new id) → clone/start → edit the new campaign. */
export function CloneCampaignModal({
  source,
  onClose,
  onCloned,
}: CloneCampaignModalProps) {
  const [title, setTitle] = useState(T.defaultName(source.title));
  const [error, setError] = useState<string>();
  const checkName = useCheckCampaignName();
  const clone = useCloneCampaign();
  const toast = useToast();
  const busy = checkName.isPending || clone.isPending;
  const trimmed = title.trim();
  const tooShort = trimmed.length < CAMPAIGN_NAME_MIN;

  const proceed = async () => {
    if (tooShort) return setError(trimmed ? V.nameShort : V.nameRequired);
    try {
      const check = await checkName.mutateAsync({
        id: "",
        title: trimmed,
        tuc_id: CURRENT_TUC_ID,
      });
      if (check.already_exists) return setError(V.nameTaken);
      await clone.mutateAsync({
        tucId: CURRENT_TUC_ID,
        sourceId: source.campaign_id,
        newId: check.campaign_id,
      });
      onCloned(check.campaign_id);
    } catch (e) {
      toast.error(isApiError(e) ? e.message : T.failed);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="sm"
      icon={<Copy size={18} />}
      // The explanation sits in an ⓘ next to the title instead of a line under it.
      title={
        <span className={styles.modalTitle}>
          {T.title}
          <Tooltip
            isInfotip
            ariaLabel={T.title}
            content={T.subtitle(source.title)}
          />
        </span>
      }
      hideCloseButton={busy}
      footer={
        <div className={styles.cloneFooter}>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={busy}
            disabledReason={T.cloning}
          >
            {T.cancel}
          </Button>
          <Button
            onClick={() => void proceed()}
            loading={busy}
            disabled={tooShort}
            disabledReason={V.nameShort}
          >
            {busy ? T.cloning : T.proceed}
          </Button>
        </div>
      }
    >
      <div className={styles.cloneBody}>
        <TextField
          label={T.name}
          value={title}
          onChange={(v) => {
            setTitle(v);
            setError(undefined);
          }}
          onEnter={() => void proceed()}
          placeholder={T.namePlaceholder}
          error={error}
          required
          name="clone-name"
        />
      </div>
    </Modal>
  );
}
