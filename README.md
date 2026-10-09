# 1_UI

Frontend UI project built with **React, TypeScript, and Vite**.

## Tech Stack

- React 19
- TypeScript
- Vite
- Redux Toolkit
- React Router
- Sass
- Lucide React

## Getting Started

### 1. Clone the Repository

Clone the repository to your local system:

```bash
git clone <REPOSITORY_URL>
```

Navigate into the project directory:

```bash
cd 1_ui
```

### 2. Install Dependencies

Install all required dependencies using npm:

```bash
npm install
```

### 3. Start the Development Server

Run the project in development mode:

```bash
npm run dev
```

Vite will start the development server and provide a local URL, usually:

```text
http://localhost:5173
```

Open the URL in your browser to view the application.

## Available Scripts

### Development

```bash
npm run dev
```

Starts the Vite development server.

### Production Build

```bash
npm run build:prod     # same as: npm run build
```

Type-checks and creates the production build in `dist/` using `.env.prod`. See [Environments](#environments).

```bash
npm run build:dev
```

A build with the development settings (`.env.dev`), e.g. to test a build locally.

### Preview Production Build

```bash
npm run preview
```

Starts a local server to preview the production build.

## Environments

Settings come from env files (Vite modes). `.env` is shared; the mode file wins over it.

| File | Used by | Holds |
| --- | --- | --- |
| `.env` | every command | shared settings for every mode |
| `.env.dev` | `npm run dev`, `npm run build:dev` | local backend URL, demo (mock) data on |
| `.env.prod` | `npm run build:prod` / `npm run build` | **production backend URL**, demo data off |
| `.env.*.local` | that machine only (git-ignored) | personal overrides |

Before a production build, set the backend in `.env.prod`:

```bash
VITE_API_BASE_URL=https://api.your-domain.com/
```

The production build **stops** if it is empty or not an `http(s)://` URL.

> Every `VITE_*` value is written into the browser bundle and is **public**. Put only URLs and flags in env
> files — never passwords, keys or tokens.

The production build also:

- removes the demo (mock) data and the simulated Facebook popup — even if a flag says otherwise;
- removes every log and `debugger` (logs only appear in `npm run dev`);
- ships no source maps (the source code is not published);
- is minified, with hashed file names (safe to cache for a long time);
- adds a Content-Security-Policy and a referrer policy to `index.html`;
- writes a gzip copy (`file.gz`) next to every text file.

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

- [ ] `VITE_API_BASE_URL` in `.env.prod` is the real backend, then `npm run build:prod`
- [ ] Contents of `dist/` copied to the web root
- [ ] Unknown paths return `index.html` (refresh `/campaign` → no 404)
- [ ] Security headers sent (check the response headers in the browser's Network tab)
- [ ] HTTPS on, then `Strict-Transport-Security` enabled
- [ ] `index.html` not cached; `/assets/*` cached long-term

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
| `src/widgets/app-bar/ui/AppBar.view.tsx` (line 9) | `MOCK_USER` for the name / role in the top bar |
| `src/shared/config/constants/mock.constants.ts` | `MOCK_USER` itself (the demo values) |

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

**2. Point the two direct readers at the session.**
- `EmbeddedSignupPage.hook.ts` line 20: `const tucId = CURRENT_TUC_ID;` (import it from
  `@/shared/config/session`).
- `AppBar.view.tsx` line 9: pass your user's name / role instead of `MOCK_USER`.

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

While a required value is empty, **Add WABA** stays disabled and its tooltip names the missing value.
The page itself only appears when the TUC's WhatsApp channel has `is_embedded: true` (`GET tucs/{tucId}`).

## Project Structure

```text
1_ui/
├── public/              # Static assets
├── src/                 # Application source code
├── build-tools/         # Build plugins (security policy, gzip)
├── .env / .env.dev / .env.prod   # Settings per environment
├── index.html           # Application entry HTML
├── package.json         # Project configuration and dependencies
├── package-lock.json    # Locked dependency versions
├── tsconfig.json        # TypeScript configuration
├── vite.config.ts       # Vite configuration
└── README.md            # Project documentation
```

## Requirements

Make sure the following are installed on your system:

- Node.js
- npm
- Git

You can verify the installations with:

```bash
node --version
npm --version
git --version
```

## Development Workflow

After cloning the repository:

```bash
git clone <REPOSITORY_URL>
cd 1_ui
npm install
npm run dev
```

For a production build (set `VITE_API_BASE_URL` in `.env.prod` first):

```bash
npm run build:prod
```

To preview the production build locally:

```bash
npm run preview
```
