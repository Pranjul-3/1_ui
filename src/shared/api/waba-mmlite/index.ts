import { defineEndpoint, skipToken, useApiQuery } from "../core";

/** GET business/wa/tuc/{tucId}/wabas_mmlite → which WABAs use Marketing Messages Lite (GIF headers, TTL). */
export interface WabaMmLiteItem {
  waba_id: string | number;
  is_mm_lite?: boolean;
}

const parse = (raw: unknown): WabaMmLiteItem[] =>
  Array.isArray(raw) ? (raw as WabaMmLiteItem[]) : [];

export const WABA_MMLITE_ENDPOINT = defineEndpoint<
  WabaMmLiteItem[],
  undefined,
  { tucId: number }
>({
  key: "wabaMmLite",
  method: "GET",
  path: ({ tucId }) => `business/wa/tuc/${tucId}/wabas_mmlite`,
  parse,
});

export const useWabaMmLite = (tucId: number | undefined) =>
  useApiQuery(WABA_MMLITE_ENDPOINT, tucId ? { tucId } : skipToken);

/** `undefined` while unknown (warcs keeps a mapped GIF header until it knows). */
export function isWabaMmLite(
  list: WabaMmLiteItem[] | undefined,
  wabaId: string | null,
): boolean | undefined {
  if (!list || !wabaId) return undefined;
  const match = list.find((item) => String(item.waba_id) === wabaId);
  return match ? !!match.is_mm_lite : undefined;
}
