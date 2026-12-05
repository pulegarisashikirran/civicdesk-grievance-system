# CivicDesk Technical Interview Preparation

This guide is based on the current source code. Practise explaining the design in your own words; do not memorize claims you cannot demonstrate.

## 1. Two-minute explanation

CivicDesk is an educational grievance-management system. Its original C99 application demonstrates data structures and algorithms: complaints are stored and processed using linked priority queues, status events are kept in a linked list, undo uses a stack, and complaint IDs are indexed in an AVL tree. It also implements linear and binary search and five sorting algorithms.

A separate JavaScript dashboard can use browser localStorage or connect to an optional local Node.js REST API. The API persists records in SQLite and adds authenticated citizen, officer and administrator roles, complaint ownership, officer assignment, audit logging, database migrations and backup/restore tools. The C console application is independent of the browser and API stores.

## 2. Explain the C data structures

### Priority queues — `queues.c`

- Each `LinkedQueue` stores `front`, `rear` and `size`.
- Enqueue allocates a node and attaches it at the rear. If the queue was empty, both front and rear point to the new node.
- Dequeue removes the front node. If that was the final node, rear is reset to NULL.
- Both operations take O(1) time because the queue stores front and rear pointers.
- `PriorityQueueManager` owns one FIFO queue per priority. `pqm_dequeue_next` checks priorities in enum order: Urgent, High, then Normal.

**Likely question: Why not sort all complaints by priority?**

A queue per priority makes insertion and removal straightforward and preserves arrival order within each priority. The manager only checks the small fixed set of priority queues to find the next complaint.

### AVL tree — `bst.c`

- The tree is ordered by complaint ID.
- A NULL subtree has height 0; a leaf has height 1.
- Height is updated as one plus the larger child height.
- Balance factor is left subtree height minus right subtree height.
- If the balance factor becomes greater than +1 or less than -1, insertion checks the inserted key's direction and applies LL, RR, LR or RL rotation.
- Rotations reconnect pointers and update the old root's height before the new root's height.
- Search follows the BST ordering and takes O(log n) time because the AVL tree stays balanced.

**Likely question: Why can the balance factor temporarily be +2?**

The AVL condition is that every node's final balance factor must be -1, 0 or +1. Insertion can temporarily make a node +2 or -2. That imbalance is the signal to rotate. After the appropriate rotation, the affected nodes return to an allowed balance.

### Status history — `status_list.c`

- Each complaint has a singly linked status history with head and tail pointers.
- Appending a status uses the tail pointer, so it takes O(1).
- History preserves the ordered status trail and its remarks/date.
- Removing the latest status walks to the node before the tail, so it takes O(k), where k is the history length. In this project the status sequence is short and bounded.

### Undo stack — `undo_stack.c`

- Push inserts a node at the top.
- Pop removes the top node and returns its saved record.
- Push and pop are O(1).
- LIFO matches undo semantics: the latest reversible operation is undone first.

## 3. Search and sorting

| Algorithm | Time complexity | Key condition / point |
|---|---:|---|
| Linear search | O(n) | Works on unsorted data |
| Binary search | O(log n) | Input must be sorted by the searched key |
| AVL search | O(log n) worst case | Uses the tree's ID ordering |
| Bubble sort | O(n²) worst case | This implementation stops early if a pass makes no swaps |
| Selection sort | O(n²) | Repeatedly selects the smallest remaining item |
| Insertion sort | O(n²) worst case; O(n) best case | Efficient on already/nearly sorted input |
| Merge sort | O(n log n) | Stable here because equal items are merged using <=; uses O(n) auxiliary storage |
| Quick sort | O(n log n) average; O(n²) worst case | This implementation uses Hoare partitioning |

**Likely question: Why does binary search fail on unsorted data?**

Binary search discards half the search range based on ordering. Without sorted input, that decision is not justified and the target may be discarded.

**Likely question: Is every sorting algorithm stable?**

No. In this implementation merge sort preserves equal-key order by taking from the left half when comparator values are equal. Do not claim all five algorithms are stable.

## 4. Explain the API and database

### Request lifecycle

