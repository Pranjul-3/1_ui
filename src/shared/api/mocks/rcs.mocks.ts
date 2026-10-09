import { registerMock } from "../core";
import { TUC_ENDPOINT } from "../channels";
import { MOCK_USER } from "@/shared/config/constants";
import { DOMAIN_OPTIONS_ENDPOINT } from "../domain-options";
import { MESSAGE_TYPES_ENDPOINT } from "../message-types";
import { RCS_BUSINESS_ENDPOINT } from "../rcs-business";
import {
  RCS_TEMPLATE_BY_ID_ENDPOINT,
  RCS_TEMPLATE_CREATE_ENDPOINT,
  RCS_TEMPLATE_DELETE_ENDPOINT,
  RCS_TEMPLATE_LIST_ENDPOINT,
  RCS_TEMPLATE_UPDATE_ENDPOINT,
} from "../rcs-template";
import { TEMPLATE_PAYLOAD_PROVIDERS_ENDPOINT } from "../template-payload-providers";
import {
  mockTucChannels,
  mockDomains,
  mockMessageTypes,
  mockPayloadProviders,
  rcsMockDb,
} from "./db/rcsMockDb";

registerMock(TUC_ENDPOINT, ({ params }) => ({
  id: params.tucId,
  name: MOCK_USER.name,
  channels: mockTucChannels,
  is_child_tuc: 0,
}));
registerMock(TEMPLATE_PAYLOAD_PROVIDERS_ENDPOINT, () => mockPayloadProviders);
registerMock(MESSAGE_TYPES_ENDPOINT, () => mockMessageTypes);
registerMock(DOMAIN_OPTIONS_ENDPOINT, () => mockDomains);
registerMock(RCS_BUSINESS_ENDPOINT, ({ params }) =>
  rcsMockDb.getBusiness(params.tucId, params.channelId),
);

registerMock(RCS_TEMPLATE_BY_ID_ENDPOINT, ({ params }) =>
  rcsMockDb.getTemplate(params.id),
);
registerMock(RCS_TEMPLATE_LIST_ENDPOINT, ({ body }) => rcsMockDb.list(body));
registerMock(RCS_TEMPLATE_CREATE_ENDPOINT, ({ body }) =>
  rcsMockDb.create(body),
);
registerMock(RCS_TEMPLATE_UPDATE_ENDPOINT, ({ body }) =>
  rcsMockDb.update(body),
);
registerMock(RCS_TEMPLATE_DELETE_ENDPOINT, ({ body }) =>
  rcsMockDb.remove(body.id),
);
