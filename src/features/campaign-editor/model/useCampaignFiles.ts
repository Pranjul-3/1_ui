import { truncateText } from "@/shared/ui/reusablecomponent";
import { useEffect, useRef } from "react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { isApiError } from "@/shared/api/core";
import {
  useProcessCampaignFiles,
  useRemoveCampaignFile,
  useSetPrimaryCampaignFile,
  useUploadCampaignFile,
} from "@/shared/api/campaign";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import {
  campaignDraftActions as A,
  useCampaignDraft,
  useCampaignDraftDispatch,
  useToast,
  type CampaignDraftFile,
} from "@/shared/slices";
import type { CampaignInputMethod } from "@/shared/api/campaign";
import { guessRecipientColumn, parseHeaderRow, parseRow } from "../lib/columns";

/** warcs Copy Paste: the numbers become this one-column file. */
export const PASTED_FILE_NAME = "pasted_numbers.csv";
export const PASTED_HEADER = "Number";
export const PASTE_MAX_NUMBERS = 100_000;

/** Numbers in the pasted text (commas, spaces or new lines between them). */
export const pastedNumbers = (text: string) =>
  text
    .split(/[,\s]+/)
    .map((n) => n.trim())
    .filter(Boolean);

let localSeq = 0;
const localId = () =>
  `file-${Date.now().toString(36)}-${(localSeq++).toString(36)}`;

