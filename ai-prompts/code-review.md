# AI Prompts History - Code Review Phase

## Prompt
> Perform a code review on our implemented routes and state machine. Are there any edge cases we should address? How do we handle database errors gracefully?

## AI Response
* Suggested wrapping all Prisma transactions inside try/catch blocks to prevent server crashes on database latency or connectivity loss.
* Recommended adding a fallback Express error-handling middleware (`app.use((err, req, res, next) => ...)`) to return standard JSON 500 error responses rather than leaking stack traces.
* Recommended implementing strict trim validations on title and description to prevent users from submitting pure whitespace as valid values.

## Accepted
* Implemented try/catch blocks across all router endpoints.
* Implemented the fallback error handler middleware in `backend/src/app.js`.
* Added trim checks on strings: `title.trim() === ''` and `description.trim() === ''` are correctly rejected.

## Rejected
* None. These recommendations directly align with production code guidelines.
