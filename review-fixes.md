# Review Fixes - Implementation Adjustments

This document outlines the code fixes and structural adjustments implemented to address findings from the code review phase.

## 1. Added Input Trimming Validation
* **Problem**: Whitespace-only strings were bypass-validated.
* **Fix**: Added `.trim()` assertions on `title` and `description` in both POST and PUT endpoints.
* **Diff**:
  ```diff
- if (!title) {
-   errors.push('Title missing');
- }
+ if (!title || typeof title !== 'string' || title.trim() === '') {
+   errors.push('Title missing');
+ }
  ```

## 2. Express Fallback Middleware
* **Problem**: Unhandled exceptions would leak stack traces or terminate the process.
* **Fix**: Added an Express error-handling callback function in `app.js` to catch errors and respond with a generic `500 Server Error`.

## 3. Frontend Resiliency
* **Problem**: If the backend database went offline, React would crash on component render because `currentUser` or `tickets` was null.
* **Fix**: Added conditional renders (e.g. `users.length > 0 && currentUser && (...)`) and try/catch blocks around Axios fetches in React. When a server failure is detected, the frontend displays an interactive red warning banner "Server unavailable. Please check if the backend is running." rather than crashing.
