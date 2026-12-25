# AGENTS.md

Before making changes, read [CONTRIBUTING.md](./CONTRIBUTING.md). All rules there apply to agents as well as human contributors.

Agent-specific notes:

- Run `npm run check` before finishing. `npm test` is a single run; use `npm run test:watch` only for interactive development.
- Persisted-state changes require a migration and a backup export/import check. See [Persistence and data safety](./CONTRIBUTING.md#persistence-and-data-safety).
- Do not upgrade TypeScript or closely coupled tooling in unrelated tasks.
- `functions/` is outside the root `type-check`, `lint`, and `lint:css` scope; validate it separately if changed.
- Do not remove existing legacy fallback or `TODO`/`FIXME` branches without a dedicated task.
- Keep changes scoped to the request; do not reformat or refactor unrelated code.
- Commit messages: Conventional Commits, subject up to 50 characters; put extra details in the commit body.
