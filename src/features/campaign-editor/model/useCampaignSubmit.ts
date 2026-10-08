import { useState } from "react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { isApiError } from "@/shared/api/core";
import {
  useRescheduleCampaign,
  useSaveCampaign,
  useScheduleCampaign,
  useSendTestCampaign,
} from "@/shared/api/campaign";
import { CURRENT_TUC_ID, getUpdateBy } from "@/shared/config/session";
import {
  campaignDraftActions as A,
  useCampaignDraft,
  useCampaignDraftDispatch,
  useToast,
  type CampaignEditorMode,
} from "@/shared/slices";
import {
  buildCampaignUpdateRequest,
  testIssues,
  testPayloadOf,
  validateCampaign,
  type CampaignSection,
} from "@/entities/campaign";

interface SubmitOptions {
  mode: CampaignEditorMode;
  channelId: number | undefined;
  setSectionOpen: (section: CampaignSection, open: boolean) => void;
  onDone: () => void;
}

/** Save draft, launch (with its confirmation) and the test campaign dialog. */
export function useCampaignSubmit({
  mode,
  channelId,
  setSectionOpen,
  onDone,
}: SubmitOptions) {
  const draft = useCampaignDraft();
  const dispatch = useCampaignDraftDispatch();
  const toast = useToast();
  const save = useSaveCampaign();
  const schedule = useScheduleCampaign();
  const reschedule = useRescheduleCampaign();
  const sendTestRequest = useSendTestCampaign();
  // Which dialog is open is view-only, so local.
  const [testOpen, setTestOpen] = useState(false);
  const [confirmLaunch, setConfirmLaunch] = useState(false);

  const send = async (launch: boolean) => {
    if (!draft.campaignId || channelId === undefined) return;
    const request = buildCampaignUpdateRequest(draft, {
      channelId,
      tucId: CURRENT_TUC_ID,
      updateBy: getUpdateBy(),
    });
    try {
      await save.mutateAsync(request);
    } catch (error) {
      toast.error(isApiError(error) ? error.message : T.saveFailed);
      return;
    }
    if (!launch) {
      toast.success(T.saved);
      return onDone();
    }
    try {
      // Reschedule mode (warcs): the final call is reschedule instead of schedule.
      const params = { tucId: CURRENT_TUC_ID, campaignId: draft.campaignId };
      if (mode === "reschedule") {
        await reschedule.mutateAsync(params);
        toast.success(T.rescheduled);
      } else {
        await schedule.mutateAsync(params);
        toast.success(T.launched);
      }
      onDone();
    } catch (error) {
      toast.error(isApiError(error) ? error.message : T.launchFailed);
    }
  };

  /**
   * Checks everything against the moment of the click (times included). One problem at a time, top to
   * bottom: open and scroll to its section, and say it in a toast ("Batching: …"). True when all is right.
   */
  const checkBeforeSend = () => {
    const first = validateCampaign(draft, new Date())[0];
    if (!first) return true;
    if (first.section !== "details") setSectionOpen(first.section, true);
    window.requestAnimationFrame(() =>
      document
        .querySelector(`[data-section="${first.section}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
    toast.error(
      T.issueToast(
        first.section === "details"
          ? T.detailsSection
          : T.sections[first.section],
        first.message,
      ),
    );
    return false;
  };

  // Closing the test dialog (any way, or after sending) clears its state in Redux.
  const closeTest = () => {
    setTestOpen(false);
    dispatch(A.testCleared());
  };

  /**
   * Test campaign (warcs use-campaign-test-flow): check the numbers and values, save the campaign with
   * its test settings, then send it to the test numbers. One problem at a time, as a toast.
   */
  const sendTest = async () => {
    const issue = testIssues(draft)[0];
    if (issue) {
      toast.error(
        issue.key === "numbersRequired"
          ? T.test.issues.numbersRequired
          : T.test.issues.valueRequired(issue.name),
      );
      return;
    }
    if (!draft.campaignId || channelId === undefined) return;
    const ctx = { channelId, tucId: CURRENT_TUC_ID, updateBy: getUpdateBy() };
    try {
      await save.mutateAsync(buildCampaignUpdateRequest(draft, ctx, true));
      await sendTestRequest.mutateAsync({
        tucId: CURRENT_TUC_ID,
        campaignId: draft.campaignId,
        body: testPayloadOf(draft),
      });
      toast.success(T.test.sent);
      closeTest();
    } catch (error) {
      toast.error(isApiError(error) ? error.message : T.test.failed);
    }
  };

  return {
    isSaving: save.isPending || schedule.isPending || reschedule.isPending,
    saveDraft: () => void send(false),
    requestLaunch: () => {
      if (checkBeforeSend()) setConfirmLaunch(true);
    },
    confirmLaunch,
    closeLaunch: () => setConfirmLaunch(false),
    launch: () => {
      setConfirmLaunch(false);
      // Time has passed since the dialog opened: check the times again at the moment of confirming.
      if (checkBeforeSend()) void send(true);
    },
    testOpen,
    openTest: () => setTestOpen(true),
    closeTest,
    sendTest,
    isTesting: sendTestRequest.isPending,
  };
}
