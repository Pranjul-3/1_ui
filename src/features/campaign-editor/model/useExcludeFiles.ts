import { truncateText } from "@/shared/ui/reusablecomponent";
import { CAMPAIGN_EDITOR_TEXT as T, LOG_TEXT } from "@/shared/config/constants";
import { logger } from "@/shared/lib/logger";
import { isApiError } from "@/shared/api/core";
import type {
  useRemoveCampaignFile,
  useUploadCampaignFile,
} from "@/shared/api/campaign";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import {
  campaignDraftActions as A,
  useCampaignDraft,
  useCampaignDraftDispatch,
  useToast,
} from "@/shared/slices";
import { parseHeaderRow, parseRow } from "../lib/columns";
import { localId } from "../lib/localId";

/**
 * Exclude files: upload (fileType "exclude"), preview, delete — never processed, no primary or mapping.
 * Uses the caller's upload / remove requests, so "busy" stays one state for every file.
 */
export function useExcludeFiles({
  channelId,
  upload,
  remove,
}: {
  channelId: number | undefined;
  upload: ReturnType<typeof useUploadCampaignFile>;
  remove: ReturnType<typeof useRemoveCampaignFile>;
}) {
  const draft = useCampaignDraft();
  const dispatch = useCampaignDraftDispatch();
  const toast = useToast();
  const campaignId = draft.campaignId;

  const addExclude = (picked: File[]) => {
    if (!campaignId || channelId === undefined) return;
    const taken = new Set(draft.excludeFiles.map((f) => f.name));
    picked.forEach((file) => {
      if (taken.has(file.name))
        return void toast.error(T.duplicateFile(truncateText(file.name)));
      taken.add(file.name);
      const id = localId();
      dispatch(
        A.excludeFileAdded({
          id,
          name: file.name,
          size: file.size,
          type: file.type || "text/csv",
        }),
      );
      upload.mutate(
        {
          params: {
            fileType: "exclude",
            isPrimary: false,
            tucId: CURRENT_TUC_ID,
            campaignId,
            fileName: file.name,
            channelId,
          },
          file,
        },
        {
          onSuccess: (response) => {
            const info = response[file.name] ?? Object.values(response)[0];
            if (!info || info.status !== "success") {
              logger.warn(
                LOG_TEXT.campaign.uploadRejected(file.name),
                response,
              );
              dispatch(A.excludeFileFailed(id));
              return void toast.error(T.uploadError(truncateText(file.name)));
            }
            dispatch(
              A.excludeFileUploaded({
                id,
                columns: parseHeaderRow(info.topLines[0]),
                totalLines: info.totalLines,
                preview: info.topLines.map(parseRow),
              }),
            );
          },
          onError: (error) => {
            logger.error(LOG_TEXT.campaign.uploadFailed(file.name));
            dispatch(A.excludeFileFailed(id));
            toast.error(
              isApiError(error)
                ? error.message
                : T.uploadError(truncateText(file.name)),
            );
          },
        },
      );
    });
  };

  const removeExclude = (id: string) => {
    const file = draft.excludeFiles.find((f) => f.id === id);
    if (!file || !campaignId) return;
    if (file.status === "failed")
      return void dispatch(A.excludeFileRemoved(id));
    remove.mutate(
      {
        fileType: "exclude",
        tucId: CURRENT_TUC_ID,
        campaignId,
        fileName: file.name,
      },
      {
        onSuccess: () => dispatch(A.excludeFileRemoved(id)),
        onError: () => {
          logger.error(LOG_TEXT.campaign.removeFailed(file.name));
          toast.error(T.removeFailed);
        },
      },
    );
  };

  /** Turning "Exclude numbers" off deletes every exclude file on the server too (warcs). */
  const toggleExclude = (on: boolean) => {
    if (!on && campaignId) {
      draft.excludeFiles
        .filter((f) => f.status === "ready")
        .forEach((f) =>
          remove.mutate({
            fileType: "exclude",
            tucId: CURRENT_TUC_ID,
            campaignId,
            fileName: f.name,
          }),
        );
    }
    dispatch(A.excludeToggled(on));
  };

  return { add: addExclude, remove: removeExclude, toggle: toggleExclude };
}
