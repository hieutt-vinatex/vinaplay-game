@./AGENTS.md

# Gemini CLI specific rules

The shared rules live in AGENTS.md (imported above). Only Gemini CLI specifics are listed here.

- Read the files you intend to change first; do not edit from assumption.
- For anything beyond a small, local edit, describe the plan and get confirmation before applying it.
- Confine writes to the files the task requires. Do not touch `node_modules/`, `dist/`,
  `package.json`, or `package-lock.json` unless the user explicitly asked for a dependency change.
- Do not run repository-wide formatting or auto-fix passes.
- Validate with `npm run lint` (`tsc --noEmit`); there is no test suite. Report the commands you ran
  and their actual output, including failures.
