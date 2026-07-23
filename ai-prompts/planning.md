# AI Prompts History - Planning Phase

## Prompt
> I need to build a small Support Ticket Management System to showcase full-stack development skills with AI. The frontend should be React and backend Express + SQLite. We need 3 tables: User, Ticket, and Comment. The core feature is a strict status state machine:
> - OPEN can transition to IN_PROGRESS or CANCELLED
> - IN_PROGRESS can transition to RESOLVED or CANCELLED
> - RESOLVED can transition to CLOSED
> - CLOSED and CANCELLED cannot transition anywhere.
> Reject any invalid transition with a 400 Bad Request `{ error: "Invalid state transition" }` on backend.
> Frontend must show `Cannot change ticket from [OldStatus] to [NewStatus]`.
> Database seeding is required. Suggest an implementation plan.

## AI Response
* Suggested a dual folder structure `frontend/` (Vite + React + CSS Modules) and `backend/` (Node + Express + Prisma ORM + SQLite).
* Advised using HashRouter or BrowserRouter for frontend routing.
* Outlined the status transition table in JavaScript and proposed using Vitest for integration testing.
* Advised using an "Identity Switcher" dropdown in the UI header to simulate acting as different seeded users without full auth implementation.

## Accepted
* Adopted the dual-folder workspace layout (`frontend/` and `backend/`).
* Adopted the Prisma ORM integration with SQLite as it easily generates types and runs migrations.
* Approved the "Identity Switcher" UX pattern in the frontend header to easily simulate ADMIN, AGENT, and CUSTOMER roles.
* Approved using Vitest for integration testing as it is faster than Jest in modern setups.

## Rejected
* Rejected using React CSS Modules; decided to write a single, comprehensive `index.css` vanilla stylesheet with rich variables, gradients, and custom components to create a stunning, cohesive glassmorphic look.
