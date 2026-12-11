# NeoDesigns Hosting — Admin UI Styling & Component Guide

This document defines the exact visual system, Tailwind tokens, Headless UI primitives, motion patterns, and layout conventions used across the `/admin` React SPA (`resources/scripts/routers/AdminRouter.tsx` and `resources/scripts/components/admin/*`). Follow these rules strictly when adding or modifying any Admin page.

---

## 1. Design Philosophy

- **Aesthetic:** Crisp Vercel-inspired monochrome dark UI paired with frosted Headless UI overlays.
- **No visual clutter:**
  - **Zero decorative pill badges** (avoid rounded status pills inside tables/cards; use clean monochrome/semantic text or tabular numbers).
  - **Zero nested cards-inside-cards:** Do not put bordered cards inside `AdminPanel`. Split sections with `1px solid #1f1f1f` hairline dividers (`divide-y divide-[#1f1f1f]` / `divide-x divide-[#1f1f1f]`) or use `AdminFieldset` only inside forms/modals where grouping fields is needed.
  - **Monochrome-first hierarchy:** Pure black canvas (`#000000`), near-black panels (`#0a0a0a`), subtle `1px` borders (`#1f1f1f` / `#262626`), high-contrast text (`#ededed` / `#ffffff`), and muted secondary copy (`#888888` / `white/50`).

---

## 2. Color Tokens & Global Styles

Defined in `tailwind.config.js` and `resources/scripts/assets/css/GlobalStylesheet.ts`:

| Token / Purpose | Tailwind Class / Hex | Usage |
| :--- | :--- | :--- |
| **Canvas** | `bg-canvas` / `#000000` | Root page background (`html`, `body`, `AppShell`) |
| **Surface (Panel)** | `bg-surface` / `#0a0a0a` | `AdminPanel`, metric strips, secondary buttons |
| **Surface Footer** | `#050505` | `AdminPanel` footer bar |
| **Surface Elevated / Hover** | `bg-surface-elevated` / `#111111`, `#0f0f0f` | Sidebar hover, table row hover |
| **Surface Active** | `bg-surface-active` / `#1a1a1a` | Active sidebar navigation item |
| **Frosted Overlay** | `bg-[#121215]/90 backdrop-blur-2xl` | `AdminModal`, `AdminConfirmModal` panels |
| **Frosted Popover / Menu** | `bg-[#18181b]/85 backdrop-blur-2xl` | `AdminSelect`, `AdminCombobox`, `AdminMenu`, `AdminPopover` floating surfaces |
| **Modal Backdrop** | `bg-black/60 backdrop-blur-md` | Full-screen dialog scrim |
| **Hairline Border** | `border-hairline` / `#1f1f1f` | Page header bottom rule, `AdminPanel` borders, table & grid dividers |
| **Strong Hairline** | `border-hairline-strong` / `#262626` | Secondary/menu button borders (`hover:border-[#3a3a3a]`) |
| **Glass Border** | `border-white/10` | Frosted modals, popovers, accordions (`divide-white/[0.06]`) |
| **Primary Ink** | `text-ink` / `#ededed`, `#ffffff` | Headings, active text, primary values |
| **Muted Ink** | `text-ink-muted` / `#888888`, `text-white/50` | Descriptions, table headers, secondary metadata |
| **Subtle Ink** | `#666666`, `text-white/35` | Placeholders, minor captions, menu item icons |
| **Danger** | `#ff6166` | Error text, inline validation, danger buttons/menu items |
| **Alert Accents** | Error `#3d1519` / `#120708` / `#ff6166`<br>Success `#163822` / `#07120b` / `#4ade80`<br>Warning `#3d2e12` / `#120e06` / `#f5a623` | `AdminAlert` status banners & warning telemetry rings |