/** Upload / remove / primary / process: every call updates the draft in Redux, nothing is kept here. */
export function useCampaignFiles(channelId: number | undefined) {
  const draft = useCampaignDraft();
  const dispatch = useCampaignDraftDispatch();
  const toast = useToast();
  const upload = useUploadCampaignFile();
  const remove = useRemoveCampaignFile();
  const setPrimary = useSetPrimaryCampaignFile();
  const processFiles = useProcessCampaignFiles();
  const campaignId = draft.campaignId;

  /** Uploads files; `then` runs with the new draft file ids once every upload answered. */
  /** `replacing`: a file being swapped for a new copy under the same name (Copy Paste). */
  const add = (
    picked: File[],
    primaryFirst = draft.files.length === 0,
    then?: (ids: string[]) => void,
    replacing?: string,
  ) => {
    if (!campaignId || channelId === undefined) return;
    // The same name (with extension) can't be uploaded twice: the server keeps files by name.
    const taken = new Set(
      draft.files.map((f) => f.name).filter((name) => name !== replacing),
    );
    const files = picked.filter((file) => {
      if (taken.has(file.name)) {
        toast.error(T.duplicateFile(truncateText(file.name)));
        return false;
      }
      taken.add(file.name);
      return true;
    });
    if (!files.length) return;
    const ids: string[] = [];
    let pending = files.length;
    const settle = () => {
      pending -= 1;
      if (pending === 0) then?.(ids);
    };
    files.forEach((file, i) => {
      const id = localId();
      ids.push(id);
      const isPrimary = primaryFirst && i === 0;
      dispatch(
        A.fileAdded({
          id,
          name: file.name,
          size: file.size,
          type: file.type || "text/csv",
        }),
      );
      upload.mutate(
        {
          params: {
            fileType: "input",
            isPrimary,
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
              dispatch(A.fileFailed(id));
              toast.error(T.uploadError(truncateText(file.name)));
              return settle();
            }
            const columns = parseHeaderRow(info.topLines[0]);
            dispatch(
              A.fileUploaded({
                id,
                columns,
                totalLines: info.totalLines,
                preview: info.topLines.map(parseRow),
                recipientColumn: guessRecipientColumn(columns),
              }),
            );
            settle();
          },
          onError: (error) => {
            dispatch(A.fileFailed(id));
            toast.error(
              isApiError(error)
                ? error.message
                : T.uploadError(truncateText(file.name)),
            );
            settle();
          },
        },
      );
    });
  };

  /* ---------- exclude files: upload (fileType "exclude"), preview, delete; never processed ---------- */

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
        onError: () => toast.error(T.removeFailed),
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

  /** Removing the primary file makes the next file primary, on the server too (set_primary). */
  const removeFile = (id: string) => {
    const file = draft.files.find((f) => f.id === id);
    if (!file || !campaignId) return;
    const nextPrimary = file.isPrimary
      ? draft.files.find((f) => f.id !== id)
      : undefined;
    const done = () => {
      dispatch(A.fileRemoved(id));
      if (nextPrimary?.status === "ready")
        setPrimary.mutate(
          { tucId: CURRENT_TUC_ID, campaignId, fileName: nextPrimary.name },
          { onError: () => toast.error(T.primaryFailed) },
        );
    };
    // A failed upload never reached the server.
    if (file.status === "failed") return done();
    remove.mutate(
      {
        fileType: "input",
        tucId: CURRENT_TUC_ID,
        campaignId,
        fileName: file.name,
      },
      {
        onSuccess: done,
        onError: () => toast.error(T.removeFailed),
      },
    );
  };

  const makePrimary = (id: string) => {
    const file = draft.files.find((f) => f.id === id);
    if (!file || !campaignId) return;
    setPrimary.mutate(
      { tucId: CURRENT_TUC_ID, campaignId, fileName: file.name },
      {
        onSuccess: () => dispatch(A.primaryChosen(id)),
        onError: () => toast.error(T.primaryFailed),
      },
    );
  };

  /** Removes every uploaded file on the server, then switches the method (warcs clears files on switch). */
  const switchMethod = (method: CampaignInputMethod) => {
    if (campaignId) {
      draft.files
        .filter((f) => f.status === "ready")
        .forEach((f) =>
          remove.mutate({
            fileType: "input",
            tucId: CURRENT_TUC_ID,
            campaignId,
            fileName: f.name,
          }),
        );
    }
    // Phonebook has no exclude files: drop them (server too).
    if (method === "phonebook" && draft.excludeNumbers) toggleExclude(false);
    dispatch(A.methodChosen(method));
  };

  const ready = draft.files.filter((f) => f.status === "ready");
  // Every file uploaded and its recipient column confirmed in the modal.
  const canProcess =
    !!campaignId &&
    channelId !== undefined &&
    ready.length > 0 &&
    ready.length === draft.files.length &&
    ready.every((f) => f.columnConfirmed && f.recipientColumn !== null);

  const runProcessing = (
    files: Array<
      Pick<CampaignDraftFile, "name" | "columns" | "recipientColumn">
    >,
    onFail?: () => void,
    isCurrent: () => boolean = () => true,
  ) => {
    if (!campaignId || channelId === undefined) return;
    processFiles.mutate(
      {
        tuc_id: CURRENT_TUC_ID,
        campaign_uuid: campaignId,
        recipient_mapping: files.map((f) => ({
          file_name: f.name,
          recipient_header_name: f.columns[f.recipientColumn ?? 0] ?? "",
          recipient_header_number: f.recipientColumn ?? 0,
        })),
        options: {
          exclude_duplicates: draft.options.removeDuplicates,
          exclude_invalid_numbers: true,
        },
        channel_id: channelId,
      },
      {
        onSuccess: (response) => {
          if (!isCurrent()) return;
          dispatch(A.filesProcessed(response.file_wise_counts));
          toast.success(T.processed);
        },
        onError: (error) => {
          onFail?.();
          toast.error(isApiError(error) ? error.message : T.processFailed);
        },
      },
    );
  };
  /*
   * Automatic processing: every change to the files (add, remove, primary, recipient column, duplicates
   * option) clears `counts` in the slice; once all files are ready again, start_processing runs by itself.
   * A failed run is not retried for the same files until something changes.
   */
  const processKey = `${campaignId}|${draft.options.removeDuplicates}|${draft.files.map((f) => `${f.name}:${f.status}:${f.recipientColumn}`).join(",")}`;
  const failedKey = useRef<string | null>(null);
  // Results for files that changed meanwhile are dropped (the effect then runs again for the new set).
  const latestKey = useRef(processKey);
  latestKey.current = processKey;
  const needsProcessing =
    draft.method !== "phonebook" &&
    draft.counts === null &&
    canProcess &&
    !processFiles.isPending &&
    failedKey.current !== processKey;
  useEffect(() => {
    if (!needsProcessing) return;
    processFiles.reset();
    const key = processKey;
    runProcessing(
      ready,
      () => (failedKey.current = key),
      () => latestKey.current === key,
    );
    // `ready` / `runProcessing` change with the key; the key decides when to run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsProcessing, processKey]);

  /**
   * Copy Paste (warcs): "Number" + one number per line → pasted_numbers.csv, uploaded as the only
   * (primary) file and processed straight away. A previous pasted file is replaced.
   */
  const addPasted = (numbers: string[]) => {
    if (!campaignId) return;
    const previous = draft.files.find((f) => f.name === PASTED_FILE_NAME);
    if (previous) {
      if (previous.status === "ready")
        remove.mutate({
          fileType: "input",
          tucId: CURRENT_TUC_ID,
          campaignId,
          fileName: previous.name,
        });
      dispatch(A.fileRemoved(previous.id));
    }
    const file = new File(
      [`${PASTED_HEADER}\n${numbers.join("\n")}`],
      PASTED_FILE_NAME,
      { type: "text/csv" },
    );
    // The only column is "Number": no recipient-column question; processed automatically once ready.
    add(
      [file],
      true,
      ([id]) => id && dispatch(A.recipientColumnChosen({ id, column: 0 })),
      PASTED_FILE_NAME,
    );
  };

  return {
    add: (files: File[]) => add(files),
    addExclude,
    removeExclude,
    toggleExclude,
    addPasted,
    switchMethod,
    remove: removeFile,
    makePrimary,
    canProcess,
    isProcessing: processFiles.isPending,
    /** Files are stored under the campaign id, which the name check gives. */
    canUpload: !!campaignId && channelId !== undefined,
    busyId: remove.isPending
      ? remove.variables?.fileName
      : setPrimary.isPending
        ? setPrimary.variables?.fileName
        : undefined,
  };
}

export type CampaignFilesState = ReturnType<typeof useCampaignFiles>;
