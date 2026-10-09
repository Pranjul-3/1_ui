import { defineEndpoint } from "../core";
import type {
  WaCreateRequest,
  WaSaveResponse,
  WaTemplateDeleteRequest,
  WaTemplateDeleteResponse,
  WaTemplateDetail,
  WaTemplateIdParams,
  WaSyncParams,
  WaSyncResponse,
  WaTemplateListRequest,
  WaTemplateListResponse,
  WaUpdateRequest,
} from "./waTemplate.types";

// Real warcs paths. The real request is always sent; while the backend is not reachable the mock answers.

/** Create: multipart, "data" = the JSON text (warcs createMetaTemplate). */
const encodeCreate = (body: WaCreateRequest): FormData => {
  const form = new FormData();
  form.append("data", JSON.stringify(body));
  return form;
};

/** Update: multipart, "data" = a JSON Blob (warcs updateWhatsAppTemplate). */
const encodeUpdate = (body: WaUpdateRequest): FormData => {
  const form = new FormData();
  form.append(
    "data",
    new Blob([JSON.stringify(body)], { type: "application/json" }),
  );
  return form;
};

/**
 * Recreate: the same multipart "data" Blob, plus template_id and update_by as their own form fields
 * (warcs updateWhatsAppTemplate, recreate flow).
 */
const encodeRecreate = (body: WaUpdateRequest): FormData => {
  const form = encodeUpdate(body);
  form.append("template_id", body.template_id);
  form.append("update_by", body.update_by);
  return form;
};

/** POST templates/get_template/wa (paginated list; filters in the body) */
export const WA_TEMPLATE_LIST_ENDPOINT = defineEndpoint<
  WaTemplateListResponse,
  WaTemplateListRequest
>({
  key: "waTemplateList",
  contract: {
    shape: "object",
    keys: { page_details: "object", data: "list" },
    nested: {
      data: {
        shape: "list",
        keys: {
          id: ["string", "number"],
          template_name: "string",
          status: "list",
          category: "string",
          language: "string",
          quality_rating: ["string", "null"],
          data: ["object", "null"],
          "meta_template_id?": ["string", "null"],
        },
      },
    },
  },
  method: "POST",
  path: () => "templates/get_template/wa",
});

/** GET templates/{id} */
export const WA_TEMPLATE_BY_ID_ENDPOINT = defineEndpoint<
  WaTemplateDetail,
  undefined,
  WaTemplateIdParams
>({
  key: "waTemplateById",
  contract: {
    shape: "object",
    keys: {
      id: ["number", "string"],
      template_name: "string",
      template_status: "string",
      template_type: "string",
      bot_id: "string",
      request: "object",
      "meta_template_id?": ["string", "null"],
      "data?": ["object", "null"],
    },
  },
  method: "GET",
  path: ({ id }) => `templates/${id}`,
});

/** POST templates/wa */
export const WA_TEMPLATE_CREATE_ENDPOINT = defineEndpoint<
  WaSaveResponse,
  WaCreateRequest
>({
  key: "waTemplateCreate",
  method: "POST",
  path: () => "templates/wa",
  encode: encodeCreate,
});

/** PUT templates/wa (edit of a template that has a Meta id) */
export const WA_TEMPLATE_UPDATE_ENDPOINT = defineEndpoint<
  WaSaveResponse,
  WaUpdateRequest
>({
  key: "waTemplateUpdate",
  method: "PUT",
  path: () => "templates/wa",
  encode: encodeUpdate,
});

/** POST templates/recreate/wa: edit of a template Meta never accepted (no Meta id yet), as in warcs. */
export const WA_TEMPLATE_RECREATE_ENDPOINT = defineEndpoint<
  WaSaveResponse,
  WaUpdateRequest
>({
  key: "waTemplateRecreate",
  method: "POST",
  path: () => "templates/recreate/wa",
  encode: encodeRecreate,
});

/** DELETE templates/wa with `{ id, update_by }` */
export const WA_TEMPLATE_DELETE_ENDPOINT = defineEndpoint<
  WaTemplateDeleteResponse,
  WaTemplateDeleteRequest
>({
  key: "waTemplateDelete",
  method: "DELETE",
  path: () => "templates/wa",
});

/** GET templates/sync/{wabaId}: re-reads the WABA's templates from Meta. */
export const WA_TEMPLATE_SYNC_ENDPOINT = defineEndpoint<
  WaSyncResponse,
  undefined,
  WaSyncParams
>({
  key: "waTemplateSync",
  method: "GET",
  path: ({ wabaId }) => `templates/sync/${encodeURIComponent(wabaId)}`,
});
