# AI Prompts History - Testing Phase

## Prompt
> Write Vitest integration tests in `backend/tests/ticket.test.js` using `supertest` to test our API endpoints.
> We must prove that:
> 1. Transitioning from OPEN to IN_PROGRESS works.
> 2. Transitioning from RESOLVED to OPEN fails.
> Also test title/description validations, and testing the ticket search text queries.

## AI Response
* Provided a test file with `beforeAll` cleaning the tables and seeding two test users.
* Wrote 9 test cases covering:
  - Validation failure for missing title/desc.
  - Creation of a ticket starting in `OPEN` status.
  - Succeeded transition `OPEN` -> `IN_PROGRESS`.
  - Disallowed transition `IN_PROGRESS` -> `CLOSED`.
  - Succeeded transition `IN_PROGRESS` -> `RESOLVED`.
  - Disallowed transition `RESOLVED` -> `OPEN`.
  - Succeeded transition `RESOLVED` -> `CLOSED`.
  - Disallowed transition `CLOSED` -> `OPEN`.
  - Search filter verification.
* Configured the test command inside package.json using `vitest run --threads=false`.

## Accepted
* Adopted all 9 test cases covering the mandatory validations, state machine rules, and searching.
* The tests proved the correctness of the Express endpoints and SQLite state machine.

## Rejected
* The script option `--threads=false` in Vitest was rejected by the CLI as an unknown option. I modified the command in package.json to run just `vitest run` which resolved the CLI error.
