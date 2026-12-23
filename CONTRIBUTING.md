# Contributing to DoHabit

These conventions apply to everyone working on the project, including AI agents.

## Getting started

Use Node.js 24 and npm. Installation and local development commands are in the [README](./README.md).

Keep changes focused and minimal. Do not add dependencies or tools unless the task requires them.

## Architecture

The source follows a [Feature-Sliced Design](https://fsd.how/) layout with layers ordered top to bottom:

`app → pages → widgets → features → entities → shared`

- `src/app` — application shell, providers, router, and global styles.
- `src/pages` — route-level pages and page-specific composition.
- `src/widgets` — composite UI blocks shared across pages.
- `src/features` — user actions and use cases.
- `src/entities` — domain models, stores, domain helpers, and entity UI.
- `src/shared` — reusable UI, utilities, constants, and other domain-agnostic code.

Imports must only point downward through the layers. Use the path aliases from `tsconfig.app.json` and `vite.config.ts` (`@app`, `@pages`, `@widgets`, `@features`, `@entities`, `@shared`) instead of long relative paths across slices.

Each slice exposes its public API through its `index.ts`. Do not import another slice's internal files directly. Existing deep imports are legacy; do not introduce new ones. Nested feature areas such as `src/features/data-management` expose each sub-feature through its own `index.ts`.

Routes and navigation are described in [docs/navigation.md](./docs/navigation.md).

## State and domain logic

Stores live in `src/entities/<entity>/model/store.ts` and use Zustand with `persist`. Entity state changes follow the existing reducer pattern:

- Declare actions as a discriminated union in `model/types.ts`.
- Handle each action in a pure function under `model/handlers/`.
- Wire actions in `model/reducer.ts` with an exhaustive `switch` and a `never` check.
- Never mutate state or nested objects/arrays in place; return updated copies.
- Keep domain logic in entity `lib/` helpers, orchestration in feature models/hooks, and components focused on rendering and interaction.

Add actions and helpers to the slice's public `index.ts` only when they are part of its public API.

## Persistence and data safety

User data is critical and mostly stored offline. Treat persisted formats as a public contract.

- Add new persisted keys to `STORAGE_KEYS` in `src/shared/const/storage.ts`; do not hardcode new keys outside it. Legacy fallback keys in existing migrations are exceptions.
- Main data is persisted in IndexedDB through `idb-keyval` and Zustand `persist`; settings use a localStorage-backed persist storage. Keep the existing hydration flags (`_hasHydrated`) up to date and wait for hydration before exporting or acting on persisted data.
- When changing a persisted state shape, bump the store `version` and add a migration in `model/migrations.ts`. Never silently discard or break existing user data.
- Backup export/import lives in `src/features/data-management`. The backup format is defined in `backup-format` and is independent of `STORAGE_KEYS` and Zustand persist internals. Update `backup-format`, `exportAppData.ts`, and `importAppData.tsx` together; bump `BACKUP_VERSION` when the backup schema changes.
- Every backup is encrypted (user password or built-in key). Backups include user, habits, notes, and achievements; settings are excluded.
- Add tests for migrations and pure data transformations where practical.

## TypeScript and code style

- Use strict TypeScript. `verbatimModuleSyntax` and `erasableSyntaxOnly` are enabled: use `import type` for types and avoid enums, parameter properties, namespaces, and other non-erasable syntax. Prefer string literal unions and discriminated unions.
- Avoid `any` in new code. Use `unknown` and narrow legacy or external data.
- Write comments in English and keep them short and impersonal. Use JSDoc for exported functions and domain helpers. Explain why, not what.
- Check `src/shared/lib` and existing dependencies before writing a utility or adding a package.
- Match the surrounding code style: tabs, single quotes, semicolons, PascalCase for React components, and camelCase for modules and hooks.

## Internationalization

All user-facing text must go through `react-i18next` (`t(...)`). Do not hardcode visible strings in components; ESLint warns on literal strings in application code.

`src/shared/lib/i18n/locales/en.json` defines the translation schema used for TypeScript types. When adding a key to `en.json`, add it to every locale loaded in `src/shared/lib/i18n/config.ts`. Keep translations natural in each language; do not leave English text as a placeholder.

## UI and styles

- Use CSS Modules (`*.module.css`) for component styles. Global styles belong only in `src/app/styles`.
- Reuse shared components from `@shared/ui` (for example, `Dialog`, `Drawer`, `Button`, `Switch`) instead of creating custom equivalents.
- Components in `@shared/ui` and entity UI are used across pages. Search for all usages before changing shared component behavior or props.
- Styling is checked by Stylelint with standard rules and recess property order. Match that order in new CSS.
- Use palette CSS variables (`--base-color`, `--darkened-color`, `--softened-color`) and the `getPaletteStyle`/`PaletteStyle` helpers from `@shared/lib/theme` instead of hardcoding colors.
- Prefer `rem` for font sizes.

## Testing

Tests use Vitest and live next to the code as `*.test.ts` files. Import `describe`, `expect`, and `test` explicitly from `vitest`.

Focus tests on pure logic: `src/shared/lib` utilities, entity domain helpers, migrations, and data transformations. Avoid asserting implementation details; test behavior.

- `npm test` runs all tests once.
- `npm run test:watch` starts watch mode for local development.
- `npm run coverage` generates coverage.

Coverage is currently collected only for `src/shared/**/*.ts` (see `vite.config.ts`). The test config has no DOM environment or setup file, so component tests that require a DOM will not run without additional configuration; do not assume Testing Library works out of the box.

## Checks before a PR

Run the full check suite before opening a pull request:

```bash
npm run check
```

This runs `type-check` (`tsc -b`), ESLint on `src`, Stylelint on `src/**/*.css`, and tests in one non-interactive pass. Run `npm run build` when changing build configuration, PWA behavior, or anything that may affect the production bundle; `build` runs `check` before `vite build`.

ESLint currently allows some warnings without failing the command. Do not add new warnings even if `npm run lint` exits successfully.

## Tooling constraints

- TypeScript is pinned to 6.x. Do not upgrade TypeScript, `typescript-eslint`, or closely coupled TypeScript plugins as part of unrelated work. TypeScript 7 requires a separate migration.
- `functions/` has its own `tsconfig.json` and is excluded from the root application `type-check`, ESLint, and Stylelint commands. Validate it separately when changing files there.
- Existing legacy fallbacks and `TODO`/`FIXME` branches support old data or platform quirks. Do not remove them without a dedicated task.

## Commits and pull requests

Use Conventional Commits, matching the existing history: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, and similar prefixes.

Keep commits and pull requests short and focused. Do not include unrelated refactoring, formatting, or dependency updates. Include tests and documentation updates when behavior or contributor workflows change.
