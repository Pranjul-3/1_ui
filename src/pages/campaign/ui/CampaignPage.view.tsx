import { lazy, Suspense } from "react";
import { Plus, Search } from "lucide-react";
import { API_CONFIG } from "@/shared/api/core";
import { CAMPAIGN_LIST_TEXT as T } from "@/shared/config/constants";
import {
  Button,
  ConfirmationModal,
  FilterTabs,
  NewItemsPill,
  Pagination,
  SegmentedControl,
  TextField,
  TitleBar,
} from "@/shared/ui/reusablecomponent";
import { CAMPAIGN_STATUS_TONES } from "@/entities/campaign";
import { CampaignDetailsPanel } from "./CampaignDetailsPanel";
import { CampaignRow } from "./CampaignRow";
import { LiveFooter } from "./LiveFooter";
import { CloneCampaignModal } from "./CloneCampaignModal";
import { FILTER_TABS_VISIBLE } from "./campaignList.config";
import {
  useCampaignPage,
  type ChannelFilter,
  type StatusFilter,
} from "./CampaignPage.hook";
import styles from "./CampaignPage.module.scss";

const CHANNELS: ChannelFilter[] = ["all", "whatsapp", "rcs"];

// Demo data only: buttons to try the live updates by hand. Never part of a production build.
const LiveDemo =
  import.meta.env.MODE !== "prod" && API_CONFIG.useMocks
    ? lazy(() =>
        import("./dev/CampaignLiveDemo").then((m) => ({
          default: m.CampaignLiveDemo,
        })),
      )
    : null;

/**
 * Campaigns as a filtered list: search + channel on top, a status rail with counts, then one line per
 * campaign with the actions its status allows. Scales with "Show more" instead of a long page.
 */
export function CampaignPage() {
  const p = useCampaignPage();
  const confirm = p.pending ? T.confirm[p.pending.action] : null;

  return (
    <div className={styles.root}>
      <TitleBar
        title={T.title}
        subtitle={T.subtitle}
        actions={
          <Button icon={<Plus size={16} />} onClick={p.create}>
            {T.create}
          </Button>
        }
      />

      {LiveDemo && (
        <Suspense fallback={null}>
          <LiveDemo page={p} />
        </Suspense>
      )}

      {/* One card: the header bar (status tabs, search, channel) across the full width; under it the
          lines, with the selected campaign's details beside them (from the second row down). */}
      <div className={styles.board}>
        <div className={styles.boardHead}>
          <FilterTabs<StatusFilter>
            ariaLabel={T.statusFilter}
            variant="boxed"
            maxVisible={FILTER_TABS_VISIBLE}
            className={styles.tabs}
            isMultiSelect
            allValue="all"
            value={p.statuses}
            onChange={p.setStatuses}
            tabs={[
              { value: "all", label: T.allStatuses, count: p.allCount },
              ...p.counts.map(({ status, count }) => ({
                value: status,
                label: T.statuses[status],
                count,
                tone: CAMPAIGN_STATUS_TONES[status],
              })),
            ]}
          />
          <div className={styles.tools}>
            <TextField
              value={p.search}
              onChange={p.setSearch}
              placeholder={T.search}
              aria-label={T.search}
              leftIcon={<Search size={15} />}
              name="campaign-search"
              className={styles.search}
            />
            <SegmentedControl
              ariaLabel={T.channels.all}
              size="sm"
              value={p.channel}
              onChange={p.setChannel}
              options={CHANNELS.map((c) => ({
                value: c,
                label: c === "all" ? T.allStatuses : T.channels[c],
              }))}
            />
          </div>
        </div>

        <div
          className={styles.boardBody}
          data-panel={p.selected ? true : undefined}
        >
          <div className={styles.lines}>
            {/* Only the rows scroll; the header bar above and the pagination below stay put. */}
            <div className={styles.scroll}>
              {p.isLoading ? (
                <ul className={styles.list} aria-busy>
                  {Array.from({ length: 4 }, (_, k) => (
                    <li key={k} className={styles.skeleton} />
                  ))}
                </ul>
              ) : p.rows.length ? (
                <ul className={styles.list}>
                  {p.rows.map(({ view: v, changed, fresh, leftFilter }) => (
                    <CampaignRow
                      key={v.id}
                      view={v}
                      onAction={p.run}
                      busy={p.isBusy(v.id)}
                      changed={changed}
                      fresh={fresh}
                      leftFilter={leftFilter}
                      selected={p.selectedId === v.id}
                      onSelect={() => p.select(v.id)}
                    />
                  ))}
                </ul>
              ) : (
                <p className={styles.empty}>
                  {p.loadFailed ? T.loadFailed : p.hasAny ? T.noMatch : T.empty}
                </p>
              )}
            </div>

            {/* New campaigns are not pushed into the list (nothing jumps): a pill at the bottom centre brings them in. */}
            {p.newCount > 0 && (
              <NewItemsPill
                label={T.newRows(p.newCount)}
                actionLabel={T.showNew}
                onShow={p.showNew}
                className={styles.newPillSpot}
              />
            )}

            {/* Client-side pages (shared Pagination): 10 per page — "1-5 of 5 items" left, "1 of 1 ‹ ›" right. */}
            {p.total > 0 && (
              <div className={styles.footer}>
                <Pagination
                  currentPage={p.page}
                  totalItems={p.total}
                  pageSize={p.pageSize}
                  onPageChange={p.setPage}
                  // Live state + status changes, right after "1-10 of 24 items".
                  afterSummary={<LiveFooter page={p} />}
                />
              </div>
            )}
          </div>
          {p.selected && (
            <CampaignDetailsPanel
              view={p.selected}
              onClose={p.closeDetails}
              onAction={p.run}
              busy={p.isBusy(p.selected.id)}
            />
          )}
        </div>
      </div>

      {p.cloneSource && (
        <CloneCampaignModal
          source={p.cloneSource}
          onClose={p.closeClone}
          onCloned={p.cloned}
        />
      )}

      {/* Pause / Resume / Cancel / Stop (stop asks for an acknowledgement, like warcs). */}
      <ConfirmationModal
        variant={
          p.pending?.action === "stop" || p.pending?.action === "cancel"
            ? "danger"
            : "default"
        }
        isOpen={!!p.pending}
        onClose={p.closePending}
        onConfirm={p.confirmPending}
        title={confirm?.title ?? ""}
        message={p.pending ? <strong>{p.pending.row.title}</strong> : undefined}
        warning={confirm?.message}
        blockedReason={p.pendingBlocked}
        acknowledgement={
          p.pending?.action === "stop" && !p.pendingBlocked
            ? T.confirm.stop.acknowledge
            : undefined
        }
        confirmLabel={confirm?.label}
      />

      <ConfirmationModal
        variant="danger"
        isOpen={!!p.toDelete}
        onClose={p.closeDelete}
        onConfirm={p.confirmDelete}
        title={T.deleteTitle}
        message={p.toDelete ? <strong>{p.toDelete.title}</strong> : undefined}
        warning={T.deleteMessage}
        acknowledgement={T.deleteAcknowledge}
        confirmLabel={T.confirmDelete}
      />
    </div>
  );
}
