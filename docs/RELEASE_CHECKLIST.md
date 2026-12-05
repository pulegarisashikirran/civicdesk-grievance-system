# CivicDesk Release Checklist

Use this checklist before tagging a release or sharing the full-stack development branch.

## Source control
- [ ] Confirm the intended branch is `civicdesk-reliability-upgrades`.
- [ ] Confirm the submitted `main` branch has not been changed.
- [ ] Review `git status` and inspect the final diff.
- [ ] Check that no SQLite databases, backups, credentials, browser profiles or temporary test artifacts are tracked.
- [ ] Review commit history and ensure documentation matches implemented behavior.

## Build and automated tests
- [ ] Compile the C application with warnings enabled.
- [ ] Run the C test suite.
- [ ] Run JavaScript and API tests.
- [ ] Run Playwright end-to-end tests, including the mobile viewport scenario.
- [ ] Review GitHub Actions for the exact release commit.
- [ ] Run the C sanitizers where supported.

## Functional acceptance
- [ ] Register a citizen and confirm citizen role is assigned server-side.
- [ ] Confirm a citizen sees only their own complaints.
- [ ] Create an officer account as administrator and assign a complaint to that officer.
- [ ] Confirm the officer sees only assigned complaints and can advance status.
- [ ] Confirm complaint timeline records actor identity.
- [ ] Confirm administrator audit entries are created and not visible to non-admin roles.
- [ ] Confirm deactivated accounts lose access.
- [ ] Confirm administrator cannot deactivate their own account.
- [ ] Confirm browser-only mode and API mode remain clearly distinct.

## Database recovery
- [ ] Create a fresh backup and verify it with the maintenance CLI.
- [ ] Perform restore verification against an isolated test database.
- [ ] Confirm the pre-restore safety copy exists.
- [ ] Keep an encrypted/off-machine copy of data that must be retained.

## Security and privacy
- [ ] Use only synthetic data in demos and screenshots.
- [ ] Confirm no passwords, session tokens or database files are committed.
- [ ] Confirm unexpected API errors do not expose stack traces, SQL details or local paths.
- [ ] Keep the API bound to loopback; do not expose it to the internet.
- [ ] Remove temporary demo users before sharing a database.

## Documentation and handoff
- [ ] README setup instructions work on a clean machine.
- [ ] Architecture and deployment restrictions are understood.
- [ ] Demo walkthrough uses a fresh isolated database.
- [ ] Resume claims match tested functionality and actual CI results.
- [ ] Record known limitations; do not describe the local API as production-ready.
