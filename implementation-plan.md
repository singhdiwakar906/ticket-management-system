# Implementation Plan - Support Ticket Management System

This document captures the plan defined prior to implementation, detailing folders, setup procedures, and step-by-step verification milestones.

## 1. Project Directory Structure
```
ticket-management-system/
├── backend/
│   ├── src/
│   │   ├── app.js
│   │   ├── stateMachine.js
│   │   └── routes.js
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── package.json
│   └── tests/
│       └── ticket.test.js
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── ai-prompts/
│   ├── planning.md
│   ├── design.md
│   ├── implementation.md
│   ├── testing.md
│   ├── debugging.md
│   ├── documentation.md
│   └── code-review.md
```

## 2. Implementation Milestones

### Phase 1: Database Setup
1. Create `backend/package.json` and install Express, Prisma, Vitest, and Supertest.
2. Initialize Prisma SQLite schema mapping `User`, `Ticket`, and `Comment`.
3. Create `backend/prisma/seed.js` to clear tables and insert seed data:
   * Users: Alice (Admin), Bob (Agent), Charlie (Customer), Dave (Agent).
   * Tickets: Create starter issues.
   * Comments: Add starter feedback comment threads.
4. Execute migration/push commands (`npx prisma db push`) to generate the local SQLite database.

### Phase 2: State Machine & API Routes
1. Write the state machine validator `isValidTransition(from, to)` to enforce allowed status changes.
2. Configure Express routes inside `routes.js`:
   * `GET /api/users` (switcher support)
   * `GET /api/tickets` (search/filter support)
   * `GET /api/tickets/:id` (single detail fetch)
   * `POST /api/tickets` (validations)
   * `PUT /api/tickets/:id` (updating metadata)
   * `PATCH /api/tickets/:id/status` (applies the state machine transition check)
   * `POST /api/tickets/:id/comments` (adds comments)
3. Set up CORS and JSON body-parsers in `app.js`.

### Phase 3: Integration Testing
1. Write testing suites in `backend/tests/ticket.test.js` using Vitest and Supertest.
2. Verify all transition paths:
   * Open -> In Progress (Succeeds)
   * Resolved -> Open (Fails with 400 Bad Request)
3. Run and verify test suites using `npm run test`.

### Phase 4: Frontend Development
1. Create `frontend/package.json` with React, React Router, Axios, and Vite.
2. Write `frontend/vite.config.js` to configure Proxy servers forwarding `/api` calls to port 3001.
3. Write `frontend/src/index.css` applying custom glassmorphism styles, hover micro-animations, and clean fonts.
4. Write `frontend/src/App.jsx` implementing:
   * Active user dropdown (identity simulation).
   * Search/filters sidebar.
   * Modals for creating new tickets.
   * Ticket details page featuring status updates, inline editing, and comments postings.
   * State transition error catching and printing custom alerts: `Cannot change ticket from [OldStatus] to [NewStatus]`.
