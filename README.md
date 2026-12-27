# BugFlow — Full-Stack Issue & Bug Tracker (MERN)

BugFlow is a full-stack issue and bug tracking web application built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). It helps small engineering and student teams replace scattered spreadsheets and chat threads with a clean, structured workspace for logging bugs, assigning owners, managing statuses on a Kanban board, and discussing fixes.

> **Repository:** https://github.com/omkumar9333/bugflow-mern-issue-tracker  
> **Live Demo / Video Walkthrough:** `<ADD_DEMO_URL_OR_REMOVE>`

---

## Practical Problem Solved

Small teams often lose track of bug reports across messages, documents, and sticky notes—making it hard to see what is urgent, who owns each ticket, and what changed. **BugFlow** centralizes ticket triage with:

- Auto-generated readable ticket keys per project (e.g., `WEB-1`, `API-3`)
- Clear priority, type, status, assignee, and label metadata
- Both a searchable/filterable **Issues List** and a drag-and-drop **Kanban Board**
- Threaded **Comments** and automatic **Activity History** for every issue

---

## Features & Functionality

- **Authentication & Demo Access**
  - Register and sign in with hashed passwords (`bcryptjs`) and JWT tokens
  - Protected REST API routes and automatic client logout on expired/invalid tokens
  - One-click **Demo Admin** login button for fast evaluation (after running the seed script)
- **Dashboard Overview**
  - KPI summary cards: Active Issues, Critical Open, Resolved (7 days), Assigned to Me
  - Visual breakdown bars by **Status** and **Priority**
  - High-priority queue and recently updated tickets
- **Project Management**
  - Create, edit, and delete projects with custom key prefixes and colors
  - Aggregated open/critical/resolved issue counts per project
  - Cascade cleanup of associated issues and comments when deleting a project
- **Issue / Bug Management (Full CRUD)**
  - Create bugs, features, tasks, and improvements with descriptions, reproduction steps, due dates, labels, and assignees
  - Atomic sequential ticket keys using a MongoDB `Counter` collection
  - Inline quick-updates on the detail page and automatic activity audit trail
  - Confirmation modal before destructive deletes
- **Search, Filtering, Sorting & Pagination**
  - Filter by project, status, priority, type, assignee (`me`, `unassigned`, or specific member), and label
  - Debounced search across issue keys, titles, descriptions, and labels
  - URL query-parameter sync so filtered views are shareable and survive page refreshes
- **Kanban Board**
  - 5 workflow columns (`Open`, `In Progress`, `In Review`, `Resolved`, `Closed`)
  - Drag-and-drop cards with optimistic UI updates and rollback on API error
  - Accessible quick-move status dropdown on every card for keyboard/mobile users
- **Comments & Collaboration**
  - Add, edit (own), and delete (own or admin) comments on any issue
  - Automatic activity log entry for status, priority, type, assignee, title, and comment events
- **Team Directory**
  - View workspace members and live active / in-progress / completed workload counts
- **Validation, Security & Error Handling**
  - Request validation with `zod` on bodies and query parameters
  - Centralized Express error middleware mapping Zod, Mongoose `ValidationError`, `CastError`, duplicate keys (`11000`), and JSON syntax errors to consistent JSON responses
  - `helmet`, CORS origin allowlist, JSON body size limits, and rate limiting on auth routes

---

## Technologies Used

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, React Router v6, Lucide Icons, custom responsive CSS |
| **Backend** | Node.js (ES Modules), Express.js 4, Zod, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `morgan`, `express-rate-limit` |
| **Database** | MongoDB, Mongoose 8 |
| **Testing** | Node.js built-in test runner (`node --test`) + native `fetch` API integration tests |

---

## Application Architecture

