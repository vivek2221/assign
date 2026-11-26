# Database Design Explanation

The application uses **MongoDB** with **Mongoose ODM**. Five collections model users, support tickets, threaded comments, event audit trails, and in-app notifications.

---

## Entity-Relationship Overview

```mermaid
erDiagram
    USER ||--o{ TICKET : creates
    USER ||--o{ COMMENT : authors
    USER ||--o{ ACTIVITY_LOG : triggers
    USER ||--o{ NOTIFICATION : receives
    TICKET ||--o{ COMMENT : has
    TICKET ||--o{ ACTIVITY_LOG : records
    TICKET ||--o{ NOTIFICATION : references
```

---

## Collections & Schemas

### 1. `users`
Stores user accounts and credentials.
- `_id` (`ObjectId`, PK)
- `name` (`String`, required, 2–80 chars)
- `email` (`String`, required, unique index, lowercase)
- `passwordHash` (`String`, required, `select: false` so hashes are never serialized in responses)
- `role` (`String`, enum `['user', 'admin']`, default `'user'`)
- `createdAt`, `updatedAt` (`Date`, Mongoose timestamps)

### 2. `tickets`
Core helpdesk support tickets.
- `_id` (`ObjectId`, PK)
- `title` (`String`, required, 3–150 chars)
- `description` (`String`, required, 5–5000 chars)
- `category` (`String`, enum `['bug', 'account', 'billing', 'feature_request', 'technical', 'other']`)
- `priority` (`String`, enum `['low', 'medium', 'high', 'urgent']`, default `'medium'`)
- `status` (`String`, enum `['open', 'in_progress', 'resolved', 'closed']`, default `'open'`)
- `createdBy` (`ObjectId`, ref `User`, required, indexed)
- `assignedTo` (`ObjectId`, ref `User`, nullable)
- `resolvedAt` (`Date`, nullable — populated when transitioned to `resolved`)
- `createdAt`, `updatedAt` (`Date`)

**Indexes:**
- `{ status: 1, priority: 1, createdAt: -1 }` — optimizes admin filtering and default chronological sorting.
- `{ createdBy: 1, createdAt: -1 }` — optimizes user-scoped ticket queries.

### 3. `comments`
Stores conversation replies associated with a ticket and an author. Stored in a separate collection (rather than embedded inside `tickets`) to avoid unbounded document growth and support independent indexing.
- `_id` (`ObjectId`, PK)
- `ticketId` (`ObjectId`, ref `Ticket`, required, indexed)
- `authorId` (`ObjectId`, ref `User`, required)
- `body` (`String`, required, 1–2000 chars)
- `createdAt`, `updatedAt` (`Date`)

**Index:** `{ ticketId: 1, createdAt: 1 }` for chronological comment retrieval.

### 4. `activitylogs`
Append-only audit trail maintained by event listeners on `TICKET_CREATED`, `TICKET_UPDATED`, `STATUS_CHANGED`, `COMMENT_ADDED`, and `TICKET_RESOLVED`.
- `_id` (`ObjectId`, PK)
- `ticketId` (`ObjectId`, ref `Ticket`, required, indexed)
- `actorId` (`ObjectId`, ref `User`, required)
- `eventType` (`String`, enum of domain event constants)
- `summary` (`String`, required)
- `metadata` (`Mixed`, stores structured details such as `{ fromStatus, toStatus }` or changed fields)
- `createdAt`, `updatedAt` (`Date`)

**Index:** `{ ticketId: 1, createdAt: -1 }`.

### 5. `notifications`
In-app notifications generated asynchronously by the event bus when tickets are created, updated, commented on, or resolved.
- `_id` (`ObjectId`, PK)
- `recipientId` (`ObjectId`, ref `User`, required, indexed)
- `ticketId` (`ObjectId`, ref `Ticket`, required)
- `eventType` (`String`, required)
- `message` (`String`, required)
- `isRead` (`Boolean`, default `false`)
- `createdAt`, `updatedAt` (`Date`)

**Index:** `{ recipientId: 1, isRead: 1, createdAt: -1 }` for fast unread counts and inbox retrieval.
