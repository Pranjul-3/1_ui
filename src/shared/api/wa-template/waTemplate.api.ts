import { defineEndpoint } from "../core";
import type {
  WaCreateRequest,
  WaSaveResponse,
  WaTemplateDeleteRequest,
  WaTemplateDeleteResponse,
  WaTemplateDetail,
  WaTemplateIdParams,
  WaTemplateListRequest,
  WaTemplateListResponse,
  WaUpdateRequest,
} from "./waTemplate.types";

// Real warcs paths. `liveFirst`: the real request is always sent; while the backend is not reachable the mock answers.

/** Create: multipart, "data" = the JSON text (warcs createMetaTemplate). */
const encodeCreate = (body: WaCreateRequest): FormData => {
  const form = new FormData();
  form.append("data", JSON.stringify(body));
  return form;
};

/** Update: multipart, "data" = a JSON Blob (warcs updateWhatsAppTemplate). */
const encodeUpdate = (body: WaUpdateRequest): FormData => {
  const form = new FormData();
  form.append("data", new Blob([JSON.stringify(body)], { type: "application/json" }));
  return form;
};

/** Recreate (template not on Meta yet): same as update plus template_id / update_by fields. */
const encodeRecreate = (body: WaUpdateRequest): FormData => {
  const form = encodeUpdate(body);
  form.append("template_id", body.template_id);
  form.append("update_by", body.update_by);
  return form;
};

/** POST templates/get_template/wa (paginated list; filters in the body) */
export const WA_TEMPLATE_LIST_ENDPOINT = defineEndpoint<WaTemplateListResponse, WaTemplateListRequest>({
  key: "waTemplateList",
  liveFirst: true,
  method: "POST",
  path: () => "templates/get_template/wa",
});

/** GET templates/{id} */
export const WA_TEMPLATE_BY_ID_ENDPOINT = defineEndpoint<WaTemplateDetail, undefined, WaTemplateIdParams>({
  key: "waTemplateById",
  liveFirst: true,
  method: "GET",
  path: ({ id }) => `templates/${id}`,
});

/** POST templates/wa */
export const WA_TEMPLATE_CREATE_ENDPOINT = defineEndpoint<WaSaveResponse, WaCreateRequest>({
  key: "waTemplateCreate",
  liveFirst: true,
  method: "POST",
  path: () => "templates/wa",
  encode: encodeCreate,
});

/** PUT templates/wa (the template already has a Meta id) */
export const WA_TEMPLATE_UPDATE_ENDPOINT = defineEndpoint<WaSaveResponse, WaUpdateRequest>({
  key: "waTemplateUpdate",
  liveFirst: true,
  method: "PUT",
  path: () => "templates/wa",
  encode: encodeUpdate,
});

/** POST templates/recreate/wa (no Meta id yet) */
export const WA_TEMPLATE_RECREATE_ENDPOINT = defineEndpoint<WaSaveResponse, WaUpdateRequest>({
  key: "waTemplateRecreate",
  liveFirst: true,
  method: "POST",
  path: () => "templates/recreate/wa",
  encode: encodeRecreate,
});

/** DELETE templates/wa with `{ id, update_by }` */
export const WA_TEMPLATE_DELETE_ENDPOINT = defineEndpoint<WaTemplateDeleteResponse, WaTemplateDeleteRequest>({
  key: "waTemplateDelete",
  liveFirst: true,
  method: "DELETE",
  path: () => "templates/wa",
});
