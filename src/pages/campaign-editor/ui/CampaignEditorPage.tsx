import { useNavigate, useParams } from "react-router";
import { ROUTE_PATHS } from "@/shared/config/navigation";
import type { CampaignEditorMode } from "@/shared/slices";
import { CampaignEditor } from "@/features/campaign-editor";

/** One page for the three modes; `key` restarts the editor when the campaign changes. */
function CampaignEditorPage({ mode }: { mode: CampaignEditorMode }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const campaignId = mode === "create" ? null : id ?? null;
  return <CampaignEditor key={`${mode}-${campaignId ?? "new"}`} target={{ mode, campaignId }} onClose={() => navigate(ROUTE_PATHS.campaign)} />;
}

/** /campaign/create */
export const CampaignCreatePage = () => <CampaignEditorPage mode="create" />;
/** /campaign/:id/edit */
export const CampaignEditPage = () => <CampaignEditorPage mode="edit" />;
/** /campaign/:id/clone (the new campaign the clone dialog created) */
export const CampaignClonePage = () => <CampaignEditorPage mode="clone" />;
/** /campaign/:id/reschedule (a scheduled campaign: edit, then reschedule) */
export const CampaignReschedulePage = () => <CampaignEditorPage mode="reschedule" />;
/** /campaign/:id/preview (the whole campaign, read-only) */
export const CampaignPreviewPage = () => <CampaignEditorPage mode="preview" />;
