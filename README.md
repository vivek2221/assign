# Support Ticket Management System (Mini Helpdesk)

A full-stack Support Ticket Management System built with **Node.js**, **Express.js**, **MongoDB (Mongoose)**, and **React.js (Vite)**.

Users can register, log in, submit support tickets, track status, edit/delete open tickets, comment on tickets, and receive in-app notifications. Administrators can view and filter all tickets across users, update ticket statuses/priorities, respond to tickets, and inspect event-driven activity logs.

---

## Tech Stack

- **Backend:** Node.js, Express.js (ES Modules), Zod (input validation), JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `morgan`
- **Database:** MongoDB with Mongoose ODM
- **Frontend:** React 18, React Router v6, Vite, plain CSS
- **Event Workflow:** Node `EventEmitter`-based domain event bus driving persistent Activity Logs and In-App Notifications

---

## Project Structure

```text
assignment/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js                  # Express app setup, security middleware, routes
│       ├── server.js               # DB connection and HTTP server entrypoint
│       ├── config/                 # Environment & MongoDB connection config
│       ├── models/                 # Mongoose schemas (User, Ticket, Comment, ActivityLog, Notification)
│       ├── events/                 # Domain EventBus, event constants, and async listeners
│       ├── middleware/             # JWT auth, RBAC authorize, Zod validator, error handler
│       ├── validators/             # Zod request schemas
│       ├── services/               # Business logic layer
│       ├── controllers/            # Thin HTTP request/response handlers
│       ├── routes/                 # Express REST routers
│       ├── utils/                  # ApiError, asyncHandler, JWT helpers
│       └── seed/                   # Database seed script with demo Admin & User accounts
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js              # Dev proxy (/api -> http://localhost:5000)
│   └── src/
│       ├── api/                    # Fetch API wrapper
│       ├── context/                # AuthContext (JWT state)
│       ├── components/             # Navbar, StatsCards, TicketForm, TicketFilters, TicketList, NotificationPanel
│       └── pages/                  # LoginPage, RegisterPage, DashboardPage, TicketDetailPage
├── docs/
│   ├── API.md                      # REST API reference
│   ├── DATABASE.md                 # Database schema & ER design explanation
│   └── postman_collection.json     # Ready-to-import Postman v2.1 collection
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested on Node v22)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

---

## Setup & Running Locally

### 1. Backend Setup

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` (already provided for local dev) and adjust values if needed:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/support_ticket_db
JWT_SECRET=change_this_to_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

Seed sample users, tickets, comments, activity logs, and notifications:

```bash
npm run seed
```

Demo accounts created by the seed script:
- **Admin:** `admin@helpdesk.local` / `Admin@123`
- **User 1:** `alice@helpdesk.local` / `User@123`
- **User 2:** `bob@helpdesk.local` / `User@123`

Start the backend server:

```bash
npm run dev
```

The API runs at `http://localhost:5000/api`.

### 2. Frontend Setup

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests directly to `http://localhost:5000`.

---

## Key Architectural & Implementation Decisions

1. **Layered Backend Architecture (`Routes -> Validators -> Controllers -> Services -> Models`):**
   - Controllers remain thin and delegate business rules, ownership checks, and event dispatching to services.
   - Zod schemas validate request bodies and query parameters before reaching controllers.
   - Centralized `errorHandler` maps `ApiError`, Mongoose `CastError`/`ValidationError`, and duplicate key (`11000`) errors into consistent JSON responses.

2. **Authentication & Role-Based Access Control (RBAC):**
   - Public `/api/auth/register` always assigns the `user` role to prevent privilege escalation.
   - Passwords are stored as bcrypt hashes (`select: false` on `User.passwordHash`).
   - Ticket access is enforced server-side: regular users can only view, comment on, edit (while not `resolved`/`closed`), or delete (while `open`) their own tickets. Only `admin` users can view all tickets, filter by requester, and update ticket `status`.

3. **Event-Driven Workflow (`EventEmitter` Domain Event Bus):**
   - `DomainEventBus` emits five core events: `TICKET_CREATED`, `TICKET_UPDATED`, `STATUS_CHANGED`, `COMMENT_ADDED`, and `TICKET_RESOLVED`.
   - Listeners registered in `src/events/ticketHandlers.js` react independently to write immutable `ActivityLog` audit records and create in-app `Notification` records for affected users/admins, with isolated error handling (`Promise.allSettled`) so secondary side effects never crash core requests.

---

## Documentation

- [REST API Documentation](docs/API.md)
- [Database Design & Schema Explanation](docs/DATABASE.md)
- [Postman Collection](docs/postman_collection.json)
# AssingmentNew
# newAssignment
# Assign
