<div align="center">

<img src="./assets/adaptive-icon.png" width="120" alt="Agápē" />

# Agápē — Church Management (Mobile)

**Multi-tenant church-administration app — React Native companion to the Agápē web platform**

<p>
<img src="https://img.shields.io/badge/Expo-SDK_54-000020?logo=expo&logoColor=white" />
<img src="https://img.shields.io/badge/React_Native-0.81-61DAFB?logo=react&logoColor=black" />
<img src="https://img.shields.io/badge/React-19.1-087EA4?logo=react&logoColor=white" />
<img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
<img src="https://img.shields.io/badge/NativeWind-v4-38BDF8?logo=tailwindcss&logoColor=white" />
<img src="https://img.shields.io/badge/New_Architecture-enabled-16a34a" />
</p>

A production mobile app for running Sunday-school / church service operations — classes, children, attendance, festivals, a canteen with live inventory, servant follow-up, budgeting, and more. Arabic-first with full RTL, role-scoped throughout, built on the same ASP.NET backend as the Next.js web app.

</div>

---

## Table of Contents

- [Why this app exists](#why-this-app-exists)
- [Screenshots](#screenshots)
- [Feature modules](#feature-modules)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Authorization model](#authorization-model)
- [Engineering conventions](#engineering-conventions)
- [Getting started](#getting-started)
- [Environment](#environment)
- [Build & release](#build--release)
- [Notes, gotchas & lessons learned](#notes-gotchas--lessons-learned)
- [Backend follow-ups](#backend-follow-ups)
- [Design language](#design-language)

---

## Why this app exists

Agápē is a **multi-tenant** system: each church (organization) owns its own classes, servants, children, and records, fully isolated from other tenants. A Next.js web app already serves administrators; this React Native app is the field companion — built for servants and officials who need quick, role-scoped access on their phones during service.

Two decisions shaped everything:

1. **Reuse the existing backend, don't rebuild it.** The app talks to the same `church-service` ASP.NET API the web app uses. Endpoints, payload shapes, and field names are mirrored 1:1 — including the backend's quirks (e.g. `chiledId` instead of `childId`, an endpoint literally named `/Needy_s/needy's`). We adapt to the contract rather than fighting it.

2. **Server Actions don't exist on mobile.** The web app leans on Next.js Server Actions for mutations. Here, every mutation is a **React Query `useMutation`** that calls an Axios service and invalidates the relevant cache keys. This keeps optimistic UI, loading, and error states consistent across 19 modules.

---

## Screenshots



**Auth & onboarding**

| Login | Forget | 
|:---:|:---:|:---:|
| ![](./assets/ScreenShoots/lOGIN.jpeg) | ![](./assets/ScreenShoots/fORGET.jpeg)  |

**Home & identity**

| Home hub | Settings | Profile |
|:---:|:---:|:---:|
| ![](./assets/ScreenShoots/Home.jpeg) | ![](./assets/ScreenShoots/Settings.jpg.jpeg) | ![](./assets/ScreenShoots/Profile.jpeg) |

**Service & follow-up**

| Classes | Children | Attendance | Seasons |
|:---:|:---:|:---:|:---:|
| ![](./assets/ScreenShoots/cLASSES.jpeg) | ![](./assets/ScreenShoots/Children.jpeg) | ![](./assets/ScreenShoots/Manual-Attendance.jpeg) | ![](./assets/ScreenShoots/Seasons.jpeg) |

**Resources & festival**

| Budget | Cantine | Stock | Festival |
|:---:|:---:|:---:|:---:|
| ![](./assets/ScreenShoots/Budget.jpeg) | ![](./assets/ScreenShoots/Cantine.jpeg) | ![](./assets/ScreenShoots/Stock1.jpeg) | ![](./assets/ScreenShoots/Festival1.jpeg) |

**Scan QR & Exports**

| Attendance Scan QR | Export All Cards | Children ID | Recive |
|:---:|:---:|:---:|:---:|
| ![](./assets/ScreenShoots/Scan-QR-Attendance.jpeg) ![](./assets/ScreenShoots/Scan.jpeg) | ![](./assets/ScreenShoots/ExportAllCard.jpeg) | ![](./assets/ScreenShoots/ChildrenID.jpeg) | ![](./assets/ScreenShoots/Recive.jpeg) |![](./assets/ScreenShoots/Scan.jpeg) 

---

## Feature modules

19 self-contained modules. Each ships the full vertical slice — `types → services → hooks → validation → components → screens` — plus its own i18n namespace and a route file that re-exports the screen.

| Module | What it does | Notable detail |
|---|---|---|
| **Auth** | Login, register-organization, forgot/reset password | Dark themed, animated; token in SecureStore |
| **Home** | Permission-filtered hub, sectioned (Service / Follow-up / Festival / Resources / Admin) | Greeting + org identity + pending-approval bell |
| **Classes** | CRUD for classes, servant↔class linking | — |
| **Children** | Child records (gender, class, needy flag) | `gender` boolean: `true` = boy |
| **Attendance** | Per-class bulk check-in by date | Bulk writes via `Promise.allSettled` |
| **Seasons** | List / add / edit / activate | Activation requires a password (PUT body) |
| **Users** | Approve/reject pending users, assign roles | Two tabs (approved / pending) |
| **Permissions** | Per-user role cards | Color-coded role chips |
| **Point Score** | 8 scoring fields + activate | No `z.coerce`; manual number coercion |
| **Budget** | Income + expense, colored totals | Expense links to a class |
| **Receive** | Incoming records + total card | Paginated |
| **Festival** | Festivals / classifications / teams / members | 4-tab module, win-status & team-lead toggles |
| **Stock** | Canteen inventory, low/out alerts | Increase/decrease via `/:id/:amount` |
| **Cantine** | Sales with live totals & returns | Invalidates **both** cantine + stock caches |
| **Tasks** | Scored tasks + done/pending + assignment | Assignment via dialog (cleaner than a tab on mobile) |
| **Volunteer Activity** | Servant activity (attend / visit / prep / topic) | Conditional topic name via zod `.refine` |
| **Volunteer Meetings** | Meetings + attendance tracking | `updateVolunteersMeeting` (not `edit`) |
| **Needys** | Care-visit follow-up for needy children | .NET date object `{year,month,day}` ⇄ JS `Date` |
| **Organization / Settings** | Org name, image upload, QR code | Admin-only; multipart `OrgImage` field |
| **Profile** | Edit name/email, avatar, language switch, logout | In-app Arabic ⇄ English toggle |

---

## Tech stack

**Runtime & framework** — Expo SDK 54 (managed), React Native 0.81, React 19.1, TypeScript 5, New Architecture enabled. Routing is file-based with **expo-router 6**.

**UI** — NativeWind v4 (Tailwind for RN), `lucide-react-native` for icons, `expo-linear-gradient` for gradients, `react-native-svg` (+ `react-native-qrcode-svg`) for vector graphics, and the RN `Animated` API for the auth-screen motion.

**State & data** — Redux Toolkit holds auth/session state; **TanStack Query** owns all server state (queries, mutations, cache invalidation); Axios is the HTTP client with interceptors for auth headers and error normalization (`getErrorMessage`).

**Forms & validation** — `react-hook-form` + `zod`, wired through `@hookform/resolvers`. Schemas are **factory functions** `makeXSchema(t)` so validation messages are localized.

**i18n & storage** — `i18next` / `react-i18next` (Arabic default, full RTL), `expo-localization` for device locale, `expo-secure-store` for the JWT, AsyncStorage for the language preference.

**Device & media** — `expo-image-picker` (gallery + camera), `expo-camera` (QR scanning), `expo-clipboard`, `@react-native-community/datetimepicker`. `react-native-worklets` is present as the Reanimated v4 peer dependency.

---

## Architecture

Feature-based ("screaming") architecture. The directory tells you what the app *does*, not which framework it uses. Routes are thin; features are fat; shared is the toolbox.

```
 Routes  (src/app)        thin — each file re-exports a feature screen
    │                     expo-router resolves the navigation tree
    ▼
 Features (src/features)  one folder per domain, full vertical slice:
    │                       types · services · hooks · validation
    │                       components · screens
    ▼
 Shared  (src/shared)     UI primitives · permissions · lib · hooks · constants
    │
    ▼
 Backend  (ASP.NET)       church-service — same API as the web app
```

**Request lifecycle**

```
Screen ──calls──► Hook (React Query)
                     │ queryFn / mutationFn
                     ▼
                  Service (Axios)  ──HTTP──►  Backend
                     ▲                            │
       cache ◄───────┘ ◄──────── response ────────┘
                     │
   on mutation success → invalidateQueries(keys) → UI re-renders fresh
```

Why this holds up: a new module is always the same six folders, so onboarding and review are predictable. Cross-feature reuse goes through `shared` only — features never import each other's internals except via public hooks (e.g. Cantine consumes `useAllStocks` from the Stock feature).

---

## Project structure

```
church-app/
├── assets/                       app icons, splash, logo
├── src/
│   ├── app/                      ── routes (expo-router)
│   │   ├── (auth)/               login · register · forgot · reset
│   │   ├── (dashboard)/          _layout (tabs) · index (home) · <feature>.tsx · profile · settings
│   │   └── _layout.tsx           root providers (RTK · Query · i18n · SafeArea)
│   ├── features/                 ── 19 domain modules (see table above)
│   │   └── <feature>/
│   │       ├── types/  services/  hooks/
│   │       ├── validation/  components/  screens/
│   └── shared/
│       ├── components/{ui,common}/   Button, Input, Card, Dialog, Screen, FormField …
│       ├── permissions/              roles · permissions.config · usePermissions · roleColors
│       ├── lib/                      axios · rtk · i18n · secure-store
│       ├── hooks/                    useToast
│       └── constants/                colors · api
├── app.json   eas.json   babel.config.js   metro.config.js
├── global.css   tailwind.config.js   tsconfig.json
```

---

## Authorization model

Role-based access control mirrored from the web app, evaluated client-side via `usePermissions()`.

**Roles:** `Admin`, `AdminAssistant`, `ClassOfficial`, `FestivalOfficial`, `Cantine`, `Supervision`, `VolunteerMeettingOffetial`, `User`.

Every module exposes a `*_VIEW` and a `*_MANAGE` permission. The matrix lives in `shared/permissions/permissions.config.ts`.

```tsx
const { can } = usePermissions();

// gate an action
{can("CLASSES_MANAGE") && <EditButton />}

// gate a whole hub section — Home renders only what the user may see
const sections = ALL_SECTIONS
  .map(s => ({ ...s, items: s.items.filter(i => can(i.permission)) }))
  .filter(s => s.items.length > 0);
```

An Admin sees the full hub; a `Cantine` user sees only Stock + Cantine; a `ClassOfficial` sees Classes + Children + Attendance. Hiding is cosmetic — the backend remains the source of truth and enforces authorization on every request.

> **Future improvement:** the matrix is hard-coded to match the web app. Fetching it from the backend per-user would remove the duplication and let server-side changes propagate without a client release.

---

## Engineering conventions

Conventions that are easy to get wrong on RN and were standardized across all modules:

- **zod schemas are factories.** `makeXSchema(t)` returns the schema so error strings come from i18n. Never define a module-level schema with hard-coded English.
- **Never `z.coerce.number()` with react-hook-form.** It breaks the inferred input type. Use `z.number()` and a `NumberField` that converts text→number in `onChange`, or a `Controller` with manual coercion.
- **File uploads use the RN FormData shape**, not a `File`:
  ```ts
  fd.append("Image", { uri, name, type } as any);    // profile
  fd.append("OrgImage", { uri, name, type } as any); // organization
  ```
- **Every screen is wrapped in `<Screen>`** (SafeArea-aware) to avoid notch/status-bar overlap.
- **Localized, RTL-first layouts** — use logical `start`/`end`, never hard-coded left/right.
- **.NET date interop.** The Needys endpoint expects/returns `{ year, month, day, dayOfWeek }`. `toApiDate(Date)` and `fromApiDate(obj)` convert both ways in one place.
- **Mutations invalidate precisely.** Cantine sales change inventory, so its mutations invalidate *both* `["cantine"]` and `["stock"]`.
- **Errors surface the backend message** through `getErrorMessage(e)` + a toast, instead of generic strings.

---

## Getting started

**Requirements:** Node.js 20.19+ (SDK 54 requirement), npm, and the Expo Go app for development.

```bash
git clone <repo-url>
cd church-app
npm install
cp .env.example .env        # then fill in the URLs (see below)
npx expo start              # scan the QR with Expo Go
```

Path alias `@/` → `./src/`. Tailwind classes work via NativeWind; global styles live in `global.css`.

---

## Environment

Create `.env` at the project root:

```env
EXPO_PUBLIC_API_BASE_URL=https://church-service.runasp.net/api
EXPO_PUBLIC_IMAGE_BASE_URL=https://church-service.runasp.net
```

`EXPO_PUBLIC_*` vars are inlined into the bundle at build time. **They are not automatically uploaded to EAS** — register them per-environment, or the production build reads `undefined`:

```bash
eas env:create --name EXPO_PUBLIC_API_BASE_URL  --value ".../api" --environment production --visibility plaintext
eas env:create --name EXPO_PUBLIC_IMAGE_BASE_URL --value "..."     --environment production --visibility plaintext
```

---

## Build & release

Cloud builds via **EAS** (works on Windows/Linux, including iOS builds).

```bash
npm i -g eas-cli && eas login
eas init

# testable APK (installs directly on a device)
eas build --platform android --profile preview

# store-ready AAB
eas build --platform android --profile production

# iOS
eas build --platform ios --profile production

# submit (first Android submission must be uploaded manually once)
eas submit --platform android --profile production
eas submit --platform ios --profile production
```

| Profile | Output | Use |
|---|---|---|
| `preview` | `.apk` | side-load onto a device for QA |
| `production` | `.aab` | Google Play release |

`.aab` files do **not** install on a phone directly — they are for the Play Store. Use the `preview` (APK) profile for on-device testing.

---

## Notes, gotchas & lessons learned

Real issues hit during development and their resolutions — kept here so they don't bite the next person.

- **`babel.config.ts` breaks EAS builds.** A `.ts` Babel config only works on Node ≥ 23.6 (native TS). Newer local Node bundles fine, but EAS runs older Node and the `expo export:embed` step fails with a cryptic *"Unknown error … Bundle JavaScript"*. **Fix:** use `babel.config.js` (CommonJS). Keep all config files `.js`.
- **Reanimated v4 needs `react-native-worklets`.** SDK 54 enforces this peer dependency; without it the app can crash outside Expo Go. Install via `npx expo install react-native-worklets`. Do **not** add both `react-native-reanimated/plugin` and `react-native-worklets/plugin` to Babel — `babel-preset-expo` already handles it; duplicating them errors out.
- **`app.json` schema is strict in SDK 54.** `scheme` must be lowercase matching `^[a-z][a-z0-9+.-]*$` (e.g. `agape`). Run `npx expo-doctor` before every build.
- **App icons must be PNG**, not SVG, and square. SVG is fine *inside* the UI (lucide is SVG), but `icon` / `splash` / `adaptiveIcon` in `app.json` require raster PNGs.
- **`router.replace("/(tabs)")` was wrong** — the route group is `(dashboard)`. Mismatched group names fail silently.
- **Editing a Cantine sale requires re-selecting the item**, because the backend `GET` omits `stockId`.

---

## Backend follow-ups

Tracked issues on the API side (not mobile bugs):

- `FestivalOfficial` gets a `401` on `/ManagementUser/UserApproved`.
- `reset-password` returns a stringified .NET object instead of JSON.
- Duplicate-checks on `editVolunteerActivity/{id}` and `editBudgetWithdraw` include the record being edited.
- `/Class/getClassUsers` should return `userName` + `name` + `classId`.
- Cantine `GET` doesn't return `stockId` (forces item re-selection on edit).
- Field-naming inconsistencies carried into the client to match the contract: `chiledId` / `chiledName`, `/Needy_s/needy's`.

---

## Design language

| Token | Value |
|---|---|
| Primary (deep blue) | `#1a1a6e` |
| Darker | `#0d0d4a` |
| Accent (gold) | `#c4943d` |
| Burgundy | `#8b1a3a` |
| Success / Error | `#16a34a` / `#dc2626` |

Rounded cards (`rounded-2xl`), soft shadows, gradient headers, pill badges, circular initial-letter avatars. Auth screens invert to a dark gradient with a slow floating-cross motif and a gold gradient CTA. The mark is an open gold book beneath a white cross — word and service.

---

<div align="center">

**Agápē** · built for the service ⛪
*"Love is patient, love is kind." — 1 Corinthians 13:4*

</div>
