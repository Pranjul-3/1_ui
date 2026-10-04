// Small localStorage persistence for chosen Redux slices (no extra library).

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** Saved slices, or undefined when there is nothing usable (private mode, bad JSON, older version). */
export function loadPersisted(key: string, version: number): Record<string, unknown> | undefined {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return undefined;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== version || !isRecord(parsed.slices)) return undefined;
    return parsed.slices;
  } catch {
    return undefined;
  }
}

export function savePersisted(key: string, version: number, slices: Record<string, unknown>) {
  try {
    window.localStorage.setItem(key, JSON.stringify({ version, slices }));
  } catch {
    // Storage full or blocked: the app simply starts fresh next time.
  }
}
