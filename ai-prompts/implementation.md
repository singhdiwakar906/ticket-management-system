# AI Prompts History - Implementation Phase

## Prompt
> Write the Express routes code in `backend/src/routes.js` and the React main app in `frontend/src/App.jsx`.
> In `routes.js`, validate fields carefully: title and description must exist, priority must be 'LOW', 'MEDIUM', or 'HIGH'.
> Integrate the state machine in status update PATCH route.
> In `App.jsx`, implement the Dashboard list (with search and status filters), a Create Ticket modal form, and a detailed Ticket Detail View.
> Ensure that clicking invalid statuses on the detail view displays a nice text message like: "Cannot change ticket from [OldStatus] to [NewStatus]".
> Display error banners for other errors like validation issues or missing tickets.

## AI Response
* Provided JavaScript backend logic implementing Express endpoints. The status PATCH route imports the state transition validator and responds with `400 Bad Request` + `{ error: "Invalid state transition" }` on violations.
* Provided React single-page structure using `HashRouter` from `react-router-dom`. Included state management for search query, status filters, current user identity switcher, and edit mode toggle.
* Implemented the transition validation on the React frontend using a mapping logic to catch status transition errors and print:
  `Cannot change ticket from [OldStatus] to [NewStatus]`

## Accepted
* Adopted the express route parsing, request validations, and state machine validation.
* Adopted the React design which manages routing between Dashboard (`/`) and Details (`/ticket/:id`).
* Adopted using Axios with Vite configuration proxy server.

## Rejected
* The original React UI did not support updating the assignee in-place on the details page. I modified the code to include an inline select dropdown for assigned agent, making agent re-allocation dynamic without having to open the full editor modal.
