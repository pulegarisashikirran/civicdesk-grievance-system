# CivicDesk Architecture

## System overview

CivicDesk has three execution surfaces that demonstrate related grievance workflows:

- **C99 console application:** the data-structures implementation; persists records in its own `CIVICDESK 1` text format.
- **Browser dashboard:** a JavaScript implementation with browser-storage mode using `localStorage`.
- **Local REST API:** a Node.js built-in HTTP server, SQLite persistence, authentication, role authorization, audit logs and a connected browser dashboard when served from the API origin.

The C executable, browser localStorage and REST API use separate stores. The GitHub Pages demo remains browser-storage based; it does not connect to the local API.

## Full-stack API component diagram

```mermaid
flowchart TD
  Citizen[Citizen browser] --> UI[Dashboard index.html]
  Officer[Officer browser] --> UI
  Admin[Administrator browser] --> UI
  UI -->|same-origin JSON + session cookie| HTTP[Node.js HTTP API]
  HTTP --> AUTH[AuthService]
  HTTP --> STORE[ComplaintStore]
  HTTP --> AUDIT[Audit log writes]
  AUTH --> DB[(SQLite)]
  STORE --> DB
  AUDIT --> DB
  MAINT[Backup / verify / restore CLI] --> DB
```

## C data-structure workflow

The C application keeps the responsibilities of its core structures separate:

```mermaid
flowchart TD
  INPUT[Register complaint] --> VALIDATE[Validate fields and ID]
  VALIDATE --> STORE[Store complaint record]
  STORE --> PRIORITY{Priority}
  PRIORITY -->|Urgent| UQ[Urgent FIFO queue]
  PRIORITY -->|High| HQ[High FIFO queue]
  PRIORITY -->|Normal| NQ[Normal FIFO queue]
  UQ --> PROCESS[Process highest non-empty queue]
  HQ --> PROCESS
  NQ --> PROCESS
  PROCESS --> HISTORY[Append status to linked-list history]
  HISTORY --> UNDO[Push prior state to undo stack]
  STORE --> AVL[Insert ID into AVL tree]
  AVL --> SEARCH[Search / sorted traversal]
  STORE --> SAVE[Validated text-file save/load]
```

The queue manager controls priority selection; each individual queue preserves arrival order. The AVL tree indexes complaint IDs, while the per-complaint linked list preserves chronological status events. The undo stack records the latest reversible update.

## Full-stack role and data flow

```mermaid
flowchart LR
  CITIZEN[Citizen] --> DASH[Browser dashboard]
  OFFICER[Officer] --> DASH
  ADMIN[Administrator] --> DASH
  DASH -->|same-origin request + session cookie| API[Node.js API]
  API --> AUTH[Authenticate and authorize]
  AUTH --> ROUTE[Validate route and role permissions]
  ROUTE --> DB[(SQLite)]
  ROUTE --> AUDIT[Admin audit events]
  AUDIT --> DB
```

The browser sends requests to the same-origin local API. The server authenticates the session, enforces role and ownership boundaries, validates input and persists permitted changes. Administrative account and assignment operations also create audit events.

## Request lifecycle

1. Browser sends a same-origin request.
2. Server validates URL, Host, Origin, Fetch Metadata, content type and request size.
3. Session cookie is resolved and the user's role is checked.
4. Route validates input and performs the operation in SQLite.
5. Complaint creation and status updates write complaint and history rows transactionally.
6. Administrative account and assignment actions append an audit record.
7. Every response includes a request correlation ID. Unexpected failures return a generic client message; server diagnostics retain the request ID.

## SQLite data model

| Table | Purpose |
|---|---|
| `complaints` | Current complaint state and optional officer assignment |
| `complaint_history` | Ordered status history, timestamp and actor attribution |
| `app_metadata` | Monotonic next complaint ID |
| `users` | Citizen, officer and administrator accounts |
| `user_sessions` | Hashed session tokens and expiry |
| `complaint_owners` | Citizen ownership of submitted complaints |
| `audit_logs` | Administrator account and assignment actions |

Schema changes are tracked by SQLite `PRAGMA user_version` and applied by versioned migrations. Current schema version: **6**.

## Authorization boundaries

- Citizens can create complaints and read only complaints linked to their account.
- Officers can read and advance only complaints assigned to their account.
- Administrators can view all complaints, manage staff and assign/unassign complaints.
- Public registration always creates the citizen role; clients cannot self-select privileged roles.
- Audit log retrieval is administrator-only.

## Data boundaries

- C text-file persistence is separate from SQLite.
- Browser localStorage is separate from SQLite.
- The API binds to loopback and is not a public deployment target.
- Database backups contain account and complaint data and must be protected as sensitive files.

## Reliability

- SQLite transactions protect complaint/status-history consistency.
- Schema migrations are versioned.
- Backup uses SQLite `VACUUM INTO`; verification checks integrity, required tables and foreign keys.
- Restore validates the backup and preserves a pre-restore safety copy.
- Graceful shutdown closes the HTTP server before SQLite.
- Automated suites cover C, browser JavaScript, API and Playwright end-to-end flows.
