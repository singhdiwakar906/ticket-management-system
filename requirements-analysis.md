# Requirements Analysis - Support Ticket Management System

This document outlines the requirements and functional parameters of the Support Ticket Management System, aligning business workflows with implementation code.

## 1. System Goals
The core objective is to build a functional support ticket tracker that simulates agent assignments, status updates, and user discussions (comments) with strict validations.

## 2. Core Functional Requirements
* **Create Ticket**: Customers or staff can open a ticket with a title, description, and priority level. The status is set to `OPEN` by default.
* **View Tickets**: A listing interface with options to search keywords (matching title or description) and filter by current status.
* **View Ticket Details**: Inspecting individual tickets, viewing discussion comments, and changing ticket settings.
* **Assign Ticket**: Re-allocating the ticket to an agent.
* **Add Comments**: Creating discussion threads on a specific ticket.
* **Search**: Submitting text queries (e.g., `search=login`) matching tickets whose title or description contains the query.
* **Filter**: Clicking on a status list (e.g., `OPEN`, `IN_PROGRESS`) to filter ticket listings.

## 3. Strict State Machine Rules
The system enforces a rigid state machine for status transitions to ensure ticket handling steps are not bypassed.

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> IN_PROGRESS : Start Work
    OPEN --> CANCELLED : Cancel Ticket
    IN_PROGRESS --> RESOLVED : Resolve Ticket
    IN_PROGRESS --> CANCELLED : Cancel Ticket
    RESOLVED --> CLOSED : Close Ticket
    CLOSED --> [*]
    CANCELLED --> [*]
```

### Transition Matrix
| Source State | Target State | Permitted? |
| :--- | :--- | :--- |
| `OPEN` | `IN_PROGRESS` / `CANCELLED` | ✅ Yes |
| `IN_PROGRESS` | `RESOLVED` / `CANCELLED` | ✅ Yes |
| `RESOLVED` | `CLOSED` | ✅ Yes |
| `CLOSED` | Any status | ❌ No |
| `CANCELLED` | Any status | ❌ No |
| *Same-status* | (No-op transition) | ✅ Yes |

* **Violation handling (Backend)**: Returns a `400 Bad Request` status code with JSON body:
  ```json
  { "error": "Invalid state transition" }
  ```
* **Violation handling (Frontend)**: Intercepts the exception and prints:
  ```
  Cannot change ticket from [OldStatus] to [NewStatus]
  ```

## 4. Input Validations
The backend rejects inputs that do not meet the following criteria (returning `400 Bad Request` with detailed descriptions):
* **Title**: Missing or empty (trimmed whitespace).
* **Description**: Missing or empty (trimmed whitespace).
* **Priority**: Must match `LOW`, `MEDIUM`, or `HIGH`.
* **Status**: Must match `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`, or `CANCELLED`.
