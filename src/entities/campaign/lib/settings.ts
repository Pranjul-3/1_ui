import type { CampaignPayload } from "@/shared/api/campaign";
import type {
  CampaignDraftSettings,
  CampaignDraftState,
  ExpiryUnit,
} from "@/shared/slices";
import {
  fromLocalDateTime,
  toLocalDateTime,
} from "@/shared/ui/reusablecomponent";
import { variableItems } from "./variables";

// Additional settings: URL shortener + message expiry (warcs, without the template-TTL rules).

/** warcs: expiry can't be longer than 15 days. */
export const EXPIRY_MAX_MS = 15 * 24 * 60 * 60 * 1000;
export const EXPIRY_UNITS: ExpiryUnit[] = ["m", "h", "d"];
const UNIT_MS: Record<ExpiryUnit, number> = {
  s: 1000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
};

/** Message expiry is an RCS setting; WhatsApp has none (warcs). */
export const hasExpiry = (channel: CampaignDraftState["channel"]) =>
  channel === "rcs";

/** Variables the shortener can work on (warcs): WhatsApp body variables; every variable on RCS. */
export function shortenerVariables(
  draft: Pick<CampaignDraftState, "channel" | "template">,
) {
  return variableItems(draft.template.slots).filter(
    (item) => draft.channel === "rcs" || item.group.part === "body",
  );
}

const placeholderOf = (item: ReturnType<typeof shortenerVariables>[number]) =>
  item.slot.placeHolder || item.name;

export function settingsPayload(
  draft: CampaignDraftState,
): CampaignPayload["settings"] {
  const { shortener, expiry } = draft.settings;
  const eligible = shortenerVariables(draft).map(placeholderOf);
  const expiryAt =
    expiry.mode === "until" ? fromLocalDateTime(expiry.until) : null;
  return {
    url_shortener: shortener.enabled
      ? {
          enabled: true,
          domain: shortener.domain,
          track_location: shortener.trackLocation,
          // "all" is worked out from the template now, never stored.
          place_holders:
            shortener.scope === "all"
              ? eligible
              : shortener.placeholders.filter((p) => eligible.includes(p)),
        }
      : {
          enabled: false,
          domain: "",
          track_location: false,
          place_holders: [],
        },
    expiry:
      hasExpiry(draft.channel) && expiry.enabled
        ? {
            enabled: true,
            ttl:
              expiry.mode === "duration"
                ? `${Number(expiry.amount)}${expiry.unit}`
                : "",
            expireTime: expiryAt ? expiryAt.toISOString() : "",
          }
        : { enabled: false, ttl: "", expireTime: "" },
  };
}

/** Saved settings back into the draft (GET campaigns/{id}). */
type SavedSettings = {
  url_shortener?: CampaignPayload["settings"]["url_shortener"] | null;
  expiry?: CampaignPayload["settings"]["expiry"] | null;
};

export function settingsFromPayload(
  settings: SavedSettings | undefined,
  base: CampaignDraftSettings,
): CampaignDraftSettings {
  const short = settings?.url_shortener;
  const exp = settings?.expiry;
  const ttl = /^(\d+(?:\.\d+)?)([smhd])$/.exec(exp?.ttl ?? "");
  const until = exp?.expireTime ? new Date(exp.expireTime) : null;
  return {
    shortener: short?.enabled
      ? {
          enabled: true,
          domain: short.domain,
          trackLocation: short.track_location,
          scope: "selected",
          placeholders: short.place_holders,
        }
      : base.shortener,
    expiry: exp?.enabled
      ? ttl
        ? {
            ...base.expiry,
            enabled: true,
            mode: "duration",
            amount: ttl[1],
            unit: ttl[2] as ExpiryUnit,
          }
        : {
            ...base.expiry,
            enabled: true,
            mode: "until",
            until:
              until && !Number.isNaN(until.getTime())
                ? toLocalDateTime(until)
                : "",
          }
      : base.expiry,
  };
}

/** Problems with the settings (for the "settings" section), as text keys the caller maps to messages. */
export function settingsIssues(
  draft: CampaignDraftState,
  now: Date,
): Array<
  | "domain"
  | "variables"
  | "expiryAmount"
  | "expiryTooLong"
  | "expiryUntil"
  | "expiryPast"
> {
  const { shortener, expiry } = draft.settings;
  const out: ReturnType<typeof settingsIssues> = [];
  if (shortener.enabled) {
    if (!shortener.domain) out.push("domain");
    if (shortener.scope === "selected" && !shortener.placeholders.length)
      out.push("variables");
  }
  if (hasExpiry(draft.channel) && expiry.enabled) {
    if (expiry.mode === "duration") {
      const amount = Number(expiry.amount);
      if (!expiry.amount || !(amount > 0)) out.push("expiryAmount");
      else if (amount * UNIT_MS[expiry.unit] > EXPIRY_MAX_MS)
        out.push("expiryTooLong");
    } else {
      const at = fromLocalDateTime(expiry.until);
      if (!at) out.push("expiryUntil");
      else if (at.getTime() <= now.getTime()) out.push("expiryPast");
      else if (at.getTime() - now.getTime() > EXPIRY_MAX_MS)
        out.push("expiryTooLong");
    }
  }
  return out;
}
