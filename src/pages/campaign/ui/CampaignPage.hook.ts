import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { CAMPAIGN_LIST_TEXT as T } from "@/shared/config/constants";
import { useCampaignList, useDeleteCampaign, type CampaignDetail } from "@/shared/api/campaign";
import { ROUTE_PATHS, campaignClonePath, campaignEditPath } from "@/shared/config/navigation";
import { CURRENT_TUC_ID, getUpdateBy } from "@/shared/config/session";
import { useToast } from "@/shared/slices";
import { campaignColumns } from "./campaignColumns";

/** List + the clone-name and delete dialogs; create / edit / clone open their own pages. */
export function useCampaignPage() {
  const list = useCampaignList(CURRENT_TUC_ID);
  const remove = useDeleteCampaign();
  const toast = useToast();
  const navigate = useNavigate();
  const [cloneSource, setCloneSource] = useState<CampaignDetail | null>(null);
  const [toDelete, setToDelete] = useState<CampaignDetail | null>(null);

  const columns = useMemo(
    () =>
      campaignColumns({
        onEdit: (row) => navigate(campaignEditPath(row.campaign_id)),
        onClone: (row) => setCloneSource(row),
        onDelete: (row) => setToDelete(row),
      }),
    [navigate],
  );

  return {
    rows: list.data ?? [],
    isLoading: list.isLoading,
    loadFailed: list.isError,
    columns,
    create: () => navigate(ROUTE_PATHS.campaignCreate),
    cloneSource,
    closeClone: () => setCloneSource(null),
    cloned: (newCampaignId: string) => {
      setCloneSource(null);
      navigate(campaignClonePath(newCampaignId));
    },
    toDelete,
    closeDelete: () => setToDelete(null),
    confirmDelete: () => {
      if (!toDelete) return;
      remove.mutate(
        { campaign_id: toDelete.campaign_id, update_by: getUpdateBy() },
        {
          onSuccess: () => toast.success(T.deleted),
          onError: () => toast.error(T.deleteFailed),
          onSettled: () => setToDelete(null),
        },
      );
    },
    isDeleting: remove.isPending,
  };
}
