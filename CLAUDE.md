# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server at http://localhost:3000
npm run build    # Build for production
npm run lint     # Run ESLint
npx tsc --noEmit # Type-check without emitting
```

No test framework is configured.

## Architecture

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS (with NextUI plugin) · NextUI v2 · Framer Motion

Single-page client-side app. All state lives in `app/page.tsx` via React `useState`, persisted to `localStorage`.

### Layout

`page.tsx` renders a fixed-height sidebar + scrollable main content layout. It owns all `expenses` state and CRUD handlers, passing them down as props. Navigation is controlled by a `view: View` state (`'dashboard' | 'expenses' | 'add' | 'edit'`). A toast notification system is also managed here.

On desktop: left sidebar always visible. On mobile: sidebar is an overlay toggle via a hamburger button in the top header.

### Key Files

| File | Role |
|------|------|
| `app/types/expense.ts` | Core `Expense` interface, `CATEGORIES`, `PAYMENT_METHODS`, `CATEGORY_CONFIG` (colors, icons per category), `View` type |
| `app/page.tsx` | Root: state + CRUD handlers, sidebar toggle, toast system, view routing |
| `app/components/Sidebar.tsx` | Dark sidebar with nav links + quick stats summary |
| `app/components/Dashboard.tsx` | 4 stat cards, SVG donut chart (spending by category), SVG bar chart (6-month trend), recent transactions |
| `app/components/ExpenseForm.tsx` | Add/edit form with inline validation on blur + submit; category picker uses icon buttons; payment method uses pill buttons |
| `app/components/ExpenseList.tsx` | Search, category filter, date-range filter, sortable table (desktop) / cards (mobile), inline delete confirmation, CSV export |

### Charts

Charts are pure SVG, implemented inline in `Dashboard.tsx`:
- **DonutChart**: `stroke-dasharray` on `<circle>` elements. Start angles are pre-computed with `arr.slice(0, i).reduce(...)` (not accumulated mutation) to satisfy the linter.
- **BarChart**: `<rect>` elements with a background track + colored value bar.

### Important Patterns

- `CATEGORY_CONFIG` in `types/expense.ts` maps each category to `{ color, bgColor, textColor, icon }`. Always use this for consistent styling across components.
- NextUI `Select` components require `selectedKeys` + `onSelectionChange` (not `value`/`onChange`).
- The `ExpenseForm` does NOT use NextUI `Select` — it uses custom button grids for category and payment method to get richer UX.
- Dates are stored as `YYYY-MM-DD` strings. When displaying, use `new Date(date + 'T00:00:00')` to avoid timezone-shift issues.
- CSV export (`exportToCSV`) is defined directly in `ExpenseList.tsx` and exports currently-filtered rows.
