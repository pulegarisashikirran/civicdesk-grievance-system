# CivicDesk Security Notes and Threat Model

This is a security-oriented engineering note for the local educational API, not a certification or claim that CivicDesk is production-ready.

## Assets to protect

- User passwords and password salts/hashes.
- Session tokens and authenticated browser sessions.
- Complaint records, citizen ownership and officer assignments.
- Administrative audit history.
- SQLite database files and backup copies.
- Integrity of complaint status transitions and account roles.

## Main threats and current controls

| Threat | Current controls |
|---|---|
| Privilege escalation during public registration | Registration accepts only email/password and always creates the citizen role. |
| Unauthorized complaint access | Citizen ownership checks; officer assignment checks; administrator-only global access. |
| Session theft/replay | Random session tokens; only SHA-256 token hashes stored; HttpOnly and SameSite=Strict cookie; eight-hour expiry; logout/deactivation revocation. |
| Cross-site state changes | Origin validation, Fetch Metadata checks, no CORS and SameSite=Strict cookies. |
| Host-header / DNS-rebinding abuse | Loopback binding and Host validation against local host and listening port. |
| Oversized or malformed input | Header, URL and JSON body size limits; UTF-8 and JSON parsing checks; strict field allowlists and field validation. |
| Write abuse | Per-remote-address write rate limit with Retry-After response. |
| Sensitive internal error disclosure | Generic 500 response; detailed server-side diagnostic log; request correlation ID. |
| Unauthorized administrative changes | Admin role checks, self-deactivation protection and administrator audit log. |
| Database corruption / failed recovery | Transactional migrations and writes; integrity/FK verification; validated backup and pre-restore safety copy. |

## Security boundaries and known limitations

- The API binds to `127.0.0.1` and is intended for local development only.
- The local API uses HTTP, not TLS. Do not expose it on a network or reverse proxy.
- This project does not implement account email verification, MFA, self-service password recovery, centralized secret management or a production session store.
- Rate limiting is process-local and keyed by remote address; it is not a distributed abuse-prevention system.
- The API uses a local SQLite file. Backups and database files must be access-controlled and kept out of source control.
- The static GitHub Pages demo uses browser storage and should contain synthetic data only.

## Responsible testing

Use isolated databases and fictional accounts. Do not test against real citizen records. Before sharing a database or recording a demo, remove temporary accounts and ensure no passwords, session cookies, database files or backups are included in screenshots or commits.

For public deployment, follow the production prerequisites in [DEPLOYMENT.md](DEPLOYMENT.md) and complete an independent security review.
