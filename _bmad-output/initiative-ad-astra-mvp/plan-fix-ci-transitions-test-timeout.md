---
title: 'Fix CI timeout of the transitions JSON-equal test'
type: bugfix
ticket: ''
created: '2026-12-06'
status: built
baseline_revision: '45e04239c690ba710f39c32f848f8b81f8f46881'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** CI run 47611352460 on `main` failed in `pnpm test`: `packages/core/test/transitions.test.ts` › "a run from phase 1 to the conquest › stays JSON-equal after every step" took 5.7 s on the GitHub runner against vitest's 5 s default (2.6 s locally). Each of the >9000 steps serializes the whole run state including the ever-growing `commandLog`, so the cost grows quadratically.

**Approach:** Mirror the already-fixed twin in `packages/core/test/replay.test.ts`: compare the state without `commandLog` per step, keep the full-state check once at the end, and give the test a 30 s timeout. Implement on `main` and commit (user decision); leave the untracked retrospective file alone.

**Success signal:** the test runs clearly faster locally and the CI `check` job goes green again.

</frozen-after-approval>

## Implementation Notes

Oneshot: a single test file, a few lines, a pattern that already exists in `replay.test.ts:37-52`.

Changed: `packages/core/test/transitions.test.ts`: each step now serializes `{ ...r.state, commandLog: [] }`, the full state is still checked once at the end, and the test has a 30 s timeout. No surprises.

## Verification

**Commands:**
- `pnpm vitest run packages/core/test/transitions.test.ts --reporter=verbose` -- expected: all pass, the JSON-equal test well under its previous 2.6 s
- `pnpm typecheck && pnpm lint && pnpm format:check && pnpm test` -- expected: all green (mirrors the CI `check` job)

## Review Triage Log

Quick review (1 lens): no findings. The reviewer confirmed that `commandLog` only ever grows by appending (`sim/commands.ts:75`), so checking it once at the end covers it fully.

Implementation result: the JSON-equal test drops from 2563 ms to 515 ms locally. `pnpm typecheck`, `lint`, `format:check` and `test` all pass (223/223).
