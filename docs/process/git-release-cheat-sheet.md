# Git Release Cheat Sheet

Git workflow lives in `docs/process/git-session-rules.md`. Safety lines live in `docs/process/agent-safety-standard.md`. `AGENTS.md` is the agent entry point.

- Edit source in `src/`, not `_site/` or `DEPLOY THIS FOLDER TO NETLIFY/`.
- Run `npm run verify:release` before a PR.
- A merge to `main` queues the next daily publish. Agents never publish production.

If Netlify fails before production is healthy, use `docs/runbooks/failed-netlify-deploy.md`.
If the deploy succeeds but live behavior is broken, use `docs/runbooks/release-incident.md`.
