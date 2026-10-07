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

const filledNumbers = (draft: CampaignDraftState) =>
  draft.test.numbers.map((n) => n.trim()).filter(Boolean);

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
): Array<
  | { key: "numbersRequired" }
  | { key: "numberInvalid"; number: string }
  | { key: "valueRequired"; name: string }
> {
  const numbers = filledNumbers(draft);
  if (!numbers.length) return [{ key: "numbersRequired" }];
  const bad = numbers.find(
    (n) =>
      !/^\+?\d+$/.test(n) ||
      n.replace("+", "").length < TEST_NUMBER_MIN_DIGITS ||
      n.replace("+", "").length > TEST_NUMBER_MAX_DIGITS,
  );
  if (bad) return [{ key: "numberInvalid", number: bad }];
  const empty = variableItems(draft.template.slots).find(
    (item) => !testValueOf(draft, item.index).trim(),
  );
  return empty ? [{ key: "valueRequired", name: empty.name }] : [];
}