1. The HTTP server receives a request and creates a request ID.
2. It validates the request URL, Host and Origin, and rejects cross-site mutations.
3. JSON body handling checks content type, UTF-8 validity and the 16 KB body limit.
4. The session cookie is resolved and the authenticated user's role is checked.
5. The route validates fields and permission before changing data.
6. SQLite stores complaint data and ordered status history; administrative account/assignment actions create audit entries.
7. Responses include a request ID. Unexpected server errors return a generic client-facing message while diagnostics are logged server-side.

### Authentication and authorization

- Passwords are stored as salted password hashes, not plaintext.
- The session token is random; the database stores a hash of the token.
- Sessions expire after eight hours.
- Public registration creates the citizen role; it does not allow a user to choose admin or officer.
- Citizens can access their own complaints.
- Officers can access complaints assigned to them.
- Administrators can manage accounts and complaint assignments.
- Deactivated accounts cannot continue using an active session.

**Likely question: Authentication vs authorization?**

Authentication establishes who the user is. Authorization checks what that authenticated user is allowed to do.

### SQLite reliability

- Schema migrations are versioned using `PRAGMA user_version`.
- Migrations use transactions so a failed migration can roll back.
- Complaint and history writes are kept consistent through database transactions.
- The maintenance CLI supports backup, verification and restore workflows.
- Restore practice should use an isolated database and preserve a safety copy.

## 5. Testing strategy

| Test layer | What it verifies |
|---|---|
| C test suite | Data structures, algorithms, validation, persistence and stress cases |
| Browser JavaScript tests | Browser-side logic, validation, metrics and helper behavior |
| API tests | Routes, validation, authentication, authorization, SQLite, migrations and security rules |
| Playwright E2E | Real browser workflows, role behavior, persistence and responsive viewport |
| GitHub Actions | Reproducible CI checks, including C sanitizers |

Use the current test counts from the latest run; counts change when tests are added. Never claim a test passed unless you have run it or verified the corresponding CI result.

## 6. Questions to answer aloud

Try answering each in 30–60 seconds before reading the notes.

1. What problem does CivicDesk model?
2. Why use a separate FIFO queue for each priority?
3. What happens to front and rear when the final queue node is removed?
4. What is the AVL balance factor formula?
5. Why can a node temporarily reach +2 after insertion?
6. Explain LL, RR, LR and RL rotations.
7. Why does AVL search remain O(log n)?
8. Why is a stack suitable for undo?
9. Why does the status list maintain a tail pointer?
10. What input condition does binary search require?
11. Which sorting algorithm implemented here is stable, and why?
12. What is the difference between authentication and authorization?
13. Why does public registration always create a citizen?
14. How does the API restrict an officer to assigned complaints?
15. Why store a hash of the session token rather than the token itself?
16. What does a database migration do?
17. Why use a transaction for complaint and history updates?
18. What does a Playwright end-to-end test prove that a unit test does not?
19. How do you verify a database backup?
20. What are the limitations of this project today?

## 7. Practical whiteboard exercises

Do these without opening the source first:

- Draw a queue with front/rear pointers and trace enqueue A, enqueue B, dequeue A, dequeue B.
- Insert complaint IDs 30, 20, 10 into an AVL tree. Identify the LL imbalance and draw the right rotation.
- Insert 10, 20, 30 and explain the RR case.
- Draw an LR case using 30, 10, 20 and show both rotations.
- Trace binary search for ID 40 in sorted IDs 10, 20, 30, 40, 50.
- Given statuses Filed → Assigned → In Progress, show what one undo operation removes.
- Explain how an officer request is rejected when the complaint is assigned to another officer.

## 8. Honest limitations to state

- C console, browser localStorage and API SQLite are separate stores; they do not synchronize.
- GitHub Pages hosts the browser-local demo, not the authenticated local API.
- The API is designed for loopback/local demonstration, not public exposure.
- The project uses fictional/sample data and is not integrated with a government service.
- A real production service would need additional security review, privacy controls, deployment/operations design, monitoring and load testing.

## 9. Suggested practice routine

1. Spend 15 minutes explaining queues, AVL, linked-list history and stack on paper.
2. Spend 15 minutes tracing one API request from browser to SQLite.
3. Spend 15 minutes answering the 20 questions aloud.
4. Spend 15 minutes demonstrating one complaint from creation to resolution.
5. Review only the questions you could not explain clearly.
