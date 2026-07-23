# PR Description - Support Ticket Management System

## Pull Request: Feature/Support-Ticket-System

### Description
This PR implements a full-stack **Support Ticket Management System** featuring a validated State Machine for ticket status updates, SQLite database persistence via Prisma, and a glassmorphic React frontend.

### Key Changes
1. **Database Schema**: Created SQLite structure for `User`, `Ticket`, and `Comment` with relation mappings.
2. **State Machine Validation**: Implemented transition verification in `backend/src/stateMachine.js`. Validates allowed routes:
   - `OPEN` -> `IN_PROGRESS` or `CANCELLED`
   - `IN_PROGRESS` -> `RESOLVED` or `CANCELLED`
   - `RESOLVED` -> `CLOSED`
   Rejecting invalid moves (e.g. `RESOLVED` -> `OPEN`) returns a `400 Bad Request` code with `Invalid state transition` error message.
3. **REST Endpoints**: Programmed Express APIs for retrieving users, filtering and searching tickets, creating/updating tickets, and appending discussion comments.
4. **Integration Tests**: Added Vitest specs checking validations, ticket querying, and state transitions.
5. **Glassmorphic React Client**: Designed an interactive frontend with an active user dropdown switcher, status filter lists, and error warning boxes.

### Verification Checklist
* [x] Database migrations created and seeded.
* [x] Backend routes validate title, description, and status correctly.
* [x] Integration tests pass:
  * `OPEN` -> `IN_PROGRESS` succeeds.
  * `RESOLVED` -> `OPEN` fails.
* [x] Frontend runs and compiles correctly.
* [x] Verified transition error triggers show: `Cannot change ticket from [Old] to [New]`.
* [x] Checked responsive rendering across mobile and desktop.
