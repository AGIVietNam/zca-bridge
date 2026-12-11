# zca-bridge Agent Guide

Fork of `diendh/zca-bridge` (origin `AGIVietNam/zca-bridge`): a Fastify/TypeScript bridge between personal Zalo / Zalo OA
and Chatwoot. Default branch: `main`. `CLAUDE.md` imports this file.

## Project map

- `src/main.ts` boot and wiring; `src/zalo/` personal Zalo (zca-js); `src/zalo-oa/` Zalo OA; `src/chatwoot/` Chatwoot clients
- `src/handlers/` inbound/outbound/events; `src/worker/` durable job worker; `src/routing/` source ids
- `src/store/` PostgreSQL repos and `src/store/migrations/*.sql`; `src/config/` env loading
- `src/admin/` admin API and static console (`src/admin/public`); `src/alerting/`, `src/media/`, `src/crypto/`, `src/logging/`
- `test/` mirrors `src/`; CI in `.github/workflows/`; deploy in `docker-compose.cwz.yml` and `.github/remote-deploy.sh`

## Commands (exactly as CI, `.github/workflows/ci.yml`, Bun 1.4.5)

- Install: `bun install --frozen-lockfile`
- Build (type check): `bun run build` (`bunx tsc --noEmit -p tsconfig.json`; Bun runs TS directly, no `dist`)
- Test: `bun run test` (`vitest run`); repository tests need `TEST_DATABASE_URL`, otherwise they are skipped
- Dev: `bun run dev`; migrations also run at boot (`bun run migrate` runs them by hand)

## Standing rules

- Evidence is runtime output (command, log, response, screenshot). No success claim without it; always state what was NOT verified. See `.agents/skills/verify-before-done/SKILL.md`.
- Back up before any change and keep it reversible. Never print or commit secrets; report env key NAMES only. Never delete without a backup and a list.
- Do not start, stop or restart processes the user runs. "Investigate" means change nothing; "fix it" means repair now.
- Work autonomously inside the task: no low-stakes questions, no "next turn" promises, and sweep every place with the same pattern.
- Schema changes are new files in `src/store/migrations/`; the agent runs no write SQL (see `db-changes`).
- Every exposed port goes through env; ingress is untouched unless asked (see `deploy-and-env`).
- Validate input at system boundaries; do not silently swallow errors (`CONTRIBUTING.md`).
- Language: code, commits, PRs, branch names and this file are English. `docs/` is Vietnamese when it exists (it is git-ignored here). README stays Vietnamese by default with an English copy (`CONTRIBUTING.md`).

## Never do

- No `git commit`, `git push`, PR or merge until the user says so. No bare `git push --force`; no rewriting a merged branch.
- No agent attribution and no `Co-Authored-By` in commits, PR bodies or comments.
- No `docker volume prune`; no hand-written migration run against a database; no `.env` reads (use `.env.example`).

## Skills

Local skills live in `.agents/skills/<name>/SKILL.md`. Before the work a skill covers, open its SKILL.md and follow it:
- `commit-pr-standard`: commits, pushes, PR titles/bodies
- `verify-before-done`: what counts as proof that a change works
- `deploy-and-env`: CI/CD, compose files, env and ports
- `db-changes`: schema and migration changes

## Commits and PRs

Before any `git commit`, `git push` or `gh pr create`, load the `commit-pr-standard` skill (`.agents/skills/commit-pr-standard/`) and run
`python3 .agents/skills/commit-pr-standard/scripts/lint_git_msg.py --range origin/main..HEAD` (and `--title "<PR title>"` when opening a PR); the exit code must be 0.
Subject `type(scope): imperative`, at most 72 chars, English only, no agent attribution; do not commit until the user asks.
PR body sections: Summary / Changes / Verification / Not verified.

## Adaptations

- A (git) | `CONTRIBUTING.md` says "Use Conventional Commits: feat:, fix:..." with an optional scope; kept, the standard adds the 72-char subject and the linter | `CONTRIBUTING.md` "Pull Requests"
- A (language) | README default stays Vietnamese, as the project states; commits and PRs are English | `CONTRIBUTING.md` "Code Style"
- A (scopes) | scope list taken from this repo's history and `src/` modules | `git log --no-merges --format=%s`, `ls src`
- A (attribution lint) | the copied `lint_git_msg.py` only flags a `Co-authored-by:` trailer, `Generated with/by <agent>` and the robot emoji; the source also matched the file name `CLAUDE.md` and the word `hermes`, which blocked honest messages | tested on 8 messages
- C | applied: migrations are SQL files run by the bridge at boot | `src/store/migrate.ts`
- D | applied: `docker-compose.cwz.yml` binds `127.0.0.1:${HOST_PORT}`; the two example compose files are listed as to-fix | `docker-compose*.yml`
- F | applied, with the project's real build and test commands | `.github/workflows/ci.yml`
- G (UI) | skipped: the only UI is the small admin console in `src/admin/public`, with no UI convention to adapt | `ls src/admin/public`
- H (docs) | skipped as a skill: `docs/` does not exist in git (`/docs` is in `.gitignore`) | `.gitignore:5`
- I (make targets) | skipped: no Makefile; `bun` scripts are the runner | `package.json`
