import { useMemo } from "react";
import { Smartphone } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { useGetRcsTemplateById } from "@/shared/api/rcs-template";
import { useGetWaTemplateById } from "@/shared/api/wa-template";
import { useCampaignDraft } from "@/shared/slices";
import { draftFromDetail as waDraftFromDetail } from "@/entities/wa-template";
import { RcsPreview } from "@/widgets/rcs-preview";
import { WaPreview } from "@/widgets/wa-preview";
import type { CampaignSenderData } from "../model/useCampaignSender";
import styles from "./CampaignEditor.module.scss";

/** Phone preview of the chosen template (warcs TemplateMobilePreview): the same widgets the template editors use. */
export function CampaignTemplatePreview({
  sender,
}: {
  sender: CampaignSenderData;
}) {
  const draft = useCampaignDraft();
  const id = draft.template.id ? Number(draft.template.id) : undefined;
  const wa = useGetWaTemplateById(
    draft.channel === "whatsapp" ? id : undefined,
  );
  const rcs = useGetRcsTemplateById(draft.channel === "rcs" ? id : undefined);
  const waDraft = useMemo(
    () => (wa.data ? waDraftFromDetail(wa.data) : null),
    [wa.data],
  );
  const wabaName =
    sender.wabaOptions.find((o) => o.value === draft.sender.wabaId)?.name ??
    null;

  if (draft.channel === "whatsapp" && waDraft) {
    return (
      <WaPreview
        title={T.previewTitle}
        draft={waDraft}
        businessName={wabaName}
        className={styles.preview}
      />
    );
  }
  if (draft.channel === "rcs" && rcs.data) {
    return (
      <RcsPreview
        title={T.previewTitle}
        data={rcs.data.request.rich_template_data}
        senderName={draft.sender.profileName ?? undefined}
        className={styles.preview}
      />
    );
  }
  const loading = !!id && (wa.isLoading || rcs.isLoading);
  return (
    <div className={styles.previewEmpty}>
      <h3 className={styles.previewTitle}>{T.previewTitle}</h3>
      <div className={styles.previewPlaceholder}>
        <Smartphone size={36} aria-hidden />
        <p>{loading ? T.previewLoading : T.previewEmpty}</p>
      </div>
    </div>
  );
}