### Global Typography & CSS Rules (`GlobalStylesheet.ts`)
- **Font Family:** `"IBM Plex Sans"`, `"Roboto"`, `system-ui`, `sans-serif` (variable woff2 bundled via `@fontsource-variable/ibm-plex-sans`, `letter-spacing: -0.005em`, antialiased).
- **Dark Color Scheme:** `:root { color-scheme: dark; }`.
- **Focus Ring:** Global `:focus-visible { outline: 2px solid #ededed; outline-offset: 2px; }` (interactive controls override with `focus-visible:ring-2 focus-visible:ring-white/25` or `ring-white/30`).
- **Tabular Numbers:** Always apply `.tabular-nums` (`font-variant-numeric: tabular-nums`) on IDs, ports, IP addresses, memory/disk capacities, percentages, counts, and timestamps.
- **Scrollbars:** Custom `12px` transparent track with `#262626` rounded thumb (`#404040` on hover).
- **Top Loading Bar (`ProgressBar.tsx`):** Flat `2px` solid `#ffffff` bar with `box-shadow: none`.

---

## 3. Typography Scale in Admin Pages

- **Page Title (`AdminPageHeader`):** `text-2xl font-semibold tracking-tight text-[#ededed] truncate`
- **Page Description:** `text-sm text-[#888888]`
- **Breadcrumbs:** `text-sm text-[#888888]` (active segment `text-[#ededed]`)
- **Panel Header (`AdminPanel`):** `text-base font-medium text-[#ededed]` with `text-sm text-[#888888]` description
- **Modal Title (`AdminModal` / `AdminConfirmModal`):** `text-base font-semibold text-[#ededed]`
- **Form Labels (`AdminField` / `AdminCheckbox`):** `text-sm font-medium text-white`
- **Form Descriptions:** Placed **directly below the label and above the input** in `text-sm text-white/50`
- **Body, Tables, Inputs, Buttons, Tabs:** `text-sm` (`14px`) across labels, table `<th>`/`<td>`, buttons, and body copy. Avoid cramped `text-[11px]`/`text-xs` on interactive admin UI text.
- **Monospace Values:** `font-mono text-sm` for UUIDs, API identifiers, tokens, Docker images, startup commands, and YAML configs.
- **Document Title (`useDocumentTitle(title)`):** Sets `document.title` to `${title} - ${siteName}` (e.g., `admin - NeoDesigns Hosting`) without redundant `Entity: ` prefixes.

---

## 4. Layout Shell & Page Structure

### AppShell & Sidebar (`AppShell.tsx`, `UnifiedSidebar.tsx`, `AdminRouter.tsx`)
- `AdminRouter.tsx` wraps all `/admin*` routes **once** in `<AppShell context={'admin'}>`. Child pages must never render `AppShell` themselves.
- **Content Container:** `max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8`, with vertical section spacing `space-y-6`.
- **Unified Sidebar:**
  - Desktop collapsible rail (`nd:sidebar:collapsed` persisted in `localStorage`) + mobile sticky top header (`h-14 border-b border-[#1f1f1f] bg-[#000000]`) with slide-over drawer.
  - Brand mark uses `<img src="/assets/images/neodesigns-logo.png?v=2" />` (`h-3.5` in sidebar) alongside `siteName`.
  - Rounded pill `Find...` trigger (`rounded-full border border-white/10 bg-white/5`) opening `SearchModal` via `Ctrl+/` (`Cmd+/` on macOS), `Cmd/Ctrl+K`, or `F` outside inputs.
  - Admin nav links (`text-sm`): active `bg-[#1a1a1a] text-[#ededed] font-medium`, inactive `text-[#888888] hover:text-[#ededed] hover:bg-[#111111]`.

### Standard Page Anatomy
1. `<AdminPageHeader title={...} description={...} breadcrumbs={...} actions={...} tabs={...} />`
   - Bottom hairline: `border-b border-[#1f1f1f] pb-5 mb-6`.
   - When `tabs` are provided (e.g., Settings, NodeView, ServerView, EggView), `AdminPageHeader` renders a horizontal pill nav with a **gliding Framer Motion highlight pill** (`rounded-full bg-white/10`) measured via `useSlidingTabPill`.
   - **Important:** In `AdminRouter.tsx`, `PageTransition` is keyed by section (`getAdminTransitionKey`) rather than sub-tab pathname so switching tabs keeps `AdminPageHeader` mounted and lets the active pill glide smoothly instead of remounting.
