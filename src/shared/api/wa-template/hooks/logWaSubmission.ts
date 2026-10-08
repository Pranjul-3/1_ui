import { logger } from "@/shared/lib/logger";
import { WA_API_LOG_TEXT } from "@/shared/config/constants";

const JSON_INDENT = 2;

/** Logs the request "data" JSON and the response JSON as text. */
export function logWaSubmission(
  operation: string,
  request: unknown,
  response: unknown,
) {
  logger.debug(
    WA_API_LOG_TEXT.request(operation),
    JSON.stringify(request, null, JSON_INDENT),
  );
  logger.debug(
    WA_API_LOG_TEXT.response(operation),
    JSON.stringify(response, null, JSON_INDENT),
  );
}
