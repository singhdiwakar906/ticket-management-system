# Test Strategy - Integration & Machine Validation

This document outlines the testing methodologies, configurations, and verification vectors for the Support Ticket Management System.

## 1. Objectives
The critical requirement of this project is the **State Machine transition verification**. Since we must ensure invalid transitions (e.g. `RESOLVED` -> `OPEN`) fail while valid transitions (e.g. `OPEN` -> `IN_PROGRESS`) succeed, integration tests are the primary safeguard.

## 2. Test Stack
* **Vitest**: A modern, high-speed test runner that natively parses ES modules.
* **Supertest**: Facilitates HTTP request assertions against the Express app instance without spawning active network listeners.
* **SQLite Prisma Engine**: Performs clean transactional queries against the SQLite file database.

## 3. Scope of Tests
Located at `backend/tests/ticket.test.js`, our test suite validates:

### A. Data Validations
* Rejects empty titles and descriptions.
* Rejects priority values other than `LOW`, `MEDIUM`, or `HIGH`.

### B. State Machine Validations
* Verify initial ticket status is set to `OPEN`.
* Verify `OPEN` -> `IN_PROGRESS` transition succeeds.
* Verify `IN_PROGRESS` -> `RESOLVED` transition succeeds.
* Verify `RESOLVED` -> `CLOSED` transition succeeds.
* Verify `IN_PROGRESS` -> `CLOSED` transition fails (invalid transition).
* Verify `RESOLVED` -> `OPEN` transition fails (invalid transition).
* Verify `CLOSED` -> `OPEN` transition fails (invalid transition).

### C. Search & Filter Validations
* Query `GET /api/tickets?search=login` returns only tickets containing that text in title/description.

## 4. Execution Command
To execute the integration tests, run the following:
```bash
cd backend
npm run test
```

Expected output looks like:
```
✓ tests/ticket.test.js (9)
  ✓ Ticket API and State Machine Integration Tests (9)
    ✓ should validate missing title and description when creating ticket
    ✓ should successfully create a ticket with default OPEN status
    ...
Test Files  1 passed (1)
     Tests  9 passed (9)
```
