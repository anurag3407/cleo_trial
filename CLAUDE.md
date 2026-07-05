# CLEO

Start every session by reading plan.md (execution plan + status board). Docs in docs/01–05 are background.
Rules: follow plan.md work items in order; no git commits unless asked; `pnpm typecheck` + `pnpm build` before ticking any checkbox; UI copy and vocabulary come verbatim from plan.md.
Commands: `pnpm dev` (all) · `pnpm --filter web dev` (site, :3000) · `pnpm --filter app dev` (dashboard, :3001) · `pnpm --filter api dev` (:4000) · `pnpm db:migrate` / `db:seed`.
