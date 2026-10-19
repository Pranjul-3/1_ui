# 1_UI

Frontend for WhatsApp / RCS templates, campaigns and WhatsApp embedded signup — **React 19, TypeScript and
Vite**. This file explains how to run it, where every setting lives, and how the important mechanisms work.

## Contents

1. [Tech stack](#tech-stack)
2. [Getting started](#getting-started)
3. [Scripts](#scripts)
4. [Environments and the backend URL](#environments-and-the-backend-url)
5. [Demo data (mocks)](#demo-data-mocks)
6. [Logging](#logging)
7. [Response checks (API contracts)](#response-checks-api-contracts)
8. [Leaving a page with unsaved work](#leaving-a-page-with-unsaved-work)
9. [Saved state across a refresh](#saved-state-across-a-refresh)
10. [Channels decide which pages show](#channels-decide-which-pages-show)
11. [Campaign list: live updates](#campaign-list-live-updates)
    - [Campaign report](#campaign-report)
12. [Race-condition protections](#race-condition-protections)
13. [Errors and toasts](#errors-and-toasts)
14. [Connecting your login (logged-in user / TUC)](#connecting-your-login-logged-in-user--tuc)
15. [WhatsApp embedded signup (Meta app settings)](#whatsapp-embedded-signup-meta-app-settings)
16. [Project structure and conventions](#project-structure-and-conventions)
17. [Shared component kit](#shared-component-kit)
18. [Security](#security)
19. [Deployment (nginx)](#deployment-nginx)

---

## Tech stack

| | Version | Used for |
| --- | --- | --- |
| React | 19 | UI |
| TypeScript | 6 (strict) | types (`strict`, no unused locals / parameters, no `any`) |
| Vite | 8 | dev server and build |
| Redux Toolkit + React Redux | 2 / 9 | app state (campaign draft, selections, toasts, navigation) and listeners |
| TanStack Query | 5 | API calls, caching, polling |
| React Router | 8 (data router) | routing, `useBlocker` |
| Sass (CSS modules) | — | styles |
| lucide-react | — | every icon |
| dayjs, libphonenumber-js, emoji-picker-react | — | dates, phone numbers, emoji picker |

## Getting started

Requirements: **Node.js 20.19+ or 22.12+** (Vite 8), npm and Git.

```bash
git clone <REPOSITORY_URL>
cd 1_ui
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Without a backend the app runs on demo data —
see [Demo data](#demo-data-mocks).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server (mode `dev`: `.env` + `.env.dev`). Logs on, demo data allowed. |
| `npm run build:dev` | Type-check + build with the dev settings (to test a build locally). |
| `npm run build:prod` | Type-check + production build into `dist/` (mode `prod`: `.env` + `.env.prod`). |
| `npm run build` | Same as `build:prod`. |
| `npm run preview` | Serves the last build from `dist/` locally. |

---

## Environments and the backend URL

### Where the backend URL is set

**One address serves every API** (templates, campaigns, WABA, onboarding …). It is set per environment:

| File | Used by | Variable | Current value |
| --- | --- | --- | --- |
| `1_ui/.env.dev` | `npm run dev`, `npm run build:dev` | `VITE_API_BASE_URL` | `http://127.0.0.1:65000/` (an unused port → demo data) |
| `1_ui/.env.prod` | `npm run build:prod`, `npm run build` | `VITE_API_BASE_URL` | `http://127.0.0.1:65001/` — **a placeholder: replace it** |
| `1_ui/.env.dev.local` / `.env.prod.local` | that machine only (git-ignored) | any of the above | your personal override |
| `1_ui/.env` | every command | shared settings | comments only today |

To point the app at your backend, change **only** `VITE_API_BASE_URL`, e.g.:

```bash
# .env.dev  (local backend)
VITE_API_BASE_URL=http://192.168.1.20:8080/

# .env.prod (production backend)
VITE_API_BASE_URL=https://api.your-domain.com/
```

Restart `npm run dev` after changing an env file (Vite reads them at start).

### The placeholder (fallback) address

If `VITE_API_BASE_URL` is empty, the dev build falls back to a placeholder defined in
`src/shared/api/core/config.ts`, `API_SERVERS.main.placeholder` (lines 21–26):

```ts
main: {
  envVar: "VITE_API_BASE_URL",
  placeholder: import.meta.env.MODE === "prod" ? "" : "http://127.0.0.1:65000/",
},
```

- In development the placeholder is an unused local port: calls fail at once and the demo data answers.
- In production there is **no placeholder**: the build **stops** (in `vite.config.ts`) if
  `VITE_API_BASE_URL` is empty or not an `http(s)://` URL.
- A second backend can be added as another entry in `API_SERVERS`, then used with `server: "<name>"` on its
  endpoints.

### Other variables

| Variable | Where | Meaning |
| --- | --- | --- |
| `VITE_USE_MOCK_API` | `.env.dev` | `"false"` = backend only; anything else = a failing call is answered by demo data. Always off in production. |
| `VITE_MOCK_FACEBOOK_SDK` | `.env.dev` | `"true"` = a simulated Facebook popup (offline work). Always off in production. |

> Every `VITE_*` value is written into the browser bundle and is **public**. Put only URLs and flags in env
> files — never passwords, keys or tokens.

### What a production build does differently

- no demo data and no simulated Facebook popup (removed from the bundle, whatever the flags say);
- no logs and no `debugger` (see [Logging](#logging));
- no source maps; minified; hashed file names;
- a Content-Security-Policy and a referrer policy in `index.html`;
- a gzip copy (`file.gz`) next to every text file.

---

## Demo data (mocks)

While no backend is reachable, the app still works with demo data.

**How it works** — `src/shared/api/core/endpoint.ts`, `callEndpoint()`:

1. The **real request is always sent first** (it shows in the browser's Network tab).
2. If it fails and demo data is on, the endpoint's mock answers instead, after `mockDelayMs` (600 ms,
   `config.ts`), and the console says so: `+++ [API] GET tuc failed on the real backend; using the mock response.`

| Piece | File |
| --- | --- |
| Loads the mocks (dev only, never in production) | `src/main.tsx` (line 10) |
| Mock registry / runner | `src/shared/api/core/mock.ts` |
| Fallback to the mock | `src/shared/api/core/endpoint.ts` |
| On / off switch | `VITE_USE_MOCK_API` → `API_CONFIG.useMocks` in `config.ts` |
| Mock answers per API | `src/shared/api/mocks/*.mocks.ts` |
| Demo data | `src/shared/api/mocks/db/*MockDb.ts` |
| Demo texts and the demo user | `src/shared/config/constants/mock.constants.ts` |
| Simulated Facebook popup | `src/features/embedded-signup/lib/facebook/mockSdk.ts` |

**Testing channels by hand:** the demo TUC's channels are in `src/shared/api/mocks/db/rcsMockDb.ts`,
`mockTucChannels` — set a `status` to `0` (inactive) / `1` (active), or `is_embedded` to `false` / `true`,
then reload the page.

**Removing the demo data** once the real backend is connected:

1. Set `VITE_USE_MOCK_API=false` in `.env.dev` (or delete the variable and its check).
2. Delete `src/shared/api/mocks/` and the `import("@/shared/api/mocks")` line in `src/main.tsx`.
3. Delete `src/shared/api/core/mock.ts` and the fallback in `endpoint.ts` (`findMock` / `runMock` / the `if (mock)` block).
4. Remove `useMocks` / `mockDelayMs` from `config.ts` and `isMockMode` from `EmbeddedSignupPage.hook.ts`.
5. Delete `mockSdk.ts` and its branch in `lib/facebook/index.ts`; remove `VITE_MOCK_FACEBOOK_SDK`.
6. Replace `MOCK_USER`, `MOCK_CREDITS`, `MOCK_HAS_UNREAD_NOTIFICATIONS` (see
   [Connecting your login](#connecting-your-login-logged-in-user--tuc)), then delete `mock.constants.ts`.
7. Run `npm run build:prod` — any leftover reference fails the type-check.

---

## Logging

### The logger

All logging goes through **one logger**, `src/shared/lib/logger.ts` — never `console.*` directly.

- Same methods as `console` (`log`, `info`, `warn`, `error`, `debug`, `table`, `group`, `time`, …).
- **On only in development** (`LOGS_ENABLED = import.meta.env.MODE !== "prod"`). In production every method
  is a no-op, and the build also removes any `console.*` call (`dropConsole` in `vite.config.ts`). The
  production bundle contains **zero** console calls — end users see nothing.
- Bound to `console`, so the browser shows the real file and line of each log.

### Tags — one per area

Every line starts with its area's tag, so the console can be filtered by it (type the tag in the console's
filter box). Tags and all log texts live in `src/shared/config/constants/log.constants.ts`
(`LOG_TAGS`, `LOG_TEXT`) — change a tag there and every line follows.

| Tag | Area |
| --- | --- |
| `+++ [API]` | API calls and response checks |
| `=== [RCS]` | RCS templates |
| `%%% [WA]` | WhatsApp templates |
| `*** [Campaign]` | Campaigns |
| `### [Embedded signup]` | Embedded signup (Meta) |
| `~~~ [Saved state]` | Saved drafts / selections (localStorage) |
| `>>> [Access]` | Page access (channels on the TUC) |
| `^^^ [UI]` | Shared UI components |

### What is logged

| Where (file) | When | Example |
| --- | --- | --- |
| `shared/api/core/endpoint.ts` | A server **answered** with an error | `+++ [API] POST templates/wa → 400 Invalid header { message: 'Invalid header', field: 'components[0]' }` |
| `shared/api/core/endpoint.ts` | No server reached and demo data answers | `+++ [API] GET tuc failed on the real backend; using the mock response.` |
| `shared/api/core/contract.ts` | A response differs from what the code reads | see [Response checks](#response-checks-api-contracts) |
| `features/embedded-signup/model/useEmbeddedSignup.ts` | Every step, every Meta event (payload), SDK load / failure, missing Meta settings, the POST and its result | `### [Embedded signup] start: idle → authenticating` |
| `shared/lib/persistState.ts` | Saved data dropped (and why), upgraded, or not saved | `~~~ [Saved state] saved data v1 discarded: no migration 1 → 2` |
| `features/campaign-editor/model/campaignListeners.ts` | File processing / phonebook count failed | `*** [Campaign] start_processing failed` |
| `features/campaign-editor/model/useCampaignFiles.ts`, `useExcludeFiles.ts` | Upload failed / answered without success, remove failed, set_primary failed (file name) | `*** [Campaign] upload failed: customers.csv` |
| `features/wa-template-editor/model/useMediaUpload.ts` | Header / card media upload failed | `%%% [WA] media upload failed: promo.png` |
| `features/rcs-template-editor/model/useMediaPicker.ts` | Video thumbnail could not be made; media URL could not be downloaded | `=== [RCS] video thumbnail could not be made: intro.mp4` |
| `app/layouts/MainLayout/MainLayout.hook.ts` | A page redirected (and why); channels failed to load; no channel active | `>>> [Access] /template/rcs → /template/whatsapp (needs RCS active on the TUC)` |
| `shared/ui/reusablecomponent/toggle`, `text-field` | A Toggle / TextField action failed | `^^^ [UI] Toggle: change failed` |
| `app/errors/AppErrorBoundary.tsx`, `RouteErrorPage.tsx` | The app or a page crashed (the friendly error page shows) | the real error and component stack |
| `shared/ui/reusablecomponent/button/Button.hook.ts` | A developer added an icon-only button without `aria-label` | developer warning |

**Never logged:** the Meta auth code (a one-time secret) is masked as `•••` wherever it could appear.

---

## Response checks (API contracts)

When the backend changes a response, the code that reads it breaks. To find such changes quickly during
integration, the main endpoints declare the shape our code reads (`contract` in `defineEndpoint`), and
`src/shared/api/core/contract.ts` compares every real response with it — **in development only, and only
reporting**: nothing is changed or hidden.

| Change | Example log |
| --- | --- |
| Key missing / renamed | `+++ [API] [contract] campaignById: "template" missing (got: campaign_id, title, …, temp_detail)` |
| Different type | `+++ [API] [contract] waTemplateList.data: "status" should be list, got string "APPROVED"` |
| Different structure | `+++ [API] [contract] campaignList: expected a list, got an object with keys: data` |

Checked endpoints: campaign list and detail, WA template list and detail, RCS template list and detail, WABA
details, phone numbers (and sync), and the TUC channels. Only the keys the code reads are listed (extra keys
are fine); a key ending in `?` may be missing; list answers are checked on their first 3 items.

To add a check, put a `contract` on the endpoint:

```ts
contract: {
  shape: "list",                                   // or "object"
  keys: { id: "number", title: "string", "reason?": ["string", "null"] },
  nested: { items: { shape: "list", keys: { … } } }, // check an inner list / object too
},
```

---

## Leaving a page with unsaved work

**Problem:** the WA template, RCS template and campaign editors hold work that is lost when the user
leaves — by Cancel / Back, the sidebar, the breadcrumb, the browser's Back button, or by reloading /
closing the tab.

**One shared hook** handles it: `src/shared/lib/useLeaveGuard.ts`, `useLeaveGuard(when, { warnOnUnload })`.
It uses two browser mechanisms, because they cover different exits:

| Exit | Mechanism | What the user sees |
| --- | --- | --- |
| Inside the app (sidebar, breadcrumb, browser Back, Cancel / Back buttons) | **`useBlocker`** from **React Router** (`react-router`, works with the data router) — holds the navigation until answered | our dialog **"Discard changes?"** — *Keep editing* stays, *Discard* leaves |
| Reload, closing the tab, typing another URL | the browser's **`beforeunload`** event (a listener added only while there is unsaved work) | the **browser's own** "Leave site? / Reload site?" dialog — its text cannot be changed, and browsers only show it after the user has interacted with the page |

```ts
const leaveGuard = useLeaveGuard(hasUnsavedWork);
leaveGuard.blocked     // a navigation is waiting → show the discard dialog
leaveGuard.leave()     // go on (work discarded)  → blocker.proceed()
leaveGuard.stay()      // cancel the navigation   → blocker.reset()
leaveGuard.allowLeave() // the next navigation is intended (after saving): don't ask
```

| Editor | "Unsaved" means | Browser prompt on reload? |
| --- | --- | --- |
| WA template (`useWaTemplateEditor.ts`, line 207) | the editor's `dirty` flag | **Yes** — the template is lost on reload |
| RCS template (`useRcsTemplateEditor.ts`, line 157) | the editor's `dirty` flag | **Yes** — the template is lost on reload |
| Campaign (`useCampaignEditor.ts`, line 62) | the draft differs from when the editor became ready (`useUnsavedCampaign.ts`; server results and the test dialog don't count) | **No** — see below |

**Why the campaign editor has no reload prompt:** its draft is **saved in the browser** and comes back after
a reload (see [Saved state](#saved-state-across-a-refresh)). A prompt would only interrupt for something that
is already safe. The saved draft also covers what a prompt cannot — the user clicking *Reload* anyway, a crash,
a closed browser — and keeps the link to what is already on the server (the campaign created by the name
check, the uploaded files).

After a successful save / launch the editors call `allowLeave()` before going back to the list, so no
question is asked. On create / edit pages the RCS / WhatsApp tabs are hidden, so a half-made template can't
be left for the other tab.

---

## Saved state across a refresh

Some Redux state is kept in **localStorage** so a refresh doesn't lose it.

| Setting | File | Value |
| --- | --- | --- |
| Storage key | `src/shared/config/persist.config.ts` | `relaycast:selection` |
| Version | same | `7` |
| Saved slices | same | `rcsSender` (RCS profile / message type), `waSelection` (WABA, setup choice), `campaignDraft` (the campaign being created / edited) |

- Each slice is **cleared when the user leaves its section** (e.g. the campaign draft when leaving
  `/campaign/...`), so it only survives a refresh *inside* the section.
- Uploads that were running when the page reloaded show as failed (remove and upload again).
- On load, saved data is laid over today's defaults at every depth (a field added since gets its default; a
  value of the wrong kind falls back to the default) — `mergeOverDefaults` in `shared/lib/persistState.ts`.

**When a saved slice changes shape (a release that renames / moves / removes a field):**

1. Bump `version` in `persist.config.ts` (e.g. 7 → 8).
2. Add the upgrade from the old version in `src/shared/config/persist.migrations.ts`:
   ```ts
   7: (s) => ({ ...s, campaignDraft: renameField(s.campaignDraft, "title", "name") }),
   ```
   Upgrades run in a row (7 → 8 → 9 …). A **new** field needs no upgrade (it gets its default).
3. Data with no upgrade path, from a newer app, or unreadable is discarded — and the reason is logged
   (`~~~ [Saved state]`).

---

## Channels decide which pages show

On start the app calls **`GET tucs/{tucId}`** (`src/shared/api/channels/`). Its `channels` list says which
channels the TUC has: `status: 1` = active, and `id` is the **channel id** every other API uses.

| Page | Shown when |
| --- | --- |
| Template → RCS | RCS active |
| Template → WhatsApp | WhatsApp active |
| Template (sidebar) | at least one of its tabs |
| Campaign | RCS or WhatsApp active |
| Embedded signup | WhatsApp active **and** `is_embedded: true` |

- Requirements are declared on the navigation tree: `src/shared/config/navigation/navigationTree.ts`
  (`channels`, `embeddedSignup`).
- `src/features/channel-access/` filters the sidebar / navbar; `MainLayout` redirects a URL the user may not
  open to the first page they may (logged as `>>> [Access]`).
- While loading: a spinner; if it fails: "Could not load your channels" + *Try again*; none active: "No
  channels yet".
- Channel names are matched ignoring case (`WHATSAPP` = `WhatsApp`); only a full rename (e.g. `WA`) needs a
  code change (`ChannelName` in `channels.types.ts`).
- The campaign editor only offers active channels. The response is cached for the session; a page reload
  fetches it again.

---

## Campaign list: live updates

While any campaign is **running or scheduled**, the list re-fetches every **30 s** (it pauses while the
browser tab is hidden). Settings: `src/pages/campaign/ui/campaignList.config.ts`.

| Setting | Value |
| --- | --- |
| `LIVE_REFRESH_MS` | 30 000 — how often the list refreshes while something is live |
| `LIVE_CLOCK_MS` | 10 000 — how often "updated … ago" is re-worded |
| `JUST_NOW_SECONDS` | 15 — up to this reads as "just now" |
| `PAGE_SIZE` | 10 campaigns per page |

**Nothing jumps under the user** — `src/pages/campaign/ui/useLiveCampaignView.ts`:

- The rows on screen and their order are a **snapshot**, rebuilt only by the user (first load, a filter /
  search / channel change, or *Show*). A refresh updates each row's data in place.
- Order is **newest created first**, so a status change never moves a row.
- A changed status: the chip pulses once, and an orange dot stays until the campaign's details are opened.
- A row that no longer matches the status filter stays, with "Now Completed — no longer matches this filter".
- **New campaigns** are not pushed in: a pill at the bottom centre says `( 12 ) New campaigns │ Show ↑`.
  *Show* rebuilds the list (they go on top, highlighted).
- The footer, right after "1-10 of 24 items", shows `● Live` (green while refreshing by itself, grey when
  idle, red when a refresh failed; the tooltip says when it last updated) and, while shown campaigns changed,
  `2 status changes · View ›` — a list with **Go**, which jumps to the row (its page, its details), wherever
  *Show* moved it.
- The open campaign's row stays pinned at the top (or bottom) of the list while scrolling.
- A confirmation (Pause, Resume, Cancel, Stop) re-checks the campaign live: if it changed meanwhile, the
  dialog says why and can't be confirmed.

**Limit:** the list endpoint (`GET campaigns/{tuc}/All`) returns every campaign; filtering and paging happen
in the browser. Fine for hundreds of campaigns; thousands need a paginated endpoint from the backend.

## Campaign report

`/campaign/:id/report`, opened from the **Report** action (Running, Paused, Completed, Stopped, Failed —
`entities/campaign/lib/status.ts`). Files: `src/pages/campaign-report/`, API in `src/shared/api/campaign-report/`,
demo data in `src/shared/api/mocks/campaignReport.mocks.ts`.

- **Totals:** one `POST {rcs|wa}/campaign-report` (main backend, `VITE_API_BASE_URL`) filtered by `campaign_name` and `from` = the
  campaign start (request built in `reportRequest.ts`, same fields as warcs).
- **Batches:** `GET campaign/batchStatus/{tuc}/{id}` (main backend), then one report call per batch with
  `campaign_instance_id = [batch_id]` (warcs BatchTable).
- **Delivery** (`DeliveryOverview.tsx`): a big ring (read / unread / failed / awaited, delivery rate in the
  middle), six clickable tiles (shared `StatTile`) and the funnel (shared `FunnelBars`), all linked: click a
  tile, slice or bar and it lights up everywhere while the rest fades.
- **Clearing a focus:** every chart clears its focus on a click anywhere except its own slices / pills / tiles
  (`useClearOnClickAway` + the `data-keeps-focus` attribute, `shared/lib`).
- **Engagement:** click totals, then links and buttons as interactive donuts (shared `DonutLegend`): click a
  slice or a list line and it lights up in both while the rest fades; the middle shows its clicks and share.
  Links also show unique vs repeat clicks (`unique_url_click_count`); the API sends no unique count for buttons.
- **Batches** (`BatchTimeline.tsx`): one ring per batch (shared `RingGauge`, clickable SVG slices: read /
  unread / failed / awaited). Clicking a colour (in any ring or the legend) focuses it in every batch at once.
  The line between batches turns solid once a batch completes; the best read rate gets a badge. From
  `OVERVIEW_FROM` (6) batches: ‹ › scrolling and an overview strip (one square per batch, shade = read rate,
  click to jump). Phones: vertical, first `PHONE_BATCHES` (5) then "Show all".
- **Live:** while Running it refreshes every `REPORT_REFRESH_MS` (`campaignReport.config.ts`, 30 s).

---

## Race-condition protections

| Where | Protection |
| --- | --- |
| Campaign file processing / phonebook count | Redux listeners (`campaignListeners.ts`): a new run cancels the old one; a result only lands if the files still match |
| WA template media | per-slot upload: a new pick, clear, step back or leaving cancels the request (AbortController) and only the latest upload may write its result |
| RCS media | a late video thumbnail / URL download lands only if the slot still holds what it did (checked in the reducer) |
| Campaign list actions | while Pause / Resume / Cancel / Stop / Delete runs, that campaign's actions are disabled; a double click does nothing |
| Confirmation dialogs | `async` handlers: the dialog stays open with a loading button until the server answers |
| Primary file removed while the next one uploads | the next file is made primary on the server once its upload finishes |
| Edit pages | a template / campaign loads only from a finished fetch (never a cached copy from before the last save), once per visit |
| Route change | the router updates Redux before the next page renders (`app/router/navigationSync.ts`) |

---

## Errors and toasts

- **App crash** → `src/app/errors/AppErrorBoundary.tsx` shows the friendly page ("Sorry — it's not you, it's
  us.") instead of a white screen; a **page** error → `RouteErrorPage.tsx` inside the layout (sidebar and
  bars keep working). The real error is logged in development.
- **Every success / error message is a toast** (`useToast()` from `@/shared/slices`). Duration and how many
  show at once: `src/shared/config/toast.config.ts` (`TOAST_DURATION_MS = 3000`, `TOAST_MAX_VISIBLE = 4`).
- A server's own error message is shown when it sends one; otherwise a readable fallback text.
- There is **no request time limit**: a slow backend is waited for (a request is only stopped when the user
  leaves or starts a newer one).

---

## Connecting your login (logged-in user / TUC)

The app does not log users in. It needs a few values about the logged-in user from **your** login, and
until you connect them it uses a demo user (`MOCK_USER`, TUC `2001`).

### What the app needs

| Value | Used for | Example |
| --- | --- | --- |
| TUC id | Every API that takes `tuc_id` / `tucId` (channels, templates, campaigns, WABAs, …) | `2000` |
| User id | `update_by` on saves (`"<ip>\|<userId>"`, as in warcs) | `21` |
| IP | `update_by` (send `"unknown"` if you don't have it) | `"27.107.1.210"` |
| Name, role | Shown in the top bar / user menu (display only) | `"tuc"`, `"TUC Admin"` |

How you get them (cookie, localStorage, a login API, a token) is up to you — the app only needs the values.

### Where they are read today

| File | What it reads |
| --- | --- |
| `src/shared/config/session.ts` | `CURRENT_TUC_ID` and `getUpdateBy()` — used by every API call |
| `src/pages/embedded-signup/ui/EmbeddedSignupPage.hook.ts` (line 20) | `MOCK_USER.accountId` directly |
| `src/widgets/app-bar/ui/AppBar.view.tsx` (line 9) | `MOCK_USER` (name / role), `MOCK_CREDITS`, `MOCK_HAS_UNREAD_NOTIFICATIONS` |
| `src/shared/config/constants/mock.constants.ts` | the demo values themselves |

`CURRENT_TUC_ID` is read **once, when the app loads**. Whatever you plug in must be known by then.

### Steps

**1. Fill `session.ts` from your login.** Keep the two exports and their types; only change where the
values come from:

```ts
// src/shared/config/session.ts
const user = readLoggedInUser(); // ← yours: from your cookie / localStorage / global set by your shell

export const CURRENT_TUC_ID: number = user.tucId;
export const getUpdateBy = (): string => `${user.ip}|${user.userId}`;
```

- **Values available before the app starts** (cookie, localStorage, or set by the page that loads this
  app): read them synchronously as above. Nothing else to change.
- **Values come from a login API (async):** call it in `src/main.tsx` **before** the app renders
  (`await` it, then render), store the result, and have `readLoggedInUser()` return it. The app must
  not render before the TUC id is known.
- **No logged-in user / session expired:** send the user to your login page from `readLoggedInUser()` /
  `main.tsx` instead of rendering the app.

**2. Point the direct readers at the session.**
- `EmbeddedSignupPage.hook.ts` line 20: `const tucId = CURRENT_TUC_ID;` (import it from
  `@/shared/config/session`).
- `AppBar.view.tsx` line 9: pass your user's name / role, credits and notification state instead of the
  `MOCK_*` values.

**3. Authentication on API calls** (only if your backend needs it) — `src/shared/api/core/http.ts`,
`httpRequest()`:
- **Cookie login, API on another domain:** add `credentials: "include"` to the `fetch` options.
  (Same domain: cookies are sent already, nothing to do.)
- **Token login:** add your header to the `headers` object, e.g. `Authorization: \`Bearer ${token}\``.
- **Expired session:** a `401` currently shows as an error toast. To send the user to your login page
  instead, check `response.status === 401` there before the error is thrown.

**4. Logout / switching user** — the app keeps some selections and the unsaved campaign draft in
localStorage under the key `relaycast:selection`. On logout (or before another user logs in), remove
it and reload the page:

```ts
localStorage.removeItem("relaycast:selection");
window.location.assign("/");
```

**5. Check**
- [ ] The Network tab shows `GET tucs/<your TUC id>` on load (not `tucs/2001`)
- [ ] Saves send `update_by` as `"<ip>|<your user id>"`
- [ ] The sidebar shows only the channels active on that TUC
- [ ] After logout + login as another user, no old campaign draft or selection appears

---

## WhatsApp embedded signup (Meta app settings)

Fill these in `src/features/embedded-signup/config/embeddedSignup.config.ts` (lines 15–21,
`META_APP_CONFIG`) — nothing else to change:

| Field | What it is | Where to find it |
| --- | --- | --- |
| `appId` | Meta App ID | developers.facebook.com → your app → App settings → Basic |
| `configurationId` | Embedded Signup configuration id | your app → Facebook Login for Business → Configurations |
| `solutionId` | Multi-Partner Solution ID | only when `isBsp` is `false`; leave `""` when `true` |
| `isBsp` | `true` if you are a Business Solution Provider | — |
| `providerId` | Your WhatsApp provider id in the backend | sent as `provider_id` to `wa_onboard/embedded_signup` |

- While a required value is empty, **Add WABA** stays disabled and its tooltip names the missing value.
- The page only appears when the TUC's WhatsApp channel has `is_embedded: true` (`GET tucs/{tucId}`).
- The flow (SDK → Meta popup → events → POST → refresh) logs every step under `### [Embedded signup]`.

---

## Project structure and conventions

The code follows **Feature-Sliced Design**: a layer may import from the layers below it, never above.

```text
1_ui/
├── build-tools/          # build plugins: securityHeaders.ts (CSP), precompress.ts (gzip)
├── public/               # static files
├── src/
│   ├── app/              # start-up: providers (store, query client, listeners), router, layouts, error pages
│   ├── pages/            # one folder per route: campaign, campaign-editor, template-rcs(-editor),
│   │                     #   template-whatsapp(-editor), embedded-signup
│   ├── widgets/          # page-wide blocks: app-bar, sidebar, navbar, breadcrumbs, wa-preview, rcs-preview
│   ├── features/         # user actions: campaign-editor, wa-template-editor, rcs-template-editor,
│   │                     #   embedded-signup, rcs-sender, channel-access
│   ├── entities/         # domain rules: campaign, wa-template, rcs-template, channel, phone-number
│   └── shared/           # no business knowledge of its own:
│       ├── api/          #   one folder per API (endpoint + types + hooks), core/ (http, endpoint, cache, contracts)
│       ├── config/       #   constants/ (ALL text), navigation/, session.ts, persist.*.ts, toast.config.ts
│       ├── lib/          #   logger, persistState, useLeaveGuard, lookupByLabel, dates, small hooks
│       ├── slices/       #   every Redux slice (campaignDraft, navigation, rcsSender, waSelection, toast)
│       ├── styles/       #   design tokens (_tokens.scss), tone colours (_tones.scss)
│       └── ui/reusablecomponent/   # the shared component kit
├── .env / .env.dev / .env.prod
├── index.html, vite.config.ts, tsconfig.json, package.json
└── README.md
```

**Conventions**

- **All text** (labels, messages, log texts) lives in `src/shared/config/constants/`. Component
  `*.config.ts` files hold numbers / settings only.
- **Messages are toasts** (`useToast`); duration in `toast.config.ts`.
- **Icons** only from `lucide-react`.
- **No `any`**; the build fails on type errors and unused code.
- **Logs** only through the logger (see [Logging](#logging)).
- **Redux slices** all live in `src/shared/slices/` and are registered in its `index.ts`.
- **State is derived, not copied**: effects are used only for outside things (DOM listeners, timers, the
  Facebook SDK), never to copy one state into another.
- **The shared kit stays domain-free**: `shared/ui` knows nothing about campaigns, channels or templates.
  Feature mappings live in `entities/` — e.g. status → chip colour (`waStatusTone`, `waCategoryTone`,
  `rcsStatusTone`, `rcsTypeTone`, `phoneQualityTone`, `phoneStatusTone`) and channel → icon + colour
  (`channelLook` in `entities/channel`).
- **No timezone handling**: dates are the browser's local time.
- Every screen must work on mobile and desktop.

---

## Shared component kit

`src/shared/ui/reusablecomponent/` — reuse these before writing a page-level version.

| Component | Purpose |
| --- | --- |
| `Button`, `ButtonGroup` | buttons (loading, disabled reason tooltip); joined buttons with separators |
| `TextField`, `Dropdown`, `DateTimePicker`, `DurationField`, `PhoneInput`, `Checkbox`, `RadioGroup`, `Toggle`, `SegmentedControl`, `PillSelect`, `FileUpload`, `EmojiButton`, `ImageCropper` | form controls |
| `Table` (+ `Pagination`, `RowActions`) | server- or client-side lists; `Pagination.afterSummary` slot |
| `FilterTabs` | filter tabs (multi-select, "More ▾"); `variant="pills"` + `clearable` = chart legend (click again to clear) |
| `Modal`, `ConfirmationModal` | dialogs; confirmation with `async` confirm, `blockedReason`, discard variant |
| `Popover`, `Tooltip`, `TruncatedText` | floating panels; tooltips; text cut at 20 characters (`mode`: end / start / middle) |
| `Chip`, `IconBadge`, `NameChip` | status chip (`tone`); icon in a tinted square / circle; name chip with a status circle (initial, full name on hover) half over its right end |
| `StatTile`, `FunnelBars`, `RingGauge`, `DonutLegend` | charts: number tile (clickable / selected / dimmed); funnel bars (count + %); ring with clickable slices; donut + linked list with a breakdown. Focus clears on outside click via `useClearOnClickAway` (`shared/lib`) |
| `ListBoard`, `StatusRow`, `SidePanel` (+ `SidePanelSection`), `DetailsList`, `SkeletonList` | master–detail lists: card with header / rows / footer / side panel; row with status rail (sticky when selected); details panel; label / value lines; loading rows |
| `LiveStatus`, `ChangesNotice`, `NewItemsPill` | live lists: "● Live" pill; "N changes · View ›" with Go; "( N ) New … │ Show ↑" |
| `TitleBar`, `Accordion`, `Breadcrumb`, `Toast` | page title bar; sections; breadcrumb; toast viewport |

---

## Security

- **Content-Security-Policy** (production, in `index.html`, from `build-tools/securityHeaders.ts`): scripts
  only from the app and `connect.facebook.net`; API calls only to the backend (`VITE_API_BASE_URL`) and
  Facebook; no plugins; forms and `<base>` only to the app itself.
- `style-src` allows `'unsafe-inline'` because the **emoji picker** (`emoji-picker-react`) renders its own
  `<style>` tag. React's `style` props don't need it (they are set through the CSSOM, which CSP allows). To
  remove it, the server must send the CSP as a header with a per-request **nonce** and pass it to the picker.
- No `innerHTML` in our code; user links in previews only allow `http(s)` and `tel:`; external links open
  with `noopener`.
- The Meta auth code is never written to the console.
- No secrets in env files (every `VITE_*` value is public).

---

## Deployment (nginx)

`dist/` is a static single-page app: copy its contents to the web root. Below is the nginx setup it expects;
any other server (Apache, IIS, a CDN, cloud storage) needs the same settings under its own names.

### 1. Page routing — required

All routes (`/campaign`, `/template/rcs`, …) are handled in the browser. The server must answer **any
unknown path with `index.html`**, otherwise refreshing a page or opening a bookmark shows a 404.

```nginx
location / {
  try_files $uri /index.html;
}
```

### 2. Security headers — recommended

These only work as real HTTP headers (a page cannot set them for itself). The Content-Security-Policy is
already inside `index.html`.

```nginx
# Never shown inside another site's frame (clickjacking).
add_header X-Frame-Options "DENY" always;
add_header Content-Security-Policy "frame-ancestors 'none'" always;

# Browsers must not guess file types (stops a file being run as a script).
add_header X-Content-Type-Options "nosniff" always;

# HTTPS only for a year — enable once the site is served over HTTPS.
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

# Send only the origin to other sites; no camera / microphone / location / payment access.
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;

# Do not announce the nginx version.
server_tokens off;
```

> nginx only applies `add_header` from the innermost block that has any: repeat these headers inside every
> `location` that sets its own `add_header` (e.g. the caching rules below).

### 3. Compression and caching — performance

```nginx
# Serve the ready-made file.gz instead of compressing on every request (built into nginx).
gzip_static on;
gzip_vary on;

# Hashed assets never change: cache for a year. index.html must always be fresh (new releases).
location /assets/ {
  add_header Cache-Control "public, max-age=31536000, immutable" always;
  add_header X-Content-Type-Options "nosniff" always;
}
location = /index.html {
  add_header Cache-Control "no-cache" always;
  add_header X-Frame-Options "DENY" always;
  add_header X-Content-Type-Options "nosniff" always;
}
```

### Checklist

- [ ] `VITE_API_BASE_URL` in `.env.prod` is the real backend (not the `127.0.0.1:65001` placeholder), then `npm run build:prod`
- [ ] Meta app settings filled in `embeddedSignup.config.ts`
- [ ] Login connected (`session.ts`, `AppBar.view.tsx`, `EmbeddedSignupPage.hook.ts`)
- [ ] Contents of `dist/` copied to the web root
- [ ] Unknown paths return `index.html` (refresh `/campaign` → no 404)
- [ ] Security headers sent (check the response headers in the browser's Network tab)
- [ ] HTTPS on, then `Strict-Transport-Security` enabled
- [ ] `index.html` not cached; `/assets/*` cached long-term
