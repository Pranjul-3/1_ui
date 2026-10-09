import {
  referencedFileNames,
  type RcsTemplateDraft,
} from "@/entities/rcs-template";

/** Gives a file a name no other slot uses, so uploads never overwrite each other. */
export function uniqueFile(file: File, takenNames: string[]): File {
  if (!takenNames.includes(file.name)) return file;
  const dot = file.name.lastIndexOf(".");
  const base = dot > 0 ? file.name.slice(0, dot) : file.name;
  const ext = dot > 0 ? file.name.slice(dot) : "";
  let n = 2;
  while (takenNames.includes(`${base}_${n}${ext}`)) n++;
  return new File([file], `${base}_${n}${ext}`, {
    type: file.type,
    lastModified: file.lastModified,
  });
}

/** Drops uploads no slot references any more (and frees their preview URLs). */
export function pruneUploads(
  draft: RcsTemplateDraft,
  releasedUrls: string[],
): RcsTemplateDraft {
  releasedUrls
    .filter((url) => url.startsWith("blob:"))
    .forEach((url) => URL.revokeObjectURL(url));
  const used = new Set(referencedFileNames(draft.data));
  return {
    ...draft,
    uploads: draft.uploads.filter((file) => used.has(file.name)),
  };
}
