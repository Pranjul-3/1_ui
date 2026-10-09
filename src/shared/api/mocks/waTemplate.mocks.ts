import { registerMock } from "../core";
import { WA_MEDIA_UPLOAD_ENDPOINT } from "../wa-media";
import {
  WA_TEMPLATE_BY_ID_ENDPOINT,
  WA_TEMPLATE_CREATE_ENDPOINT,
  WA_TEMPLATE_DELETE_ENDPOINT,
  WA_TEMPLATE_LIST_ENDPOINT,
  WA_TEMPLATE_SYNC_ENDPOINT,
  WA_TEMPLATE_RECREATE_ENDPOINT,
  WA_TEMPLATE_UPDATE_ENDPOINT,
} from "../wa-template";
import { WABA_MMLITE_ENDPOINT } from "../waba-mmlite";
import { waTemplateMockDb } from "./db/waTemplateMockDb";
import { MOCK_MM_LITE_WABAS, MOCK_WABA_IDS } from "./db/whatsappMockDb";

registerMock(WA_TEMPLATE_LIST_ENDPOINT, ({ body }) =>
  waTemplateMockDb.list(body),
);
registerMock(WA_TEMPLATE_SYNC_ENDPOINT, ({ params }) =>
  waTemplateMockDb.sync(params.wabaId),
);
registerMock(WA_TEMPLATE_BY_ID_ENDPOINT, ({ params }) =>
  waTemplateMockDb.get(params.id),
);
registerMock(WA_TEMPLATE_CREATE_ENDPOINT, ({ body }) =>
  waTemplateMockDb.create(body),
);
registerMock(WA_TEMPLATE_UPDATE_ENDPOINT, ({ body }) =>
  waTemplateMockDb.update(body),
);
registerMock(WA_TEMPLATE_RECREATE_ENDPOINT, ({ body }) =>
  waTemplateMockDb.update(body),
);
registerMock(WA_TEMPLATE_DELETE_ENDPOINT, ({ body }) =>
  waTemplateMockDb.remove(body.id),
);
// A handle like Meta's resumable-upload id.
registerMock(WA_MEDIA_UPLOAD_ENDPOINT, ({ body }) => ({
  h: `4::mock-${body.file.name}-${Date.now().toString(36)}`,
}));
registerMock(WABA_MMLITE_ENDPOINT, () =>
  MOCK_WABA_IDS.map((id) => ({
    waba_id: id,
    is_mm_lite: MOCK_MM_LITE_WABAS.includes(id),
  })),
);
