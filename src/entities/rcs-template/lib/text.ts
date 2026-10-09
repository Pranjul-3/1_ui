import { RCS_LIMITS } from "../config/limits";

/** warcs calculateEffectiveLength: each non-empty [var] counts as 10, an empty [] as 0. */
export function effectiveLength(text: string): number {
  return text
    .replace(/\[[^\]]+\]/g, "x".repeat(RCS_LIMITS.variableWeight))
    .replace(/\[\]/g, "").length;
}

export const countVariables = (text: string) =>
  (text.match(/\[[^\]]*]/g) ?? []).length;

/** Inserts `token` at the cursor if the variable count and length limit allow it. Returns null when not allowed. */
export function insertVariable(
  text: string,
  token: string,
  selection: { start: number; end: number } | null,
  limit: number,
): string | null {
  if (countVariables(text) >= RCS_LIMITS.maxVariables) return null;
  const start = selection?.start ?? text.length;
  const end = selection?.end ?? text.length;
  const next = text.slice(0, start) + token + text.slice(end);
  return effectiveLength(next) > limit ? null : next;
}

/** Inserts plain text (e.g. an emoji) at the cursor; null when it would go over the limit. */
export function insertText(
  text: string,
  insert: string,
  selection: { start: number; end: number } | null,
  limit: number,
): string | null {
  const start = selection?.start ?? text.length;
  const end = selection?.end ?? text.length;
  const next = text.slice(0, start) + insert + text.slice(end);
  return effectiveLength(next) > limit ? null : next;
}