```text
bugflow/
├── server/
│   ├── src/
│   │   ├── config/          # Environment loading & MongoDB connection helpers
│   │   ├── models/          # User, Project, Issue, Comment, Counter schemas
│   │   ├── middleware/      # JWT auth guard, Zod validator, asyncHandler, errorHandler
│   │   ├── validators/      # Declarative Zod schemas for auth, projects, issues, comments
│   │   ├── controllers/     # Route handlers and MongoDB aggregation pipelines
│   │   ├── routes/          # Modular Express routers mounted under /api
│   │   ├── utils/           # AppError, JWT helpers, regex/ObjectId helpers
│   │   ├── seeds/           # Idempotent sample data seeder (seed.js)
│   │   ├── app.js           # Express app factory (importable by tests)
│   │   └── server.js        # Entrypoint with graceful shutdown
│   ├── tests/
│   │   └── api.test.js      # End-to-end REST API & MongoDB integration tests
│   ├── .env.example
│   └── package.json
├── client/
│   ├── index.html
│   ├── vite.config.js       # Proxies /api requests to http://localhost:5000
│   ├── package.json
│   └── src/
│       ├── api/             # Fetch wrapper with token injection & typed error handling
│       ├── context/         # AuthContext & ToastContext providers
│       ├── components/      # AppLayout, Badges, Avatar, Modals, EmptyState, Spinner
│       ├── pages/           # Login, Register, Dashboard, Issues, Board, Detail, Projects, Team
│       ├── styles/          # Clean slate/indigo design system & responsive layout CSS
│       ├── utils/           # Constants & date/initials formatters
│       ├── App.jsx
│       └── main.jsx
├── package.json             # Root convenience scripts
└── README.md
```

### Main REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/auth/register` | Create user account & return JWT |
| `POST` | `/api/auth/login` | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Fetch current authenticated user |
| `GET` | `/api/dashboard` | KPI metrics, breakdowns, urgent & recent issues |
| `GET` | `/api/users` | List team members with issue workload counts |
| `GET` | `/api/projects` | List projects with aggregated issue statistics |
| `POST` | `/api/projects` | Create a project |
| `PATCH` | `/api/projects/:id` | Update project name, description, or color |
| `DELETE` | `/api/projects/:id` | Delete project and cascade its issues & comments |
| `GET` | `/api/issues` | Search, filter, sort, and paginate issues |
| `GET` | `/api/issues/:id` | Fetch issue by ObjectId or ticket key (with comments) |
| `POST` | `/api/issues` | Create an issue with sequential project key |
| `PATCH` | `/api/issues/:id` | Update issue fields and append activity log |
| `DELETE` | `/api/issues/:id` | Delete issue and its comments |
| `POST` | `/api/issues/:issueId/comments` | Add a comment to an issue |
| `PATCH` | `/api/comments/:commentId` | Edit own comment |
| `DELETE` | `/api/comments/:commentId` | Delete own comment (or any comment as admin) |

---

## Setup and Installation

### Prerequisites

- **Node.js** (v18+ LTS recommended)
- **npm** (included with Node.js)
- **MongoDB** (local MongoDB Community Server running on `127.0.0.1:27017`, or a MongoDB Atlas connection string)

### 1. Clone the repository

```bash
git clone https://github.com/omkumar9333/bugflow-mern-issue-tracker.git
cd bugflow-mern-issue-tracker
```

### 2. Configure environment variables

```bash
cp server/.env.example server/.env
```

On Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

Edit `server/.env` if needed (especially `MONGO_URI` and a strong `JWT_SECRET` for non-local use):

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string 
JWT_SECRET=replace-this-with-a-strong-random-secret-ke
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

### 3. Install dependencies

From the project root:

```bash
npm run install:all
```

*(Or run `npm install` separately inside `server/` and `client/`.)*

### 4. Seed sample data (recommended)

```bash
npm run seed
```

This creates 4 users, 3 projects (`WEB`, `API`, `MOB`), 12 realistic issues, and 6 comments.

**Demo Credentials:**
- Email: `alex@bugflow.dev`
- Password: `Password123!`

---

## Running the Application

Open two terminals from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`):**

```bash
npm run dev:server
```

**Terminal 2 — React Frontend (`http://localhost:5173`):**

```bash
npm run dev:client
```

Vite proxies all `/api/*` requests to `http://localhost:5000`. Open `http://localhost:5173` in your browser.

### Running Tests & Production Build

```bash
# Run backend API integration tests (uses a separate bugflow_test database)
npm run test:server

# Build optimized React production bundle
npm run build:client
```

---

## Screenshots & Demonstration

