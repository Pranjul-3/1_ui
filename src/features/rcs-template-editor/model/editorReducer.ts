import type {
  RcsRichTemplateData,
  RcsTemplateType,
} from "@/shared/api/rcs-template";
import {
  createDraft,
  createTemplateData,
  referencedFileNames,
  type RcsTemplateDraft,
} from "@/entities/rcs-template";
import { uniqueFile, pruneUploads } from "../lib/files";
import { readSlot, writeSlot, type MediaSlot } from "../lib/templateData";

export interface EditorState {
  draft: RcsTemplateDraft;
  /** Any user change since load (drives the discard prompt). */
  dirty: boolean;
}

export type EditorAction =
  | { type: "init"; draft: RcsTemplateDraft }
  | { type: "setName"; name: string }
  | { type: "setTemplateType"; templateType: RcsTemplateType }
  | {
      type: "update";
      update: (data: RcsRichTemplateData) => RcsRichTemplateData;
    }
  /** `url`: the file's preview (object URL), made by the caller so this reducer stays pure. */
  | {
      type: "setSlotFile";
      slot: MediaSlot;
      file: File;
      url: string;
      expect?: SlotExpectation;
    }
  | {
      type: "setSlotUrl";
      slot: MediaSlot;
      url: string;
      expect?: SlotExpectation;
    }
  | { type: "clearSlot"; slot: MediaSlot };

/**
 * A late result (video thumbnail, URL download) applies only while `slot` still holds `url` — so a file
 * picked, cleared or moved meanwhile (cards are addressed by index) is never overwritten.
 */
export interface SlotExpectation {
  slot: MediaSlot;
  url: string;
}

const stillHolds = (
  data: RcsRichTemplateData,
  expect: SlotExpectation | undefined,
) => !expect || readSlot(data, expect.slot).url === expect.url;

export const initialEditorState: EditorState = {
  draft: createDraft(),
  dirty: false,
};

export function editorReducer(
  state: EditorState,
  action: EditorAction,
): EditorState {
  const { draft } = state;
  switch (action.type) {
    case "init":
      return { draft: action.draft, dirty: false };

    case "setName":
      return {
        draft: { ...draft, data: { ...draft.data, name: action.name } },
        dirty: true,
      };

    case "setTemplateType": {
      if (action.templateType === draft.data.type) return state;
      const next = {
        ...draft,
        data: createTemplateData(action.templateType, draft.data.name),
      };
      return { draft: pruneUploads(next, []), dirty: true };
    }

    case "update":
      return {
        draft: { ...draft, data: action.update(draft.data) },
        dirty: true,
      };

    case "setSlotFile": {
      if (!stillHolds(draft.data, action.expect)) return state;
      const previous = readSlot(draft.data, action.slot);
      // Names used by the other slots; the replaced slot's own name may be reused.
      const taken = referencedFileNames(draft.data).filter(
        (name) => name !== previous.fileName,
      );
      const file = uniqueFile(action.file, taken);
      const data = writeSlot(draft.data, action.slot, {
        fileName: file.name,
        url: action.url,
      });
      const next = {
        ...draft,
        data,
        uploads: [...draft.uploads.filter((f) => f.name !== file.name), file],
      };
      return { draft: pruneUploads(next, [previous.url]), dirty: true };
    }

    // Remote / variable media URL: sent as mediaUrl, no file.
    case "setSlotUrl": {
      if (!stillHolds(draft.data, action.expect)) return state;
      const previous = readSlot(draft.data, action.slot);
      const next = {
        ...draft,
        data: writeSlot(draft.data, action.slot, {
          fileName: "",
          url: action.url,
        }),
      };
      return { draft: pruneUploads(next, [previous.url]), dirty: true };
    }

    case "clearSlot": {
      const previous = readSlot(draft.data, action.slot);
      const next = {
        ...draft,
        data: writeSlot(draft.data, action.slot, { fileName: "", url: "" }),
      };
      return { draft: pruneUploads(next, [previous.url]), dirty: true };
    }
  }
}
