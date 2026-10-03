import { useEffect, useMemo, useReducer, useState } from "react";
import { useNavigate } from "react-router";
import { RCS_VALIDATION_TEXT as V, RCS_EDITOR_TEXT as T } from "@/shared/config/constants";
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
import { TEMPLATE_NAME_ALLOWED_INPUT, draftFromDetail, draftMultimedia, validateTemplate } from "@/entities/rcs-template";
import { useToast } from "@/shared/slices";
import { findSelectionForBot, useRcsSender } from "@/features/rcs-sender";
import { readSuggestions, writeSuggestions, type SuggestionScope } from "../lib/templateData";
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
  const media = useMediaPicker(draft.data, dispatch);
  const createMutation = useCreateRcsTemplate();
  const updateMutation = useUpdateRcsTemplate();

  /* ---------- edit mode: load template + its sender selection once ---------- */
  const [loaded, setLoaded] = useState(false);
  const { setSelection } = sender;
  useEffect(() => {
    if (!isEdit || loaded || !detail.data || !sender.business) return;
    setLoaded(true);
    dispatch({ type: "init", draft: draftFromDetail(detail.data) });
    const selection = findSelectionForBot(sender.business, detail.data.bot_id);
    if (selection) setSelection(selection);
  }, [isEdit, loaded, detail.data, sender.business, setSelection]);

  /* ---------- validation: live once the user has tried to submit ---------- */
  const [showErrors, setShowErrors] = useState(false);
  const senderProfile = sender.profileName;
  const messageTypeId = sender.messageTypeId !== null ? String(sender.messageTypeId) : null;
  const providerKey = sender.providerKey;
  const allErrors = useMemo(
    () => validateTemplate(draft.data, { senderProfile, messageTypeId, providerKey }),
    [draft.data, senderProfile, messageTypeId, providerKey],
  );
  const errors = showErrors ? { ...allErrors, ...media.errors } : media.errors;

  /* ---------- submit ---------- */
  const [confirmOpen, setConfirmOpen] = useState(false);
  const toast = useToast();

  const requestSubmit = () => {
    setShowErrors(true);
    const firstKey = Object.keys(allErrors)[0];
    if (firstKey) {
      document.querySelector(`[data-field="${CSS.escape(firstKey)}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      // A calendar time that has already passed gets its own message.
      const pastTime = Object.values(allErrors).find((m) => m === V.startTimeInPast || m === V.endTimeInPast);
      toast.error(pastTime ?? T.fixErrors);
      return;
    }
    setConfirmOpen(true);
  };

  const submit = async () => {
    if (!sender.botId || !sender.providerKey) return;
    const input: SubmissionInput = {
      base: {
        template_name: draft.data.name,
        template_type: draft.data.type,
        template_id: isEdit ? detail.data?.onextel_template_id ?? "" : `template-${Date.now()}`,
        update_by: "",
        tuc_id: String(CURRENT_TUC_ID),
        bot_id: sender.botId,
      },
      providerKey: sender.providerKey,
      richTemplateData: draft.data,
      multimedia: draftMultimedia(draft),
    };
    try {
      if (isEdit) await updateMutation.mutateAsync({ body: buildUpdateSubmission(String(templateId), input) });
      else await createMutation.mutateAsync({ body: buildCreateSubmission(input) });
      // The list then shows templates of the sender this one was saved with.
      sender.remember();
      toast.success(isEdit ? T.updated : T.created);
      navigate(ROUTE_PATHS.templateRcs);
    } catch (error) {
      toast.error(isApiError(error) ? error.message : T.submitFailed);
    }
  };

  /* ---------- discard ---------- */
  const [discardOpen, setDiscardOpen] = useState(false);
  const leave = () => navigate(ROUTE_PATHS.templateRcs);
  const cancel = () => (state.dirty ? setDiscardOpen(true) : leave());

  /** Carousel card being edited (shared by the card tabs and the suggestions section). */
  const [activeCard, setActiveCard] = useState(0);

  return {
    isEdit,
    activeCard,
    setActiveCard,
    isLoading: isEdit && !loaded && !detail.isError,
    loadError: detail.isError ? detail.error.message : null,
    sender,
    data: draft.data,
    errors,
    media,
    noProvider: !!sender.messageTypeId && !sender.providerKey && !sender.isLoading,
    setName: (name: string) => {
      if (!isEdit && TEMPLATE_NAME_ALLOWED_INPUT.test(name)) dispatch({ type: "setName", name });
    },
    setTemplateType: (templateType: RcsTemplateType) => dispatch({ type: "setTemplateType", templateType }),
    update: (update: (data: RcsRichTemplateData) => RcsRichTemplateData) => dispatch({ type: "update", update }),
    suggestions: (scope: SuggestionScope) => readSuggestions(draft.data, scope),
    setSuggestions: (scope: SuggestionScope, list: RcsSuggestion[]) => dispatch({ type: "update", update: (d) => writeSuggestions(d, scope, list) }),
    isSubmitting: createMutation.isPending || updateMutation.isPending,
    requestSubmit,
    confirmOpen,
    closeConfirm: () => setConfirmOpen(false),
    submit,
    cancel,
    discardOpen,
    closeDiscard: () => setDiscardOpen(false),
    leave,
  };
}

export type RcsTemplateEditorState = ReturnType<typeof useRcsTemplateEditor>;
