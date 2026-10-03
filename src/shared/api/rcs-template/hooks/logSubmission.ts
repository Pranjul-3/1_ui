import { API_LOG_TEXT } from "@/shared/config/constants";
import { submissionToJson } from "../rcsTemplate.payload";
import type { RcsTemplateSubmission } from "../rcsTemplate.types";

const JSON_INDENT = 2;

/**
 * Logs the request as JSON text (exactly the "data" field that was sent), the uploaded
 * file names, and the response as JSON text.
 */
export function logSubmission(operation: string, submission: RcsTemplateSubmission, response: unknown) {
  console.log(API_LOG_TEXT.request(operation), JSON.stringify(submissionToJson(submission), null, JSON_INDENT));
  console.log(API_LOG_TEXT.files(operation), submission.files.map((file) => file.name));
  console.log(API_LOG_TEXT.response(operation), JSON.stringify(response, null, JSON_INDENT));
}
