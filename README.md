# Hotel Booking System (Frontend Technical Assessment)

A dynamic, multi-step hotel booking application built with **React 19 + TypeScript + Redux Toolkit + Tailwind CSS**. Users configure a trip, select a hotel and meals for each day, and get a live price breakdown.

## Live Flow

1. **Trip Configuration** — citizenship, destination, start date, trip length, board type (FB / HB / NB)
2. **Daily Selection** — one row per day: hotel dropdown + lunch/dinner dropdowns, governed by board-type rules
3. **Summary** — configuration recap, per-day pricing table, grand total, plus save/load/print

## Tech Stack & Why

| Choice              | Reasoning                                                                                                                                                                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **React 19 (Vite)** | Fast dev server / HMR, minimal config, industry-standard for SPA assessments                                                                                                                                                                                                                            |
| **TypeScript**      | All domain shapes (`BookingConfig`, `DayEntry`, `PriceBreakdown`, etc.) live in `src/types.ts` and are threaded through slices, selectors, and component props. This catches an entire class of bugs (e.g. passing a `mealId` where a `hotelId` is expected) at compile time rather than in the browser |
| **Redux Toolkit**   | Requested by the brief. RTK's `createSlice` keeps reducers terse and immutable-by-default (via Immer); combined with TS it gives fully-typed actions and state without hand-written action-type strings                                                                                                 |
| **react-redux**     | Standard bindings. `useAppSelector`/`useAppDispatch` in `src/hooks/index.ts` are pre-typed against `RootState`/`AppDispatch` so every component gets autocomplete + type safety for free                                                                                                                |
| **Tailwind CSS**    | the `@theme` block in `src/index.css` defines the `brand` color scale directly in CSS, and the `@tailwindcss/vite` plugin wires it into the build with zero PostCSS config                                                                                                                              |

## Project Structure

```
src/
  types.ts                    # shared domain types (Config, DayEntry, PriceBreakdown, ...)
  app/
    store.ts                  # Redux store + RootState/AppDispatch types
  hooks/
    index.ts                  # typed useAppSelector / useAppDispatch
  data/
    staticData.ts             # countries, hotels, boardTypes, meals (given data models, typed)
  features/
    booking/
      bookingSlice.ts         # all booking state + reducers (business rules live here)
      bookingSelectors.ts     # derived data: price breakdown, validation selectors
  components/
    Stepper.tsx                # step indicator (1/2/3)
    ConfigForm.tsx              # Step 1 form + validation
    DailyConfigTable.tsx        # Step 2 table wrapper
    DayRow.tsx                  # single day's hotel/meal selects
    SummaryView.tsx             # Step 3 summary, pricing, save/load/print
  utils/
    dateUtils.ts               # date range generation & formatting
  App.tsx                      # step router
  main.tsx                     # app bootstrap (Provider)
  index.css                    # Tailwind v4 entry (@import + @theme + component classes)
```

## Architecture Decisions

- **Single Redux slice (`booking`)** holds `config` (trip-level fields), `days` (a date-keyed map of `{ hotelId, lunchId, dinnerId }`), the current wizard `step`, and validation `errors`. Keeping day data as an object keyed by ISO date (rather than an array) makes "does this date already have selections" lookups O(1) and survives re-generating the day list when trip length changes.
- **Business rules live in the reducer, not the components.** `setMealForDay` is the single place that enforces:
  - **FB** — lunch and dinner are independent, both may be set.
  - **HB** — lunch and dinner are mutually exclusive; picking one clears the other.
  - **NB** — the reducer no-ops (UI additionally disables the selects for defense-in-depth).

  This means the rule is enforced once and can't be bypassed by a component.

- **Pricing is a pure, typed selector (`selectPriceBreakdown: (state: RootState) => PriceBreakdown`)**, not stored state. Total = Σ(hotel price + selected meal prices) for each day, recomputed from the current selections. This avoids any risk of stale/duplicated totals living in state.
- **Changing destination resets `days`**, since hotel/meal IDs are destination-scoped and would otherwise silently reference the wrong country's data.
- **Wizard step is stored in Redux** (not local component state) so step, config, and days can be persisted/restored together via localStorage.
- **Typed generic field updater** — `updateConfigField<K extends keyof BookingConfig>` keeps `ConfigForm` from being able to assign a mismatched value/field pair (e.g. a number into `citizenship`).

## Setup Instructions

```bash
pnpm install
pnpm run dev        # start dev server (Vite prints the local URL)
pnpm exec tsc --noEmit
pnpm run build      # tsc -b && vite build → dist/
pnpm run preview    # preview the production build locally
```

Requires Node.js 18+.

## Bonus Features Implemented

- ✅ **TypeScript** throughout (strict mode on) — see `tsconfig.app.json`
- ✅ Responsive layout (mobile-first form, horizontally scrollable tables on small screens)
- ✅ Save / Load booking configuration (persisted to `localStorage`)
- ✅ Print / Export as PDF (uses the browser's native print dialog with print-friendly styling — the wizard chrome hides via `print:hidden` and Summary panels drop their shadows)
- ✅ Form validation with inline error messages (Step 1) and a hotel-completeness check before proceeding to Summary (Step 2)

## Known Limitations & Future Improvements

- **No backend / persistence beyond localStorage** — save/load is per-browser only; a real product would persist bookings server-side per user.
- **Currency is fixed to `$`** — could be extended with a currency/locale field.
- **No animation/loading states** — since all data is local/static there's no network latency to mask, but a real API-backed version would want skeleton states while hotels/meals load per destination.
- **Trip length is capped at 30 days** in validation, an arbitrary but sane guard against pathological table sizes.
