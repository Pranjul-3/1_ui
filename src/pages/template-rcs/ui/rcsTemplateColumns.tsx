import {
  RCS_LIST_TEXT as T,
  RCS_STATUS_LABELS,
  RCS_TEMPLATE_TYPE_LABELS,
} from "@/shared/config/constants";
import type { RcsTemplateListItem } from "@/shared/api/rcs-template";
import {
  Chip,
  ROW_ACTION_PRESETS,
  RowActions,
  Tooltip,
  type TableColumn,
} from "@/shared/ui/reusablecomponent";
import { rcsStatusTone, rcsTypeTone } from "@/entities/rcs-template";
import styles from "./TemplateRcsPage.module.scss";

const typeLabel = (type: string) =>
  RCS_TEMPLATE_TYPE_LABELS[type as keyof typeof RCS_TEMPLATE_TYPE_LABELS] ??
  type;

export interface RcsColumnActions {
  onEdit: (row: RcsTemplateListItem) => void;
  onDelete: (row: RcsTemplateListItem) => void;
}

/** Filter / sort keys are the list API field names (server-side). */
export const rcsTemplateColumns = (
  actions: RcsColumnActions,
): TableColumn<RcsTemplateListItem>[] => [
  {
    id: "template_name",
    header: T.columns.name,
    serverSideKey: "template_name",
    filterType: "name",
    filterConfig: { filterMode: "text" },
    cell: ({ value }) => <strong>{String(value)}</strong>,
  },
  {
    id: "type",
    header: T.columns.type,
    serverSideKey: "template_type",
    filterType: "name",
    filterConfig: {
      filterMode: "dropdown",
      options: (["text_message", "rich_card", "carousel"] as const).map(
        (value) => ({ value, label: typeLabel(value) }),
      ),
    },
    cell: ({ value }) => (
      // One colour per type (RCS template entity).
      <Chip
        label={typeLabel(String(value))}
        tone={rcsTypeTone(String(value))}
        size="sm"
      />
    ),
  },
  {
    id: "status",
    header: T.columns.status,
    serverSideKey: "status",
    filterType: "name",
    filterConfig: {
      filterMode: "dropdown",
      isMultiSelect: true,
      options: Object.values(RCS_STATUS_LABELS).map((value) => ({
        value,
        label: value,
      })),
    },
    cell: ({ row }) => (
      <span className={styles.status}>
        {row.status.map((status) => (
          <Chip
            key={status}
            label={status}
            tone={rcsStatusTone(status)}
            size="sm"
          />
        ))}
        {row.data?.reason && (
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
