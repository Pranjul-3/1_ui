/** Long file names are cut to this many characters (the full name goes in a tooltip). */
export const FILE_NAME_MAX = 20;

export const shortName = (name: string) =>
  name.length > FILE_NAME_MAX ? `${name.slice(0, FILE_NAME_MAX)}…` : name;

/** Same limit for dropdown labels (columns, templates, senders): longer ones are cut, full text in a tooltip. */
export const LABEL_MAX_CHARS = FILE_NAME_MAX;
