import { defineEndpoint } from "../core";
import { encodeSubmission } from "./rcsTemplate.payload";
import type {
  RcsTemplateDeleteRequest,
  RcsTemplateDeleteResponse,
  RcsTemplateDetail,
  RcsTemplateIdParams,
  RcsTemplateListRequest,
  RcsTemplateListResponse,
  RcsTemplateSaveResponse,
  RcsTemplateSubmission,
} from "./rcsTemplate.types";

// Real warcs paths. The real request is always sent; while the backend is not reachable the mock answers (shared/api/mocks).

/** GET templates/{id} */
export const RCS_TEMPLATE_BY_ID_ENDPOINT = defineEndpoint<
  RcsTemplateDetail,
  undefined,
  RcsTemplateIdParams
>({
  key: "rcsTemplateById",
  contract: {
    shape: "object",
    keys: {
      id: ["number", "string"],
      template_name: "string",
      template_type: "string",
      provider_id: "number",
      bot_id: "string",
      request: "object",
    },
  },
  method: "GET",
  path: ({ id }) => `templates/${id}`,
});

/** POST templates/get_template/rcs (paginated list; POST because of the filter body) */
export const RCS_TEMPLATE_LIST_ENDPOINT = defineEndpoint<
  RcsTemplateListResponse,
  RcsTemplateListRequest
>({
  key: "rcsTemplateList",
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
          type: "string",
          data: ["object", "null"],
        },
      },
    },
  },
  method: "POST",
  path: () => "templates/get_template/rcs",
});

/** POST templates/rcs (multipart) */
export const RCS_TEMPLATE_CREATE_ENDPOINT = defineEndpoint<
  RcsTemplateSaveResponse,
  RcsTemplateSubmission
>({
  key: "rcsTemplateCreate",
  method: "POST",
  path: () => "templates/rcs",
  encode: encodeSubmission,
});

/** PUT templates/rcs (multipart) */
export const RCS_TEMPLATE_UPDATE_ENDPOINT = defineEndpoint<
  RcsTemplateSaveResponse,
  RcsTemplateSubmission
>({
  key: "rcsTemplateUpdate",
  method: "PUT",
  path: () => "templates/rcs",
  encode: encodeSubmission,
});

/** DELETE templates/rcs with a JSON body */
export const RCS_TEMPLATE_DELETE_ENDPOINT = defineEndpoint<
  RcsTemplateDeleteResponse,
  RcsTemplateDeleteRequest
>({
  key: "rcsTemplateDelete",
  method: "DELETE",
  path: () => "templates/rcs",
});
