import {
  WA_EDITOR_TEXT,
  WA_VALIDATION_TEXT as V,
} from "@/shared/config/constants";
import {
  WA_LIMITS,
  WA_TTL_RULES,
  isMediaFormat,
  sectionsFor,
} from "../config/rules";
import type { WaButton, WaCarouselCard, WaDraft } from "../model/types";
import { countVariables, variablesIn } from "./variables";

// warcs Validation.ts, rule for rule. Errors are keyed by field so the editor can mark them.

export type WaErrors = Record<string, string>;
export const buttonErrorKey = (id: string, field: string) =>
  `button.${id}.${field}`;
/** Errors of a carousel card: card.<cardId>.<field> (buttons: card.<cardId>.button.<buttonId>.<field>). */
export const cardErrorKey = (cardId: string, field: string) =>
  `card.${cardId}.${field}`;

/** warcs validateTemplateName (also used while typing). */
export function validateTemplateName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return V.nameRequired;
  if (trimmed.length > WA_LIMITS.name) return V.nameTooLong;
  if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) return V.nameChars;
  if (trimmed.startsWith("_")) return V.nameStartUnderscore;
  if (trimmed.endsWith("_")) return V.nameEndUnderscore;
  if (trimmed.includes("__")) return V.nameDoubleUnderscore;
  return null;
}

/** warcs sanitize + lower-case while typing. */
export const sanitizeTemplateName = (input: string) =>
  input.toLowerCase().replace(/[^a-z0-9_]/g, "");

const hasHttp = (v: string) => /^https?:\/\//i.test(v);
const hasDomainDot = (v: string) =>
  v
    .replace(/^https?:\/\//i, "")
    .split("/")[0]
    .includes(".");
const isValidHttpUrl = (v: string) => hasHttp(v) && hasDomainDot(v);
export const phoneDigits = (phone: string) => phone.replace(/\D/g, "");

/** warcs validateButton + isInvalidButton, per field. */
export function validateButton(b: WaButton, errors: WaErrors) {
  const set = (field: string, message: string) => {
    errors[buttonErrorKey(b.id, field)] ??= message;
  };
  const textRequired = V.buttonTextRequired as Partial<
    Record<WaButton["type"], string>
  >;
  if (textRequired[b.type] && !b.text.trim())
    set("text", textRequired[b.type] as string);

  if (b.type === "URL") {
    const url = b.url.trim();
    if (b.urlType === "static") {
      if (!url) set("url", V.urlRequired);
      else if (!isValidHttpUrl(url)) set("url", V.urlInvalid);
    } else if (b.urlType === "dynamic") {
      if (!url) set("url", V.urlRequired);
      else if (!hasHttp(url)) set("url", V.urlScheme);
      const sample = b.sampleUrl.trim();
      if (!sample) set("sampleUrl", V.sampleRequired);
      else if (url && hasHttp(url)) {
        const prefix = url.endsWith("/") ? url : `${url}/`;
        if (sample.replace(/\/+$/, "") === url.replace(/\/+$/, ""))
          set("sampleUrl", V.sampleNoValue);
        else if (!sample.startsWith(prefix)) set("sampleUrl", V.samplePrefix);
        else {
          const rest = sample.slice(prefix.length);
          const slash = rest.indexOf("/");
          const value = slash === -1 ? rest : rest.slice(0, slash);
          if (!value.trim()) set("sampleUrl", V.sampleEmptyValue);
          else if (slash !== -1) set("sampleUrl", V.sampleSlash);
        }
      }
    } else if (!url || !/\{\{[^}]+\}\}/.test(url) || !isValidHttpUrl(url)) {
      // Tracking: domain/{{1}} built from the chosen domain.
      set("domain", V.trackingDomain);
    }
  }
  if (b.type === "PHONE_NUMBER") {
    const digits = phoneDigits(b.phoneNumber);
    if (!digits) set("phoneNumber", V.phoneRequired);
    else if (
      digits.length < WA_LIMITS.phoneDigits.min ||
      digits.length > WA_LIMITS.phoneDigits.max
    )
      set("phoneNumber", V.phoneInvalid);
  }
  if (b.type === "FLOW") {
    if (!b.flowId.trim()) set("flowId", V.flowIdRequired);
    if (b.flowAction === "navigate" && !b.navigateScreen.trim())
      set("navigateScreen", V.navigateScreenRequired);
  }
  if (b.type === "COPY_CODE" && !b.copyCode.trim())
    set("copyCode", V.copyCodeRequired);
}

/** Same name twice in a group (warcs validateButtons). */
function duplicateNames(buttons: WaButton[], errors: WaErrors) {
  const count = (pred: (b: WaButton) => boolean) => {
    const map = new Map<string, number>();
    buttons.filter(pred).forEach((b) => {
      const t = b.text.trim();
      if (t) map.set(t, (map.get(t) ?? 0) + 1);
    });
    return [...map.values()].some((n) => n > 1);
  };
  const counted = buttons.filter(
    (b) => b.type !== "COPY_CODE" && b.type !== "ORDER_DETAILS",
  );
  if (count((b) => b.type === "QUICK_REPLY" && counted.includes(b)))
    errors.buttons ??= V.duplicateQuickReply;
  if (count((b) => b.type !== "QUICK_REPLY" && counted.includes(b)))
    errors.buttons ??= V.duplicateCta;
}

