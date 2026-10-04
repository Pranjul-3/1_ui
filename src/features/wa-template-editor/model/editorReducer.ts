import {
  makeButton,
  normalizePositional,
  syncExamples,
  variablesIn,
  type WaAddableButtonType,
  type WaButton,
  type WaButtonsFirst,
  type WaDraft,
  type WaHeaderDraft,
  type WaParameterFormat,
} from "@/entities/wa-template";

export interface WaEditorState {
  draft: WaDraft;
  /** Any user change since load (drives the discard prompt). */
  dirty: boolean;
}

export type WaEditorAction =
  | { type: "init"; draft: WaDraft }
  | { type: "patch"; patch: Partial<Pick<WaDraft, "name" | "language" | "footer">> }
  | { type: "setParameterFormat"; format: WaParameterFormat }
  | { type: "setHeader"; patch: Partial<WaHeaderDraft> }
  | { type: "setHeaderText"; text: string }
  | { type: "setBody"; text: string }
  | { type: "setExample"; scope: "header" | "body"; name: string; value: string }
  | { type: "addButton"; buttonType: WaAddableButtonType }
  | { type: "updateButton"; id: string; patch: Partial<WaButton> }
  | { type: "removeButton"; id: string }
  | { type: "setLto"; patch: Partial<WaDraft["lto"]> }
  | { type: "setOtp"; patch: Partial<WaDraft["otp"]> }
  | { type: "setTtl"; patch: Partial<WaDraft["ttl"]> };

/** Group shown first follows the first group added; recomputed when a group empties (warcs ButtonSection). */
function nextFirst(buttons: WaButton[], current: WaButtonsFirst): WaButtonsFirst {
  const hasQr = buttons.some((b) => b.type === "QUICK_REPLY");
  const hasCta = buttons.some((b) => b.type !== "QUICK_REPLY");
  if (hasQr && hasCta) return current;
  return hasQr ? "QR" : hasCta ? "CTA" : null;
}

/** LTO: Copy code always first (warcs keeps re-ordering it there). */
function ltoOrder(draft: WaDraft, buttons: WaButton[]): WaButton[] {
  if (draft.templateType !== "Limited-Time Offer") return buttons;
  const copy = buttons.filter((b) => b.type === "COPY_CODE");
  return [...copy, ...buttons.filter((b) => b.type !== "COPY_CODE")];
}

function withExamples(draft: WaDraft): WaDraft {
  return {
    ...draft,
    headerExamples: syncExamples(draft.headerExamples, variablesIn(draft.header.text, draft.parameterFormat)),
    bodyExamples: syncExamples(draft.bodyExamples, variablesIn(draft.body, draft.parameterFormat)),
  };
}

function reduceDraft(draft: WaDraft, action: WaEditorAction): WaDraft {
  switch (action.type) {
    case "init":
      return action.draft;
    case "patch":
      return { ...draft, ...action.patch };
    case "setParameterFormat":
      return withExamples({ ...draft, parameterFormat: action.format });
    case "setHeader":
      return withExamples({ ...draft, header: { ...draft.header, ...action.patch } });
    case "setHeaderText":
      return withExamples({ ...draft, header: { ...draft.header, text: action.text } });
    case "setBody": {
      // Positional numbers always follow the text order (warcs normalizePositionalBodyVariables).
      const text = draft.parameterFormat === "POSITIONAL" ? normalizePositional(action.text) : action.text;
      return withExamples({ ...draft, body: text });
    }
    case "setExample": {
      const key = action.scope === "header" ? "headerExamples" : "bodyExamples";
      return { ...draft, [key]: { ...draft[key], [action.name]: action.value } };
    }
    case "addButton": {
      const button = makeButton(action.buttonType);
      const buttons = ltoOrder(draft, [...draft.buttons, button]);
      const first = draft.buttonsFirst ?? (action.buttonType === "QUICK_REPLY" ? "QR" : "CTA");
      return { ...draft, buttons, buttonsFirst: nextFirst(buttons, first) };
    }
    case "updateButton": {
      const buttons = ltoOrder(draft, draft.buttons.map((b) => (b.id === action.id ? { ...b, ...action.patch } : b)));
      return { ...draft, buttons, buttonsFirst: nextFirst(buttons, draft.buttonsFirst) };
    }
    case "removeButton": {
      // LTO buttons can't be removed (warcs).
      if (draft.templateType === "Limited-Time Offer") return draft;
      const buttons = draft.buttons.filter((b) => b.id !== action.id);
      return { ...draft, buttons, buttonsFirst: nextFirst(buttons, draft.buttonsFirst) };
    }
    case "setLto":
      return { ...draft, lto: { ...draft.lto, ...action.patch } };
    case "setOtp":
      return { ...draft, otp: { ...draft.otp, ...action.patch } };
    case "setTtl":
      return { ...draft, ttl: { ...draft.ttl, ...action.patch } };
  }
}

export function waEditorReducer(state: WaEditorState, action: WaEditorAction): WaEditorState {
  if (action.type === "init") return { draft: action.draft, dirty: false };
  return { draft: reduceDraft(state.draft, action), dirty: true };
}
