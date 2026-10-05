/** Long file names are cut to this many characters (the full name goes in a tooltip). */
export const FILE_NAME_MAX = 20;

export const shortName = (name: string) => (name.length > FILE_NAME_MAX ? `${name.slice(0, FILE_NAME_MAX)}…` : name);
