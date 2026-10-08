// Mock-only: reads the first sheet of an .xlsx in the browser (the real backend does this server side).
// An .xlsx is a zip; entries are inflated with the built-in DecompressionStream, no library needed.

const LOCAL_HEADER = 0x04034b50;
const CENTRAL_HEADER = 0x02014b50;
const END_OF_CENTRAL_DIR = 0x06054b50;

async function inflate(data: Uint8Array<ArrayBuffer>): Promise<string> {
  const body = new Response(data).body;
  if (!body) return "";
  return new Response(
    body.pipeThrough(new DecompressionStream("deflate-raw")),
  ).text();
}

/** file name → text of every entry we need. */
async function unzip(
  buffer: ArrayBuffer,
  wanted: (name: string) => boolean,
): Promise<Map<string, string>> {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  let eocd = buffer.byteLength - 22;
  while (eocd >= 0 && view.getUint32(eocd, true) !== END_OF_CENTRAL_DIR)
    eocd -= 1;
  const out = new Map<string, string>();
  if (eocd < 0) return out;
  let offset = view.getUint32(eocd + 16, true);
  const count = view.getUint16(eocd + 10, true);
  const decoder = new TextDecoder();
  for (
    let i = 0;
    i < count && view.getUint32(offset, true) === CENTRAL_HEADER;
    i += 1
  ) {
    const method = view.getUint16(offset + 10, true);
    const size = view.getUint32(offset + 20, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const name = decoder.decode(
      bytes.subarray(offset + 46, offset + 46 + nameLength),
    );
    offset += 46 + nameLength + extraLength + commentLength;
    if (!wanted(name) || view.getUint32(localOffset, true) !== LOCAL_HEADER)
      continue;
    const start =
      localOffset +
      30 +
      view.getUint16(localOffset + 26, true) +
      view.getUint16(localOffset + 28, true);
    const data = bytes.subarray(start, start + size);
    out.set(name, method === 0 ? decoder.decode(data) : await inflate(data));
  }
  return out;
}

const unescapeXml = (text: string) =>
  text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");

const columnIndex = (ref: string) =>
  [...ref.replace(/\d+$/, "")].reduce(
    (n, ch) => n * 26 + ch.charCodeAt(0) - 64,
    0,
  ) - 1;

/** Rows of the first sheet as strings (shared, inline and number cells). */
export async function readXlsxRows(file: Blob): Promise<string[][]> {
  const entries = await unzip(
    await file.arrayBuffer(),
    (n) => n === "xl/sharedStrings.xml" || n === "xl/worksheets/sheet1.xml",
  );
  const shared = [
    ...(entries.get("xl/sharedStrings.xml") ?? "").matchAll(
      /<si>([\s\S]*?)<\/si>/g,
    ),
  ].map((m) =>
    unescapeXml(
      [...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join(""),
    ),
  );
  const sheet = entries.get("xl/worksheets/sheet1.xml") ?? "";
  return [...sheet.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map((row) => {
    const cells: string[] = [];
    for (const cell of row[1].matchAll(
      /<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,
    )) {
      const attrs = cell[1];
      const body = cell[2] ?? "";
      const ref = /r="([A-Z]+\d+)"/.exec(attrs)?.[1];
      const type = /t="(\w+)"/.exec(attrs)?.[1];
      const value = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1] ?? "";
      const text =
        type === "s"
          ? (shared[Number(value)] ?? "")
          : type === "inlineStr"
            ? unescapeXml(
                [...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)]
                  .map((t) => t[1])
                  .join(""),
              )
            : unescapeXml(value);
      cells[ref ? columnIndex(ref) : cells.length] = text;
    }
    return Array.from(cells, (c) => c ?? "");
  });
}
