// Validation — same rules and messages as warcs-ui Validation.tsx (minus pool / TTL, which this app does not use).
import { getCountries, getCountryCallingCode } from "libphonenumber-js/min";
import { RCS_VALIDATION_TEXT as V } from "@/shared/config/constants";
import type {
  RcsRichTemplateData,
  RcsSuggestion,
} from "@/shared/api/rcs-template";
import {
  DATE_TIME_PATTERN,
  RCS_LIMITS,
  TEMPLATE_NAME_PATTERN,
} from "../config/limits";
import { suggestionGroups } from "../model/draft";

export type RcsFormErrors = Record<string, string>;

const L = RCS_LIMITS.suggestion;
const BRACKET_ONLY_VAR = /^\[[a-zA-Z0-9_]+\]$/;

const VALID_CALLING_CODES = new Set(
  getCountries().flatMap((iso) => {
    try {
      return [getCountryCallingCode(iso)];
    } catch {
      return [];
    }
  }),
);

export function validatePhoneCountryCode(phoneNumber: string): string | null {
  const raw = phoneNumber.trim();
  if (!raw || BRACKET_ONLY_VAR.test(raw)) return null;
  if (!raw.startsWith("+")) return V.phoneCountryCodeStart;
  const digits = raw.slice(1).replace(/[\s\-()]/g, "");
  for (const len of [4, 3, 2, 1]) {
    const prefix = digits.slice(0, len);
    if (prefix.length === len && VALID_CALLING_CODES.has(prefix)) return null;
  }
  return V.phoneCountryCodeInvalid;
}

export function validateTemplateName(name: string): string | null {
  if (!name.trim()) return V.templateNameRequired;
  if (!TEMPLATE_NAME_PATTERN.test(name)) return V.templateNameInvalid;
  return null;
}

