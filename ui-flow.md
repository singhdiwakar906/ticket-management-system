# UI Flow

## 1. Dashboard / Ticket List View
- Displays a table/list of all tickets.
- Search bar for keyword search.
- Filter dropdown for filtering by status.
- Button to "Create New Ticket".
- Clicking on a ticket navigates to the Ticket Details View.

## 2. Create Ticket View
- Form with fields: Title, Description, Priority.
- Submit button to create.
- On success, redirects to Dashboard or Ticket Details.
- On error, displays validation messages.

## 3. Ticket Details View
- Displays ticket information (Title, Description, Status, Priority, Assignee).
- Editable fields to update priority and assign to another user.
- Status progression buttons (dependent on valid state transitions).
- Error messages displayed if status transition is invalid.

## 4. Comments Section (within Ticket Details)
- List of existing comments.
- Text area to add a new comment.
- Submit button to add comment.
