<!-- intent-skills:start -->
## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:
- Run `bunx --no-install --package @tanstack/intent intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `bunx --no-install --package @tanstack/intent intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->

## Before pushing to main

Every push to `main` runs the Practice CI/CD workflow, and only a green run deploys to practice.studytomy.com. Most red runs so far came from code that changed what the browser tests expect without updating them.

- Run `bun run check` (curriculum, unit tests, types, lint and formatting).
- When a change touches a page, a game or the navigation, run the browser specs that cover it, for example `bunx playwright test tests/e2e/games.pw.ts`, and update tests in the same commit as the code they cover. `bun run test:e2e:built` runs the whole suite against the built site, as CI does.
- Push with `git pull --rebase` first. A newer push makes CI cancel the older run, so a run shown as cancelled is not a failure.
