import { Layers, Plus, Trash2 } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { campaignDraftActions as A, type BatchMethod } from "@/shared/slices";
import {
  Button,
  Chip,
  DateTimePicker,
  SegmentedControl,
  Table,
  TextField,
  fromLocalDateTime,
  toLocalDateTime,
  type TableColumn,
} from "@/shared/ui/reusablecomponent";
import {
  batchesPayload,
  intervalToSeconds,
  recipientCountOf,
  secondsToInterval,
  startTimeOf,
} from "@/entities/campaign";
import type { CampaignBatch } from "@/shared/api/campaign";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { EditorSection } from "./EditorSection";
import styles from "../CampaignEditor.module.scss";

const METHODS: BatchMethod[] = ["all", "split", "manual"];
/** New manual batches start this long after the previous one. */
const NEXT_BATCH_GAP_MS = 30 * 60 * 1000;

/**
 * Batching (warcs BatchingManagement). Locked until the recipients have a count (from Redux);
 * split batches are computed from that count, never stored.
 */
export function BatchingSection({
  editor: e,
}: {
  editor: CampaignEditorState;
}) {
  const { draft, dispatch } = e;
  const { batching } = draft;
  const total = recipientCountOf(draft);
  const seconds = intervalToSeconds(batching.interval);
  const setGap = (h: number, m: number) =>
    dispatch(
      A.batchingChanged({
        interval: secondsToInterval(
          Math.max(0, h) * 3600 + Math.max(0, m) * 60,
        ),
      }),
    );

  // The batches the request will carry (and their start times), straight from the draft.
  const now = new Date();
  const preview = batching.method === "split" ? batchesPayload(draft, now) : [];
  const start = startTimeOf(draft, now).getTime();
  const columns: TableColumn<CampaignBatch>[] = [
    {
      id: "batch_index",
      header: T.batching.columns.batch,
      sortable: false,
      cell: ({ row }) => T.batching.batchName(row.batch_index),
    },
    {
      id: "batch_size",
      header: T.batching.columns.size,
      sortable: false,
      align: "right",
      cell: ({ row }) => row.batch_size.toLocaleString(),
    },
    {
      id: "start",
      header: T.batching.columns.start,
      sortable: false,
      cell: ({ row }) =>
        new Date(
          start + intervalToSeconds(row.batch_schedule_interval) * 1000,
        ).toLocaleString(),
    },
  ];

  const assigned = batching.manual.reduce((n, b) => n + b.size, 0);
  const addBatch = () => {
    const last = batching.manual[batching.manual.length - 1];
    const lastTime = last
      ? (fromLocalDateTime(last.time)?.getTime() ?? start)
      : start;
    dispatch(
      A.manualBatchAdded({
        id: `batch-${Date.now().toString(36)}`,
        size: Math.max(1, total - assigned),
        time: toLocalDateTime(
          new Date(lastTime + (last ? NEXT_BATCH_GAP_MS : 0)),
        ),
      }),
    );
  };

  return (
    <EditorSection
      section="batching"
      issues={e.issuesOf("batching")}
      locked={e.sectionsLocked || total === 0}
      lockedReason={e.sectionsLocked ? undefined : T.batching.needsRecipients}
      open={e.isSectionOpen("batching")}
      onOpenChange={(o) => e.setSectionOpen("batching", o)}
    >
      <div className={styles.stack}>
        <span className={styles.fieldLabel}>{T.batching.method}</span>
        <SegmentedControl
          ariaLabel={T.batching.method}
          fullWidth
          value={batching.method}
          onChange={(method) => dispatch(A.batchingChanged({ method }))}
          options={METHODS.map((m) => ({
            value: m,
            label: T.batching.methods[m],
            tooltip: T.batching.methodHints[m],
          }))}
        />
      </div>

      {batching.method === "split" && (
        <>
          <div className={styles.grid2}>
            <div className={styles.stack}>
              <span className={styles.fieldLabel}>{T.batching.splitBy}</span>
              <SegmentedControl
                ariaLabel={T.batching.splitBy}
                fullWidth
                value={batching.splitBy}
                onChange={(splitBy) => dispatch(A.batchingChanged({ splitBy }))}
                options={[
                  { value: "count", label: T.batching.splitByCount },
                  { value: "size", label: T.batching.splitBySize },
                ]}
              />
            </div>
            <TextField
              type="number"
              label={
                batching.splitBy === "count"
                  ? T.batching.countLabel
                  : T.batching.sizeLabel
              }
              value={String(
                batching.splitBy === "count" ? batching.count : batching.size,
              )}
              onChange={(v) =>
                dispatch(
                  A.batchingChanged(
                    batching.splitBy === "count"
                      ? { count: Number(v) }
                      : { size: Number(v) },
                  ),
                )
              }
              required
              name="batch-split-value"
            />
          </div>
          <div className={styles.grid2}>
            <TextField
              type="number"
              label={`${T.batching.gap} · ${T.batching.hours}`}
              value={String(Math.floor(seconds / 3600))}
              onChange={(h) =>
                setGap(Number(h), Math.floor((seconds % 3600) / 60))
              }
              name="batch-gap-hours"
            />
            <TextField
              type="number"
              label={T.batching.minutes}
              value={String(Math.floor((seconds % 3600) / 60))}
              onChange={(m) => setGap(Math.floor(seconds / 3600), Number(m))}
              name="batch-gap-minutes"
            />
          </div>
          {preview.length > 0 && (
            <>
              <span className={styles.chips}>
                <Chip
                  size="sm"
                  tone="info"
                  icon={<Layers size={12} />}
                  label={T.batching.previewChip(preview.length, total)}
                />
              </span>
              <Table
                data={preview}
                columns={columns}
                getRowId={(row) => row.batch_index}
                showSearchInput={false}
                showFilterButton={false}
                showDownloadButton={false}
                pagination={false}
                fitToViewport={false}
              />
            </>
          )}
        </>
      )}

      {batching.method === "manual" && (
        <>
          <span className={styles.chips}>
            <Chip
              size="sm"
              tone={assigned === total ? "success" : "warning"}
              label={T.batching.assigned(assigned, total)}
            />
          </span>
          <div className={styles.batchRows}>
            {batching.manual.map((b, i) => (
              <div key={b.id} className={styles.batchRow}>
                <span className={styles.batchName}>
                  {T.batching.batchName(i + 1)}
                </span>
                <TextField
                  type="number"
                  label={T.batching.batchSize}
                  value={String(b.size)}
                  onChange={(v) =>
                    dispatch(
                      A.manualBatchChanged({
                        id: b.id,
                        patch: { size: Math.max(0, Number(v)) },
                      }),
                    )
                  }
                  name={`batch-size-${i}`}
                />
                <DateTimePicker
                  label={T.batching.batchTime}
                  value={b.time}
                  onChange={(time) =>
                    dispatch(
                      A.manualBatchChanged({ id: b.id, patch: { time } }),
                    )
                  }
                  min="now"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Trash2 size={15} />}
                  aria-label={T.batching.removeBatch}
                  onClick={() => dispatch(A.manualBatchRemoved(b.id))}
                />
              </div>
            ))}
          </div>
          <div>
            <Button
              variant="outline"
              size="sm"
              icon={<Plus size={14} />}
              onClick={addBatch}
            >
              {T.batching.addBatch}
            </Button>
          </div>
        </>
      )}
    </EditorSection>
  );
}
