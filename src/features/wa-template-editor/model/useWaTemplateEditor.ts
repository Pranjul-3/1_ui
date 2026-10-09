import { useEffect, useMemo, useReducer, useState } from "react";
import { useNavigate } from "react-router";
import { useLeaveGuard } from "@/shared/lib";
import {
  WA_EDITOR_TEXT as T,
  WA_LANGUAGE_OPTIONS,
} from "@/shared/config/constants";
import { ROUTE_PATHS } from "@/shared/config/navigation";
import { CURRENT_TUC_ID, getUpdateBy } from "@/shared/config/session";
import { isApiError } from "@/shared/api/core";
import {
  useCreateWaTemplate,
  useGetWaTemplateById,
  useUpdateWaTemplate,
  type WaCategory,
} from "@/shared/api/wa-template";
import { useWabaOptions } from "@/shared/api/waba-details";
import { isWabaMmLite, useWabaMmLite } from "@/shared/api/waba-mmlite";
import {
  resolveWabaId,
  useSelectedWaba,
  useToast,
  useWaSetupChoice,
} from "@/shared/slices";
import {
  buildCreateRequest,
  buildUpdateRequest,
  createDraft,
  draftFromDetail,
  firstError,
  sectionsFor,
  validateDraft,
  WA_TYPES_BY_CATEGORY,
  type WaTemplateType,
} from "@/entities/wa-template";
import { waEditorReducer } from "./editorReducer";
import { useMediaUpload } from "./useMediaUpload";

export type WaEditorStep = "setup" | "edit";

