# Product Catalog

**[Live demo →](https://anjalikunder97.github.io/product-catalog/)**

A self-directed Angular project built to deepen hands-on experience with state
management, component architecture, and testing at production-app depth —
not a tutorial project. It's a small e-commerce catalog (browse → filter/sort
→ product detail → cart → checkout) backed by a real public API
([fakestoreapi.com](https://fakestoreapi.com)).

## Why two state-management patterns in one app

This project deliberately uses **both** classic NgRx (Store, Effects, Entity)
and NgRx Signal Store side by side, rather than picking one:

- **Products** (`src/app/store/products/`) — fetched asynchronously from an
  API, shared across the catalog and product-detail views. Modeled with
  classic NgRx: actions → effects (async API calls) → a reducer built on
  `@ngrx/entity`'s `EntityAdapter` → selectors. This is the right fit for
  state with async loading/error handling and a normalized collection shape.
- **Cart** (`src/app/features/cart/cart.store.ts`) — simpler, purely
  synchronous, local to a single concern. Modeled with `@ngrx/signals`'
  Signal Store — less ceremony for state that doesn't need the full
  action/effect/reducer machinery.

Components read both via `toSignal()`, so the rest of the app — templates,
computed values — stays Signal-based regardless of which store a given
piece of state actually lives in underneath.

## Stack

- **Angular 19** — standalone components throughout, no NgModules
- **State**: `@ngrx/store`, `@ngrx/effects`, `@ngrx/entity`, `@ngrx/signals`
- **Forms**: Reactive Forms (checkout validation)
- **Testing**: Karma/Jasmine (unit), Playwright (E2E)
- **Component docs**: Storybook
- **Linting**: ESLint (`@angular-eslint`), Stylelint (SCSS)
- **CI**: GitLab CI (lint → test → build → e2e)

## Getting started

```bash
npm install
npm start          # http://localhost:4200
```

## Testing

```bash
npm test                # Karma/Jasmine unit tests
npx playwright install  # one-time browser download
npm run e2e              # Playwright E2E suite
```

The E2E suite runs against a dedicated `e2e` build configuration
(`angular.json`) that disables SSR/prerendering, served statically via the
`serve` package (`serve -s`, for SPA fallback routing) rather than `ng
serve`. That's intentional: this project has SSR enabled by default, and
Angular's TransferState mechanism bakes real API data into the page at
build time — the client would reuse that transferred data instead of
making a fresh request, silently bypassing Playwright's `page.route()`
mocks. The `e2e` configuration produces a plain client-rendered build
instead, so every request genuinely goes through the browser and is
reliably mocked. See `playwright.config.ts` for the exact `webServer` setup.

## Component documentation (Storybook)

```bash
npm run storybook          # http://localhost:6006
npm run build-storybook    # static build -> storybook-static/
```

## Linting

```bash
npm run lint            # ESLint
npm run stylelint       # Stylelint (SCSS)
npm run stylelint:fix   # auto-fix what's fixable
```

## Building

```bash
npm run build            # production build, SSR + prerendering enabled
npm run build -- --configuration e2e   # CSR-only build, used by the E2E suite
```

## What this project is not

This isn't a from-scratch, production-scale application — it's a focused
learning project, built to practice specific patterns (NgRx architecture,
Angular Signals, testing discipline, tooling setup) in enough depth to
actually reason about the trade-offs rather than just following a tutorial.

## A note on the `overrides` in package.json

`package.json` pins `file-entry-cache` to `11.1.5` via npm's `overrides`
field. This isn't arbitrary: `file-entry-cache@11.1.6` (needed transitively
by Stylelint) depends on `flat-cache@^6.1.24` — a version that was never
actually published to the npm registry (only up to `6.1.23` exists, per
`npm view flat-cache versions`). Without the override, a clean `npm ci`
fails with `ETARGET: No matching version found for flat-cache@6.1.24`,
even though a plain `npm install` on a machine with a populated local cache
can appear to work. `11.1.5` is the last version of `file-entry-cache` with
a dependency range that actually resolves. Safe to remove once upstream
publishes a fixed `file-entry-cache` release.
