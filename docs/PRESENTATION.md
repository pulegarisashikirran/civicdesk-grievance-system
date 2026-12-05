# CivicDesk — Project Presentation Kit

This guide helps present CivicDesk clearly in an internship interview, project review or portfolio walkthrough. It describes the current implementation and separates the C application, browser-only demo and optional local API accurately.

## 60-second introduction

"CivicDesk is an educational public-grievance management system built around data structures and algorithms. Its original C99 application uses three priority-based FIFO queues to process complaints, linked lists to preserve status history, a linked-list stack for undo, and an AVL tree for efficient complaint-ID lookup. I also built a JavaScript dashboard and an optional Node.js REST API backed by SQLite. The API adds citizen, officer and administrator roles, complaint ownership, officer assignment, audit logs, database migrations and backup/restore tooling. I added automated C, JavaScript, API and browser end-to-end tests."

## Suggested 5-minute demonstration

| Time | Show | Explain |
|---|---|---|
| 0:00–0:40 | README and project overview | Problem being modelled, scope and technology choices |
| 0:40–1:40 | Browser dashboard | Complaint filing, priority levels and summary metrics |
| 1:40–2:20 | Process queue and complaint timeline | Urgent/High/Normal priority order; status history and undo in browser-storage mode |
| 2:20–3:30 | Admin Workspace in local API mode | Role-based access, creating an officer, assigning a complaint and audit log |
| 3:30–4:20 | C source files | Point out queues, linked-list history, undo stack and AVL rotations |
| 4:20–5:00 | Tests and architecture diagram | Automated verification, API boundaries and honest project limitations |

Do not try to show every feature. Pick one complaint and follow it through the workflow.

## Authentic screenshot capture checklist

Capture screenshots from your own running application; do not use mockups or generated images as evidence of working features.

1. **Dashboard overview** — show the main dashboard with sample data and summary metrics.
2. **Complaint workflow** — show a selected complaint and its visible status history.
3. **Admin Workspace** — show user management, complaint assignment and audit log using fictional accounts.
4. **Mobile layout** — resize the browser to a narrow viewport and capture the responsive dashboard.
5. **Test results** — capture terminal output showing the actual test command and final pass/fail summary.

Before capturing:
- Use fictional names, email addresses and complaint details only.
- Never show passwords, session cookies, authorization headers, database paths containing private information or real personal records.
- Close developer tools if they reveal cookies, tokens or environment variables.
- Use a fresh demo database and remove temporary accounts after the presentation.
- Keep text readable; capture each feature separately rather than squeezing the whole app into one image.

Suggested repository location after capturing: `docs/images/`. Use descriptive filenames such as `dashboard-overview.png`, `complaint-timeline.png`, `admin-workspace.png` and `mobile-dashboard.png`. Only add images that you actually captured and reviewed.

## Architecture explanation

CivicDesk has three related but independent execution surfaces:

- **C99 console:** original data-structures implementation with its own text-file persistence.
- **Browser dashboard:** JavaScript implementation using browser localStorage in browser-only mode.
- **Local API mode:** the dashboard served from the Node.js API can use authenticated REST endpoints and SQLite.

The C program does not call the Node.js API, and browser localStorage does not synchronize with SQLite. The hosted GitHub Pages demo is browser-storage based. The authenticated API is intentionally loopback-only and is not a public production deployment.

See [Architecture and data flow](ARCHITECTURE.md) for the component and data-structure diagrams.

## Questions to be ready for

**Why three queues?** Each priority has a separate FIFO queue. The processor checks Urgent, then High, then Normal, preserving FIFO order within each priority.

**Why AVL instead of an ordinary BST?** An ordinary BST can become skewed. AVL rotations maintain balance, giving O(log n) worst-case search and insertion.

**Why use a stack for undo?** The most recent supported update must be undone first, which is LIFO behavior.

**Why keep status history as a linked list?** Each complaint needs an ordered sequence of status events. The list represents that sequence directly.

**What does the API add?** Server-side persistence, password-hashed accounts, sessions, role checks, citizen ownership, officer assignment, audit logging and maintenance operations.

**Is this ready for real government use?** No. It is an educational demonstration using synthetic data. The API binds to loopback. Public deployment would require a separate security, privacy, operational and infrastructure design.

## Final presentation checklist

- [ ] Pull the intended development branch and confirm the working tree is clean.
- [ ] Run the C, JavaScript/API and Playwright test suites.
- [ ] Start the local API using a dedicated demo database and fictional credentials.
- [ ] Verify the browser-only demo and API mode are clearly distinguished.
- [ ] Capture only genuine screenshots with no secrets or real personal data.
- [ ] Rehearse the 60-second introduction and 5-minute flow.
- [ ] Be prepared to explain one C data structure from its implementation.
- [ ] Describe limitations honestly; do not claim public deployment or government integration.
