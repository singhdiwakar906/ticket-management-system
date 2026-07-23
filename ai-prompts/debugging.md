# AI Prompts History - Debugging Phase

## Prompt
> The backend test script `npm run test` is throwing an error: `CACError: Unknown option \`--threads\``. How do I resolve this in Vitest?

## AI Response
* Explained that newer versions of Vitest replaced `--threads=false` with other config options, or dropped it entirely from the main command parser.
* Suggested removing `--threads=false` from `package.json` scripts and using standard `vitest run` instead.

## Accepted
* Edited `backend/package.json` to change `"test": "vitest run --threads=false"` to `"test": "vitest run"`.
* Reran tests; they completed successfully, outputting "9 passed".

## Rejected
* None. The suggested change directly resolved the CLI crash.
