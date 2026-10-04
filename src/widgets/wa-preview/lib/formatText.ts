// WhatsApp formatting → tokens the preview renders. Variables show their example when one is given.

export type WaToken =
  | { kind: "text"; text: string; bold?: boolean; italic?: boolean; strike?: boolean; mono?: boolean }
  | { kind: "variable"; name: string; example: string };

type Style = { bold?: boolean; italic?: boolean; strike?: boolean; mono?: boolean };

const RULES: Array<{ marker: string; style: keyof Style }> = [
  { marker: "```", style: "mono" },
  { marker: "*", style: "bold" },
  { marker: "_", style: "italic" },
  { marker: "~", style: "strike" },
];

function tokenizeVariables(text: string, style: Style, examples: Record<string, string>, out: WaToken[]) {
  const re = /{{\s*([^{}\s]*)\s*}}/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push({ kind: "text", text: text.slice(last, m.index), ...style });
    out.push({ kind: "variable", name: m[1], example: examples[m[1]] ?? "" });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: "text", text: text.slice(last), ...style });
}

function parse(text: string, style: Style, examples: Record<string, string>, out: WaToken[]) {
  for (const { marker, style: key } of RULES) {
    const start = text.indexOf(marker);
    if (start === -1) continue;
    const end = text.indexOf(marker, start + marker.length);
    // Needs a closing marker with something in between.
    if (end === -1 || end === start + marker.length) continue;
    parse(text.slice(0, start), style, examples, out);
    parse(text.slice(start + marker.length, end), { ...style, [key]: true }, examples, out);
    parse(text.slice(end + marker.length), style, examples, out);
    return;
  }
  tokenizeVariables(text, style, examples, out);
}

export function formatWhatsAppText(text: string, examples: Record<string, string> = {}): WaToken[] {
  const out: WaToken[] = [];
  parse(text, {}, examples, out);
  return out;
}
