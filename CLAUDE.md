@AGENTS.md

# Claude Code specific rules

The shared rules live in AGENTS.md (imported above). The rules below apply only to Claude Code.

## Working method

- Read the relevant files before editing anything. Never edit a file you have not read in this session.
- Use Plan Mode for large or cross-cutting work: changes touching `src/types.ts`, props owned by
  `App.tsx`, `server.ts` routes, or more than a couple of components. Present the plan and get
  approval before writing code.
- If the user asked only for analysis, explanation, or a review, do not modify any file.

## Ask before

- adding, removing, or upgrading a dependency;
- deleting or renaming a file;
- changing an API contract (`server.ts` routes, request/response shapes) or a shared type;
- adding, renaming, or removing an environment variable;
- any refactor larger than the task the user asked for.

## After editing

- Review your own diff before reporting (`git diff` if the repo is under git; this working copy
  currently is not, so re-read the changed regions instead).
- Run `npm run lint` (`tsc --noEmit`) and, when the build or server bundle is affected, `npm run build`.
- Report the exact commands and their real output. Never state that something works, builds, or
  typechecks unless you actually ran the command and saw it pass.

## Tooling notes

- Shell here is PowerShell on Windows: `npm run clean` uses `rm -rf` and will fail. Remove `dist/`
  with `Remove-Item -Recurse -Force dist` if needed.
- Use the Read/Edit/Write/Grep/Glob tools rather than shell equivalents.
