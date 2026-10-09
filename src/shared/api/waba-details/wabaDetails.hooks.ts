import { useMemo } from "react";
import { WA_LIST_TEXT } from "@/shared/config/constants";
import { skipToken, useApiQuery } from "../core";
import { useWabaIds } from "../waba-ids";
import { WABA_DETAILS_ENDPOINT } from "./wabaDetails.endpoint";

export const useWabaDetails = (tucId: number | undefined) =>
  useApiQuery(WABA_DETAILS_ENDPOINT, tucId ? { tucId } : skipToken);

export interface WabaOption {
  value: string;
  /** "WABA Name (WABA Id)", or the id alone when the name is unknown (warcs). */
  label: string;
  name: string | null;
}

/** WABA ids of the TUC with their names, for dropdowns and the preview. */
export function useWabaOptions(tucId: number | undefined) {
  const ids = useWabaIds(tucId);
  const details = useWabaDetails(tucId);
  const options = useMemo<WabaOption[]>(() => {
    const names = new Map(
      (details.data ?? []).map((d) => [d.waba_bot_id, d.waba_name]),
    );
    return (ids.data ?? []).map((id) => {
      const name = names.get(id) ?? null;
      return {
        value: id,
        label: name ? WA_LIST_TEXT.wabaOption(name, id) : id,
        name,
      };
    });
  }, [ids.data, details.data]);
  return {
    ids: ids.data,
    options,
    isPending: ids.isPending,
    nameOf: (id: string | null) =>
      options.find((o) => o.value === id)?.name ?? null,
  };
}
