# AI Prompts History - Design Phase

## Prompt
> Help me design the database schema using Prisma for SQLite and the REST API endpoints.
> We need 3 models:
> 1. User (id, name, email, role)
> 2. Ticket (id, title, description, priority, status, assignedTo, createdBy, createdAt, updatedAt)
> 3. Comment (id, ticketId, message, createdBy, createdAt)
> Ensure appropriate database cascades so deleting a ticket removes its comments.
> Also, outline the API endpoints needed.

## AI Response
* Provided a Prisma schema featuring `@relation` links. Used `onDelete: Cascade` for ticket comments and `onDelete: SetNull` for ticket assignees (so deleting an agent doesn't delete their assigned tickets).
* Suggested 6 key endpoints:
  - `GET /api/tickets` (supporting search and filter query params)
  - `GET /api/tickets/:id` (returning ticket + creator + assignee + comments)
  - `POST /api/tickets` (creating tickets)
  - `PUT /api/tickets/:id` (modifying ticket fields)
  - `PATCH /api/tickets/:id/status` (performing state transition and state machine checks)
  - `POST /api/tickets/:id/comments` (submitting comment replies)
* Suggested a `DELETE /api/tickets/:id` endpoint for completeness.
* Suggested `GET /api/users` to return seed users.

## Accepted
* Adopted the Prisma database design exactly as specified.
* Adopted relations and cascaded delete fields (`onDelete: Cascade` on comments).
* Implemented all suggested endpoints except for DELETE.

## Rejected
* Rejected the `DELETE /api/tickets/:id` endpoint since the instructions explicitly omit ticket deletion from the CRUD requirement, focusing strictly on Creation, Status Transitions, Assignee allocation, and Comments.
