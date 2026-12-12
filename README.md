# @hendrawidjaja/react-collection

Reusable React components, hooks and TypeScript utilities.

- **Zero runtime dependencies.** Only `react` / `react-dom` (>= 19) as peers.
- **Tree-shakable subpaths:** `/components`, `/hooks`, `/utils`, plus the root export.
- **Next.js ready:** hook and component bundles carry `"use client"`; `/utils` is server-safe.
- **Modern React 19 only:** no `forwardRef` (`ref` is a regular prop), no `Context.Provider` (context renders as its own provider, read with `use()`), no `defaultProps`, class components or legacy context.
- **Themeable CSS:** every component keeps its own stylesheet next to it (`src/components/<Name>/<Name>.css`); all are bundled into one `styles.css` driven by `--rc-*` variables, with dark mode on `[data-theme="dark"]`.

## Install

```bash
bun add @hendrawidjaja/react-collection
# or: pnpm add @hendrawidjaja/react-collection
```

```tsx
import "@hendrawidjaja/react-collection/styles.css"; // once, e.g. in app/layout.tsx
import { /* components, hooks, utils */ } from "@hendrawidjaja/react-collection";
// or narrower: "@hendrawidjaja/react-collection/components" | "/hooks" | "/utils"
```

Override any design token:

```css
:root { --rc-accent: #0ea5e9; --rc-radius: 6px; --rc-font: "Inter", sans-serif; }
```

## What's inside

### Components (`/components`)

| Item | What it does |
|---|---|
| `Button` | Variants `primary/secondary/danger/ghost/plain/icon`, sizes `sm–xl`, `isLoading` (skeleton shimmer), `fullWidth`, `ref` as a prop |
| `Modal` | Native `<dialog>`: top layer, focus trap, ESC, backdrop close (`closedby` + pointer fallback), `actions` / `footer` / `footerStart`, scroll lock, children unmount when closed |
| `ConfirmModal` | Yes/No dialog with `tone="danger"` and `busy` state |
| `ToggleTheme` | Light/dark button, hydration-safe |
| `OtpInput` | One-digit boxes: auto-advance, paste spreading, arrows, Backspace, `onComplete` |
| `SegmentedControl` | Toggle-button group; `appearance="pill"` or `"tabs"` |
| `Badge`, `StatusBadge` | Tone pill; `StatusBadge` maps `snake_case` statuses to tones |
| `EmptyState` | Empty list placeholder with icon, title, description, CTA slot |
| `Skeleton`, `Loading` | Shimmer block and an accessible loading region. The only loading indicator in the package (no spinners). |
| `EditableTitle` | Heading with pencil → input; Enter saves, Escape cancels |
| `ToastProvider`, `useToast` | Stacked auto-dismiss toasts |
| `Box` | Polymorphic `as` wrapper with typed props |

### Hooks (`/hooks`)

| Item | What it does |
|---|---|
| `useKeyPress`, `useEscapeKey` | Document key listener, case-insensitive, stable handler ref, `enabled` flag |
| `useOutsideClick` | Callback on pointerdown outside a ref |
| `useMediaQuery`, `useIsMobile` | `useSyncExternalStore` media query, `null` until hydrated |
| `useTheme`, `createThemeStore`, `themeInitScript` | Persisted light/dark theme, OS fallback, no-flash `<head>` script |
| `useConfirm` | Headless state for `ConfirmModal`, awaits async `onConfirm` |
| `useCopyToClipboard` | `copy(value)` + `copied` flag |
| `useServerTime` | Ticking server-aligned `now` for countdowns |
| `useMounted` | `true` after hydration |
| `useBodyScrollLock` | Lock page scroll while true |

### Utils (`/utils`, server-safe)

| Item | What it does |
|---|---|
| `cn` | Dependency-free `clsx` |
| `formatCurrency`, `formatIDR` | `Intl` money formatting, NaN-safe |
| `formatDateInZone` | Format in a fixed IANA zone (default Asia/Jakarta) |
| `countdownLabel` | `HH:MM:SS` / `Nd HH:MM:SS` |
| `toInstant`, `isHappeningSoon` | `datetime-local` → zoned ISO; "starts soon" window |
| `createServerClock` | Device clock corrected by server time |
| `copyToClipboard`, `toClipboardText` | Never-throwing clipboard copy |
| `getBrowserInfo`, `getSystemInfo`, `getGeolocation` | UA and location helpers |
| `detectMimeFromBytes`, `isAllowedMime` | Magic-number file type check |
| `isValidUuid`, `isValidSlug`, `isValidEmail`, `isNonEmpty`, `matchesBlacklist`, `normalizeName` | Validators; leetspeak-aware blacklist |
| `sanitizeRichText`, `toRenderableHtml`, `escapeHtml`, `isSafeUrl`, … | Allowlist HTML sanitizer for `dangerouslySetInnerHTML` |
| `randomHex` | Crypto-random hex id/slug |
| `trackPointer`, `arrowStep`, `movePosition`, `clampPercent`, `dropTargetAt` | Pointer drag + keyboard nudge helpers |

## Examples

```tsx
// Confirm before an async delete
const { confirm, props } = useConfirm();
<Button variant="danger" onClick={() => confirm({
  title: "Delete event?", body: "This cannot be undone.", tone: "danger",
  onConfirm: () => api.delete(id),
})}>Delete</Button>
<ConfirmModal {...props} />

// Theme with no flash (Next.js app/layout.tsx)
<html suppressHydrationWarning>
  <head><script dangerouslySetInnerHTML={{ __html: themeInitScript() }} /></head>
  <body><ToggleTheme />{children}</body>
</html>

// Server-aligned countdown
const clock = createServerClock(() => fetch("/api/time").then((r) => r.json()).then((d) => d.serverTime));
function Countdown({ at }: { at: string }) {
  const { now } = useServerTime(clock);
  return <span>{countdownLabel(at, now)}</span>;
}
```

## Develop and publish

Linting and formatting use [Biome](https://biomejs.dev) (no ESLint or Prettier): 2-space indent, 100-char lines, double quotes, semicolons, trailing commas, sorted imports/JSX attributes/interface members, and the recommended rule set. `bun run ci` runs Biome and the type check without changing any files, and `bun publish` runs it first.

This repo uses [Bun](https://bun.sh).

```bash
bun install
bun run check        # Biome: format, lint, organize imports (auto-fix)
bun run typecheck
bun run build        # dist/ with ESM + CJS + .d.ts + styles.css
bun pm pack --dry-run   # inspect what would be published
bun publish          # signs in to npmjs.org if needed; access is "public" for the scoped name
```

pnpm works too: `pnpm install`, `pnpm build`, `pnpm publish`.

## License

MIT