/** Dial value checks per dial type (warcs computeDialValidationError + country code). */
export function validateDialValue(suggestion: RcsSuggestion): string | null {
  const dialType = suggestion.dialType ?? "PHONE_NUMBER";
  const raw = (suggestion.phoneNumber ?? "").trim();
  if (!raw) return V.dialValueRequired;
  const staticPart = raw.replace(/\[[^\]]*\]/g, "").replace(/[\s\-()]/g, "");
  const hasVars = /\[[^\]]*\]/.test(raw);
  const hasLetters = /[a-zA-Z]/.test(staticPart);
  const digitCount = staticPart.replace(/\D/g, "").length;

  switch (dialType) {
    case "PHONE_NUMBER":
      if (hasLetters) return V.phoneAlphabets;
      if (digitCount >= L.phoneDigits) return V.phoneTooLong;
      return validatePhoneCountryCode(raw);
    case "USSD": {
      if (hasLetters) return V.ussdAlphabets;
      if (BRACKET_ONLY_VAR.test(raw)) return null;
      if (!raw.startsWith("*")) return V.ussdStart;
      if (!raw.endsWith("#")) return V.ussdEnd;
      const body = raw.replace(/^[\s*]+/, "").replace(/[#\s]+$/, "");
      return !body && !hasVars ? V.ussdEmpty : null;
    }
    case "SHORT_CODE":
      if (hasLetters) return V.shortCodeAlphabets;
      if (/[^0-9]/.test(staticPart)) return V.shortCodeSpecial;
      return digitCount > L.shortCode ? V.shortCodeTooLong : null;
    case "TOLL_FREE":
      if (hasLetters) return V.tollFreeAlphabets;
      if (/[^0-9-]/.test(staticPart)) return V.tollFreeChars;
      return /^-|-$/.test(raw) ? V.tollFreeHyphenEdge : null;
  }
}

function validateDateTime(
  value: string | undefined,
  required: string,
  format: string,
): string | null {
  if (!value?.trim()) return required;
  if (!DATE_TIME_PATTERN.test(value)) return format;
  const [year, month, day] = value.split(" ")[0].split("-").map(Number);
  if (month < 1 || month > 12) return V.monthRange;
  const maxDay = new Date(year, month, 0).getDate();
  return day < 1 || day > maxDay ? V.dayRange(maxDay) : null;
}

/** Errors for one suggestion, keyed by field name. */
export function validateSuggestion(s: RcsSuggestion): RcsFormErrors {
  const errors: RcsFormErrors = {};
  const set = (field: keyof RcsSuggestion, message: string | null) => {
    if (message) errors[field] = message;
  };

  set(
    "displayText",
    !s.displayText.trim()
      ? V.displayTextRequired
      : s.displayText.length > L.displayText
        ? V.displayTextTooLong
        : null,
  );
  set(
    "postback",
    !s.postback.trim()
      ? V.postbackRequired
      : s.postback.length > L.postback
        ? V.postbackTooLong
        : null,
  );

  switch (s.suggestionType) {
    case "url_action": {
      const url = s.url?.trim() ?? "";
      if (!url) set("url", V.urlRequired);
      else if (url.length > L.url) set("url", V.urlTooLong);
      else if (!BRACKET_ONLY_VAR.test(url)) {
        if (!/^https?:\/\//.test(url)) set("url", V.urlScheme);
        else {
          try {
            new URL(url);
          } catch {
            set("url", V.urlInvalid);
          }
        }
      }
      break;
    }
    case "url_button_with_tracking":
      set("domain", !s.domain?.trim() ? V.domainRequired : null);
      set(
        "variableName",
        !s.variableName?.trim() ? V.variableNameRequired : null,
      );
      if (s.domain?.trim() && s.variableName?.trim() && !s.fullUrl?.trim())
        set("fullUrl", V.sampleUrlFailed);
      break;
    case "dialer_action":
      set("phoneNumber", validateDialValue(s));
      break;
    case "view_location_latlong": {
      const lat = Number.parseFloat(s.latitude ?? "");
      const lng = Number.parseFloat(s.longitude ?? "");
      set(
        "latitude",
        !s.latitude?.trim()
          ? V.latitudeRequired
          : Number.isNaN(lat) || lat < -90 || lat > 90
            ? V.latitudeRange
            : null,
      );
      set(
        "longitude",
        !s.longitude?.trim()
          ? V.longitudeRequired
          : Number.isNaN(lng) || lng < -180 || lng > 180
            ? V.longitudeRange
            : null,
      );
      set("label", !s.label?.trim() ? V.labelRequired : null);
      break;
    }
    case "view_location_query":
      set(
        "query",
        !s.query?.trim()
          ? V.queryRequired
          : s.query.length > L.query
            ? V.queryTooLong
            : null,
      );
      break;
    case "calendar_event": {
      set(
        "startTime",
        validateDateTime(s.startTime, V.startTimeRequired, V.startTimeFormat),
      );
      set(
        "endTime",
        validateDateTime(s.endTime, V.endTimeRequired, V.endTimeFormat),
      );
      if (!errors.startTime && !errors.endTime && s.startTime && s.endTime) {
        if (
          new Date(s.endTime.replace(" ", "T")) <=
          new Date(s.startTime.replace(" ", "T"))
        )
          set("endTime", V.endAfterStart);
      }
      // Compared with the browser's current time at validation (submit) time.
      const now = Date.now();
      if (
        !errors.startTime &&
        s.startTime &&
        new Date(s.startTime.replace(" ", "T")).getTime() < now
      )
        set("startTime", V.startTimeInPast);
      if (
        !errors.endTime &&
        s.endTime &&
        new Date(s.endTime.replace(" ", "T")).getTime() < now
      )
        set("endTime", V.endTimeInPast);
      set(
        "title",
        !s.title?.trim()
          ? V.eventTitleRequired
          : s.title.length > L.title
            ? V.eventTitleTooLong
            : null,
      );
      set(
        "description",
        !s.description?.trim()
          ? V.eventDescriptionRequired
          : s.description.length > L.description
            ? V.eventDescriptionTooLong
            : null,
      );
      break;
    }
    case "reply":
    case "share_location":
      break;
  }
  return errors;
}

/** Key of a suggestion field error: `suggestions.<scope>.<index>.<field>`. */
export const suggestionErrorKey = (
  scope: string,
  index: number,
  field: string,
) => `suggestions.${scope}.${index}.${field}`;
export const cardMediaErrorKey = (cardNumber: number) =>
  `card${cardNumber}_mediaFile`;

export interface RcsFormContext {
  senderProfile: string | null;
  messageTypeId: string | null;
  providerKey: string | undefined;
}

/** Whole form (warcs validateForm). */
export function validateTemplate(
  data: RcsRichTemplateData,
  ctx: RcsFormContext,
): RcsFormErrors {
  const errors: RcsFormErrors = {};
  if (!ctx.senderProfile) errors.senderProfile = V.senderProfileRequired;
  if (!ctx.messageTypeId) errors.messageType = V.messageTypeRequired;
  else if (!ctx.providerKey) errors.provider = V.providerRequired;

  const nameError = validateTemplateName(data.name);
  if (nameError) errors.templateName = nameError;

  switch (data.type) {
    case "rich_card":
      if (
        !data.standAlone.fileName?.trim() &&
        !data.standAlone.mediaUrl?.trim()
      )
        errors.fileName = V.mediaRequired;
      break;
    case "carousel":
      if (data.carouselList.length === 0)
        errors.carouselList = V.atLeastOneCard;
      data.carouselList.forEach((card, i) => {
        if (!card.fileName?.trim() && !card.mediaUrl?.trim())
          errors[cardMediaErrorKey(i + 1)] = V.cardMediaRequired(i + 1);
      });
      break;
    case "text_message":
      if (!data.textMessageContent.trim())
        errors.textMessageContent = V.messageContentRequired;
      break;
  }

  suggestionGroups(data).forEach(({ scope, suggestions }) =>
    suggestions.forEach((suggestion, index) =>
      Object.entries(validateSuggestion(suggestion)).forEach(
        ([field, message]) => {
          errors[suggestionErrorKey(scope, index, field)] = message;
        },
      ),
    ),
  );
  return errors;
}
