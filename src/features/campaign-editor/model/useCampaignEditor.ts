import { useEffect, useMemo, useState } from "react";
import {
  CAMPAIGN_EDITOR_TEXT as T,
  CAMPAIGN_VALIDATION_TEXT as V,
} from "@/shared/config/constants";
import { isApiError } from "@/shared/api/core";
import {
  useCampaignDetail,
  useCheckCampaignName,
  useSaveCampaign,
  useScheduleCampaign,
} from "@/shared/api/campaign";
import { CURRENT_TUC_ID, getUpdateBy } from "@/shared/config/session";
import {
  campaignDraftActions as A,
  createInitialCampaignDraft,
  useCampaignDraft,
  useCampaignDraftDispatch,
  useToast,
  type CampaignEditorMode,
} from "@/shared/slices";
import {
  CAMPAIGN_CHANNELS,
  CAMPAIGN_NAME_MIN,
  buildCampaignUpdateRequest,
  defaultCampaignTitle,
  draftFromDetail,
  isTitleConfirmed,
  validateCampaign,
  type CampaignIssue,
  type CampaignSection,
} from "@/entities/campaign";
import { useCampaignFiles } from "./useCampaignFiles";
import { useCampaignSender } from "./useCampaignSender";

export interface CampaignEditorTarget {
  mode: CampaignEditorMode;
  /** The campaign to edit, or the new campaign a clone created. */
  campaignId: string | null;
}

export type NameStatus = "idle" | "checking" | "taken" | "error";

/**
 * One editor for create, edit and clone. The draft lives in Redux: create starts empty,
 * edit / clone read GET campaigns/{id} into it. Every request is built from it.
 */