2. Optional `<AdminAlert type="error|success|info|warning" />`.
3. Content composed of flat `<AdminPanel>` blocks (`bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl`), metric strips (`rounded-md grid divide-y lg:divide-y-0 lg:divide-x divide-[#1f1f1f]`), or `noPadding` tables with `<AdminPagination />` footers.

---

## 5. Component Primitive Reference (`AdminElements.tsx`)

Always import shared Admin UI primitives from `@/components/admin/AdminElements` rather than hand-rolling raw HTML controls.

### Buttons (`AdminButton`, `AdminLinkButton`) — Option A Monochrome + Option C Quiet Danger
- Base: `inline-flex items-center justify-center gap-2 rounded-md transition-colors whitespace-nowrap select-none` (`sm`: `px-3 py-1.5 text-sm`, `md`: `px-3.5 py-2 text-sm`).
- Variants:
  - `primary`: `bg-[#ffffff] text-[#000000] border border-[#ffffff] hover:bg-[#e5e5e5] font-medium` (solid crisp white CTA, **zero glow/gradient**).
  - `secondary`: `bg-[#0a0a0a] text-[#ededed] border border-[#262626] hover:bg-[#141414] hover:border-[#3a3a3a] font-medium`.
  - `danger`: `bg-transparent text-[#ff6166] border border-transparent hover:bg-[#ff6166]/10 font-medium` (ultra-quiet destructive action).
  - `ghost`: `bg-transparent text-[#888888] border border-transparent hover:text-[#ededed] hover:bg-[#141414] font-medium`.

### Form Fields & Inputs (`AdminField`, `AdminInput`, `AdminTextarea`, `AdminFieldset`)
- **Field structure:** Label (`text-sm font-medium text-white`) → optional Description (`text-sm text-white/50`) → Control (`pt-1`) → optional Error (`role="alert"`, `text-sm text-[#ff6166]`).
- **Borderless translucent input (`inputBaseClass`):**
  `block w-full rounded-lg border-none bg-white/[0.06] py-2 px-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-white/25 transition`
  - Error state (`hasError`): `ring-1 ring-[#ff6166]/60 focus:ring-[#ff6166]`.
- **`AdminFieldset`:** `rounded-xl bg-white/[0.03] p-4 border border-white/10 space-y-3.5` for grouping related fields inside a panel or modal.

### Custom Headless UI Selection Controls
Built on `@headlessui/react` (`1.6.4`) and **portaled into `document.body` via `FloatingPortal`** (`position: fixed`, `zIndex: 80`, auto flip-up when viewport space below `< 220px`) so `overflow-x-auto` tables and scrollable modals never clip popovers:
- **`AdminSelect` (`Listbox` + `Transition`):**
  - Trigger matches `AdminInput` (`rounded-lg border-none bg-white/[0.06] px-3 py-2 text-sm text-white`).
  - Accepts both `options` prop (`AdminSelectOption[]`) and `<option>` / `<optgroup>` React children (`value`, `onChange`, `onValueChange`).
  - Popover (`Listbox.Options`): `max-h-64 rounded-xl border border-white/10 bg-[#18181b]/85 backdrop-blur-2xl p-1 shadow-2xl`, active option `bg-white/10 text-white`, selected checkmark (`CheckIcon`).
- **`AdminCombobox` (`Combobox` + `Transition`):** Searchable dropdown using the same `inputBaseClass` + `FloatingPortal` frosted popover.
- **`AdminMenu` (`Menu` + `Transition`):** Row/header dropdown (`Actions v` / `Manage v`). Trigger is `bg-transparent text-[#ededed] border border-[#262626] hover:bg-[#141414] hover:border-[#3a3a3a] rounded-md px-3 py-1.5 text-sm`; items support `icon` (`text-white/35`), `divider` (`my-1 h-px bg-white/[0.06]`), `danger` (`text-[#ff6166]`), and `disabled`.
- **`AdminPopover` (`Popover` + `Transition`):** `w-72` frosted panel (`bg-[#18181b]/85 backdrop-blur-2xl border-white/10 rounded-xl p-4`).
- **`AdminCheckbox`:** `h-5 w-5 rounded-md` button; unchecked `bg-white/10 ring-1 ring-inset ring-white/15`, checked **solid `#ffffff` fill with `#000000` `2.5px` SVG checkmark**.
- **`AdminSwitch` (`Switch.Group`):** `h-6 w-11 rounded-full border border-white/10` (`bg-white/30` checked, `bg-white/10` unchecked) with `h-4 w-4` white thumb.
- **`AdminRadioGroup` (`RadioGroup`):** `rounded-lg px-4 py-3 ring-1 ring-inset` cards (`bg-white/10 ring-white/40` when checked, `bg-white/5 ring-white/10` unchecked).

