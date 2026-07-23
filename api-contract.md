# API Contract - REST Endpoints Specification

This document details the REST API endpoints provided by the backend Express server, specifying their payloads, parameters, and HTTP responses.

## Base URL
All routes are prefixed with `/api`. When running locally, the server listens on `http://localhost:3001`.

---

## 1. Get Users
Retrieves the list of users seeded in the database.

* **URL**: `/api/users`
* **Method**: `GET`
* **Response**: `200 OK`
  ```json
  [
    {
      "id": "e8964344-9343-41c1-90a6-f2b7f7abeb11",
      "name": "Alice Smith",
      "email": "alice@example.com",
      "role": "ADMIN"
    }
  ]
  ```

---

## 2. List Tickets
Retrieves a list of tickets, filtered by status or search keyword.

* **URL**: `/api/tickets`
* **Method**: `GET`
* **Query Parameters**:
  - `status` (optional): `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`, `CANCELLED`
  - `search` (optional): String match filter checking title or description
* **Response**: `200 OK`
  ```json
  [
    {
      "id": "4b684cb3-559d-4296-beea-614d10118fb2",
      "title": "Login button broken",
      "description": "Submit button does not respond",
      "priority": "HIGH",
      "status": "OPEN",
      "assignedToId": "a24bd47d-c20e-40cc-87b6-c56434190c88",
      "createdById": "f6236b2f-767d-419b-a0fe-42e77cc8d80c",
      "createdAt": "2026-07-23T22:15:00.000Z",
      "updatedAt": "2026-07-23T22:15:00.000Z",
      "createdBy": { "id": "f6236b2f-...", "name": "Charlie Brown", "role": "CUSTOMER" },
      "assignedTo": { "id": "a24bd47d-...", "name": "Bob Johnson", "role": "AGENT" }
    }
  ]
  ```

---

## 3. Get Ticket Details
Retrieves detailed information for a single ticket, including its comments timeline.

* **URL**: `/api/tickets/:id`
* **Method**: `GET`
* **Response**: `200 OK` (Succeeds) / `404 Not Found` (Fails)
  * **Success JSON**:
    ```json
    {
      "id": "4b684cb3-559d-4296-beea-614d10118fb2",
      "title": "Login button broken",
      "description": "Submit button does not respond",
      "priority": "HIGH",
      "status": "OPEN",
      "assignedToId": "a24bd47d-c20e-40cc-87b6-c56434190c88",
      "createdById": "f6236b2f-767d-419b-a0fe-42e77cc8d80c",
      "comments": [
        {
          "id": "comment-uuid-1",
          "ticketId": "4b684cb3-559d-4296-beea-614d10118fb2",
          "message": "Testing Safari browser console",
          "createdById": "a24bd47d-c20e-40cc-87b6-c56434190c88",
          "createdAt": "2026-07-23T22:16:00.000Z",
          "createdBy": { "name": "Bob Johnson", "role": "AGENT" }
        }
      ]
    }
    ```
  * **Failure JSON**:
    ```json
    { "error": "Ticket not found" }
    ```

---

## 4. Create Ticket
Submits a new support ticket. Status starts at `OPEN` automatically.

* **URL**: `/api/tickets`
* **Method**: `POST`
* **Request Body**:
  ```json
  {
    "title": "OAuth crash",
    "description": "Google auth reports 500",
    "priority": "HIGH",
    "createdById": "f6236b2f-767d-419b-a0fe-42e77cc8d80c",
    "assignedToId": "a24bd47d-c20e-40cc-87b6-c56434190c88" // optional
  }
  ```
* **Response**: `201 Created` / `400 Bad Request`
  * **Validation Error JSON**:
    ```json
    {
      "error": "Validation failed",
      "details": ["Title missing", "Invalid priority"]
    }
    ```

---

## 5. Edit Ticket
Modifies ticket details (title, description, priority, assignee).

* **URL**: `/api/tickets/:id`
* **Method**: `PUT`
* **Request Body**:
  ```json
  {
    "title": "Updated title",
    "description": "Updated description",
    "priority": "MEDIUM",
    "assignedToId": "a24bd47d-c20e-40cc-87b6-c56434190c88"
  }
  ```
* **Response**: `200 OK` / `400 Bad Request` / `404 Not Found`

---

## 6. Update Ticket Status
Attempts to modify a ticket's status. Verified against the State Machine rules.

* **URL**: `/api/tickets/:id/status`
* **Method**: `PATCH`
* **Request Body**:
  ```json
  {
    "status": "IN_PROGRESS"
  }
  ```
* **Response**: `200 OK` (Succeeds) / `400 Bad Request` (Invalid Transition or Input)
  * **State Machine Failure JSON**:
    ```json
    {
      "error": "Invalid state transition"
    }
    ```

---

## 7. Add Comment
Creates a discussion reply on a ticket.

* **URL**: `/api/tickets/:id/comments`
* **Method**: `POST`
* **Request Body**:
  ```json
  {
    "message": "Working on a patch now.",
    "createdById": "a24bd47d-c20e-40cc-87b6-c56434190c88"
  }
  ```
* **Response**: `201 Created` / `400 Bad Request` / `404 Not Found`
