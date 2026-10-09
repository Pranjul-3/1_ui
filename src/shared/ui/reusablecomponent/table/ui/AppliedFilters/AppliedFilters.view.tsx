import { ChevronDown, Pencil, X } from "lucide-react";
import { createPortal } from "react-dom";
import { TABLE_TEXT } from "@/shared/config/constants";
import { Button } from "../../../button";
import { Chip } from "../../../chip";
import { getColumnLabel } from "../../lib";
import type { TableSectionProps } from "../types";
import { useAppliedFilters } from "./AppliedFilters.hook";
import styles from "./AppliedFilters.module.scss";

/**
 * Applied filters without moving the table: a count badge joined to the Filter button that opens a
 * floating panel (removable chips, Edit, Clear all). Renders nothing while no filter is applied.
 */
export function AppliedFilters<TData>({ table }: TableSectionProps<TData>) {
  const { filters, columns } = table;
  const a = useAppliedFilters();
  const entries = Object.entries(filters.applied);
  if (entries.length === 0) return null;

  return (
    <>
      <button
        ref={a.anchorRef}
        type="button"
        className={styles.badge}
        aria-haspopup="dialog"
        aria-expanded={a.open}
        aria-label={TABLE_TEXT.appliedCount(entries.length)}
        title={TABLE_TEXT.appliedCount(entries.length)}
        onClick={a.toggle}
      >
        <span className={styles.count}>{entries.length}</span>
        <ChevronDown
          size={14}
          className={styles.chevron}
          data-open={a.open || undefined}
          aria-hidden
        />
      </button>

      {a.open &&
        createPortal(
          <div
            ref={a.panelRef}
            role="dialog"
            aria-label={TABLE_TEXT.appliedFilters}
            className={styles.panel}
            style={{
              left: a.position?.left ?? 0,
              top: a.position?.top,
              bottom: a.position?.bottom,
              maxHeight: a.position?.maxHeight,
              visibility: a.position ? "visible" : "hidden",
            }}
          >
            <header className={styles.header}>
              <span className={styles.title}>{TABLE_TEXT.appliedFilters}</span>
              <Button
                variant="ghost"
                size="xs"
                icon={<X size={14} />}
                aria-label={TABLE_TEXT.closeApplied}
                onClick={() => a.setOpen(false)}
              />
            </header>

            <ul className={styles.list}>
              {entries.map(([columnId, value]) => {
                const column = columns.find((c) => c.id === columnId);
                const label = TABLE_TEXT.filterChip(
                  column ? getColumnLabel(column) : columnId,
                  value,
                );
                return (
                  <li key={columnId}>
                    <Chip
                      label={label}
                      tone="brand"
                      size="sm"
                      onRemove={() => filters.remove(columnId)}
                    />
                  </li>
                );
              })}
            </ul>

            <footer className={styles.footer}>
              <Button
                variant="outline"
                size="xs"
                icon={<Pencil size={12} />}
                onClick={() => {
                  a.setOpen(false);
                  if (!filters.isPanelOpen) filters.togglePanel();
                }}
              >
                {TABLE_TEXT.editFilters}
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => {
                  filters.reset();
                  a.setOpen(false);
                }}
              >
                {TABLE_TEXT.clearAllFilters}
              </Button>
            </footer>
          </div>,
          document.body,
        )}
    </>
  );
}
