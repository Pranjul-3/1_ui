/** Redux slices kept across page refreshes (localStorage). Bump the version when their shape changes. */
export const PERSIST_CONFIG = {
  key: "relaycast:selection",
  version: 1,
  slices: ["rcsSender", "waSelection"],
} as const;
