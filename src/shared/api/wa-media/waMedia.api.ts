import { defineEndpoint } from "../core";

/** POST meta_media_handler → `{ h }`, the handle Meta needs as the header example (warcs media-upload). */
export interface WaMediaUploadBody {
  wabaId: string;
  file: File;
}

export interface WaMediaUploadResponse {
  h: string;
}

export const WA_MEDIA_UPLOAD_ENDPOINT = defineEndpoint<WaMediaUploadResponse, WaMediaUploadBody>({
  key: "waMediaUpload",
  liveFirst: true,
  method: "POST",
  path: () => "meta_media_handler",
  encode: ({ wabaId, file }) => {
    const form = new FormData();
    form.append("waba_id", wabaId);
    form.append("file", file);
    return form;
  },
});
