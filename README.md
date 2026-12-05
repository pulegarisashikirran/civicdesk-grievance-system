# CivicDesk — Public Grievance Redressal System

[![CI](https://github.com/pulegarisashikirran/civicdesk-grievance-system/actions/workflows/c-ci.yml/badge.svg?branch=civicdesk-reliability-upgrades)](https://github.com/pulegarisashikirran/civicdesk-grievance-system/actions/workflows/c-ci.yml)

**A data-structures-driven complaint management system built in C99, with a browser demo and an optional Node.js REST API.**

CivicDesk models how public-service complaints can be registered, prioritised, tracked, searched and reported. The C application combines three linked-list priority queues, per-complaint status histories, a stack-based undo feature and a self-balancing AVL tree. Five sorting algorithms and three search approaches support reporting and performance comparisons. A local REST API provides SQLite persistence, password-hashed accounts, session authentication and citizen/officer/admin authorization. Administrators assign complaints to officers; officers can only view and update their assigned work. When served from the API origin, the browser dashboard can connect to it; the hosted GitHub Pages demo continues to use localStorage.

<details>
<summary><strong>Project at a glance</strong></summary>

| | |
|---|---|
| Core language | C99 (manual memory management; no external C libraries) |
| Browser demo | HTML, CSS and JavaScript |
| Optional API backend | Node.js built-in HTTP server and SQLite storage |
| Data structures | Linked lists, FIFO queues, stack and AVL tree |
| Algorithms | Linear search, binary search and five sorting algorithms |
| Automated verification | C, browser JavaScript, API and Playwright end-to-end suites |
| CI | GitHub Actions, including AddressSanitizer and UndefinedBehaviorSanitizer |
| Project scope | Educational, single-user demonstration; not connected to a government system |

</details>

**[▶ Open the live browser demo](https://pulegarisashikirran.github.io/civicdesk-grievance-system/)** · [Browse source code](https://github.com/pulegarisashikirran/civicdesk-grievance-system/tree/civicdesk-reliability-upgrades) · [View development commits](https://github.com/pulegarisashikirran/civicdesk-grievance-system/commits/civicdesk-reliability-upgrades/)

**Technical guides:** [Architecture and data flow](docs/ARCHITECTURE.md) · [REST API reference](docs/API.md) · [Testing and CI](docs/TESTING.md) · [Deployment guide](docs/DEPLOYMENT.md) · [Release checklist](docs/RELEASE_CHECKLIST.md) · [Demo walkthrough](docs/DEMO_WALKTHROUGH.md) · [Security notes](docs/SECURITY.md) · [Performance and scalability](docs/PERFORMANCE.md) · [Resume and interview guide](docs/PORTFOLIO.md) · [Project presentation kit](docs/PRESENTATION.md) · [Internship application pack](docs/INTERNSHIP_APPLICATION.md) · [Technical interview preparation](docs/INTERVIEW_PREP.md)

The C99 console application is the original data-structures implementation. The JavaScript browser demo uses localStorage when opened from GitHub Pages or browser-storage mode. For local full-stack development, the Node.js API also serves the dashboard at `http://127.0.0.1:4174/`; selecting **Connect API** switches dashboard data operations to the REST backend. The C executable remains independent. All sample names, areas and complaints are fictional. No data is sent to a real government system.

## What is implemented

* Console application in standard **C99** with no external libraries; every data structure is built by hand with `malloc` and pointers (no built-in container libraries, no ready-made containers).
* Complaint registration with a generated unique ID, citizen name, area, department and priority (Urgent / High / Normal).
* Three FIFO queues (one per priority) with a "process next complaint" action that always serves the highest non-empty priority.
* A singly linked list per complaint that records the full status trail: Filed → Assigned → In Progress → Resolved, with dates and remarks.
* Undo of the last status update using a linked-list stack.
* A self-balancing AVL tree keyed by complaint ID for guaranteed logarithmic lookup and sorted listing (in-order traversal).
* Search by complaint ID (AVL search and binary search), and by citizen name or area (linear search, case-insensitive).
* Reports sorted by pending days, area, complaint ID or priority using five implemented algorithms: bubble, selection, insertion, merge and quick sort, all working on the same comparator-based interface.
* Benchmarks for all five sorting algorithms and three search methods, plus a standalone 1,000–50,000-record AVL and priority-queue scalability benchmark.
* Pending-day calculation that stops counting once a complaint is resolved.
* 12 pre-loaded sample complaints (some already in progress or resolved) so every feature can be demonstrated immediately.
* Save and load: all complaints, with their full status history, can be written to a plain text file and loaded back, so data survives closing the program.
* Optional REST API (`api/server.cjs`): health check, complaint creation/list/detail, sequential status updates, request validation and transactional SQLite storage with versioned schema migrations and backup/recovery, using Node.js built-in modules only.
* 39 automated C tests and 51 combined browser JavaScript/API tests cover data structures, algorithms, API validation, persistence, authentication, authorization, security and system rules.
* SQLite schema migrations are versioned and transactional; a maintenance CLI creates validated backups and restores them with a pre-restore safety copy.
* 5 Playwright browser end-to-end tests exercise complaint filing, priority processing, status updates, undo, dashboard metrics, browser persistence, CivicDesk file import/export, authenticated role workflows, admin staff assignment, audit logging, timeline attribution and a narrow mobile viewport.
* Complete memory clean-up on exit: every node and complaint is freed; GitHub Actions runs the C test suite with AddressSanitizer and UndefinedBehaviorSanitizer.

## Data Structures & Algorithms — Topics Used, Locations & Logic

CivicDesk is architected around six foundational data structures and classical algorithms. Each one is used for the job it is best suited to.

### Quick Reference Matrix

| Required Topic | File Location | Data Structure / Function | Role in CivicDesk | Time / Space Complexity |
|---|---|---|---|---|
| Linear Search | `search_sort.c` | `linear_search()` | Finds complaints by citizen name or area in the full complaint array | O(n) Time / O(1) Space |
| Binary Search | `search_sort.c` | `binary_search()` | Finds a complaint by ID in the array sorted by ID | O(log n) Time / O(1) Space |
| Singly Linked List (SLL) | `status_list.c` | `StatusNode`, `StatusHistory` | Chronological status trail of each complaint | O(1) Append / O(k) Remove last / O(k) Space (k ≤ 4) |
| Queue (Linked List) | `queues.c` | `QueueNode`, `LinkedQueue` | Strict first-in, first-out waiting line for complaints | O(1) Enqueue/Dequeue / O(n) Space |
| Priority handling (3 queues) | `queues.c` | `PriorityQueueManager` | Serves Urgent before High before Normal, FIFO inside each level | O(1) per operation (3 fixed queues) |
| Stack (Linked List) | `undo_stack.c` | `StackNode`, `UndoStack` | Remembers status updates so the latest one is undone first | O(1) Push/Pop/Peek / O(n) Space |
| AVL Tree | `bst.c` | `BSTNode`, `ComplaintBST` | Self-balancing ID index; in-order traversal gives sorted output | O(log n) Worst Search & Insert / O(n) Space |
| Bubble Sort | `search_sort.c` | `bubble_sort()` | Sorts reports using adjacent swaps with early termination | O(n²) Worst/Avg, O(n) Best / O(1) Space |
| Selection Sort | `search_sort.c` | `selection_sort()` | Sorts reports by selecting successive minimum values in place | O(n²) Comparisons, O(n) Swaps / O(1) Space |
| Insertion Sort | `search_sort.c` | `insertion_sort()` | Sorts reports by inserting each item into a sorted prefix | O(n²) Worst, O(n) Best / O(1) Space |
| Merge Sort | `search_sort.c` | `merge_sort()` | Stable divide-and-conquer sorting for large complaint lists | O(n log n) Time / O(n) Space |
| Quick Sort | `search_sort.c` | `quick_sort()` | In-place Hoare-partitioned sorting; smaller side recursed first | O(n log n) Avg, O(n²) Worst / O(log n) Space |

### Detailed Breakdown of Topics, Usage & Underlying Logic

#### 1. Linear Search

* **Where Used:**
  * `search_sort.c` (`linear_search`, with the match functions `match_name`, `match_area`, `match_id`)
  * Called from the Search menu in `main.c` to find complaints by citizen name or area.
  * Also used by the benchmark as the baseline for ID lookup.
* **Logic:**
  * Starts at index `0` and steps through every complaint up to `n − 1`.
  * Calls a match function through a function pointer (for example "does the name contain this text, ignoring case?"). Every match is copied into an output array.
  * Does not require the data to be ordered or indexed, which is why it is used for fields that are not the BST key.
  * Worst and average time complexity: O(n); space complexity: O(1).

#### 2. Binary Search

* **Where Used:**
  * `search_sort.c` (`binary_search`)
  * Called from the Search menu in `main.c` on the array returned by `bst_inorder()`, which is already sorted by complaint ID.
* **Logic:**
  * Operates only on an array sorted by complaint ID.
  * Keeps `low = 0` and `high = n − 1`. At each step it computes `mid = low + (high − low) / 2` (written this way to avoid integer overflow) and compares `sorted_items[mid]->cid` with the target.
  * If equal, the complaint is returned. If the middle ID is smaller, `low = mid + 1`; if larger, `high = mid − 1`. If the range becomes empty, `NULL` is returned.
  * Halves the candidate range in every iteration: O(log n) time. The iterative version needs only O(1) extra space.

#### 3. Singly Linked List (SLL)

* **Where Used:**
  * `status_list.c` (`StatusNode`, `StatusHistory`)
  * One `StatusHistory` is embedded inside every `Complaint` in `complaint.h`.
* **Logic:**
  * Each node holds `status`, `remarks`, `day` and a single `next` pointer.
  * `history_append()` links a new node after `tail` and moves `tail`, so adding a status takes O(1) time with no array resizing.
  * `history_display()` walks from `head` through `next` until `NULL`, printing the exact order in which things happened.
  * `history_remove_last()` (used by undo) walks to the node before `tail`, frees the tail and moves `tail` back. This is O(k) with k ≤ 4 statuses. The first node, "Filed", can never be removed.

#### 4. Queue Using Linked Lists (FIFO)

* **Where Used:**
  * `queues.c` (`QueueNode`, `LinkedQueue`)
* **Logic:**
  * Keeps `front` and `rear` pointers and a `size` counter.
  * `queue_enqueue()` links a node after `rear` in O(1). `queue_dequeue()` unlinks and frees the node at `front` in O(1), and resets `rear` to `NULL` when the queue becomes empty.
  * Guarantees fairness: among complaints of the same priority, the one filed earlier is always processed first.

#### 5. Priority Handling with Three Queues

* **Where Used:**
  * `queues.c` (`PriorityQueueManager`)
  * Called through `grievance_system.c` when a complaint is filed (enqueue) and from `main.c` when "Process next complaint" is chosen (`pqm_dequeue_next`).
* **Logic:**
  * Holds one `LinkedQueue` each for **Urgent**, **High** and **Normal** in an array indexed by the `Priority` enum.
  * `pqm_enqueue()` places the complaint in the queue matching its priority.
  * `pqm_dequeue_next()` checks Urgent, then High, then Normal, and returns the front of the first non-empty queue.
  * Result: urgent complaints are never stuck behind routine ones, and order inside each level stays strictly first-in, first-out. No heap is needed because the number of priority levels is fixed.

#### 6. Stack Using Linked Lists (LIFO)

* **Where Used:**
  * `undo_stack.c` (`StackNode`, `UndoStack`)
  * Integrated in `main.c`: `update_status` pushes, `undo_last` pops.
* **Logic:**
  * `top` points to the most recent node. `undo_push()` allocates a node whose `next` is the old top and then makes it the new top, in O(1).
  * Every status update pushes a record `(complaint ID, previous status, new status)`.
  * "Undo" pops the most recent record, finds the complaint through the BST, and calls `history_remove_last()` on its status list. Last in, first out means the latest change is always the first one reversed.
  * `undo_peek()` and `undo_is_empty()` are also O(1).

#### 7. AVL Tree (self-balancing binary search tree)

* **Where Used:**
  * `bst.c` (`BSTNode`, `ComplaintBST`)
  * One tree holds every complaint; `main.c` uses it for ID search, status updates, undo and history.
* **Logic:**
  * Each node points to one complaint. IDs smaller than the node go to the left subtree, larger IDs to the right.
  * `bst_insert()` recursively inserts by ID, rejects duplicates, updates subtree heights and applies rotations when needed. `bst_search()` follows a single root-to-node path.
  * `bst_inorder()` visits left, node, right, which always yields complaints sorted by ID with no separate sorting step. This array also feeds binary search.
  * AVL rotations maintain a height difference of at most one between each node's left and right subtrees. All four rotation cases (left-left, right-right, left-right and right-left) are handled. Sorted insertion is tested with 1,000 sequential IDs to verify that the tree remains logarithmic in height.
  * Search and insert: O(log n) worst case. In-order traversal takes O(n).

#### 8–12. Five Sorting Algorithms

Implemented in `search_sort.c` and interactively selectable in the **Sort and view reports** menu. Every sort has the same signature, `void sort(Complaint **items, int n, CmpFn cmp)`, sorts the array in place, and orders by a comparator function pointer. The menu always sorts a copy, so the original data is never modified.

1. **Bubble Sort (`bubble_sort`):**
   * Repeatedly compares adjacent elements and swaps them if they are out of order.
   * Includes an early-termination optimisation: if a full pass makes no swap, sorting stops (O(n) best case). Worst and average: O(n²).
2. **Selection Sort (`selection_sort`):**
   * Splits the array into a sorted prefix and an unsorted suffix.
   * Each pass finds the smallest element in the unsorted part and swaps it into position. Only O(n) swaps, but O(n²) comparisons.
3. **Insertion Sort (`insertion_sort`):**
   * Builds the sorted array from left to right, shifting larger elements right until the correct slot opens for the current element.
   * Adaptive: O(n) on nearly sorted data, O(n²) worst case.
4. **Merge Sort (`merge_sort`):**
   * Splits the range at `mid = lo + (hi − lo) / 2`, sorts each half recursively and merges the two sorted halves into a temporary buffer.
   * Takes the left element when keys are equal (`<= 0`), so equal keys keep their order (stable). Guaranteed O(n log n) on every input, with O(n) extra space for the buffer.
5. **Quick Sort (`quick_sort`):**
   * Divide-and-conquer with Hoare partitioning around the middle element, working in place.
   * Always recurses into the smaller partition first and loops over the larger one, which keeps the recursion depth at O(log n). Average time O(n log n); worst case O(n²). Hoare partitioning handles many equal keys (such as equal pending days) without degrading.

Reports can be sorted by **pending days** (longest first), **area**, **complaint ID** or **priority**. The chosen algorithm and its running time in milliseconds are printed under every report.

#### How the structures work together

The BST is the master index of all complaints. The three queues hold only the complaints still waiting to be processed. Each complaint carries its own status linked list, and the undo stack remembers recent status updates so they can be reversed. A plain array of all complaints supports linear search and the sorting reports. The binary search runs over the AVL tree's in-order array. `grievance_system.c` owns all of these and frees them together on exit.

## How a Complaint Flows Through the System

1. A citizen's complaint is entered through **File a new complaint**. A random unused 4-digit ID is generated; if all 9,000 IDs are occupied, registration is rejected instead of retrying forever.
2. The complaint is inserted into the **BST** and placed in the **Urgent / High / Normal queue**. Its **status list** starts with "Filed".
3. **Process next complaint** takes the first complaint from the highest non-empty queue and appends "Assigned" to its status list.
4. **Update complaint status** moves a processed complaint to "In Progress" or "Resolved". The new status is appended to the linked list and a record is pushed on the **undo stack**. Complaints still waiting in a queue cannot be updated, so the queues always stay consistent.
5. If a wrong status was entered, **Undo** pops the stack and removes that status.
6. **Search** finds complaints by ID (BST or binary search) or by name or area (linear search), and **View status history** prints the full trail.
7. **Sort and view reports** ranks complaints by the chosen field with the chosen algorithm and shows how long it took.

## How Pending Days and Status Tracking Work

CivicDesk tracks how long every complaint has been open. Dates are stored as day numbers (days since 1 January 1970) and converted back to `YYYY-MM-DD` only for display.

1. **Open complaints:**
   * Pending days = today's day number − the day the complaint was filed.
   * The value is recalculated every time it is displayed or used as a sort key.
2. **Resolved complaints:**
   * Once the latest status is "Resolved", counting stops at the day of that status.
   * Pending days = resolution day − filing day, so resolved complaints no longer look overdue.
3. **Live visibility:**
   * The main menu always shows how many complaints are waiting in each queue.
   * Every table shows ID, name, area, department, priority, current status and pending days. **View status history** shows the dated trail, including remarks entered by the officer.

## Menu Options

| Option | Purpose |
|---|---|
| `1` File a new complaint | Register a complaint, generate its ID, add it to the AVL tree and the right queue |
| `2` Process next complaint | Dequeue the highest-priority complaint and mark it "Assigned" |
| `3` Update complaint status | Move a processed complaint to In Progress or Resolved, with optional remarks |
| `4` Undo last status update | Pop the stack and remove the latest status |
| `5` Search complaints | Search by ID (BST), ID (binary search), citizen name or area (linear search) |
| `6` View status history | Print the full status trail of one complaint |
| `7` Sort and view reports | Sort by pending days, area, ID or priority with any of the five algorithms |
| `8` Benchmark | Time all sorts and searches on random data |
| `9` Save complaints to a file | Write every complaint and its status history to a text file (default `civicdesk_data.txt`) |
| `10` Load complaints from a file | Replace the current data with the contents of a saved file; invalid files are rejected and nothing changes |
| `0` Exit | Quit the program |

## Complexity Summary

### Searching Algorithms

| Algorithm | Best Time | Average Time | Worst Time | Space |
|---|---|---|---|---|
| Linear Search | O(1) | O(n) | O(n) | O(1) |
| Binary Search (iterative) | O(1) | O(log n) | O(log n) | O(1) |
| AVL Tree Search | O(1) | O(log n) | O(log n) | O(1) |

### Sorting Algorithms

| Algorithm | Best Time | Average Time | Worst Time | Auxiliary Space |
|---|---|---|---|---|
| Bubble Sort | O(n)\* | O(n²) | O(n²) | O(1) |
| Selection Sort | O(n²) | O(n²) | O(n²) | O(1) |
| Insertion Sort | O(n) | O(n²) | O(n²) | O(1) |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) |
| Quick Sort | O(n log n) | O(n log n) | O(n²) | O(log n)\*\* |

\* Bubble sort reaches O(n) only with the early-exit check on already sorted data.
\*\* Recursion always continues into the smaller partition first, so the stack depth stays O(log n).

## Data File Format

Option 9 writes a plain text file that can be opened in any editor. Each line has fields separated by the `|` character:

```
CIVICDESK 1
C|4821|Ravi|Shadnagar|Water Supply|0|20753
S|1|20755|Assigned to Water Supply department
C|1307|Anita|Gachibowli|Electricity|1|20750
```

* `C` lines hold one complaint: ID, name, area, department, priority (0 Urgent, 1 High, 2 Normal) and the filing day.
* `S` lines hold a later status of the complaint above them: status (1 Assigned, 2 In Progress, 3 Resolved), the day, and the remarks. The first status, Filed, is implied by the `C` line.
* Days are stored as day numbers (days since 1 January 1970).
* The `|` character and line breaks cannot be stored inside a field, so they are replaced with spaces when saving.
* On loading, the whole file is checked first. If any line is invalid, nothing is changed.

## Local Development

### Requirements

- GCC, Clang or MinGW C compiler supporting C99.
- Git (to clone the repository).
- No external libraries or dependencies are required.

### 1. Clone the Repository

```bash
git clone https://github.com/pulegarisashikirran/civicdesk-grievance-system.git
cd civicdesk-grievance-system
```

### 2. Build and Run

**Option A: Using Make**

If GNU Make is installed:

```bash
make
```

On Linux/macOS:

```bash
./civicdesk
```

On Windows PowerShell:

```powershell
.\civicdesk.exe
```

**Option B: Compile Directly Using GCC**

This method does not require Make.

Linux/macOS:

```bash
gcc -std=c99 -Wall -Wextra -O2 -o civicdesk main.c util.c status_list.c complaint.c bst.c queues.c undo_stack.c search_sort.c sample_data.c grievance_system.c
./civicdesk
```

Windows (MinGW):

```powershell
gcc -std=c99 -Wall -Wextra -O2 -o civicdesk.exe main.c util.c status_list.c complaint.c bst.c queues.c undo_stack.c search_sort.c sample_data.c grievance_system.c
.\civicdesk.exe
```

### 3. Run Automated Tests

Using Make:

```bash
make test
```

Or compile directly with GCC:

```bash
gcc -std=c99 -Wall -Wextra -O2 -o test_civicdesk test_civicdesk.c util.c status_list.c complaint.c bst.c queues.c undo_stack.c search_sort.c sample_data.c grievance_system.c
```

Linux/macOS:

```bash
./test_civicdesk
```

Windows PowerShell:

```powershell
.\test_civicdesk.exe
```

### 4. Optional Memory Check

On systems with AddressSanitizer and UndefinedBehaviorSanitizer support:

```bash
gcc -std=c99 -g -fsanitize=address,undefined -o civicdesk_check main.c util.c status_list.c complaint.c bst.c queues.c undo_stack.c search_sort.c sample_data.c grievance_system.c
./civicdesk_check
```

The benchmark option (menu item 8) runs the sorting and searching algorithms on generated complaint data. Larger datasets take longer because Bubble, Selection and Insertion Sort have O(n²) time complexity. For larger AVL and queue workloads, see the [standalone scalability benchmark](docs/PERFORMANCE.md).

### Benchmark methodology

CivicDesk benchmarks all five sorting algorithms at 1,000, 5,000 and 10,000 complaints. It also compares Linear Search, Binary Search and AVL Tree Search using 500 lookups in a dataset of 20,000 complaints.

To reduce the effect of one unusually fast or slow measurement, each algorithm is timed three times and the **median** is reported. Sorting input arrays are copied before the timer starts, so the reported sort time excludes the cost of preparing a fresh input array. The generated datasets use fixed seeds so repeated runs use reproducible input data.

The program uses the C `clock()` CPU-time timer and displays milliseconds to two decimal places. Very short operations may therefore display as `0.00 ms`; this means the measurement is below the displayed precision, not that the operation took literally no time.

**How to run:** Build and launch the C application, choose menu option `8`, and record the output along with your processor, operating system and compiler version before publishing machine-specific performance results. Actual timings vary with hardware, compiler optimization and system load.

#### Recorded local results

The following measurements were captured from a local Windows run using the optimized C build. Each value is the median of three runs, in milliseconds.

**Sorting**

| Complaints | Bubble Sort | Selection Sort | Insertion Sort | Merge Sort | Quick Sort |
|---:|---:|---:|---:|---:|---:|
| 1,000 | 39.00 | 31.00 | 15.00 | 1.00 | 1.00 |
| 5,000 | 1,311.00 | 1,002.00 | 482.00 | 4.00 | 5.00 |
| 10,000 | 5,513.00 | 3,966.00 | 2,288.00 | 9.00 | 13.00 |

**Searching**

| Algorithm | Dataset | Lookups | Median time |
|---|---:|---:|---:|
| Linear Search | 20,000 complaints | 500 | 30.00 ms |
| Binary Search | 20,000 complaints | 500 | 0.00 ms |
| AVL Tree Search | 20,000 complaints | 500 | 1.00 ms |

The AVL tree height was 17 for this generated dataset. Binary Search's displayed `0.00 ms` indicates a time below the output's two-decimal precision.

**Observations:** The quadratic sorting algorithms take substantially longer as the input grows, while Merge Sort and Quick Sort remain much faster on these generated datasets. The search measurements also show why linear scanning can be more expensive than searching an indexed or sorted collection. These are observations from this one local environment, not universal performance guarantees.


## Performance and scalability benchmark\n\nA separate tool measures AVL insertion/search and priority-queue enqueue/dequeue at 1,000, 10,000 and 50,000 complaints. It reports the median of three deterministic runs, AVL height and an explicitly labelled structural memory estimate. See [docs/PERFORMANCE.md](docs/PERFORMANCE.md) for the workload, interpretation and Windows/Linux build commands.\n\n## Sample Outputs


### Recorded local scalability results

The optimized Windows/GCC run processed up to **50,000 complaints**. Median of three runs:

| Complaints | AVL insert | AVL search | Queue add | Queue drain | AVL height |
|---:|---:|---:|---:|---:|---:|
| 1,000 | 0.00 ms | 1.00 ms | 0.00 ms | 0.00 ms | 12 |
| 10,000 | 7.00 ms | 15.00 ms | 1.00 ms | 1.00 ms | 16 |
| 50,000 | 45.00 ms | 141.00 ms | 6.00 ms | 4.00 ms | 19 |

At 50,000 complaints, AVL search performed 250,000 successful lookups. The estimated structural footprint was 10,800,000 bytes; this is **not measured RAM/RSS**. Values displayed as 0.00 ms are below timer precision. Full methodology and caveats: [Performance results](docs/PERFORMANCE.md).

### 1. Main Menu
![Main Menu](screenshots/main-menu.png)

### 2. Complaint Management
![File Complaint](screenshots/file-complaint.png)
![Process Complaint](screenshots/complaint-processing.png)
![Update Status](screenshots/status-update.png)
![Undo Status](screenshots/undo-status.png)

### 3. Search and Reports
![Search Results](screenshots/search-results.png)
![Status History](screenshots/status-history.png)
![Sorted Reports](screenshots/sorted-reports.png)

### 4. Performance Benchmark
![Benchmark Results](screenshots/benchmark-results.png)

### 5. Data Persistence
![Save Data](screenshots/save-data.png)
![Load Data](screenshots/load-data.png)

## Main files

```
main.c                Menu-driven interface (input handling, printing, menu actions)
grievance_system.h/.c Connects BST + queues + undo stack + complaint array; owns and frees them; saves and loads data files
complaint.h/.c        Complaint record (owns a StatusHistory), priorities, departments
status_list.h/.c      Singly linked list for each complaint's status history
queues.h/.c           LinkedQueue (FIFO) and PriorityQueueManager (Urgent / High / Normal)
undo_stack.h/.c       Linked-list stack used for undo
bst.h/.c              Binary Search Tree of complaints keyed by ID
search_sort.h/.c      linear_search, binary_search, five sorts, comparators, benchmarks
sample_data.h/.c      12 sample complaints and a random complaint generator for benchmarks
util.h/.c             Safe allocation, string helpers, date conversion
test_civicdesk.c      39 automated C tests for the structures, algorithms, data files and system rules\ntools/scalability_benchmark.c  Standalone repeatable AVL and queue benchmark
 tests/civicdesk.test.cjs 19 automated JavaScript tests for browser-side data structures and algorithms
 .github/workflows/c-ci.yml Builds, tests and runs C memory-safety checks on GitHub Actions
Makefile              Builds civicdesk and test_civicdesk
index.html            Web demo (JavaScript version of the same logic, hosted on GitHub Pages)
README.md             This document
LICENSE               MIT License
```

## Important limits / future improvement

* Data lives in memory and is lost when the program closes unless it is saved with option 9. Several users or programs cannot share the data; that would need a server and a database.
* The AVL tree self-balances after insertion, guaranteeing O(log n) search and insertion even for sorted IDs. Deletion and more extensive randomized stress tests are potential future improvements.
* Priority has only three fixed levels. A heap-based priority queue would allow finer ranking, for example by pending days within a priority.
* Undo covers status updates only; filing and processing a complaint cannot be undone.
* Text fields have fixed maximum lengths (names and areas up to 31 characters, department up to 23, remarks up to 63). Console input longer than its buffer is rejected rather than silently accepted.
* The interface is a console menu. A web or desktop front end would let citizens file and track complaints themselves.

## Scope and handoff status

The requested direction is a complaint-management project built only on the topics covered in the Data Structures course: searching, sorting, linked lists, stack, queue and BST, at a moderate difficulty level. The system is a classroom demonstration and not a replacement for a real government grievance portal.

**Implemented in this version:** complaint registration; three-level priority queues; status history with linked lists; undo with a stack; AVL tree index; AVL, binary and linear search; five sorting algorithms with timing; benchmark; sample data; saving and loading of data files; automated tests; full memory clean-up.

**Automated test coverage:** The 39-test C suite covers data structures, searching, sorting, queue priorities, undo operations, and file persistence. They check that every sorting algorithm produces the same order as a reference sort on arrays of 0, 1, 2, 50 and 400 items for every sort field, and that all five algorithms preserve the input elements and correctly sort 25 deterministic random datasets (five sizes, five seeds) across all four sort fields, that quick sort handles sorted and reversed input, that merge sort is stable, that AVL search and binary search agree for every complaint, that queues serve Urgent before High before Normal and keep first-in-first-out order inside a level, that undo restores earlier statuses in reverse order and never removes "Filed", that duplicate IDs are rejected, that the system grows past its initial capacity, and that an empty system, an empty tree, the queue counts and the history dates after an undo behave correctly, that saving and then loading a data file restores every complaint, its status history and the queue order, and that invalid or missing files, including future-dated complaint and status records, are rejected without changing the current data; null system pointers, null paths and empty paths are rejected safely; a 10,000-complaint integration stress test checks array growth, AVL lookup and exact priority/FIFO draining; oversized data-file records are rejected without replacing existing data.

**Still pending / sensible next steps:** sharing data between programs through a server and a database, AVL deletion support, and more tests for menu input handling.

**JavaScript test coverage:** The 19-test suite checks status history, pending days, FIFO and priority queues, undo-stack behavior, BST operations, linear and binary search, all five sorting algorithms, empty/single-item inputs, merge-sort stability, complaint form validation, keyboard activation, skip navigation, and accessible complaint-row selection. GitHub Actions runs both test suites and also compiles and runs the C suite with AddressSanitizer and UndefinedBehaviorSanitizer.

## Browser dashboard

The browser dashboard displays live overview metrics for total, waiting, active and resolved complaints, plus a resolution-rate indicator that updates after each action. These metrics are calculated from complaint status history and are covered by a dedicated JavaScript test. The browser form limits names and areas to 31 characters, validates department and priority values, and caps the browser dataset at 10,000 complaints. Data imports are limited to 5 MB and are checked against the same field rules before replacing current data.

## Project purpose

Educational demonstration of queues, singly linked lists, stacks, binary search trees, linear and binary search, and five classical sorting algorithms applied to a realistic public-service problem, implemented in C with manual memory management. It does not handle real citizen data.

## License

This project is licensed under the [MIT License](LICENSE).


## Browser end-to-end tests

The browser suite uses Playwright and Chromium to test the actual dashboard in a local test server.

Run it locally after installing Playwright:

On Windows PowerShell, the `.cmd` launchers avoid PowerShell execution-policy blocks on the `.ps1` wrappers. On macOS/Linux, use `npm` and `npx`.


```powershell
npm.cmd install --no-save @playwright/test
npx.cmd playwright install chromium
npx.cmd playwright test
```

The suite checks the main citizen/officer workflow, dashboard metric updates, persistence after refresh, and importing/exporting the shared `CIVICDESK 1` data format. GitHub Actions runs these browser tests separately from the C and JavaScript unit-test jobs.


## Node.js development commands

Node.js 22.5 or newer is required for the local SQLite API. Install the development dependency once with `npm install`, then run the JavaScript and API suite with `npm test`, or the browser suite with `npm run test:e2e`. Run both with `npm run test:all`. The standalone C test suite is built and run using the commands above. See [Deployment](docs/DEPLOYMENT.md) for local setup and the important restriction that the API must not be exposed publicly.