### Modals, Tabs & Accordions
- **`AdminModal` (`Dialog` + `Transition`):**
  - Scrim: `fixed inset-0 bg-black/60 backdrop-blur-md`.
  - Panel: `rounded-xl bg-[#121215]/90 backdrop-blur-2xl border border-white/10 shadow-2xl`.
  - Sizes: `md` (`max-w-md`), `lg` (`max-w-lg`, default for core create modals), `xl` (`max-w-xl`, used for multi-tab infra create modals like `NodeCreate`, `ServerCreate`, `EggCreate`), `2xl` (`max-w-2xl`).
  - Scrollable body: `px-5 py-4 max-h-[75vh] overflow-y-auto`.
  - **Create flow convention:** Create actions (`New API Key`, `New Location`, `New Database Host`, `New User`, `New Mount`, `New Node`, `New Server`, `New Nest`, `New Egg`) open an `AdminModal` directly on the list/parent view; `/new` routes in `AdminRouter.tsx` render the list view with `initialCreateOpen`. For multi-section creates (`NodeCreate`, `ServerCreate`, `EggCreate`), use `<AdminTabs>` inside `size="xl"` modals without nested `AdminPanel` wrappers.
- **`AdminConfirmModal`:** Uses `AnimatePresence` + `motion.div` (`max-w-md`, frosted `bg-[#121215]/90 backdrop-blur-2xl`). Required for all destructive actions (deletes, revocations, transfers, reinstalls).
- **`AdminTabs` (`Tab.Group` + `useSlidingTabPill` + `TabTransition`):** Pill tabs (`rounded-full bg-white/10` spring indicator) over a `border-b border-white/10 pb-3 mb-4` bar, with directional horizontal content slide.
- **`AdminAccordion` (`Disclosure` + `Transition`):** `rounded-xl bg-white/[0.05] backdrop-blur-md divide-y divide-white/[0.06]` with rotating `ChevronDownIcon` and `150ms` enter / `100ms` leave fade+translate.

---

## 6. Motion & Telemetry Primitives (`resources/scripts/components/elements/motion/`)

`App.tsx` wraps the application in `<MotionConfig reducedMotion={'user'}>`, and every motion primitive explicitly checks `useReducedMotion()`:
- **`AnimatedCounter`:** Smooth count-up animation for overview/list KPI metrics (`Users`, `Active Servers`, `Nodes`, `Allocations`).
- **`CircularRing`:** Animated SVG ring gauge (`strokeLinecap="round"`, default `color="#ededed"`, `trackColor="#1f1f1f"`, `0.85s` ease `[0.22, 1, 0.36, 1]`, `tabular-nums` center readout). Use warning color `#f5a623` when capacity/availability degrades.
- **`PageTransition`:** Subtle opacity fade (`0.16s`, `[0.22, 1, 0.36, 1]`) for route section switches—no vertical jump.
- **`TabTransition`:** Directional horizontal slide (`x: ±24`, `0.18s`, `AnimatePresence exitBeforeEnter`) driven by tab `index` or `direction`.

---

## 7. Tables, State & Error Handling Conventions

- **Tables:** Render inside `<AdminPanel noPadding>` wrapped in `<div className="overflow-x-auto">`.
  - Header row: `border-b border-[#1f1f1f] text-sm text-[#888888]` (`py-3 px-5 font-medium`).
  - Body rows: `divide-y divide-[#1f1f1f] text-sm`, `hover:bg-[#0f0f0f] transition-colors`.
  - Row actions: Right-aligned using `AdminMenu` (or `AdminButton` for single primary/danger actions). Because `AdminMenu` uses `FloatingPortal`, menus will never be clipped by `overflow-x-auto`.
