import type { WaParameterFormat } from "../model/types";

// Same patterns as warcs (utils.ts extractVariables / validate*Variables, WhatsAppContent normalize).

const POSITIONAL = /{{(\d+)}}/g;
const NAMED = /{{([a-zA-Z0-9_]+)}}/g;
const ANY = /{{[^{}]+}}/g;

/** Unique variable names in order: "1", "2" … or "first_name" … */
export function variablesIn(text: string, format: WaParameterFormat): string[] {
  const pattern = format === "NAMED" ? NAMED : POSITIONAL;
  const names = [...text.matchAll(pattern)].map((m) => m[1]);
  return [...new Set(names)];
}

/** Every {{…}} occurrence (used for the header-1 / body-10 limits). */
export const countVariables = (text: string) => (text.match(ANY) ?? []).length;

/** {{3}} … {{7}} → {{1}} … {{2}}: positional numbers always follow the order in the text. */
export function normalizePositional(text: string): string {
  let next = 1;
  return text.replace(/{{\s*\d+\s*}}/g, () => `{{${next++}}}`);
}

/** Keep examples of variables that still exist; new ones start empty. */
export function syncExamples(
  previous: Record<string, string>,
  names: string[],
): Record<string, string> {
  return Object.fromEntries(names.map((name) => [name, previous[name] ?? ""]));
}

/**
 * Inserts a variable at the cursor. Positional: the next number, renumbered; named: "{{}}" with the
 * cursor between the braces so the name can be typed.
 */
export function insertVariable(
  text: string,
  format: WaParameterFormat,
  selection: { start: number; end: number } | null,
): { text: string; cursor: number } {
  const start = selection?.start ?? text.length;
  const end = selection?.end ?? text.length;
  const token =
    format === "NAMED"
      ? "{{}}"
      : `{{${variablesIn(text, "POSITIONAL").length + 1}}}`;
  const raw = text.slice(0, start) + token + text.slice(end);
  if (format === "NAMED") return { text: raw, cursor: start + 2 };
  const normalized = normalizePositional(raw);
  const after = normalized.slice(start).match(/{{\d+}}/);
  return {
    text: normalized,
    cursor: start + (after?.index ?? 0) + (after?.[0].length ?? token.length),
  };
}

export type WaTextFormat = "bold" | "italic" | "strikethrough" | "monospace";

const MARKERS: Record<WaTextFormat, string> = {
  bold: "*",
  italic: "_",
  strikethrough: "~",
  monospace: "```",
};

/** Wraps the selection in WhatsApp markers (*bold*, _italic_, ~strike~, ```mono```). */
export function applyFormat(
  text: string,
  format: WaTextFormat,
  selection: { start: number; end: number } | null,
) {
  const start = selection?.start ?? text.length;
  const end = selection?.end ?? text.length;
  const marker = MARKERS[format];
  return {
    text:
      text.slice(0, start) +
      marker +
      text.slice(start, end) +
      marker +
      text.slice(end),
    cursor: start + marker.length,
  };
}

/** Inserts plain text (e.g. an emoji) at the cursor. */
export function insertAt(
  text: string,
  insert: string,
  selection: { start: number; end: number } | null,
) {
  const start = selection?.start ?? text.length;
  const end = selection?.end ?? text.length;
  return {
    text: text.slice(0, start) + insert + text.slice(end),
    cursor: start + insert.length,
  };
}
