# Data Model

## Entities

### User
- id (UUID)
- name (String)
- email (String)
- role (String)

### Ticket
- id (UUID)
- title (String)
- description (Text)
- priority (String: Low, Medium, High)
- status (String: Open, In Progress, Resolved, Closed, Cancelled)
- assignedTo (UUID -> User)
- createdBy (UUID -> User)
- createdAt (Timestamp)
- updatedAt (Timestamp)

### Comment
- id (UUID)
- ticketId (UUID -> Ticket)
- message (Text)
- createdBy (UUID -> User)
- createdAt (Timestamp)
