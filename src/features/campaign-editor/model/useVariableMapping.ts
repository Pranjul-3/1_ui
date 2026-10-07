import { truncateText } from "@/shared/ui/reusablecomponent";
import { useMemo, useState } from "react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { isApiError } from "@/shared/api/core";
import { useUploadCampaignMedia } from "@/shared/api/campaign";
import { campaignDraftActions as A, useToast } from "@/shared/slices";
import {
  GIF_MAX_BYTES,
  groupVariables,
  isVariableFilled,
  primaryFile,
  variableItems,
  type VariableItem,
} from "@/entities/campaign";
import { columnOptions } from "../lib/columns";
import type { CampaignEditorState } from "./useCampaignEditor";

/** Everything the variable mapping screen needs: items, groups, search, mapped count, media uploads. */
export function useVariableMapping(e: CampaignEditorState) {
  const { draft, dispatch } = e;
  const toast = useToast();
  const upload = useUploadCampaignMedia();
  const [query, setQuery] = useState("");
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  const primary = primaryFile(draft);
  const isPhonebook = draft.method === "phonebook";
  const columns =
    !isPhonebook && primary?.status === "ready" ? primary.columns : [];
  const canUseColumns = columns.length > 0;
  const options = useMemo(() => columnOptions(columns), [columns]);

  const items = useMemo(
    () => variableItems(draft.template.slots),
    [draft.template.slots],
  );
  const filled = (item: VariableItem) =>
    isVariableFilled(item, draft.variables[item.index], canUseColumns);

  const q = query.trim().toLowerCase();
  const groups = groupVariables(
    q ? items.filter((item) => item.name.toLowerCase().includes(q)) : items,
  );

  // Media upload (warcs upload/wa/mediaupload): WhatsApp only (the sending number goes with it), so RCS has no
  // Upload at all. Upload fills the fixed link; a media variable can still take a column instead (warcs allows it).
  const canUpload = draft.channel === "whatsapp";
  const phoneNumber = canUpload ? draft.sender.phoneNumbers[0] : undefined;
  const uploadBlockedReason = !phoneNumber
    ? T.vars.uploadNeedsNumber
    : undefined;

  const uploadMedia = (item: VariableItem, file: File) => {
    if (!phoneNumber) return;
    if (item.media === "GIF" && file.size > GIF_MAX_BYTES)
      return void toast.error(T.vars.gifTooBig);
    setUploadingIndex(item.index);
    upload.mutate(
      { phoneNumber, file },
      {
        onSuccess: (response) => {
          dispatch(
            A.variableChanged({
              index: item.index,
              patch: {
                mode: "static",
                value: response.onextel_media_url,
                fileName: file.name,
              },
            }),
          );
          toast.success(T.vars.uploaded(truncateText(file.name)));
        },
        onError: (error) =>
          toast.error(isApiError(error) ? error.message : T.vars.uploadFailed),
        onSettled: () => setUploadingIndex(null),
      },
    );
  };

  return {
    items,
    groups,
    total: items.length,
    filled,
    query,
    setQuery,
    options,
    canUseColumns,
    isPhonebook,
    canUpload,
    uploadBlockedReason,
    uploadingIndex,
    uploadMedia,
  };
}

export type VariableMappingState = ReturnType<typeof useVariableMapping>;
