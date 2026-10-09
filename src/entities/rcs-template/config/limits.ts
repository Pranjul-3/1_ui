// Field limits — same as warcs-ui.
export const RCS_LIMITS = {
  templateName: 100,
  /** Media URL length (warcs: 2048). */
  mediaUrl: 2048,
  textMessage: 2500,
  cardTitle: 200,
  cardDescription: 2000,
  maxVariables: 10,
  /** A non-empty [variable] counts as this many characters. */
  variableWeight: 10,
  maxSuggestions: 4,
  carouselMinCards: 2,
  carouselMaxCards: 10,
  suggestion: {
    displayText: 25,
    postback: 120,
    url: 2048,
    query: 1024,
    title: 2048,
    description: 2048,
    label: 50,
    shortCode: 6,
    phoneDigits: 15,
  },
} as const;

export const RCS_VARIABLE_TOKEN = "[custom_param]";
export const TEMPLATE_NAME_PATTERN = /^[a-zA-Z0-9_]+$/;
export const TEMPLATE_NAME_ALLOWED_INPUT = /^[a-zA-Z0-9_]*$/;
export const DATE_TIME_PATTERN = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
