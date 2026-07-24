# Acceptance Criteria

## Core
- [ ] A user can create a ticket via the UI.
- [ ] A user can view all tickets from the database.
- [ ] A user can open a ticket detail view.
- [ ] A user can update ticket fields and reassign.
- [ ] A user can add comments.
- [ ] Status changes only through valid transitions; invalid ones are rejected.
- [ ] Keyword search and status filter work.
- [ ] Data remains available after restart.

## Validation
- [ ] Backend validation prevents invalid records.

## Error Handling
- [ ] Invalid transitions must be rejected by the backend and handled clearly in the frontend.
- [ ] Show meaningful error states in the UI.

## Testing
- [ ] State-machine integration tests pass.
- [ ] (Stretch) Unit tests and edge-case/failure tests.

## Documentation
- [ ] README setup instructions.
- [ ] No secrets committed to the repo.
