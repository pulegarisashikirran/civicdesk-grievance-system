# CivicDesk Demo Walkthrough

This walkthrough uses a fresh local database and fictional information. Do not use real citizen records.

## 1. Start the full-stack demo

From the repository root in PowerShell:

```powershell
$env:CIVICDESK_ADMIN_EMAIL = "admin@example.test"
$env:CIVICDESK_ADMIN_PASSWORD = "Use-A-Unique-Password-123"
node api/server.cjs
```

Open `http://127.0.0.1:4174/`. Sign in with the administrator credentials configured above. The API account panel should show the signed-in identity and role.

## 2. Create a citizen complaint

1. Sign out of the administrator account.
2. Choose **Create citizen account** and register a fictional citizen email with a strong demo password.
3. Select **Connect API** if the dashboard is not already connected.
4. File a complaint using a fictional name and area, choose a department and priority, and note the generated complaint ID.
5. Refresh the page. The signed-in citizen should still see their complaint.

## 3. Create an officer and assign work

1. Sign out and sign in as the administrator.
2. Open **Administrator workspace**.
3. Create an officer account using a demo email and a temporary strong password.
4. In **Assign complaints**, select the active officer for the complaint and save.
5. Refresh the management tables and confirm the assignment is shown.

## 4. Process and track the complaint

1. Sign out and sign in as the officer.
2. Confirm only assigned complaints are listed.
3. Process the complaint and advance it through the allowed sequence: Filed → Assigned → In Progress → Resolved.
4. Sign back in as the administrator and open the complaint timeline.
5. Confirm the history contains status, timestamp, remarks and actor email. Review the administrative audit log for account creation and assignment events.

## 5. Verify backup and recovery tooling

Stop the API server before any restore operation. In a separate PowerShell session:

```powershell
node api/maintenance.cjs backup
node api/maintenance.cjs verify "api/data/backups/replace-with-the-created-file.sqlite"
```

Use an isolated test database for restore practice. Never experiment with restore against a database containing data you need to keep.

## Expected demonstration outcomes

- Citizen registration cannot select an elevated role.
- Citizens see only complaints they submitted.
- Officers see only complaints assigned to them.
- Administrators can create staff accounts and assign complaints.
- Complaint history attributes actions to the authenticated account.
- Administrative changes are auditable.
- Refreshing the browser does not lose server-backed complaint data.

For a clean repeatable presentation, use a fresh isolated database and a separate set of demo accounts. Remove or reset demo data after the walkthrough.