- **URL-Synced State:** Use `useUrlQuery()` (`getParam`, `setParams`) for search queries, filters, sorting, and pagination on list pages.
- **Validation & API Errors:** Parse Laravel/Admin API responses with `extractApiErrors(err)` to surface a top-level `<AdminAlert type="error" />` and per-field `error={fieldErrors.field}` + `hasError={!!fieldErrors.field}` props on `AdminField` / inputs.

---

## 8. Client Dashboard, Account & Server UI Alignment

The same `#000000` / `#0a0a0a` / `#1f1f1f` Vercel monochrome + frosted Headless UI system extends across all Client and Server views:

- **Main Dashboard (`DashboardContainer.tsx`, `ServerRow.tsx`):**
  - Top 4-column hairline stat strip (`Online`, `Total Servers`, `Allocated Memory`, `Allocated Disk`) with `AnimatedCounter` and `tabular-nums`, plus `AdminSwitch` for `"Show others' servers"` when `rootAdmin`.
  - Fixed-column CSS Grid server rows (`lg:grid-cols-[minmax(0,1.6fr)_minmax(88px,0.75fr)_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1fr)_88px]` inside an `overflow-x-auto` wrapper) with `8px` status dot + label, inline `32px` `CircularRing` gauges (`showCenterText` disabled for compact inline meters) for CPU/Memory/Disk, and a three-dots `AdminMenu` (`DotsHorizontalIcon` + `hideChevron`, disabling `Start` when running/starting and `Restart`/`Stop` when offline) while row-click opens Console.
- **Account (`/account/*`) & Flash Messages (`DashboardFlash.tsx`):**
  - Uses `AdminPanel`, frosted `AdminModal`/`AdminConfirmModal`, `AdminAlert`-based `DashboardFlash` (zero pill badges), borderless `bg-white/[0.06]` inputs, Option A primary/secondary buttons, and Option C quiet danger buttons.
- **Server Sub-Sections (`resources/scripts/components/server/*`):**
  - **Console (`console/*`):** `#050505` terminal surface with `1px solid #1f1f1f` border, `8px` status dot header, Option A `Start`/`Restart` + Option C quiet `Stop`/`Kill` buttons, aligned `tabular-nums` telemetry rows, and monochrome `#ededed`/`#737373` Chart.js graphs.
  - **Files (`files/*`) & Code Editor (`MonacoEditor.tsx`):** `#0a0a0a` hairline file table (`divide-y divide-[#1f1f1f]`), solid white `FileActionCheckbox`, frosted `backdrop-blur-2xl` portaled context menu, frosted floating `MassActionsBar`, and VS Code **Monaco Editor** (`neodesigns-dark` theme: `#0a0a0a` editor/gutter background, `#ededed` ink, `#141414` active line, `#ffffff` cursor, `Ctrl/Cmd+S` save, auto language detection + local `MonacoWebpackPlugin` workers).
  - **Databases, Schedules, Users, Backups, Network, Startup, Settings, Activity:** Flat `#0a0a0a` hairline panels/rows, status dots instead of pill badges, `AdminSelect`/`AdminSwitch`/`AdminInput` controls, frosted modals, and centered `#0a0a0a` `ConflictStateRenderer`.
- **Shared Client Elements (`resources/scripts/components/elements/*`):**
  - `Button.tsx`, `Input.tsx`, `Select.tsx`, `Switch.tsx`, `Label.tsx`, `GreyRowBox.tsx`, `TitledGreyBox.tsx`, `ContentBox.tsx`, `Modal.tsx`, `ConfirmationModal.tsx`, `dialog/Dialog.tsx`, and `Pagination.tsx` are styled to match the monochrome + frosted dark palette while preserving existing props/exports.

---

## 9. Build & Runtime Gotchas

