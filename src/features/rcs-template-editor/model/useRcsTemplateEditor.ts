import { useEffect, useMemo, useReducer, useState } from "react";
import { useNavigate } from "react-router";
import { useLeaveGuard } from "@/shared/lib";
import { RCS_EDITOR_TEXT as T } from "@/shared/config/constants";
import { ROUTE_PATHS } from "@/shared/config/navigation";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import { isApiError } from "@/shared/api";
import {
  buildCreateSubmission,
  buildUpdateSubmission,
  useCreateRcsTemplate,
  useGetRcsTemplateById,
  useUpdateRcsTemplate,
  type RcsRichTemplateData,
  type RcsSuggestion,
  type RcsTemplateType,
  type SubmissionInput,
} from "@/shared/api/rcs-template";
import {
  TEMPLATE_NAME_ALLOWED_INPUT,
  draftFromDetail,
  draftMultimedia,
  validateTemplate,
} from "@/entities/rcs-template";
import { useToast } from "@/shared/slices";
import { firstErrorLocation } from "../lib/errorLocation";
import { findSelectionForBot, useRcsSender } from "@/features/rcs-sender";
import {
  readSuggestions,
  withDefaultDomain,
  writeSuggestions,
  type SuggestionScope,
} from "../lib/templateData";
import { useDomainOptions } from "@/shared/api/domain-options";
import { editorReducer, initialEditorState } from "./editorReducer";
import { useMediaPicker } from "./useMediaPicker";

/** Everything the create / edit screen needs. Pass `templateId` to edit. */
export function useRcsTemplateEditor(templateId?: number) {
  const isEdit = templateId !== undefined;
  const navigate = useNavigate();
  const sender = useRcsSender(CURRENT_TUC_ID);
  const detail = useGetRcsTemplateById(templateId);
  const [state, dispatch] = useReducer(editorReducer, initialEditorState);
  const { draft } = state;
  // The draft as everything reads it: tracking buttons get the first domain once the domains load.
  const domains = useDomainOptions(CURRENT_TUC_ID);
  const data = useMemo(
    () => withDefaultDomain(draft.data, domains.data?.[0]),
    [draft.data, domains.data],
  );
  const media = useMediaPicker(data, dispatch);
  const createMutation = useCreateRcsTemplate();
  const updateMutation = useUpdateRcsTemplate();

  /* ---------- edit mode: load template + its sender selection once ---------- */
  const [loaded, setLoaded] = useState(false);
  const { setSelection } = sender;
  // Only a finished fetch is used: the cache may still hold the copy from before the last save.
  useEffect(() => {
    if (
      !isEdit ||
      loaded ||
      !detail.data ||
      detail.isFetching ||
      !sender.business
    )
      return;
    setLoaded(true);
    dispatch({ type: "init", draft: draftFromDetail(detail.data) });
    const selection = findSelectionForBot(sender.business, detail.data.bot_id);
    if (selection) setSelection(selection);
  }, [
    isEdit,
    loaded,
    detail.data,
    detail.isFetching,
    sender.business,
    setSelection,
  ]);

  /* ---------- validation: live once the user has tried to submit ---------- */
  const [showErrors, setShowErrors] = useState(false);
  const senderProfile = sender.profileName;
  const messageTypeId =
    sender.messageTypeId !== null ? String(sender.messageTypeId) : null;
  const providerKey = sender.providerKey;
  const allErrors = useMemo(
    () => validateTemplate(data, { senderProfile, messageTypeId, providerKey }),
    [data, senderProfile, messageTypeId, providerKey],
  );
  const errors = showErrors ? { ...allErrors, ...media.errors } : media.errors;

  /* ---------- submit ---------- */
  const [confirmOpen, setConfirmOpen] = useState(false);
  /** Carousel card being edited (shared by the card tabs and the suggestions section). */
  const [activeCard, setActiveCard] = useState(0);
  const toast = useToast();

  const requestSubmit = () => {
    setShowErrors(true);
    const first = firstErrorLocation(Object.keys(allErrors), data.type);
    if (first) {
      // Carousel: open that card so its fields are on screen, then scroll to the field.
      if (first.card) setActiveCard(first.card - 1);
      window.requestAnimationFrame(() =>
        document
          .querySelector(`[data-field="${CSS.escape(first.key)}"]`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
      // One place at a time: section (and card) of the first problem only.
      toast.error(T.fixErrorsAt(T.errorSections[first.section], first.card));
      return;
    }
    setConfirmOpen(true);
  };

  const submit = async () => {
    if (!sender.botId || !sender.providerKey) return;
    const input: SubmissionInput = {
      base: {
        template_name: data.name,
        template_type: data.type,
        template_id: isEdit
          ? (detail.data?.onextel_template_id ?? "")
          : `template-${Date.now()}`,
        update_by: "",
        tuc_id: String(CURRENT_TUC_ID),
        bot_id: sender.botId,
      },
      providerKey: sender.providerKey,
      richTemplateData: data,
      multimedia: draftMultimedia(draft),
    };
    try {
      if (isEdit)
        await updateMutation.mutateAsync({
          body: buildUpdateSubmission(String(templateId), input),
        });
      else
        await createMutation.mutateAsync({
          body: buildCreateSubmission(input),
        });
      // The list then shows templates of the sender this one was saved with.
      sender.remember();
      toast.success(isEdit ? T.updated : T.created);
      leaveGuard.allowLeave(); // saved: nothing to discard
      navigate(ROUTE_PATHS.templateRcs);
    } catch (error) {
      toast.error(isApiError(error) ? error.message : T.submitFailed);
    }
  };

  /* ---------- discard ---------- */
  // Leaving with unsaved changes — Cancel, sidebar, breadcrumb, browser back — asks first (the guard
  // holds the navigation); reload / closing the tab gets the browser's own prompt.
  const leaveGuard = useLeaveGuard(state.dirty);
  const leave = () => navigate(ROUTE_PATHS.templateRcs);
  const cancel = leave;

  return {
    isEdit,
    activeCard,
    setActiveCard,
    // The edit form also needs the sender profiles: if they fail, say so instead of loading forever.
    isLoading: isEdit && !loaded && !detail.isError && !sender.isError,
    loadError: detail.isError
      ? detail.error.message
      : isEdit && !loaded && sender.isError
        ? T.senderLoadFailed
        : null,
    sender,
    data: data,
    errors,
    media,
    noProvider:
      !!sender.messageTypeId && !sender.providerKey && !sender.isLoading,
    setName: (name: string) => {
      if (!isEdit && TEMPLATE_NAME_ALLOWED_INPUT.test(name))
        dispatch({ type: "setName", name });
    },
    setTemplateType: (templateType: RcsTemplateType) =>
      dispatch({ type: "setTemplateType", templateType }),
    update: (update: (data: RcsRichTemplateData) => RcsRichTemplateData) =>
      dispatch({ type: "update", update }),
    suggestions: (scope: SuggestionScope) => readSuggestions(data, scope),
    setSuggestions: (scope: SuggestionScope, list: RcsSuggestion[]) =>
      dispatch({
        type: "update",
        update: (d) => writeSuggestions(d, scope, list),
      }),
    isSubmitting: createMutation.isPending || updateMutation.isPending,
    requestSubmit,
    confirmOpen,
    closeConfirm: () => setConfirmOpen(false),
    submit,
    cancel,
    discardOpen: leaveGuard.blocked,
    closeDiscard: leaveGuard.stay,
    confirmDiscard: leaveGuard.leave,
    leave,
  };
}

export type RcsTemplateEditorState = ReturnType<typeof useRcsTemplateEditor>;
