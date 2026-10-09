import type { PersistMigration } from "@/shared/lib/persistState";

/**
 * Upgrades for data saved by older releases (see PERSIST_CONFIG). The entry for N turns version N into N + 1;
 * they run in a row, so a user coming from 7 to 10 goes 7 → 8 → 9 → 10.
 *
 * When a persisted slice changes shape: bump PERSIST_CONFIG.version and add an entry here for the old number.
 * - New field: no entry needed — it gets its default (mergeOverDefaults).
 * - Renamed / moved / removed field, or a value whose meaning changed: needs an entry, e.g.
 *     7: (s) => ({ ...s, campaignDraft: renameField(s.campaignDraft, "title", "name") }),
 *
 * Data from before version 7 has no upgrade path and is discarded (the user starts fresh).
 */
export const PERSIST_MIGRATIONS: Readonly<Record<number, PersistMigration>> = {};
