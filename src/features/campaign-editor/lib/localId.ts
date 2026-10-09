let localSeq = 0;

/** A draft-only id for a file while it uploads (the server keeps files by name). */
export const localId = () =>
  `file-${Date.now().toString(36)}-${(localSeq++).toString(36)}`;
