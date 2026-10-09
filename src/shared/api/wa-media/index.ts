import { useApiMutation } from "../core";
import { WA_MEDIA_UPLOAD_ENDPOINT } from "./waMedia.api";

export {
  WA_MEDIA_UPLOAD_ENDPOINT,
  type WaMediaUploadBody,
  type WaMediaUploadResponse,
} from "./waMedia.api";

/** Uploads header media and returns Meta's handle. */
export const useUploadWaMedia = () => useApiMutation(WA_MEDIA_UPLOAD_ENDPOINT);
