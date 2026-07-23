# Design Notes - Support Ticket Management System

This document outlines the database design, structural choices, and architectural paradigms used to create the Ticket Management System.

## 1. Database Architecture
SQLite is chosen as the persistent storage engine due to its zero-configuration local file setup. Prisma ORM is utilized for migrations, schema generation, and transaction management.

### Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ TICKET : "creates (createdBy)"
    USER ||--o{ TICKET : "assigned (assignedTo)"
    USER ||--o{ COMMENT : "posts (createdBy)"
    TICKET ||--o{ COMMENT : "has (comments)"

    USER {
        string id PK
        string name
        string email UNIQUE
        string role
    }

    TICKET {
        string id PK
        string title
        string description
        string priority
        string status
        string assignedToId FK
        string createdById FK
        datetime createdAt
        datetime updatedAt
    }

    COMMENT {
        string id PK
        string ticketId FK
        string message
        string createdById FK
        datetime createdAt
    }
```

### Table Definitions and Schema Choices
* **User**: Seeded with default roles (`ADMIN`, `AGENT`, `CUSTOMER`). Deleting a user defaults tickets assigned to them to `NULL` via `onDelete: SetNull` to prevent losing ticket historical data. Deleting a user cascades and deletes any tickets they *created* via `onDelete: Cascade`.
* **Ticket**: Statuses are stored as uppercase string tokens matching the state machine. Priorities are `LOW`, `MEDIUM`, and `HIGH`.
* **Comment**: Message field is text. Deleting a ticket cascades and deletes all comments associated with it (`onDelete: Cascade`).

## 2. Backend Design Patterns
* **Express Router**: Standard routing pattern splitting endpoints logically.
* **Middleware**: Configured with `cors` to allow cross-origin requests from the React development server (Vite on port 3000) and `express.json()` for request body parsing.
* **State Machine Module**: Set up as an isolated pure module (`stateMachine.js`) exporting transition maps and boolean validators, which are imported by both the API router and test runner.

## 3. Frontend Architecture
* **Single Page Application (SPA)**: Using Vite + React + React Router.
* **HashRouter**: Selected over `BrowserRouter` to ensure direct browser refreshes function seamlessly without requiring web server URL rewrites.
* **Component-Driven State**:
  - `App.jsx` handles core state like users, the active acting user, and global error/success triggers.
  - `Dashboard.jsx` handles search string inputs, status filters, and ticket cards lists.
  - `TicketDetails.jsx` handles comments posting, assignee re-allocation, status updating, and inline title/description modifications.
* **Aesthetics**: High-end glassmorphic theme. Used custom backgrounds, translucid box borders (`backdrop-filter`), CSS animations, and status badge color gradients to build a professional experience.
