import { skipToken, useApiQuery } from "../../core";
import { WA_TEMPLATE_BY_ID_ENDPOINT } from "../waTemplate.api";

/** GET templates/{id}. Pass `undefined` while the id is unknown. */
export const useGetWaTemplateById = (id: number | undefined) =>
  useApiQuery(WA_TEMPLATE_BY_ID_ENDPOINT, id ? { id } : skipToken);
