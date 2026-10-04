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

// Real warcs paths. `liveFirst`: the real request is always sent; while the backend is not reachable the mock answers (shared/api/mocks).

/** GET templates/{id} */
export const RCS_TEMPLATE_BY_ID_ENDPOINT = defineEndpoint<RcsTemplateDetail, undefined, RcsTemplateIdParams>({
  key: "rcsTemplateById",
  liveFirst: true,
  method: "GET",
  path: ({ id }) => `templates/${id}`,
});

/** POST templates/get_template/rcs (paginated list; POST because of the filter body) */
export const RCS_TEMPLATE_LIST_ENDPOINT = defineEndpoint<RcsTemplateListResponse, RcsTemplateListRequest>({
  key: "rcsTemplateList",
  liveFirst: true,
  method: "POST",
  path: () => "templates/get_template/rcs",
});

/** POST templates/rcs (multipart) */
export const RCS_TEMPLATE_CREATE_ENDPOINT = defineEndpoint<RcsTemplateSaveResponse, RcsTemplateSubmission>({
  key: "rcsTemplateCreate",
  liveFirst: true,
  method: "POST",
  path: () => "templates/rcs",
  encode: encodeSubmission,
});

/** PUT templates/rcs (multipart) */
export const RCS_TEMPLATE_UPDATE_ENDPOINT = defineEndpoint<RcsTemplateSaveResponse, RcsTemplateSubmission>({
  key: "rcsTemplateUpdate",
  liveFirst: true,
  method: "PUT",
  path: () => "templates/rcs",
  encode: encodeSubmission,
});

/** DELETE templates/rcs with a JSON body */
export const RCS_TEMPLATE_DELETE_ENDPOINT = defineEndpoint<RcsTemplateDeleteResponse, RcsTemplateDeleteRequest>({
  key: "rcsTemplateDelete",
  liveFirst: true,
  method: "DELETE",
  path: () => "templates/rcs",
});
