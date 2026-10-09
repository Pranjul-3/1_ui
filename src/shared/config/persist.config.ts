/**
 * Redux slices kept across page refreshes (localStorage).
 * Bump the version when their shape changes, and add the upgrade from the old version in persist.migrations.ts.
 */
export const PERSIST_CONFIG = {
  key: "relaycast:selection",
  version: 7,
  // campaignDraft: a refresh on the create / edit / clone page keeps everything entered so far.
  slices: ["rcsSender", "waSelection", "campaignDraft"],
} as const;
