# CivicDesk Internship Application Pack

Use this document to present CivicDesk accurately when applying for software engineering, backend, systems or general software development internships. Tailor the wording to each role; do not list technologies you cannot explain.

## Project entry for a one-page resume

**CivicDesk — Public Grievance Redressal System** | C99, Data Structures & Algorithms, JavaScript, Node.js, SQLite, Playwright, GitHub Actions

- Developed a C99 complaint-management system using priority-based linked FIFO queues, an AVL-tree index, linked-list status histories and a stack-based undo mechanism.
- Implemented complaint validation and persistence, linear and binary search, and five sorting algorithms; added a JavaScript dashboard for filing, tracking, search, sorting and import/export.
- Built an optional Node.js REST API with transactional SQLite persistence, versioned migrations, authenticated citizen/officer/admin roles, officer assignment, audit logs and backup verification.
- Added automated C, browser JavaScript, API and Playwright end-to-end tests, plus GitHub Actions checks including AddressSanitizer and UndefinedBehaviorSanitizer.

**Before using:** Run the current tests, verify the counts on your checked-out branch and remove any bullet you cannot confidently explain in an interview.

## Short project summary for application forms

CivicDesk is an educational grievance-management application demonstrating core data structures in C99, a JavaScript browser dashboard and an optional authenticated Node.js/SQLite API. It includes priority queues, AVL indexing, status history, undo, search and sorting, role-based complaint workflows, audit logs, persistence and automated tests.

## Skills this project can demonstrate

| Skill area | Evidence in this repository |
|---|---|
| C programming | C99 modules, pointers, dynamic memory, file persistence |
| Data structures | Linked lists, FIFO queues, stack, BST/AVL tree |
| Algorithms | Search, five sorting algorithms, AVL rotations and complexity analysis |
| JavaScript | Browser dashboard and automated tests |
| Backend fundamentals | HTTP routes, validation, authentication, authorization and error handling |
| Database fundamentals | SQLite, transactions, schema migrations, indexes and backup/restore |
| Testing | Node test runner, Playwright, C tests and CI |
| Engineering practices | Git branches, documentation, security boundaries and reproducible commands |

List only skills that you can explain and reproduce independently. This project does not, by itself, demonstrate professional experience with cloud deployment, distributed systems, production operations or real government integrations.

## GitHub links to include

- Repository: https://github.com/pulegarisashikirran/civicdesk-grievance-system
- Development branch: https://github.com/pulegarisashikirran/civicdesk-grievance-system/tree/civicdesk-reliability-upgrades
- Live browser demo: https://pulegarisashikirran.github.io/civicdesk-grievance-system/
- Project presentation: [PRESENTATION.md](PRESENTATION.md)
- Portfolio and interview guide: [PORTFOLIO.md](PORTFOLIO.md)
- Architecture: [ARCHITECTURE.md](ARCHITECTURE.md)
- Demo walkthrough: [DEMO_WALKTHROUGH.md](DEMO_WALKTHROUGH.md)

The live demo is browser-local. The authenticated SQLite API runs locally and is not publicly deployed. Explain this distinction if asked.

## Short recruiter message template

Subject: Application for Software Development Internship

Hello,

I am interested in the Software Development Internship opportunity. I am building my programming and software engineering skills through projects such as CivicDesk, an educational grievance-management system developed with C99, data structures and algorithms, JavaScript, and an optional Node.js/SQLite API.

The project includes priority queues, AVL indexing, authenticated role-based workflows, automated testing and CI. I would appreciate the opportunity to be considered and to discuss how my skills could contribute to your team.

Thank you for your time.

Regards,  
[Your Name]

Personalize this message for the company and role. Do not send it unchanged to every recruiter.

## Interview preparation priorities

1. **Explain the C implementation:** draw a priority queue, linked-list history, undo stack and AVL tree from memory.
2. **Trace one operation:** show how a complaint is registered, queued, processed and indexed.
3. **Explain complexity:** compare linear search, binary search and AVL lookup; explain average and worst-case quick sort.
4. **Explain API authorization:** describe what citizens, officers and administrators may do, and where the server enforces those boundaries.
5. **Explain SQLite reliability:** describe transactions, migrations, backup verification and why restore practice uses an isolated database.
6. **Explain tests:** identify what C tests, API tests and browser E2E tests each prove.
7. **Explain limitations:** C storage, browser localStorage and API SQLite are separate; the public Pages demo is browser-only; the API is local-only and the project is not a production government service.

## Application readiness checklist

- [ ] Resume has a concise project entry with only defensible claims.
- [ ] GitHub profile links to the repository and live browser demo.
- [ ] README setup and test commands are understood.
- [ ] Latest local C, JavaScript/API and Playwright tests pass.
- [ ] GitHub Actions for the current branch commit has passed.
- [ ] Genuine screenshots are captured and contain no credentials or personal data.
- [ ] A five-minute demo has been rehearsed.
- [ ] You can explain at least one data structure and one API security decision without reading notes.
- [ ] Each application message is tailored to the role.

## Project scope statement

CivicDesk is an educational project using fictional/sample data. It is not connected to a government service, is not a public production deployment and should not be used to process real citizens' personal information.
