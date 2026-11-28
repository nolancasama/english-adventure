# Agent Instructions

Keep changes scoped to the requested work. Inspect relevant implementation and design documents before editing; preserve unrelated behavior. Do not commit or push unless explicitly instructed.

## Testing

Read `C:/Users/nolan/.claude/testing/TESTING_WORKFLOW.md` before writing or running browser tests. The accepted kit is copied unchanged into `tests/support/` and needs no machine-local workflow files at runtime.

Preview port: **4173**, or **4273** in a git worktree (`.git` is a file); `PREVIEW_PORT` overrides it. Both Playwright configs share this port. Global setup compares served HTML with the current `dist/index.html`, failing with `WRONG_SERVER` on a mismatch, then logs the WebGL renderer. `BASE_URL` selects an external server and skips the local build identity comparison.

All browser runs use the npm scripts below, acquiring the machine-wide lock before building. Never bypass the lock, overlap another browser run, or stop another agent's run. Hardware Chromium is the default (`channel: "chromium"`); report the logged `[WebGL UNMASKED_RENDERER]`, worker count, duration and result. SwiftShader is only for compatibility or machines without a usable GPU. Leave no preview servers or browsers running.

The functional project remains **mobile-320**: 320 x 640, device scale factor 1, `isMobile: true`, `hasTouch: true`, with the existing Desktop Chrome device options. It is the functional tier despite its retained project name. Visual tests start with the same mobile options and capture additional 390 x 844 and 768 x 1024 viewports. Visual traces, automatic screenshots and videos remain off.

| Tier / check | Command | Scope |
| --- | --- | --- |
| 1 Functional | `npm run e2e` | `tests/e2e/`, project `mobile-320` |
| 2 Visual | `npm run e2e:visual` | `tests/visual/`, via `playwright.shots.config.ts` |
| Visual alias | `npm run e2e:shots` | Lock-wrapped alias of `e2e:visual` |
| 3 Performance | `npm run e2e:perf` | `tests/perf/` (currently empty) |
| 4 Full regression | `npm run e2e:full` | Functional, visual, perf and `tests/soak/` (soak currently empty) |
| Compatibility | `npm run e2e:compat` | Functional with `CB_SWIFTSHADER=1` |
| Reusable kit | `npm run test:kit` | Node self-tests for lock and server identity |
| Types | `npm run typecheck` | App TypeScript checks |
| Unit | `npm test` | Existing Vitest unit tests |

For targeted functional runs: `npm run e2e -- tests/e2e/playthrough.spec.ts`. The current functional tier has one complete-world test, so there is no short functional smoke spec. Empty visual/perf/soak tiers are permitted by the scripts. Run visual tests for rendering, layout, art or UI appearance changes; perf for changes to frame cost; full regression for releases, major cross-system work or explicit requests.

### Test map

| Spec | Coverage | Source areas |
| --- | --- | --- |
| `tests/e2e/playthrough.spec.ts` | All ten lessons including generated Review/Boss; wrong-answer recovery; rewards, unlocks, chest, pets, reload persistence, parent gate/stats/reset, mobile overflow, console errors | `src/App.tsx`, `src/engine/activities.tsx`, `src/content/`, `src/state/`, `src/audio/`, shared UI/styles |
| `tests/visual/shots.spec.ts` | Screen evidence for lessons/title cards, celebration, home, pets and parent; responsive review sets and picture containment guard | `src/App.tsx`, `src/engine/activities.tsx`, shared UI/styles, `src/art/`, `src/content/` |
| `tests/support/kit.selftest.mjs` | Lock serialization, stale recovery, wait timeout, nesting, unavailable lock directory and server identity | `tests/support/test-lock.mjs`, `tests/support/server-identity.ts` |

The shots spec belongs to the visual evidence tier; its containment assertions guard captured images. Functional tests that also save evidence remain functional. Triangle and draw-call checks, if added, stay functional; FPS/budget-only specs belong in `tests/perf/`.

Run all of Tier 1 for shared/core changes: app controller and activity flow, input, save/progress/rewards, speech/audio, lesson/content generation or loading, shared UI shell, renderer setup, build configuration or browser test setup. For localized changes, start with mapped specs and direct consumers. The testing-workflow migration's acceptance run is controller-owned; do not run that full tier as part of the delegated migration.

One worker is the default. **PW_WORKERS=2 is not eligible here:** no qualifying benchmark has been recorded. Never use more than two workers. Desktop FPS is a desktop benchmark, never a Chromebook estimate; Chromebook performance is not measured.

Run records are written to `.tmp/test-runs.jsonl`. The kit lock's read-only semantic state is its `holder` JSON record and `tickets/*.json` queue under `AGENT_TEST_LOCK_DIR` (default: `<LOCALAPPDATA or homedir>/agent-test-lock`); modification times are heartbeats. No custom state machine or acceptance checks were added. Existing gameplay harness state remains `window.__mea` with `?e2e=1` (current lesson, question type, answer ids and tile order).

Wait on semantic state rather than fixed readiness sleeps when editing tests; retain timed-mechanic waits with a comment. Never update snapshots or replace evidence to make a test pass. Stop testing after required checks pass.
