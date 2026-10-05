import { useEffect, useMemo, useReducer, useState } from "react";
import { useNavigate } from "react-router";
import { WA_EDITOR_TEXT as T, WA_LANGUAGE_OPTIONS } from "@/shared/config/constants";
import { ROUTE_PATHS } from "@/shared/config/navigation";
import { CURRENT_TUC_ID, getUpdateBy } from "@/shared/config/session";
import { isApiError } from "@/shared/api/core";
import { useCreateWaTemplate, useGetWaTemplateById, useUpdateWaTemplate, type WaCategory } from "@/shared/api/wa-template";
import { useWabaOptions } from "@/shared/api/waba-details";
import { isWabaMmLite, useWabaMmLite } from "@/shared/api/waba-mmlite";
import { useSelectedWaba, useToast, useWaSetupChoice } from "@/shared/slices";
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
  // Editing keeps the template's own WABA.
  const wabaId = isEdit ? detail.data?.bot_id ?? null : selectedWaba;
  const isMmLiteKnown = isWabaMmLite(mmLite.data, wabaId);
  const isMmLite = isMmLiteKnown === true;

  // Create: preselect the first WABA when none (or an unknown one) is chosen, like the list page.
  useEffect(() => {
    if (isEdit || !wabas.ids) return;
    if (!selectedWaba || !wabas.ids.includes(selectedWaba)) setSelectedWaba(wabas.ids[0] ?? null);
  }, [isEdit, wabas.ids, selectedWaba, setSelectedWaba]);

  /* ---------- steps ---------- */
  const [step, setStep] = useState<WaEditorStep>(isEdit ? "edit" : "setup");
  // Kept in Redux (persisted) so a refresh doesn't lose the choice.
  const [choice, setChoice] = useWaSetupChoice();
  const setup = { category: choice.category, type: choice.templateType as WaTemplateType };
  const [state, dispatch] = useReducer(waEditorReducer, undefined, () => ({ draft: createDraft(setup.category, setup.type), dirty: false }));
  const { draft } = state;

  // Edit: load once.
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!isEdit || loaded || !detail.data) return;
    setLoaded(true);
    dispatch({ type: "init", draft: draftFromDetail(detail.data) });
  }, [isEdit, loaded, detail.data]);

  // A GIF header needs an MM Lite WABA: drop it once we know this one isn't (warcs).
  useEffect(() => {
    if (draft.header.format === "GIF" && isMmLiteKnown === false) dispatch({ type: "setHeader", patch: { format: "NONE", handle: "", previewUrl: "", fileName: "" } });
  }, [draft.header.format, isMmLiteKnown]);

  const chooseCategory = (category: WaCategory) => setChoice(category, WA_TYPES_BY_CATEGORY[category][0]);
  const chooseType = (type: WaTemplateType) => setChoice(setup.category, type);

  /** Next: a new draft unless the same category/type is already being edited. */
  /** Next: a fresh draft for the chosen category / type. */
  const goToEdit = () => {
    if (step === "edit") return;
    if (draft.category !== setup.category || draft.templateType !== setup.type || !state.dirty) {
      dispatch({ type: "init", draft: createDraft(setup.category, setup.type) });
    }
    setShowErrors(false);
    setStep("edit");
  };

  /* ---------- validation ---------- */
  const [showErrors, setShowErrors] = useState(false);
  const allErrors = useMemo(() => validateDraft(draft, isMmLite), [draft, isMmLite]);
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
  const activeCard = cardIds.includes(activeCardId ?? "") ? activeCardId : cardIds[0] ?? null;

  const requestSubmit = () => {
    setShowErrors(true);
    const first = firstError(allErrors, cardIds);
    if (first) {
      if (first.cardId) setActiveCardId(first.cardId);
      window.requestAnimationFrame(() =>
        document.querySelector(`[data-field="${CSS.escape(first.key)}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
      const section = T.errorSections[first.section];
      toast.error(T.fixErrorsAt(first.cardId ? T.errorSectionCard(section, cardIds.indexOf(first.cardId) + 1) : section));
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
    const ctx = { botId: wabaId, tucId: String(CURRENT_TUC_ID), updateBy: getUpdateBy() };
    try {
      if (isEdit && detail.data) {
        await update.mutateAsync(buildUpdateRequest(draft, ctx, detail.data.meta_template_id || String(templateId)));
        toast.success(T.updated);
        // The list opens on the WABA this template belongs to.
        setSelectedWaba(wabaId);
      } else {
        await create.mutateAsync(buildCreateRequest(draft, ctx));
        toast.success(T.created);
      }
      navigate(ROUTE_PATHS.templateWhatsapp);
    } catch (error) {
      toast.error(isApiError(error) ? error.message : T.submitFailed);
      // warcs: a 400 means the backend refused it for good, so go back to the list.
      if (isApiError(error) && error.status === 400) navigate(ROUTE_PATHS.templateWhatsapp);
    }
  };

  /* ---------- leaving / going back (both ask first, like warcs and RCS) ---------- */
  const [discard, setDiscard] = useState<"leave" | "setup" | null>(null);
  const leave = () => navigate(ROUTE_PATHS.templateWhatsapp);
  /** Back to step 1 clears everything typed so far. */
  const resetToSetup = () => {
    dispatch({ type: "init", draft: createDraft(setup.category, setup.type) });
    media.clear();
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
    backToSetup: () => (step === "edit" ? setDiscard("setup") : undefined),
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
    languageLabel: WA_LANGUAGE_OPTIONS.find((o) => o.value === draft.language)?.label ?? draft.language,
    isSubmitting: create.isPending || update.isPending,
    requestSubmit,
    confirmOpen,
    closeConfirm: () => setConfirmOpen(false),
    submit,
    discardOpen: discard !== null,
    cancel: () => (state.dirty ? setDiscard("leave") : leave()),
    closeDiscard: () => setDiscard(null),
    confirmDiscard: () => {
      if (discard === "setup") resetToSetup();
      else leave();
      setDiscard(null);
    },
  };
}

export type WaTemplateEditorState = ReturnType<typeof useWaTemplateEditor>;
