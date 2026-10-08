import { MOCK_CAMPAIGN_TEXT as T } from "@/shared/config/constants";
import { registerMock } from "../core";
import {
  CAMPAIGN_BY_ID_ENDPOINT,
  CAMPAIGN_CLONE_ENDPOINT,
  CAMPAIGN_DELETE_ENDPOINT,
  CAMPAIGN_FILE_PRIMARY_ENDPOINT,
  CAMPAIGN_FILE_PROCESS_ENDPOINT,
  CAMPAIGN_FILE_REMOVE_ENDPOINT,
  CAMPAIGN_FILE_UPLOAD_ENDPOINT,
  CAMPAIGN_LIST_ENDPOINT,
  CAMPAIGN_MEDIA_UPLOAD_ENDPOINT,
  CAMPAIGN_NAME_CHECK_ENDPOINT,
  CAMPAIGN_RCS_TEMPLATES_ENDPOINT,
  CAMPAIGN_SCHEDULE_ENDPOINT,
  CAMPAIGN_TEST_ENDPOINT,
  CAMPAIGN_PAUSE_ENDPOINT,
  CAMPAIGN_RESUME_ENDPOINT,
  CAMPAIGN_CANCEL_ENDPOINT,
  CAMPAIGN_RESCHEDULE_ENDPOINT,
  CAMPAIGN_STOP_ENDPOINT,
  CAMPAIGN_UPDATE_ENDPOINT,
  CAMPAIGN_WA_TEMPLATES_ENDPOINT,
  PHONEBOOK_GROUP_COUNT_ENDPOINT,
  PHONEBOOK_GROUPS_ENDPOINT,
} from "../campaign";
import { campaignMockDb as db } from "./db/campaignMockDb";

registerMock(CAMPAIGN_LIST_ENDPOINT, ({ params }) => db.list(params.tucId));
registerMock(CAMPAIGN_BY_ID_ENDPOINT, ({ params }) => db.get(params.id));
registerMock(CAMPAIGN_NAME_CHECK_ENDPOINT, ({ body }) => db.checkName(body));
registerMock(CAMPAIGN_UPDATE_ENDPOINT, ({ params, body }) =>
  db.save(params.id, body),
);
registerMock(CAMPAIGN_SCHEDULE_ENDPOINT, ({ params }) =>
  db.schedule(params.campaignId),
);
registerMock(CAMPAIGN_PAUSE_ENDPOINT, ({ params }) =>
  db.setStatus(params.campaignId, "paused", T.actions.paused),
);
registerMock(CAMPAIGN_RESUME_ENDPOINT, ({ params }) =>
  db.setStatus(params.campaignId, "Running", T.actions.resumed),
);
registerMock(CAMPAIGN_CANCEL_ENDPOINT, ({ params }) =>
  db.setStatus(params.campaignId, "cancelled", T.actions.cancelled),
);
registerMock(CAMPAIGN_STOP_ENDPOINT, ({ params }) =>
  db.setStatus(params.campaignId, "stopped", T.actions.stopped),
);
registerMock(CAMPAIGN_RESCHEDULE_ENDPOINT, ({ params }) =>
  db.setStatus(params.campaignId, "scheduled", T.actions.rescheduled),
);
registerMock(CAMPAIGN_TEST_ENDPOINT, ({ body }) => ({
  status: "success",
  message: T.testSent(body.numbers.length),
}));
registerMock(CAMPAIGN_DELETE_ENDPOINT, ({ body }) =>
  db.remove(String(body.campaign_id)),
);
registerMock(CAMPAIGN_CLONE_ENDPOINT, ({ params }) =>
  db.clone(params.sourceId, params.newId),
);

registerMock(CAMPAIGN_FILE_UPLOAD_ENDPOINT, ({ params, body }) =>
  db.upload(params.campaignId, body),
);
registerMock(CAMPAIGN_FILE_REMOVE_ENDPOINT, ({ params }) =>
  db.removeFile(params.campaignId, params.fileName),
);
registerMock(CAMPAIGN_FILE_PRIMARY_ENDPOINT, () => db.setPrimary());
registerMock(CAMPAIGN_FILE_PROCESS_ENDPOINT, ({ body }) => db.process(body));

registerMock(CAMPAIGN_WA_TEMPLATES_ENDPOINT, ({ params }) =>
  db.waTemplates(params.wabaId),
);
registerMock(CAMPAIGN_RCS_TEMPLATES_ENDPOINT, ({ params }) =>
  db.rcsTemplates(params.profile, params.messageType),
);

registerMock(PHONEBOOK_GROUPS_ENDPOINT, () => db.phonebookGroups());
registerMock(PHONEBOOK_GROUP_COUNT_ENDPOINT, ({ params }) =>
  db.groupCount(params.groupId),
);

// Like the real answer: an https link to the hosted file.
registerMock(CAMPAIGN_MEDIA_UPLOAD_ENDPOINT, ({ body }) => ({
  http_status: 200,
  status: "success",
  id: body.file.name,
  onextel_media_url: `https://media.relaycast.example/${Date.now().toString(36)}/${encodeURIComponent(body.file.name)}`,
}));
