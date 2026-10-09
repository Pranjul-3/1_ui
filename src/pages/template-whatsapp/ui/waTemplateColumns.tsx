import {
  WA_CATEGORY_LABELS,
  WA_LANGUAGE_OPTIONS,
  WA_LIST_TEXT as T,
  WA_STATUS_LABELS,
} from "@/shared/config/constants";
import type { WaTemplateListItem } from "@/shared/api/wa-template";
import {
  Chip,
  ROW_ACTION_PRESETS,
  RowActions,
  Tooltip,
  type TableColumn,
} from "@/shared/ui/reusablecomponent";
import styles from "./TemplateWhatsappPage.module.scss";
import { waCategoryTone, waStatusTone } from "@/entities/wa-template";

const languageLabel = (code: string) =>
  WA_LANGUAGE_OPTIONS.find((o) => o.value === code)?.label ?? code;
const statusLabel = (status: string) =>
  WA_STATUS_LABELS[status as keyof typeof WA_STATUS_LABELS] ?? status;
const optionsOf = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

export interface WaColumnActions {
  onEdit: (row: WaTemplateListItem) => void;
  onDelete: (row: WaTemplateListItem) => void;
}

/** Same columns / filters as the warcs WhatsApp template table; filter + sort keys are the list API fields. */
export const waTemplateColumns = (
  actions: WaColumnActions,
): TableColumn<WaTemplateListItem>[] => [
  {
    id: "template_name",
    header: T.columns.name,
    serverSideKey: "template_name",
    filterType: "name",
    filterConfig: {
      filterMode: "text",
      placeholder: T.filterPlaceholders.name,
    },
    cell: ({ value }) => <strong>{String(value)}</strong>,
  },
  {
    id: "language",
    header: T.columns.language,
    serverSideKey: "language",
    filterType: "name",
    filterConfig: {
      filterMode: "dropdown",
      placeholder: T.filterPlaceholders.language,
      options: WA_LANGUAGE_OPTIONS.map((o) => ({ ...o })),
    },
    cell: ({ value }) => languageLabel(String(value)),
  },
  {
    id: "category",
    header: T.columns.category,
    serverSideKey: "category",
    filterType: "name",
    filterConfig: {
      filterMode: "dropdown",
      placeholder: T.filterPlaceholders.category,
      options: optionsOf(WA_CATEGORY_LABELS),
    },
    cell: ({ value }) => (
      <Chip
        label={
          WA_CATEGORY_LABELS[value as keyof typeof WA_CATEGORY_LABELS] ??
          String(value)
        }
        tone={waCategoryTone(String(value))}
        size="sm"
      />
    ),
  },
  {
    id: "quality_rating",
    header: T.columns.quality,
    serverSideKey: "quality_rating",
    filterType: "name",
    filterConfig: {
      filterMode: "text",
      placeholder: T.filterPlaceholders.quality,
    },
    cell: ({ value }) => (value ? String(value) : T.noValue),
  },
  {
    id: "status",
    header: T.columns.status,
    serverSideKey: "status",
    filterType: "name",
    filterConfig: {
      filterMode: "dropdown",
      isMultiSelect: true,
      placeholder: T.filterPlaceholders.status,
      options: optionsOf(WA_STATUS_LABELS),
    },
    cell: ({ row }) => (
      <span className={styles.status}>
        {row.status.map((status) => (
          <Chip
            key={status}
            label={statusLabel(status)}
            tone={waStatusTone(status)}
            size="sm"
          />
        ))}
        {row.status.includes("REJECTED") && row.data?.reason && (
          <Tooltip isInfotip content={T.rejectionReason(row.data.reason)} />
        )}
      </span>
    ),
  },
  {
    id: "updated_on",
    header: T.columns.updatedOn,
    serverSideKey: "updated_on",
    cell: ({ value }) => new Date(String(value)).toLocaleString(),
  },
  {
    id: "actions",
    header: T.columns.actions,
    sortable: false,
    exportable: false,
    width: 90,
    align: "center",
    cell: ({ row }) => (
      <RowActions
        record={row}
        actions={[
          { ...ROW_ACTION_PRESETS.edit, onSelect: actions.onEdit },
          { ...ROW_ACTION_PRESETS.delete, onSelect: actions.onDelete },
        ]}
      />
    ),
  },
];