export function useCampaignEditor(
  target: CampaignEditorTarget,
  onDone: () => void,
) {
  const draft = useCampaignDraft();
  const dispatch = useCampaignDraftDispatch();
  const toast = useToast();
  const sender = useCampaignSender();
  const files = useCampaignFiles(sender.channelId);
  // A draft for this same page survives a refresh (persisted slice): keep it instead of starting over.
  const [restored] = useState(
    () =>
      draft.mode === target.mode &&
      (target.mode === "create"
        ? draft.title !== ""
        : draft.campaignId === target.campaignId),
  );
  // A restored draft does not reload the campaign (it would overwrite unsaved changes).
  const detail = useCampaignDetail(
    target.mode === "create" || restored ? null : target.campaignId,
  );
  const checkName = useCheckCampaignName();
  const save = useSaveCampaign();
  const schedule = useScheduleCampaign();
  const [nameStatus, setNameStatus] = useState<NameStatus>("idle");
  // After the first Launch attempt the issues follow the draft live, so each fix clears its own message.
  const [showIssues, setShowIssues] = useState(false);
  const issues = useMemo<CampaignIssue[]>(
    () => (showIssues ? validateCampaign(draft) : []),
    [showIssues, draft],
  );
  const [confirmLaunch, setConfirmLaunch] = useState(false);
  // Which sections are open: the user toggles them; Launch opens the first one with a problem.
  const [openSections, setOpenSections] = useState<
    ReadonlySet<CampaignSection>
  >(new Set());
  const setSectionOpen = (section: CampaignSection, open: boolean) =>
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (open) next.add(section);
      else next.delete(section);
      return next;
    });

  // Start the session: a restored draft as it was; else empty for create, the saved campaign for edit / clone.
  // (The draft is cleared when the user leaves these pages, not on unmount, so a refresh keeps it.)
  useEffect(() => {
    if (restored) return void dispatch(A.interruptedUploadsFailed());
    // New campaign: prefilled title and the first channel, like warcs.
    if (target.mode === "create")
      dispatch(
        A.draftStarted({
          ...createInitialCampaignDraft("create"),
          title: defaultCampaignTitle(),
          channel: CAMPAIGN_CHANNELS[0],
        }),
      );
  }, [restored, target.mode, dispatch]);
  // Edit / clone: load the campaign once, from a fresh fetch (never a cached copy from before the last
  // save), and never again after that, so a background refetch can't wipe what the user changed.
  const loaded = draft.campaignId === target.campaignId;
  useEffect(() => {
    if (
      !restored &&
      target.mode !== "create" &&
      !loaded &&
      detail.data &&
      !detail.isFetching
    )
      dispatch(A.draftStarted(draftFromDetail(detail.data, target.mode)));
  }, [restored, target.mode, loaded, detail.data, detail.isFetching, dispatch]);

  const isSaved = target.mode !== "create";
  const nameLocked = isSaved;
  // Only a saved campaign keeps its channel; while creating it can change any time (warcs).
  const channelLocked = isSaved;

  const title = draft.title.trim();
  const titleConfirmed = isTitleConfirmed(draft);

  /** The "Check" button (warcs): a free title gives the campaign its id and unlocks the sections. */
  const checkTitle = async () => {
    if (nameLocked || title.length < CAMPAIGN_NAME_MIN || titleConfirmed)
      return;
    setNameStatus("checking");
    try {
      const response = await checkName.mutateAsync({
        id: draft.campaignId ?? "",
        title,
        tuc_id: CURRENT_TUC_ID,
      });
      if (response.already_exists) return setNameStatus("taken");
      dispatch(A.titleConfirmed({ title, campaignId: response.campaign_id }));
      setNameStatus("idle");
      toast.success(T.nameFree);
    } catch {
      setNameStatus("error");
      toast.error(T.nameCheckFailed);
    }
  };

  // Typing again clears the old "taken" result.
  useEffect(
    () => setNameStatus((s) => (s === "taken" ? "idle" : s)),
    [draft.title],
  );

  // Only "taken" is shown under the field; length rules are explained by the Check button's tooltip.
  const nameError = nameStatus === "taken" ? V.nameTaken : undefined;

  const send = async (launch: boolean) => {
    if (!draft.campaignId || sender.channelId === undefined) return;
    const request = buildCampaignUpdateRequest(draft, {
      channelId: sender.channelId,
      tucId: CURRENT_TUC_ID,
      updateBy: getUpdateBy(),
    });
    try {
      await save.mutateAsync({ request, launch });
    } catch (error) {
      toast.error(isApiError(error) ? error.message : T.saveFailed);
      return;
    }
    if (!launch) {
      toast.success(T.saved);
      return onDone();
    }
    try {
      await schedule.mutateAsync({
        tucId: CURRENT_TUC_ID,
        campaignId: draft.campaignId,
      });
      toast.success(T.launched);
      onDone();
    } catch (error) {
      toast.error(isApiError(error) ? error.message : T.launchFailed);
    }
  };

  const requestLaunch = () => {
    const found = validateCampaign(draft);
    setShowIssues(true);
    const first = found[0];
    if (first) {
      // One section at a time (like the template editors): open it, scroll to it, name it in the toast.
      if (first.section !== "details") setSectionOpen(first.section, true);
      window.requestAnimationFrame(() =>
        document
          .querySelector(`[data-section="${first.section}"]`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
      toast.error(
        T.fixErrorsAt(
          first.section === "details"
            ? T.detailsSection
            : T.sections[first.section],
        ),
      );
      return;
    }
    setConfirmLaunch(true);
  };

  return {
    target,
    draft,
    dispatch,
    sender,
    files,
    isLoading:
      !restored && target.mode !== "create" && (detail.isPending || !loaded),
    loadFailed: !restored && detail.isError,
    nameStatus,
    nameError,
    nameLocked,
    channelLocked,
    checkTitle,
    titleConfirmed,
    /** Until the title is checked every section stays closed and locked (warcs). */
    sectionsLocked: !titleConfirmed,
    canCheckTitle:
      !nameLocked && !titleConfirmed && title.length >= CAMPAIGN_NAME_MIN,
    issues,
    issuesOf: (section: CampaignIssue["section"]) =>
      issues.filter((i) => i.section === section).map((i) => i.message),
    isSectionOpen: (section: CampaignSection) => openSections.has(section),
    setSectionOpen,
    canSaveDraft: isTitleConfirmed(draft) && sender.channelId !== undefined,
    isSaving: save.isPending || schedule.isPending,
    saveDraft: () => void send(false),
    requestLaunch,
    confirmLaunch,
    closeLaunch: () => setConfirmLaunch(false),
    launch: () => {
      setConfirmLaunch(false);
      void send(true);
    },
  };
}

export type CampaignEditorState = ReturnType<typeof useCampaignEditor>;
