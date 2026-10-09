import { DEFAULT_SETTINGS, emptyVariable } from "./campaignDraft.defaults";
import type { CampaignDraftState } from "./campaignDraft.types";

// Rules shared by several reducers (files ↔ mapping ↔ variables, template ↔ what it drives).

export const primaryOf = (state: CampaignDraftState) =>
  state.files.find((f) => f.isPrimary);

/** The primary file's columns changed: every mapping into it and every column variable is stale. */
export function resetMappings(state: CampaignDraftState) {
  const width = primaryOf(state)?.columns.length ?? 0;
  state.files.forEach((f) => {
    f.mapping = f.isPrimary ? [] : Array.from({ length: width }, () => null);
    f.mappingConfirmed = true;
  });
  state.variables.forEach((v) => {
    v.column = null;
  });
}

/**
 * The recipient columns always match: in every non-primary file, the primary file's recipient column is
 * filled from that file's own recipient column (locked in the UI). Runs after anything that changes either.
 */
export function syncRecipientMapping(state: CampaignDraftState) {
  const primary = primaryOf(state);
  const target = primary?.recipientColumn;
  if (!primary || target === null || target === undefined) return;
  state.files.forEach((f) => {
    if (f.isPrimary || f.status !== "ready" || f.recipientColumn === null)
      return;
    if (f.mapping.length < primary.columns.length)
      f.mapping = primary.columns.map((_, i) => f.mapping[i] ?? null);
    // The recipient column is used once only: drop it from any other row.
    f.mapping = f.mapping.map((m, i) =>
      i !== target && m === f.recipientColumn ? null : m,
    );
    f.mapping[target] = f.recipientColumn;
  });
}

export const fileById = (state: CampaignDraftState, id: string) =>
  state.files.find((f) => f.id === id);

/**
 * The one way to set (or clear) the template: everything tied to its variables starts over —
 * the variable mapping, the URL shortener (its chosen variables) and the test values.
 */
export function setTemplate(
  state: CampaignDraftState,
  template: CampaignDraftState["template"],
) {
  state.template = template;
  state.variables = template.slots.map(emptyVariable);
  state.settings.shortener = DEFAULT_SETTINGS.shortener;
  state.test.values = {};
}

/** Same header name (case-insensitive) in the other file, else not mapped. */
export function autoMatch(
  header: string | undefined,
  columns: string[],
): number | null {
  if (!header) return null;
  const index = columns.findIndex(
    (c) => c.trim().toLowerCase() === header.trim().toLowerCase(),
  );
  return index >= 0 ? index : null;
}