- **`twin.macro` Opacity Scale:** Inside `tw\`...\`` template strings (e.g. `Input.tsx`, `Switch.tsx`), `twin.macro` rejects `/15` (such as `border-white/15`). Use `/10`, `/20`, or standard Tailwind `className` utilities instead; always verify with production Webpack (`.\node_modules\.bin\cross-env.cmd NODE_ENV=production .\node_modules\.bin\webpack.cmd --mode production`).
- **Babel & Inline Type Exports:** `babel-loader` cannot parse inline `type` modifiers inside named exports (`export { Foo, type FooProps }`). Always split value and type exports (`export { Foo } from ...; export type { FooProps } from ...;`).
- **Laravel Optimization Cache (`php artisan optimize`):** PHP OPcache (`opcache.enable=1` in Laragon `php.ini`), `CLOCKWORK_ENABLE=false` in `.env`, and `php artisan optimize` (`config`, `events`, `routes`, `views`) are enabled so API endpoints respond in `~30–96ms` instead of `2–4s`. After editing `.env` or `routes/*.php`, re-run `php artisan optimize:clear` (or `php artisan optimize`).

---

## 10. Rewrite Progress Log

- **Done — Auth & Shell:** 50/50 split-screen forest login (`public/assets/images/login-forest.jpg`), transparent ND logo (`public/assets/images/neodesigns-logo.png`), transparent square favicons (`public/favicons/*?v=4`), flat `2px` white `ProgressBar`, collapsible `UnifiedSidebar` + `AppShell`, and frosted `SearchModal` (`Ctrl+/` / `Cmd+/` / `F`).
- **Done — Admin Backend (`/admin/api/*`):** Pure JSON Admin API layer (`app/Http/Controllers/AdminApi/*`) + SPA fallback in `routes/admin.php` + `BaseController@index`; OPcache, Clockwork disable, `php artisan optimize`, parallel `NodeView` telemetry, and trimmed `ServerController::show` allocations query.
- **Done — Admin Frontend (`/admin/*`):** Full React TSX rewrite across Overview, Settings, API Keys, Locations, Nodes, Servers, Users, Databases, Nests/Eggs, and Mounts (`AdminElements.tsx` Headless UI + `FloatingPortal`, `useSlidingTabPill`, directional `TabTransition`, tabbed `xl` create modals).
- **Done — Client Dashboard, Account & Server UI:** Overhauled `DashboardContainer`/`ServerRow` (flexible `minmax(0, ...)` grid tracks, `overflow-x-auto`, three-dots power `AdminMenu`), `/account/*`, `elements/*`, and all `server/*` sections (`console/*`, `files/*` with local `MonacoEditor`, `databases/*`, `schedules/*`, `users/*`, `backups/*`, `network/*`, `startup/*`, `settings/*`, `ServerActivityLogContainer`, `ConflictStateRenderer`); fixed `twin.macro` opacity tokens in `elements/*`, centered collapsed sidebar Find/nav icons, and fixed `ContentContainer` clipping (`max-w-[1280px]` + `AppShell` `min-w-0`).
- **Done — 21-Language i18n & Full RTL (`dir="rtl"`) Flip:** Added 20 translation packs (`es`, `fr`, `de`, `pt`, `it`, `nl`, `pl`, `ru`, `tr`, `id`, `zh`, `hi`, `ar`, `bn`, `ur`, `ja`, `ko`, `vi`, `fa`, `he` alongside `en` — 336 PHP files total) + master `resources/lang/en/ui.php` (including `admin.nests.eggs`), `PUT /api/client/account/language` + `nd_locale` cookie, English-only default (ignoring `Accept-Language`/`navigator.language`), instant `LanguageSwitcher` (`Combobox` in expanded sidebar, `SettingsContainer`, `AccountOverviewContainer`, `LoginFormContainer`), `useTranslation('ui')` across Auth/Client/Server/Admin, full RTL sidebar/drawer/alignment/portal/tab-pill flip (`['ar', 'ur', 'fa', 'he']`) with inline `<span dir="ltr">` inside `text-start` parents + constrained table description columns (preventing `Manage` clipping) and `dir="ltr"` preserved on code, Monaco, console, IPs/ports, and UUIDs; verified production build (`bundle.fc687604.js`) + `php artisan optimize`.