> Replace these placeholders with real screenshots taken from your running app (save images under `docs/screenshots/` and link them below).

- **Login & Demo Access:** [`![Login Page](C:\Users\Yash\Pictures\Screenshots)`](https://github.com/omkumar9333/bugflow-mern-issue-tracker/blob/main/Screenshot%202026-12-27%20103541.png)
- **Dashboard Overview:** [`Screenshot 2026-12-27 091234.png`](https://github.com/omkumar9333/bugflow-mern-issue-tracker/blob/main/Screenshot%202026-12-27%20091234.png)
- **Issues List & Filters:** [`![Issues List](C:\Users\Yash\Pictures\Screenshots)`](https://github.com/omkumar9333/bugflow-mern-issue-tracker/blob/main/Screenshot%202026-12-27%20091347.png)
- **Kanban Board:** [`![Kanban Board](C:\Users\Yash\Pictures\Screenshots)`](https://github.com/omkumar9333/bugflow-mern-issue-tracker/blob/main/Screenshot%202026-12-27%20091421.png)
- **Issue Detail & Comments:** [`![Issue Detail](C:\Users\Yash\Pictures\Screenshots)`](https://github.com/omkumar9333/bugflow-mern-issue-tracker/blob/main/Screenshot%202026-12-27%20091455.png)

---

## AI Development Experience (Code0 VS Code Extension)

> **Instructions before submitting:** Install the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0), perform **3–5 real development activities** in VS Code with Code0, and replace the bracketed placeholders below with your actual experience, what you independently checked, and the exact outcome.

### Overview

`[Summarize how you used Code0 during development—for example: exploring the codebase, reviewing validation logic, writing edge-case tests, debugging API responses, or refactoring React components.]`

### Specific Tasks Where Code0 Was Used

1. **Task 1 — API & Error Handling Review (`server/src/middleware/errorHandler.js`, `server/src/controllers/issue.controller.js`)**
   - **How Code0 helped:** `[Describe the prompt/review you ran in Code0 and suggestions it gave]`
   - **What I independently verified:** `[e.g., Tested malformed IDs, duplicate keys, and expired JWT responses manually or via npm run test:server]`
   - **Final outcome:** `[State what you kept, changed, or rejected]`

2. **Task 2 — Kanban Drag-and-Drop & Optimistic Rollback (`client/src/pages/BoardPage.jsx`)**
   - **How Code0 helped:** `[Describe how Code0 assisted with drag events, rollback state, or accessibility]`
   - **What I independently verified:** `[e.g., Dragged cards across columns, simulated a failed PATCH request, and checked status persistence on refresh]`
   - **Final outcome:** `[State the final behavior/fix]`

3. **Task 3 — MongoDB Query & Filter Edge Cases (`server/src/controllers/issue.controller.js`)**
   - **How Code0 helped:** `[Describe how Code0 helped inspect search regex escaping, pagination, or sorting]`
   - **What I independently verified:** `[e.g., Tested special characters like [, (, + in the search box and multi-filter combinations]`
   - **Final outcome:** `[State the final behavior/fix]`

4. **Task 4 — Expanding Automated Tests (`server/tests/api.test.js`)**
   - **How Code0 helped:** `[Describe any new test cases Code0 suggested, e.g., authorization checks for editing another user's comment]`
   - **What I independently verified:** `[e.g., Ran npm run test:server and confirmed every assertion passed against bugflow_test]`
   - **Final outcome:** `[State the final test count / result]`

---

## Known Limitations

- **Single shared workspace:** All authenticated users currently share one team workspace rather than isolated multi-tenant organizations.
- **No real-time WebSockets:** Updates made by another user appear after refreshing or triggering a local state update.
- **No file attachments or email notifications:** Issues support text descriptions, reproduction steps, labels, and comments, without image/file uploads or outbound emails.
- **Token storage in `localStorage`:** Convenient for local evaluation and simple SPA deployments; a hardened production deployment should migrate JWTs to `HttpOnly; Secure; SameSite` cookies with CSRF protection.
- **In-memory rate limiting:** `express-rate-limit` uses default memory storage, which resets on server restart and is suited for single-instance setups.