/** Create (2 steps: set up → edit) or edit an existing WhatsApp template. */
export function useWaTemplateEditor(templateId?: number) {
  const isEdit = templateId !== undefined;
  const navigate = useNavigate();
  const toast = useToast();

  /* ---------- WABA (shared with the list) + MM Lite ---------- */
  const [selectedWaba, setSelectedWaba] = useSelectedWaba();
  const wabas = useWabaOptions(CURRENT_TUC_ID);
  const mmLite = useWabaMmLite(CURRENT_TUC_ID);
  const detail = useGetWaTemplateById(templateId);
  // Editing keeps the template's own WABA; creating uses the saved one while it exists, else the first
  // (derived like the list page — nothing written until the user picks).
  const wabaId = isEdit
    ? (detail.data?.bot_id ?? null)
    : resolveWabaId(selectedWaba, wabas.ids);
  const isMmLiteKnown = isWabaMmLite(mmLite.data, wabaId);
  const isMmLite = isMmLiteKnown === true;

  /* ---------- steps ---------- */
  const [step, setStep] = useState<WaEditorStep>(isEdit ? "edit" : "setup");
  // Kept in Redux (persisted) so a refresh doesn't lose the choice.
  const [choice, setChoice] = useWaSetupChoice();
  const setup = {
    category: choice.category,
    type: choice.templateType as WaTemplateType,
  };
  const [state, dispatch] = useReducer(waEditorReducer, undefined, () => ({
    draft: createDraft(setup.category, setup.type),
    dirty: false,
  }));
  // A GIF header needs an MM Lite WABA (warcs): when this one isn't, the draft is read with no header
  // (derived on every render, so validation, preview and the request all agree; nothing is rewritten).
  const draft = useMemo(
    () =>
      state.draft.header.format === "GIF" && isMmLiteKnown === false
        ? {
            ...state.draft,
            header: {
              ...state.draft.header,
              format: "NONE" as const,
              handle: "",
              previewUrl: "",
              fileName: "",
            },
          }
        : state.draft,
    [state.draft, isMmLiteKnown],
  );

  // Edit: load once, from a finished fetch (the cache may still hold the copy from before the last save).
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!isEdit || loaded || !detail.data || detail.isFetching) return;
    setLoaded(true);
    dispatch({ type: "init", draft: draftFromDetail(detail.data) });
  }, [isEdit, loaded, detail.data, detail.isFetching]);

  const chooseCategory = (category: WaCategory) =>
    setChoice(category, WA_TYPES_BY_CATEGORY[category][0]);
  const chooseType = (type: WaTemplateType) => setChoice(setup.category, type);

  /** Next: a new draft unless the same category/type is already being edited. */
  /** Next: a fresh draft for the chosen category / type. */
  const goToEdit = () => {
    if (step === "edit") return;
    if (
      draft.category !== setup.category ||
      draft.templateType !== setup.type ||
      !state.dirty
    ) {
      dispatch({
        type: "init",
        draft: createDraft(setup.category, setup.type),
      });
    }
    setShowErrors(false);
    setStep("edit");
  };

  /* ---------- validation ---------- */
  const [showErrors, setShowErrors] = useState(false);
  const allErrors = useMemo(
    () => validateDraft(draft, isMmLite),
    [draft, isMmLite],
  );
  const media = useMediaUpload(wabaId, dispatch);
  const errors = showErrors ? allErrors : {};
  const sections = sectionsFor(draft.category, draft.templateType, isMmLite);

  /* ---------- submit ---------- */
  const [confirmOpen, setConfirmOpen] = useState(false);
  const create = useCreateWaTemplate();
  const update = useUpdateWaTemplate();

  /** Carousel card shown in the card tabs (problems open their card). */
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const cardIds = draft.carousel.cards.map((c) => c.id);
  const activeCard = cardIds.includes(activeCardId ?? "")
    ? activeCardId
    : (cardIds[0] ?? null);

  const requestSubmit = () => {
    setShowErrors(true);
    const first = firstError(allErrors, cardIds);
    if (first) {
      if (first.cardId) setActiveCardId(first.cardId);
      window.requestAnimationFrame(() =>
        document
          .querySelector(`[data-field="${CSS.escape(first.key)}"]`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
      const section = T.errorSections[first.section];
      toast.error(
        T.fixErrorsAt(
          first.cardId
            ? T.errorSectionCard(section, cardIds.indexOf(first.cardId) + 1)
            : section,
        ),
      );
      return;
    }
    if (!wabaId) {
      toast.error(T.needsWaba);
      return;
    }
    setConfirmOpen(true);
  };

  const submit = async () => {
    if (!wabaId) return;
    const ctx = {
      botId: wabaId,
      tucId: String(CURRENT_TUC_ID),
      updateBy: getUpdateBy(),
    };
    try {
      if (isEdit && detail.data) {
        // No Meta id yet (Meta never accepted it): recreate by our id, as in warcs.
        const metaId = detail.data.meta_template_id;
        await update.mutateAsync({
          body: buildUpdateRequest(draft, ctx, metaId || String(templateId)),
          recreate: !metaId,
        });
        toast.success(T.updated);
        // The list opens on the WABA this template belongs to.
        setSelectedWaba(wabaId);
      } else {
        await create.mutateAsync(buildCreateRequest(draft, ctx));
        toast.success(T.created);
      }
      leaveGuard.allowLeave(); // saved: nothing to discard
      navigate(ROUTE_PATHS.templateWhatsapp);
    } catch (error) {
      toast.error(isApiError(error) ? error.message : T.submitFailed);
      // warcs: a 400 means the backend refused it for good, so go back to the list.
      if (isApiError(error) && error.status === 400) {
        leaveGuard.allowLeave();
        navigate(ROUTE_PATHS.templateWhatsapp);
      }
    }
  };

  /* ---------- leaving / going back (both ask first, like warcs and RCS) ---------- */
  // Leaving with unsaved changes — Cancel, sidebar, breadcrumb, browser back — asks first (the guard
  // holds the navigation); reload / closing the tab gets the browser's own prompt.
  const leaveGuard = useLeaveGuard(state.dirty);
  const [discardSetup, setDiscardSetup] = useState(false);
  const leave = () => navigate(ROUTE_PATHS.templateWhatsapp);
  /** Back to step 1 clears everything typed so far. */
  const resetToSetup = () => {
    media.reset();
    dispatch({ type: "init", draft: createDraft(setup.category, setup.type) });
    setShowErrors(false);
    setStep("setup");
  };

  return {
    isEdit,
    isLoading: isEdit && !loaded && !detail.isError,
    loadError: detail.isError ? detail.error.message : null,
    step,
    setup,
    chooseCategory,
    chooseType,
    goToEdit,
    backToSetup: () => (step === "edit" ? setDiscardSetup(true) : undefined),
    wabaId,
    wabaOptions: wabas.options,
    /** Shown as the sender in the preview. */
    wabaName: wabas.nameOf(wabaId),
    selectWaba: setSelectedWaba,
    isMmLite,
    isMmLiteKnown,
    draft,
    dispatch,
    errors,
    sections,
    activeCardId: activeCard,
    setActiveCardId,
    media,
    languageLabel:
      WA_LANGUAGE_OPTIONS.find((o) => o.value === draft.language)?.label ??
      draft.language,
    isSubmitting: create.isPending || update.isPending,
    requestSubmit,
    confirmOpen,
    closeConfirm: () => setConfirmOpen(false),
    submit,
    discardOpen: discardSetup || leaveGuard.blocked,
    cancel: leave,
    closeDiscard: () => {
      if (leaveGuard.blocked) leaveGuard.stay();
      setDiscardSetup(false);
    },
    confirmDiscard: () => {
      if (leaveGuard.blocked) leaveGuard.leave();
      else resetToSetup();
      setDiscardSetup(false);
    },
  };
}

export type WaTemplateEditorState = ReturnType<typeof useWaTemplateEditor>;
