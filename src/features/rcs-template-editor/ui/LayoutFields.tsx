import { useState } from "react";
import {
  RCS_EDITOR_TEXT as T,
  RCS_OPTION_LABELS as O,
} from "@/shared/config/constants";
import type {
  RcsCardAlignment,
  RcsCardHeight,
  RcsCardOrientation,
  RcsCardWidth,
} from "@/shared/api/rcs-template";
import { Dropdown, type DropdownOption } from "@/shared/ui/reusablecomponent";
import type { RcsTemplateEditorState } from "../model/useRcsTemplateEditor";
import { cardRule } from "../lib/templateData";
import styles from "./RcsTemplateEditor.module.scss";

const options = <K extends string>(
  labels: Record<K, string>,
): DropdownOption[] =>
  (Object.keys(labels) as K[]).map((value) => ({
    value,
    label: labels[value],
  }));

/** Card layout (orientation / alignment / height / width). Rich card and carousel only; media rules are shown in the cropper. */
export function LayoutFields({ editor }: { editor: RcsTemplateEditorState }) {
  const { data, update } = editor;
  const [hint, setHint] = useState<string>();
  const rule = cardRule(data);
  if (!rule || (data.type !== "rich_card" && data.type !== "carousel"))
    return null;

  const hasMedia = (
    data.type === "rich_card" ? [data.standAlone] : data.carouselList
  ).some((c) => c.fileName || c.mediaUrl);
  const changed = (what: "orientation" | "height" | "width") =>
    setHint(hasMedia ? T.layoutChanged(what) : undefined);

  return (
    <div className={styles.layoutGrid}>
      <div className={styles.layoutControls}>
        {data.type === "rich_card" ? (
          <>
            <Dropdown
              label={T.orientation}
              options={options(O.orientation)}
              value={data.orientation}
              clearable={false}
              onChange={(v) => {
                if (!v) return;
                const orientation = v as RcsCardOrientation;
                changed("orientation");
                update((d) =>
                  d.type !== "rich_card"
                    ? d
                    : orientation === "HORIZONTAL"
                      ? {
                          ...d,
                          orientation,
                          alignment: "LEFT",
                          height: undefined,
                        }
                      : {
                          ...d,
                          orientation,
                          height: "SHORT_HEIGHT",
                          alignment: undefined,
                        },
                );
              }}
            />
            {data.orientation === "HORIZONTAL" ? (
              <Dropdown
                label={T.alignment}
                options={options(O.alignment)}
                value={data.alignment ?? "LEFT"}
                clearable={false}
                onChange={(v) =>
                  v &&
                  update((d) =>
                    d.type === "rich_card"
                      ? { ...d, alignment: v as RcsCardAlignment }
                      : d,
                  )
                }
              />
            ) : (
              <Dropdown
                label={T.height}
                options={options(O.height)}
                value={data.height ?? "SHORT_HEIGHT"}
                clearable={false}
                onChange={(v) => {
                  if (!v) return;
                  changed("height");
                  update((d) =>
                    d.type === "rich_card"
                      ? { ...d, height: v as RcsCardHeight }
                      : d,
                  );
                }}
              />
            )}
          </>
        ) : (
          <>
            <Dropdown
              label={T.width}
              options={options(O.width)}
              value={data.width}
              clearable={false}
              onChange={(v) => {
                if (!v) return;
                changed("width");
                update((d) =>
                  d.type === "carousel"
                    ? { ...d, width: v as RcsCardWidth }
                    : d,
                );
              }}
            />
            <Dropdown
              label={T.height}
              options={options(O.height)}
              value={data.height}
              clearable={false}
              onChange={(v) => {
                if (!v) return;
                changed("height");
                update((d) =>
                  d.type === "carousel"
                    ? { ...d, height: v as RcsCardHeight }
                    : d,
                );
              }}
            />
          </>
        )}
        {hint && <p className={styles.warningHint}>{hint}</p>}
      </div>
    </div>
  );
}
