import type {
  CampaignTestPayload,
  CampaignVariable,
} from "@/shared/api/campaign";
import type { CampaignDraftState } from "@/shared/slices";
import { variableItems } from "./variables";

// Test campaign (warcs CampaignTestModal + use-campaign-test-flow): a few numbers, a value per variable.

export const TEST_NUMBERS_MAX = 5;
const TEST_NUMBER_MIN_DIGITS = 8;
const TEST_NUMBER_MAX_DIGITS = 15;

/** The value shown for a variable: what was typed for the test, else its Fixed text from the mapping. */
export function testValueOf(draft: CampaignDraftState, index: number): string {
  const typed = draft.test.values[index];
  if (typed !== undefined) return typed;
  const mapped = draft.variables[index];
  return mapped?.mode === "static" ? mapped.value : "";
}

const filledNumbers = (draft: CampaignDraftState) => draft.test.numbers;

/** Can the typed number be added? Checked on Add / Enter (one problem, as a text key). */
export function testNumberIssue(
  draft: CampaignDraftState,
): "empty" | "invalid" | "duplicate" | "max" | null {
  const n = draft.test.input.trim();
  if (!n) return "empty";
  const digits = n.replace(/^\+/, "");
  if (
    !/^\d+$/.test(digits) ||
    digits.length < TEST_NUMBER_MIN_DIGITS ||
    digits.length > TEST_NUMBER_MAX_DIGITS
  )
    return "invalid";
  if (draft.test.numbers.includes(n)) return "duplicate";
  if (draft.test.numbers.length >= TEST_NUMBERS_MAX) return "max";
  return null;
}

/** The `test` part of the request: every template slot, named ones with their test value (static). */
export function testPayloadOf(draft: CampaignDraftState): CampaignTestPayload {
  const variables: CampaignVariable[] = draft.template.slots.map((slot, i) =>
    slot.variable
      ? {
          ...slot,
          value: {
            type: "static",
            variable_value: testValueOf(draft, i),
            primary_file_index: -1,
          },
        }
      : { ...slot },
  );
  return { numbers: filledNumbers(draft), variables };
}

/** What stops a test, first problem first (as text keys the caller maps to messages). */
export function testIssues(
  draft: CampaignDraftState,
): Array<{ key: "numbersRequired" } | { key: "valueRequired"; name: string }> {
  if (!draft.test.numbers.length) return [{ key: "numbersRequired" }];
  const empty = variableItems(draft.template.slots).find(
    (item) => !testValueOf(draft, item.index).trim(),
  );
  return empty ? [{ key: "valueRequired", name: empty.name }] : [];
}