/** warcs validateRequestContactInfoButton. */
export function contactInfoConflict(draft: WaDraft): string | null {
  if (!draft.buttons.some((b) => b.type === "SHARE_CONTACT_INFO")) return null;
  const hasHeader = draft.header.format !== "NONE";
  const hasFooter = !!draft.footer.trim();
  if (hasHeader && hasFooter) return V.contactInfoHeaderFooter;
  if (hasHeader) return V.contactInfoHeader;
  if (hasFooter) return V.contactInfoFooter;
  return null;
}

const missingExample = (names: string[], examples: Record<string, string>) =>
  names.some((n) => !(examples[n] ?? "").trim());

const typeSignature = (buttons: WaButton[]) =>
  JSON.stringify([...new Set(buttons.map((b) => b.type))].sort());

/** warcs getCardIssues / cardHasAnyIssue / hasCarouselMissingHeaderOrBody, per card. */
function validateCards(draft: WaDraft, errors: WaErrors) {
  const { kind, cards } = draft.carousel;
  const expected = cards[0] ? typeSignature(cards[0].buttons) : null;
  cards.forEach((card: WaCarouselCard) => {
    const set = (field: string, message: string) => {
      errors[cardErrorKey(card.id, field)] ??= message;
    };
    if (kind === "media") {
      if (!card.handle)
        set(
          "header",
          card.headerFormat === "GIF"
            ? V.cardGifMissing
            : V.cardMediaMissing(card.headerFormat.toLowerCase()),
        );
      if (!card.body.trim()) set("body", V.cardBodyRequired);
      else if (card.body.length > WA_LIMITS.cardBody)
        set("body", V.cardBodyTooLong);
      else if (
        missingExample(
          variablesIn(card.body, draft.parameterFormat),
          card.bodyExamples,
        )
      )
        set("bodyExamples", V.bodyExamples);
    }
    // Button checks reuse the top-level rules, then are re-keyed under the card.
    const local: WaErrors = {};
    card.buttons.forEach((b) => {
      validateButton(b, local);
      if (b.type !== "SPM" && b.text.trim().length > WA_LIMITS.cardButtonText)
        local[buttonErrorKey(b.id, "text")] ??= V.cardButtonTextTooLong;
    });
    Object.entries(local).forEach(
      ([key, message]) => (errors[`card.${card.id}.${key}`] ??= message),
    );
    duplicateNames(card.buttons, local);
    if (local.buttons) set("buttons", local.buttons);
    if (expected && typeSignature(card.buttons) !== expected)
      set("buttons", V.cardButtonTypesMatch);
  });
}

