# REST API Documentation

Base URL: `http://localhost:5000/api`

All protected endpoints require the HTTP header:

```text
Authorization: Bearer <jwt_token>
```

Error responses follow a consistent format:

```json
{
  "success": false,
  "message": "Human-readable error message",
  "details": [{ "field": "title", "message": "Title must be at least 3 characters" }]
}
```

---

## Health Check

### `GET /health`
Returns service health status.

---

## Authentication (`/auth`)

### `POST /auth/register`
Registers a new user with the `user` role.

- **Body:**
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "Password123"
  }
  ```
- **Response (`201`):** `{ success: true, data: { user, token } }`

### `POST /auth/login`
Authenticates an existing user or admin.

- **Body:**
  ```json
  {
    "email": "alice@helpdesk.local",
    "password": "User@123"
  }
  ```
- **Response (`200`):** `{ success: true, data: { user, token } }`

### `GET /auth/me` (Protected)
Returns the currently authenticated user's profile.

### `GET /auth/users` (Admin Only)
Returns all registered users (`_id`, `name`, `email`, `role`, `createdAt`) so admins can filter tickets by user.

---

## Tickets (`/tickets`)

### `POST /tickets` (Protected)
Creates a support ticket (`status` defaults to `open`). Emits `TICKET_CREATED`.

- **Body:**
  ```json
  {
    "title": "Cannot export report",
    "description": "Clicking Export fails with a 500 error.",
    "category": "bug",
    "priority": "high"
  }
  ```
  - `category`: `technical` | `bug` | `account` | `billing` | `feature_request` | `other`
  - `priority`: `low` | `medium` | `high` | `urgent`
- **Response (`201`):** `{ success: true, data: { ticket } }`

### `GET /tickets` (Protected)
Lists tickets with filtering, search, sorting, and pagination.
- **Role Scoping:** `user` sees only their own tickets; `admin` sees all tickets.
- **Query Parameters:**
  - `status`: `open` | `in_progress` | `resolved` | `closed`
  - `priority`: `low` | `medium` | `high` | `urgent`
  - `category`: `technical` | `bug` | `account` | `billing` | `feature_request` | `other`
  - `createdBy` *(admin only)*: User ObjectId
  - `search`: Case-insensitive partial match on `title` or `description`
  - `sortBy`: `createdAt` | `updatedAt` | `priority` | `status` (default `createdAt`)
  - `sortOrder`: `asc` | `desc` (default `desc`)
  - `page`: Integer >= 1 (default `1`)
  - `limit`: Integer 1..50 (default `10`)
- **Response (`200`):** `{ success: true, data: { tickets, pagination } }`

### `GET /tickets/stats` (Protected)
Returns ticket counts grouped by `status` and `priority` (scoped to own tickets for `user`, global for `admin`).

### `GET /tickets/:id` (Protected)
Returns ticket details along with chronological `comments` and `activityLogs`.
- Enforces ownership check (`user` can only access their own ticket).

### `PATCH /tickets/:id` (Protected)
Updates a ticket.
- **User rules:** Must own the ticket; cannot edit `resolved` or `closed` tickets; cannot modify `status` (`403`). Allowed fields: `title`, `description`, `category`, `priority`. Emits `TICKET_UPDATED`.
- **Admin rules:** Can update `title`, `description`, `category`, `priority`, and `status`. Changing `status` emits `STATUS_CHANGED`, and setting `status` to `resolved` also emits `TICKET_RESOLVED`.

### `DELETE /tickets/:id` (Protected)
Deletes a ticket and its associated comments, activity logs, and notifications.
- **User rules:** Must own the ticket and ticket `status` must be `open`.
- **Admin rules:** Can delete any ticket.

### `GET /tickets/:id/activity` (Protected)
Returns the event-driven activity log entries for a ticket.

### `POST /tickets/:id/comments` (Protected)
Adds a comment to a ticket. Emits `COMMENT_ADDED`.
- **Role rules:** `user` can comment only on their own tickets; `admin` can comment on any ticket.
- **Body:** `{ "body": "We are investigating this now." }`
- **Response (`201`):** `{ success: true, data: { comment } }`

---

## Notifications (`/notifications`)

### `GET /notifications` (Protected)
Returns the authenticated user's latest 30 notifications and `unreadCount`.

### `PATCH /notifications/:id/read` (Protected)
Marks a single notification belonging to the current user as read.

### `PATCH /notifications/read-all` (Protected)
Marks all notifications for the current user as read.
