import { skipToken, useApiQuery } from "../../core";
import { RCS_TEMPLATE_BY_ID_ENDPOINT } from "../rcsTemplate.api";

/** GET templates/{id}. Pass `undefined` while the id is unknown. */
export const useGetRcsTemplateById = (id: number | undefined) =>
  useApiQuery(RCS_TEMPLATE_BY_ID_ENDPOINT, id ? { id } : skipToken);
