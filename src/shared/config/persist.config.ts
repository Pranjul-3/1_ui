/** Redux slices kept across page refreshes (localStorage). Bump the version when their shape changes. */
export const PERSIST_CONFIG = {
  key: "relaycast:selection",
  version: 6,
  // campaignDraft: a refresh on the create / edit / clone page keeps everything entered so far.
  slices: ["rcsSender", "waSelection", "campaignDraft"],
} as const;
