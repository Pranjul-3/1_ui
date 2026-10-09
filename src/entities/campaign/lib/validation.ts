import { CAMPAIGN_VALIDATION_TEXT as V } from "@/shared/config/constants";
import type { CampaignDraftState } from "@/shared/slices";
import { fromLocalValue } from "@/shared/lib";
import {
  CAMPAIGN_NAME_MIN,
  isTitleConfirmed,
  primaryFile,
  validCountOf,
} from "./rules";
import { batchingIssues, manualStartOf, maxBatchesOf } from "./batches";
import { repeatIssues } from "./repeat";
import { canRepeat, recipientCountOf } from "./rules";
import { settingsIssues } from "./settings";
import { hasBadUrl, isVariableFilled, variableItems } from "./variables";

/** "details" = title + channel card; the rest are the numbered sections, in warcs order. */
export type CampaignSection =
  | "details"
  | "recipients"
  | "sender"
  | "variables"
  | "settings"
  | "batching"
  | "repeat"
  | "schedule";

/** Accordion sections in warcs order. */
export const CAMPAIGN_STEPS: Exclude<CampaignSection, "details">[] = [
  "recipients",
  "sender",
  "variables",
  "settings",
  "batching",
  "repeat",
  "schedule",
];

export interface CampaignIssue {
  section: CampaignSection;
  message: string;
}

export function titleIssue(draft: CampaignDraftState): string | null {
  const title = draft.title.trim();
  if (!title) return V.nameRequired;
  if (title.length < CAMPAIGN_NAME_MIN) return V.nameShort;
  if (!isTitleConfirmed(draft)) return V.nameUnchecked;
  return null;
}

/** Everything that must be right before launching, in section order. A draft only needs a confirmed name. */
export function validateCampaign(
  draft: CampaignDraftState,
  now: Date = new Date(),
): CampaignIssue[] {
  const issues: CampaignIssue[] = [];
  const add = (section: CampaignSection, message: string) =>
    issues.push({ section, message });

  const title = titleIssue(draft);
  if (title) add("details", title);
  if (!draft.channel) add("details", V.channelRequired);

  if (draft.channel === "whatsapp") {
    if (!draft.sender.wabaId) add("sender", V.wabaRequired);
    else if (!draft.sender.phoneNumbers.length) add("sender", V.phoneRequired);
  }
  if (draft.channel === "rcs") {
    if (!draft.sender.profileName) add("sender", V.profileRequired);
    else if (draft.sender.messageTypeId === null)
      add("sender", V.messageTypeRequired);
  }

  if (!draft.template.id) add("sender", V.templateRequired);

  const ready = draft.files.filter((f) => f.status === "ready");
  if (draft.method === "phonebook") {
    if (!draft.phonebook.groupIds.length) add("recipients", V.groupsRequired);
    else if (draft.phonebook.count === 0) add("recipients", V.noContacts);
  } else if (!draft.files.length)
    add(
      "recipients",
      draft.method === "copypaste" ? V.pasteRequired : V.filesRequired,
    );
  else if (ready.length !== draft.files.length) add("recipients", V.filesBusy);
  else {
    ready
      .filter((f) => f.recipientColumn === null)
      .forEach((f) => add("recipients", V.recipientColumnRequired(f.name)));
    if (!draft.counts) add("recipients", V.processRequired);
    else if (validCountOf(draft) === 0) add("recipients", V.noValidNumbers);
  }
  // "Exclude numbers" ticked: at least one exclude file (Upload / Copy Paste only).
  if (
    draft.method !== "phonebook" &&
    draft.excludeNumbers &&
    !draft.excludeFiles.some((f) => f.status === "ready")
  )
    add("recipients", V.excludeFilesRequired);

  // Phonebook has no columns: variables use fixed text. Media and link values must be http(s) URLs.
  const canUseColumns = draft.method !== "phonebook" && !!primaryFile(draft);
  variableItems(draft.template.slots).forEach((item) => {
    const v = draft.variables[item.index];
    if (hasBadUrl(item, v)) add("variables", V.variableBadUrl(item.name));
    else if (!isVariableFilled(item, v, canUseColumns))
      add("variables", V.variableRequired(item.name));
  });

  // When the campaign starts: now (Send immediately), the picked time, or the earliest set batch.
  const start =
    (draft.batching.method === "manual"
      ? manualStartOf(draft)
      : draft.schedule.startNow
        ? now
        : fromLocalValue(draft.schedule.time)) ?? now;

  settingsIssues(draft, start).forEach((key) =>
    add("settings", V.settings[key]),
  );
  batchingIssues(draft, now).forEach((key) =>
    add(
      "batching",
      key === "manualSum"
        ? V.batching.manualSum(recipientCountOf(draft))
        : key === "manualTooMany"
          ? V.batching.manualTooMany(maxBatchesOf(recipientCountOf(draft)))
          : V.batching[key],
    ),
  );
  if (canRepeat(draft))
    repeatIssues(draft.repeat, start).forEach((key) =>
      add("repeat", V.repeat[key]),
    );

  // Set batches decide the start themselves (the Schedule section is locked then).
  if (draft.batching.method !== "manual" && !draft.schedule.startNow) {
    const at = fromLocalValue(draft.schedule.time);
    if (!at) add("schedule", V.scheduleRequired);
    else if (at.getTime() <= now.getTime()) add("schedule", V.schedulePast);
  }
  // Top to bottom, as on screen (Details, Recipients, Sender, …).
  const order: CampaignSection[] = ["details", ...CAMPAIGN_STEPS];
  return issues.sort(
    (a, b) => order.indexOf(a.section) - order.indexOf(b.section),
  );
}
