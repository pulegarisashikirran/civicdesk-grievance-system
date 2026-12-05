# CivicDesk Run and Deployment Guide

## Supported run modes

### C console application
Build and run using the commands in the root README. The C program is standalone and does not require Node.js or SQLite.

### Browser-only demonstration
The static dashboard can be hosted with GitHub Pages. This mode uses browser localStorage and does not provide shared accounts or server-side persistence. Do not enter real citizen data into the public demo.

### Local full-stack demonstration
Requirements: Node.js 22.5 or newer.

From the repository root in PowerShell:

```powershell
$env:CIVICDESK_ADMIN_EMAIL = "admin@example.test"
$env:CIVICDESK_ADMIN_PASSWORD = "Use-A-Unique-Password-123"
node api/server.cjs
```

Open `http://127.0.0.1:4174/`. Keep the terminal open while using the dashboard. Stop the server with Ctrl+C; it performs graceful shutdown. Use a unique local administrator password. Never paste passwords into issues, commits, screenshots or chat.

## Backup and recovery

Stop the server before restoring. From the repository root:

```powershell
node api/maintenance.cjs backup
node api/maintenance.cjs verify "api/data/backups/your-backup.sqlite"
node api/maintenance.cjs restore "api/data/backups/your-backup.sqlite"
```

Store an additional backup outside the repository and restrict filesystem access. The database and backups contain account and complaint records.

## Automated verification

```powershell
node --test tests/civicdesk.test.cjs tests/api.test.cjs
npx.cmd playwright test
.\test_civicdesk.exe
```

Build the C test executable first if it does not exist:

```powershell
gcc -std=c99 -Wall -Wextra -O2 -o test_civicdesk.exe test_civicdesk.c util.c status_list.c complaint.c bst.c queues.c undo_stack.c search_sort.c sample_data.c grievance_system.c
```

## Important deployment restriction

**Do not deploy the current API directly to a public host.** It intentionally binds to `127.0.0.1`, validates loopback Host/Origin values, and is designed as a local educational demonstration. A cloud deployment requires a deliberate production architecture change, not merely changing the bind address.

Before any public API deployment:
- Put the API behind HTTPS and a trusted reverse proxy with strict forwarded-header handling.
- Replace local SQLite file assumptions with a managed database and tested migration/backup policy.
- Move secrets to the hosting platform's secret manager and rotate development credentials.
- Add production-grade CSRF protection, session rotation/revocation policy and secure cookie settings.
- Add centralized structured logging, monitoring, alerting and request tracing.
- Add global and per-account rate limits and abuse controls.
- Define data retention, privacy, access review and incident response procedures.
- Conduct an independent security review and load test with synthetic data.

Until then, keep the API on loopback and use only synthetic test data.
