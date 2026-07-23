# Support Ticket Management System (AI Workflow Case Study)

A full-stack Support Ticket CRUD application built with **React**, **Node + Express**, and **SQLite (via Prisma)**. This project serves as a case study demonstrating the integration of AI tools throughout planning, design, coding, testing, debugging, and documentation.

## 🎟️ Core Features
* **Strict Status State Machine**: Enforces valid ticket flows:
  * `OPEN` ➔ `IN_PROGRESS` or `CANCELLED`
  * `IN_PROGRESS` ➔ `RESOLVED` or `CANCELLED`
  * `RESOLVED` ➔ `CLOSED`
  * Any other transition returns `400 Bad Request` on the API and displays a custom error: `Cannot change ticket from [Old] to [New]`.
* **Database Persistence**: SQLite database holds users, tickets, and comments.
* **Identity Switching UI**: Header selector lets you easily swap active identities (e.g. Alice - ADMIN, Bob - AGENT, Charlie - CUSTOMER) to test role-specific workflows.
* **Search & Filters**: Query tickets using a search bar (filters title and description) or filter lists on the sidebar.
* **Comments Timeline**: Create comment replies on tickets.
* **Aesthetic CSS Theme**: Responsive glassmorphic layout.

---

## 🛠️ Project Structure
```
ticket-management-system/
├── backend/
│   ├── src/
│   │   ├── app.js               # Express app config
│   │   ├── routes.js            # REST API endpoints
│   │   └── stateMachine.js      # Pure state transition rules
│   ├── prisma/
│   │   ├── schema.prisma        # SQLite schemas
│   │   └── seed.js              # Database seed script
│   └── tests/
│       └── ticket.test.js       # Vitest integration tests
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # React app routing & pages
│   │   ├── index.css            # Vanilla glassmorphism layout styles
│   │   └── main.jsx             # React DOM renderer
│   └── vite.config.js           # Vite dev proxy configuration
├── ai-prompts/                  # Log files representing AI prompts history
├── requirements-analysis.md     # Specifications and state diagrams
├── design-notes.md              # Database schemas and diagrams
├── api-contract.md              # REST API payload contracts
├── test-strategy.md             # Integration test parameters
└── debugging-notes.md           # Troubleshooting records
```

---

## ⚙️ Getting Started

### 1. Prerequisite Installations
Ensure you have **Node.js (v18+)** and **npm** installed on your machine.

### 2. Backend Setup & Run
Open a terminal in the root of this project:
```bash
cd backend
npm install
```

Prepare and seed the SQLite database:
```bash
npx prisma db push
npm run db:seed
```

Run the backend API server:
```bash
npm start
```
The backend API server will run on `http://localhost:3001`.

### 3. Frontend Setup & Run
Open a separate terminal window at the root of the project:
```bash
cd frontend
npm install
npm run dev
```
The React development application will boot on `http://localhost:3000`.

---

## 🧪 Running Integration Tests
We use **Vitest** and **Supertest** to execute integration checks. To run the automated validation suite:
```bash
cd backend
npm run test
```
This executes the 9 test scenarios verifying that valid status updates pass, while invalid operations (e.g. updating `RESOLVED` back to `OPEN`) fail with a `400 Bad Request` and the correct exception message.
