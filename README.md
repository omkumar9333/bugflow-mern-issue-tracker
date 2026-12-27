# BugFlow — Full-Stack Issue & Bug Tracker (MERN)

BugFlow is a full-stack issue and bug tracking web application built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). It helps small engineering and student teams replace scattered spreadsheets and chat threads with a clean, structured workspace for logging bugs, assigning owners, managing statuses on a Kanban board, and discussing fixes.

> **Repository:** https://github.com/omkumar9333/bugflow-mern-issue-tracker  
> **Live Demo : https://bugflow-mern-issue-tracker.onrender.com/login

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
┌────────────────────────────────────────────────────────────────┐
│                             Users                              │
│             Admin (Team Lead)  ·  Member (Dev / QA)            │
└───────────────────────────────▲────────────────────────────────┘
                                │
                                ▼
┌────────────────────────────────────────────────────────────────┐
│                 Presentation Layer (Frontend)                  │
│                  React.js + Vite + Custom CSS                  │
│    Login • Dashboard • Issues • Kanban Board • Projects • Team │
└───────────────────────────────▲────────────────────────────────┘
                                │  REST API / JSON (JWT)
                                ▼
┌────────────────────────────────────────────────────────────────┐
│                 Business Logic Layer (Backend)                 │
│                      Node.js + Express.js                      │
│     [ Authentication & JWT ]     [ Issue & Comment CRUD ]      │
│     [ Project Management   ]     [ Dashboard Analytics  ]      │
└───────────────────────────────▲────────────────────────────────┘
                                │  Mongoose ODM
                                ▼
┌────────────────────────────────────────────────────────────────┐
│                     Data Layer (Database)                      │
│                            MongoDB                             │
│         users • projects • issues • comments • counters        │
└────────────────────────────────────────────────────────────────┘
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

- **Login & Demo Access:** [Screenshot 2026-12-27 103541.png](https://github.com/omkumar9333/bugflow-mern-issue-tracker/blob/main/Screenshot%202026-12-27%20103541.png)
- **Dashboard Overview:** [`Screenshot 2026-12-27 091234.png`](https://github.com/omkumar9333/bugflow-mern-issue-tracker/blob/main/Screenshot%202026-12-27%20091234.png)
- **Issues List & Filters:** [`(C:\Users\Yash\Pictures\Screenshots)`](https://github.com/omkumar9333/bugflow-mern-issue-tracker/blob/main/Screenshot%202026-12-27%20091347.png)
- **Kanban Board:** [`(C:\Users\Yash\Pictures\Screenshots)`](https://github.com/omkumar9333/bugflow-mern-issue-tracker/blob/main/Screenshot%202026-12-27%20091421.png)
- **Issue Detail & Comments:** [`(C:\Users\Yash\Pictures\Screenshots)`](https://github.com/omkumar9333/bugflow-mern-issue-tracker/blob/main/Screenshot%202026-12-27%20091455.png)

---

## AI Development Experience (Code0 VS Code Extension)

I used Code0 during BugFlow development to assist with code exploration, debugging, validation, and testing.  
It helped me understand existing frontend and backend logic and identify potential edge cases.  
I used its suggestions to improve error handling, API behavior, and component interactions.  
I independently reviewed every suggestion before applying any changes.  
I manually tested the affected features and verified the API responses.  
I also ran the automated test suite to confirm that the changes worked correctly.  
The final implementation and verification remained my responsibility.

### Overview

I used the Code0 VS Code Extension as a development assistant while building BugFlow. I used it to explore the MERN codebase, review backend validation and centralized error handling, inspect Kanban drag-and-drop and optimistic rollback logic, evaluate MongoDB search and filtering edge cases, and identify additional API integration tests. I independently verified its suggestions by reviewing the affected files, running the application, testing user workflows manually, and executing `npm run test:server`. I kept only the suggestions that matched BugFlow’s requirements and confirmed the final behavior through these checks.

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

