# Copilot instructions: C# to TypeScript rewrite

Goal: 100% of this app (the `Client/` Blazor app) in TypeScript, with nothing left running in C#. `Api/` and `Shared/` are out of scope.

The work is split into small pieces in `REWRITE_PLAN.md`. TypeScript code lives in `Client/ts/`.

## Rules

- Translate first, redesign later. Keep behavior, APIs, and algorithms the same. Don't mix in unrelated fixes.
- Rewrite only the assigned piece. Replace the old implementation with a thin wrapper that calls the new code, and delete the old implementation in the same pull request.
- Check off the piece in `REWRITE_PLAN.md` in the same pull request.
- Keep the existing end-to-end tests (`e2e/`) running against the new code. Never change, delete, skip, or weaken them without explicit permission from a person.
- Never update snapshots, raise baselines, or add labels that bypass checks to make a rewrite pass.
- If main changes old code that this pull request replaces, carry that change into the new code. Don't restore deleted old code or drop incoming behavior to resolve a conflict.
- Run the focused checks for the piece and leave full test suites to CI. Report any checks you didn't run. Never approve or merge.

## Focused checks

From `Client/ts/`: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. Run the e2e tests that `REWRITE_PLAN.md` lists for the piece; CI runs the full suite.
