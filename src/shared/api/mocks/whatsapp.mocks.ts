import { MOCK_API_TEXT } from "@/shared/config/constants";
import { mockError, registerMock } from "../core";
import { EMBEDDED_SIGNUP_ENDPOINT } from "../embedded-signup";
import { PHONE_NUMBERS_ENDPOINT } from "../phone-numbers";
import { PROVIDER_DETAIL_ENDPOINT } from "../provider-detail";
import { TUC_DETAIL_ENDPOINT } from "../tuc-detail";
import { WABA_DETAILS_ENDPOINT } from "../waba-details";
import { WABA_IDS_ENDPOINT } from "../waba-ids";
import { whatsappMockDb } from "./db/whatsappMockDb";

registerMock(TUC_DETAIL_ENDPOINT, ({ params }) => whatsappMockDb.getTuc(params.tucId));
registerMock(PROVIDER_DETAIL_ENDPOINT, ({ params }) => whatsappMockDb.getProvider(params.providerId));
registerMock(WABA_IDS_ENDPOINT, ({ params }) => whatsappMockDb.getWabaIds(params.tucId));
registerMock(WABA_DETAILS_ENDPOINT, ({ params }) => whatsappMockDb.getWabaDetails(params.tucId));
registerMock(PHONE_NUMBERS_ENDPOINT, ({ params }) => whatsappMockDb.getPhoneNumbers(params.tucId, params.wabaId));

registerMock(EMBEDDED_SIGNUP_ENDPOINT, ({ body }) => {
  // Same validations (and error texts) the backend returns.
  if (!body.auth_code) mockError(400, MOCK_API_TEXT.required("auth_code"));
  if (!body.waba_id) mockError(400, MOCK_API_TEXT.required("waba_id"));
  if (!body.phone_number_id) mockError(400, MOCK_API_TEXT.required("phone_number_id"));
  const tuc = whatsappMockDb.getTuc(body.tuc_id);
  const provider = whatsappMockDb.getProvider(body.provider_id);
  const channel = tuc.channels?.find((c) => c.id === provider.channel_id);
  if (!channel?.providers?.includes(provider.id)) mockError(400, MOCK_API_TEXT.providerNotAssigned(provider.id, provider.channel_id));

  whatsappMockDb.addOnboardedNumber({
    tucId: body.tuc_id,
    wabaId: body.waba_id,
    phoneNumberId: body.phone_number_id,
    providerId: body.provider_id,
    isCoexistence: body.is_coexistence === true,
  });
  return { status: "success", message: MOCK_API_TEXT.signupCompleted };
});
