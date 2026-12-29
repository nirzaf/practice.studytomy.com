# Studytomy Grade 5 Edexcel Mathematics

Interactive Grade 5 mathematics curriculum platform covering 8 strands, 16 units, 48 animated HyperFrames SVG lessons, 147 deterministic objective generators, 21 structured assessments, 21 portable SVG manipulatives, and isolated WebM video export.

## Coverage Honesty

- `officialCoverage` is set to `'unverified'` and `coverageProof` to `null` until an authorised Pearson Edexcel Year 5 inventory is attached and mapped.
- Default learner locale is `en-GB` with `QAR` (Qatari riyal) currency.

## Requirements

- Bun (`>= 1.5`) is the package manager, script runner and unit test runner, and runs the typecheck, lint and format tools.
- Node.js (`>= 22.18.0`) must also be installed. `@cloudflare/vite-plugin` and the `cf` CLI load `cloudflare.config.ts` with Node module hooks and refuse to run on Bun, so do not add `--bun` to the `dev`, `build`, `deploy` or `cf-typegen` scripts. Playwright also runs on Node.

## Development

```sh
bun install
bun run curriculum:generate
bun run dev
```

Prepared narration defaults to OpenAI `gpt-audio-1.5` through Chat Completions, using the `marin` voice and British English teacher delivery. Currency shorthand such as `QAR 31.50` is expanded deterministically into spoken numbers and units; every WAV is independently transcribed with `gpt-transcribe` and checked against its authored cue before it can enter the cache. Mismatched narration is rejected. If a Kokoro-compatible endpoint is configured with `KOKORO_TTS_URL`, the server tries `bf_emma` and independently verifies that fallback too. OpenAI credentials and any Kokoro key stay server-side. See the [OpenAI audio Chat Completions guide](https://developers.openai.com/api/docs/guides/audio-chat-completions) and [Chat Completions create reference](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create).

Cues use SHA-256 keys in Cloudflare KV (`TTS_AUDIO_CACHE`). Keep `OPENAI_API_KEY`, `TTS_PREWARM_KEY`, and optional `KOKORO_API_KEY` as Cloudflare Worker secrets. Public requests never trigger paid generation on a cache miss. Narration stays paused with subtitles visible when no verified audio is available; browser speech is used only when the learner explicitly selects Browser Voice.

To prepare and independently verify the complete curriculum, start the app and run:

```sh
TTS_ENDPOINT_URL="https://<worker-host>/api/tts" \
OPENAI_AUDIO_MODEL="gpt-audio-1.5" \
TTS_PREWARM_KEY="<operator-secret>" \
bun run tts:prewarm --execute --max-cues 887 --concurrency 3
```

## Build and Verify

```sh
bun run curriculum:generate
bun run curriculum:check
bun test
bun run typecheck
bun run lint
bun run format:check
bun run build
bun run test:e2e
```

## Hostinger production

The public site runs on Hostinger VPS 2304714 in a separate Bun container.
Cloudflare proxies the A record for practice.studytomy.com to 187.53.140.112.
The shared Caddy configuration includes the block in `practice.Caddyfile`.
Keep the origin key on the server. The Cloudflare origin certificate expires
on 25 December 2041.

GitHub Actions runs [Practice CI/CD](.github/workflows/deploy.yml) on pull
requests and pushes to main. After checks and narration deployment pass on
main, the deploy job publishes the built site and checks the exact commit at
[the production health endpoint](https://practice.studytomy.com/healthz).
Use **Run workflow** on main to republish the current site manually.

The main-only GitHub environment `hostinger` stores `VPS_DEPLOY_KEY` and
`VPS_KNOWN_HOSTS`. The corresponding authorized key uses
`restrict,command="/usr/bin/python3 -I /opt/studytomy-practice/receive.py"`.
The receiver accepts a checksummed archive of `dist` and `hostinger.mjs`
and recreates only the Practice container. Failed origin checks automatically
restore the previous release. For a manual rollback, revert the change on
main and let CI publish the revert.

The VPS keeps releases under `/opt/studytomy-practice/releases` and mounts
`current` read-only. The receiver, Compose file and Caddy configuration are
administrator-managed. Review and install changes to these files separately.
The automated release never replaces them.

## Practice records

Guests can practise locally. **My progress → Sign in with Studytomy LMS**
returns the learner to Practice. **Enable online saving** requires a valid
LMS login and permission to include existing progress on this browser.
The browser calls `https://lms.studytomy.com/api/practice/records` with
credentials. Install `records/lms.caddy` inside the existing LMS site block.
Only the access cookie is forwarded to the records service, which checks
the portal's internal `/api/v1/auth/me` on every request. The Practice site
does not receive either LMS token. An expired login requires signing in again.

PostgreSQL stores the current projection of lessons, attempts, objectives,
sessions, assessments, preferences, library activity, checks, continuation
and mastery. Row policies isolate accounts. Writes replace only this browser's
records. DuckDB computes the account summary in memory using the most
recent row for each kind and ID across browsers. Typed answers, drafts and
question text stay local. Use separate browser profiles for shared devices.

Keep JSON exports for recovery. The online summary does not restore local
sessions. **Pause on this browser** preserves the online copy. **Delete all
online Practice records** removes the account's records across devices and
requires re-enabling saving. Local records remain in the browser.

The isolated Compose project lives at `/opt/studytomy-practice/records`.
Database files use the `practice-records_data` volume. PostgreSQL has no
published port. The API uses a restricted writer credential. The
administrator credential is mounted only in PostgreSQL. Keep both files
outside the source tree under the server's root-only `credentials` directory.
The SQL bootstrap runs on first creation. Apply future migrations separately
to the existing database. Never remove the volume to apply a migration.

CI tests the records service on a disposable database. Deploy service changes
separately as an administrator by copying the reviewed `records/` files and
running the following in the server's records directory.

```sh
docker compose up -d --build --wait
docker compose exec -T api python -m unittest test_records
```

## Cloudflare narration and CI

The `deploy.yml` GitHub Actions workflow runs on pull requests to
`main` and on pushes to `main`. It runs the project checks and browser suite,
verifies the VPS build and deploys the narration Worker on `main`.
Manual runs publish the VPS site only after verification.
Keep the Worker available at `ai-studio-applet.quadrate-lk.workers.dev`
for the VPS relay at `/api/tts`. Do not attach the public hostname to the Worker.
Pull requests do not receive Cloudflare credentials.

The workflow reads these GitHub Actions repository secrets:

- `CLOUDFLARE_API_TOKEN` — a least-privilege token with the Cloudflare Worker
  deployment permissions required by this account.
- `CLOUDFLARE_ACCOUNT_ID` — the account containing the `ai-studio-applet`
  Worker.

The workflow uses the project's `cf` CLI and committed `cloudflare.config.ts`.
Keep the credential values in GitHub Secrets; never put them in the repository.

## Main Routes

- `/learn` — [Years 4 and 5 learning library](docs/learning-navigation.md)
- `/` — 8-strand / 16-unit dashboard, search, and mastery overview
- `/unit/$unitId` — Unit overview and 3-lesson progression (`U01`–`U16`)
- `/lesson/$lessonId` — Interactive 9-scene Lesson Studio (`L01`–`L48`, preserving `L35` Angles), gates, fullscreen modal, and isolated WebM export
- `/practice/$lessonId` — Deterministic Practice Lab (`guided`, `independent`, `mastery`) with interactive SVG manipulatives
- `/assessment/$unitId` — Unit assessments (`U01`–`U16`), `diagnostic`, `term-1`, `term-2`, `term-3`, and `year`
- `/progress` — 147-objective mastery dashboard, JSON export/import, and local reset
- `/lessons/$slug` — 301-equivalent replace redirects for legacy topic URLs

## iPrimary content schema (foundation)

Browse the Years 4–5 catalogue at `/learn`. The Year 5 Maths subject links to all 48 existing lessons and their Practice Labs, grouped by unit. The existing Grade 5 Maths pages retain their original URLs. The catalogue includes [four original Maths and Science sample lessons](docs/sample-lessons.md). The samples are not official Pearson materials; their exact mappings remain `needs_review`. English, Computing, Global Citizenship and other subjects can be added as data when approved.

- Add a `kind: year` JSON document and a `kind: subject` document that references it with `yearId`. Start from the existing files in `content/iprimary`. Files are discovered automatically. Subjects contain ordered units; units contain ordered lessons.
- A lesson has a globally unique stable `id`, `contentVersion`, `assessmentVersion`, child-friendly objectives and ordered blocks. Keep IDs unchanged through edits. Bump `contentVersion` for learner-visible edits, and bump `assessmentVersion` only when required mastery checks change materially. The device-local progress adapter uses that distinction to preserve earned checks across wording edits and reset positions when media changes.
- Include one or more blocks of each kind: `video` (or `game`, with a `gameId` from `lib/games/ids.ts`), `text`, `callout`, `worked_example`, `vocabulary`, and `practice`. Every lesson has a narration transcript with timed sections pointing at readable block IDs, optional same-origin recorded audio, and `requiredChecks` referencing question IDs. The schema validates multiple choice, true/false, text input, matching and ordering. See `lib/iprimary/schema.ts` and the complete fixture in `lib/iprimary/schema.test.ts`.
- Leave `mapping: "needs_review"` while the Pearson year mapping is unverified. To mark it verified, provide an independently checked `curriculumRef` with the objective code, edition and exact source locator. Author original content in British English; cite rather than reproduce Pearson material or branding.
- For missing video, set the video source to `kind: placeholder` with a clear label. Still supply the intended caption track and matching timed transcript. To replace it, copy the finished video under `public/learning/` and change the source to `kind: recorded` with its `/learning/…` path. Update captions and transcript together if timing changes. Put optional narration audio and posters in the same directory. The validator rejects external media and missing declared files.
- Run `bun run learning:check` for file and field diagnostics. The new check also runs through `bun run curriculum:check`, the existing build preflight and CI.
