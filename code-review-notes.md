# Code Review Notes - Static Analysis & Review

This document contains code review notes analyzing security, robustness, styling, and design patterns within the ticket management codebase.

---

## 1. Input Sanitization & Empty Values
* **Review Item**: Ticket and Comment creation handlers.
* **Findings**: In the initial draft, a ticket title with only spaces (`"    "`) would pass the standard `if (!title)` check, leading to corrupt blank records in the database.
* **Refactoring**: Added `.trim()` checks. The validator now asserts:
  ```javascript
  if (!title || typeof title !== 'string' || title.trim() === '') {
    errors.push('Title missing');
  }
  ```
  This is clean, robust, and correctly rejects whitespace-only tickets.

---

## 2. Global Exception Catching
* **Review Item**: Express routers error handling.
* **Findings**: If the Prisma client throws a database exception, the server could potentially crash or output raw database logs containing schema layouts to the end user.
* **Refactoring**:
  - Ensured every database operation in `backend/src/routes.js` is wrapped in standard `try/catch` blocks.
  - Added a global fallback middleware in `backend/src/app.js`:
    ```javascript
    app.use((err, req, res, next) => {
      console.error(err.stack);
      res.status(500).json({ error: 'Something went wrong on the server' });
    });
    ```
  - This hides implementation details from the client, returning safe generic messages.

---

## 3. Database Relations & Cascades
* **Review Item**: Prisma relations in `schema.prisma`.
* **Findings**:
  - Setting `comments` relation to cascade delete when a `Ticket` is deleted ensures comment orphans do not clutter storage.
  - Setting the `assignedTo` relation on `Ticket` to `onDelete: SetNull` ensures that deleting a User (Agent) from the database doesn't cause their assigned tickets to be deleted. The tickets simply revert to an unassigned state. This is proper database behavior.