/** Every rule warcs checks before submitting. `isMmLite` decides whether TTL is shown. */
export function validateDraft(draft: WaDraft, isMmLite: boolean): WaErrors {
  const errors: WaErrors = {};
  const sections = sectionsFor(draft.category, draft.templateType, isMmLite);

  const nameError = validateTemplateName(draft.name);
  if (nameError) errors.name = nameError;

  if (sections.content) {
    const { header } = draft;
    if (sections.header && header.format === "TEXT") {
      if (!header.text.trim()) errors.header = V.headerTextRequired;
      else if (header.text.trim().length > WA_LIMITS.headerText)
        errors.header = V.headerTextTooLong;
      else if (countVariables(header.text) > WA_LIMITS.headerVariables)
        errors.header = V.headerOneVariable;
      else if (
        missingExample(
          variablesIn(header.text, draft.parameterFormat),
          draft.headerExamples,
        )
      )
        errors.headerExamples = V.headerExamples;
    }
    if (sections.header && isMediaFormat(header.format) && !header.handle) {
      errors.header = V.headerMediaRequired(
        WA_EDITOR_TEXT.media.kinds[header.format].toLowerCase(),
        header.format,
      );
    }

    if (!draft.body.trim()) errors.body = V.bodyRequired;
    else if (draft.body.length > WA_LIMITS.body) errors.body = V.bodyTooLong;
    else if (countVariables(draft.body) > WA_LIMITS.bodyVariables)
      errors.body = V.bodyMaxVariables;
    else if (
      missingExample(
        variablesIn(draft.body, draft.parameterFormat),
        draft.bodyExamples,
      )
    )
      errors.bodyExamples = V.bodyExamples;
  }

  // Catalog: multi-product needs a text header (warcs validateHeaderContent).
  if (sections.catalog && draft.catalogFormat === "multi-product") {
    const text = draft.header.text.trim();
    if (!text) errors.header = V.multiProductHeader;
    else if (text.length > WA_LIMITS.headerText)
      errors.header = V.headerTextTooLong;
    else if (countVariables(draft.header.text) > WA_LIMITS.headerVariables)
      errors.header = V.headerOneVariable;
    else if (
      missingExample(
        variablesIn(draft.header.text, draft.parameterFormat),
        draft.headerExamples,
      )
    )
      errors.headerExamples = V.headerExamples;
  }

  if (sections.carousel) validateCards(draft, errors);

  if (sections.buttons) {
    draft.buttons.forEach((b) => validateButton(b, errors));
    duplicateNames(draft.buttons, errors);
    const conflict = contactInfoConflict(draft);
    if (conflict) errors.buttons ??= conflict;
  }

  if (sections.lto) {
    const text = draft.lto.text.trim();
    if (!text) errors.lto = V.ltoTextRequired;
    else if (text.length > WA_LIMITS.ltoText) errors.lto = V.ltoTextTooLong;
    if (draft.buttons[0]?.type !== "COPY_CODE")
      errors.buttons ??= V.ltoCopyCodeFirst;
  }

  if (sections.auth) {
    const { otp } = draft;
    const copyText = otp.copyCodeText.trim();
    if (!copyText || copyText.length > WA_LIMITS.otpButtonText)
      errors["otp.copyCodeText"] = V.copyCodeTextLength;
    if (otp.delivery !== "copy-code") {
      const autofill = otp.autofillText.trim();
      if (!autofill || autofill.length > WA_LIMITS.otpButtonText)
        errors["otp.autofillText"] = V.autofillTextLength;
      const validApps = otp.apps.filter(
        (a) =>
          a.packageName.trim() &&
          a.signatureHash.trim().length === WA_LIMITS.signatureHash,
      );
      if (validApps.length === 0) errors["otp.apps"] = V.appsRequired;
      otp.apps.forEach((a, i) => {
        if (!a.packageName.trim())
          errors[`otp.app.${i}.packageName`] = V.packageRequired;
        if (!a.signatureHash.trim())
          errors[`otp.app.${i}.signatureHash`] = V.hashRequired;
        else if (a.signatureHash.trim().length !== WA_LIMITS.signatureHash)
          errors[`otp.app.${i}.signatureHash`] = V.hashLength;
      });
      if (otp.delivery === "zero-tap" && !otp.zeroTapAccepted)
        errors["otp.terms"] = WA_EDITOR_TEXT.zeroTapTermsRequired;
    }
    if (otp.expirationEnabled) {
      const m = otp.expirationMinutes;
      if (
        !Number.isInteger(m) ||
        m < WA_LIMITS.codeExpiration.min ||
        m > WA_LIMITS.codeExpiration.max
      )
        errors["otp.expiration"] = V.expirationRange;
    }
  }

  if (sections.ttl && draft.ttl.enabled) {
    const rules = WA_TTL_RULES[draft.category];
    const value = draft.ttl.seconds.trim();
    const seconds = Number(value);
    if (!value) errors.ttl = V.ttlRequired;
    else if (
      Number.isNaN(seconds) ||
      seconds < rules.min ||
      seconds > rules.max
    )
      errors.ttl = V.ttlRange(rules.min, rules.max);
  }

  return errors;
}

export type WaErrorSection = keyof typeof WA_EDITOR_TEXT.errorSections;

/** Section of an error key, for the toast ("Please fix … in Buttons."). */
export function sectionOfError(key: string): WaErrorSection {
  if (key === "name") return "template";
  if (key === "lto") return "lto";
  if (key === "ttl") return "ttl";
  if (key === "otp.copyCodeText" || key === "otp.autofillText")
    return "otpButtons";
  if (key === "otp.expiration") return "authContent";
  if (key.startsWith("otp.")) return "codeDelivery";
  if (key === "buttons" || key.startsWith("button.")) return "buttons";
  if (key.startsWith("card.")) return "carousel";
  return "content";
}

/** Form order of sections, so the first problem on the page is reported first. */
const SECTION_ORDER: WaErrorSection[] = [
  "template",
  "codeDelivery",
  "authContent",
  "otpButtons",
  "lto",
  "catalog",
  "content",
  "carousel",
  "buttons",
  "ttl",
];

/** Carousel card id inside an error key, if any. */
export const cardIdOfError = (key: string) =>
  key.startsWith("card.") ? key.split(".")[1] : null;

/** First problem in form order; carousel problems also give the card (one card at a time, in card order). */
export function firstError(
  errors: WaErrors,
  cardOrder: string[] = [],
): { key: string; section: WaErrorSection; cardId: string | null } | null {
  const keys = Object.keys(errors);
  if (!keys.length) return null;
  const cardRank = (key: string) => {
    const id = cardIdOfError(key);
    return id ? cardOrder.indexOf(id) : -1;
  };
  const ranked = keys.map((key, i) => ({
    key,
    section: sectionOfError(key),
    i,
  }));
  ranked.sort(
    (a, b) =>
      SECTION_ORDER.indexOf(a.section) - SECTION_ORDER.indexOf(b.section) ||
      cardRank(a.key) - cardRank(b.key) ||
      a.i - b.i,
  );
  const top = ranked[0];
  return { key: top.key, section: top.section, cardId: cardIdOfError(top.key) };
}
