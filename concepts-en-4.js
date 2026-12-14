/* English overlay for concepts 18-20. Same index order as concepts-4.js. */
window.CONCEPTS_EN = window.CONCEPTS_EN || {};

CONCEPTS_EN[18] = [
{ t: "Two pointers",
  d: "Two indexes that walk the array from the ends (or at different speeds) avoid a double loop O(n²) and bring it down to O(n). It works on SORTED arrays (pair with a target sum), for reversing, for detecting palindromes and for removing duplicates in place. Ask yourself: can I discard one side based on a comparison?" },
{ t: "Sliding window",
  d: "You keep a window [start, end] that grows on the right and shrinks on the left when it stops meeting the condition. Each element enters and leaves only once: O(n). Use it for 'longest substring without repeats', 'maximum sum of k consecutive elements' or 'shortest subarray with sum >= S'." },
{ t: "Two Sum with HashMap",
  d: "The most asked problem. The naive solution with two loops is O(n²). With a 'value to index' map you solve it in ONE pass O(n): for each number you check whether you have already seen its complement. It is the template for every 'find a pair' or 'count previous occurrences' problem. Explain the time and memory complexity (O(n) extra)." },
{ t: "BFS on a grid",
  d: "Breadth-first search explores by 'layers' and therefore finds the SHORTEST PATH when every step costs the same. It uses a queue (`ArrayDeque`) and a visited set, which you mark ON ENQUEUE (not on dequeue) so you do not enqueue twice. On a grid the neighbors are the four moves. Complexity O(rows * columns). DFS (stack or recursion) is for traversing or counting components, not for the shortest path." },
{ t: "Binary search",
  d: "On SORTED data you discard half at every step: O(log n). Typical mistakes: computing `(lo + hi) / 2` (it can overflow: use `lo + (hi - lo) / 2`), mixing up `<` with `<=`, and not advancing `lo` or `hi` (infinite loop). Beyond arrays, it works for 'find the smallest answer that satisfies a condition' (minimum capacity, minimum speed). The library already has `Arrays.binarySearch` and `Collections.binarySearch`." },
{ t: "Top-K with a heap",
  d: "For the K largest of N elements do NOT sort everything (O(n log n)): keep a min-heap of size K and evict the smallest when it overflows. It costs O(n log k) and O(k) memory, and it also works for infinite streams. The logic is inverted: for the K LARGEST you use a heap of the SMALLEST. Typical question: the K most frequent words (first you count with a map)." },
{ t: "Dynamic programming: coin change",
  d: "DP applies when the problem has subproblems that REPEAT and an optimal solution built from optimal solutions of parts (substructure). Steps to explain it in an interview: 1) define what `dp[i]` means, 2) write the recurrence, 3) the base case, 4) the fill order, 5) the complexity. Alternative: recursion with memoization (`Map`). Here: the minimum number of coins to reach an amount.",
  w: "A recursive computeIfAbsent on a HashMap throws ConcurrentModificationException. Use an array or an if with get/put." },
{ t: "Stack: balanced parentheses and intervals",
  d: "The stack solves everything with a 'the last thing I opened is the first thing I close' structure: parentheses, expression evaluation, undo. Use `ArrayDeque`, not `Stack`. Check that it is not empty before `pop`. Parentheses is a classic question that also tests edge cases: empty string, only closers, extra openers." },
{ t: "Designing a class live: LRU Cache",
  d: "It is the most repeated 'design a data structure' exercise. There are two solutions: the short one with `LinkedHashMap` (the one on the collections card) and the 'from scratch' one, which combines a `HashMap` (O(1) access) with a doubly linked list (usage order, move and remove in O(1)). Show the short one first and, if asked, the full one. Clarify whether it must be thread-safe." },
{ t: "How to solve a problem out loud (5-step script)",
  d: "What they evaluate in a live session is your process, not just the result. 1) CLARIFY the statement and constraints (size, duplicates, empty, negatives). 2) Work a small example by hand. 3) State the brute-force solution and its cost. 4) Optimize, explaining which structure you use and why. 5) Code with clear names and TEST with edge cases. Communicate the time and space complexity at the end. If you get stuck, think out loud: they will help you." }
];

CONCEPTS_EN[19] = [
{ t: "Quick estimates (back-of-envelope)",
  d: "Before drawing boxes, size the problem. A day has ~100,000 seconds (86,400), so 100 million requests a day are about 1,000 per second (QPS) on average; the peak is usually 2 to 10 times that. Also estimate writes vs reads, storage and bandwidth. It does not seek precision: it seeks to know whether a single DB can cope or you must partition and cache." },
{ t: "URL shortener: generating the short code (base62)",
  d: "A robust way is a unique numeric id (DB sequence, or a distributed generator like Snowflake) converted to base62: 7 characters give 62^7 = ~3.5 trillion combinations. Avoid the truncated random hash (collisions: you must retry) and visible sequential ids if you do not want people to guess links (shuffle or encrypt the id). Redirect: 301 (permanent, cacheable by the browser, less traffic) or 302 (lets you count clicks)." },
{ t: "Rate limiter: token bucket",
  d: "It limits how many requests per second a client is accepted. The token bucket has a bucket with capacity N that refills at a constant rate; each request consumes a token and with no tokens it is rejected (429). It allows bursts of up to N. Alternatives: fixed window (simple but lets double through at the edge), sliding window (fairer and more expensive). In a distributed system the state lives in Redis with an atomic Lua script, and the key is the user or the API key." },
{ t: "Consistent hashing",
  d: "With `hash(key) % N`, adding or removing a server relocates almost ALL the keys. Consistent hashing places nodes and keys on a ring: each key goes to the first node it finds following the ring, and when a node changes only a fraction moves (1/N). Virtual nodes (several points per server) spread the load evenly. It is used in distributed caches, Dynamo/Cassandra-style databases and load balancers." },
{ t: "System design template and trade-offs",
  d: "In 45 minutes do not start drawing right away. Recommended order: 1) functional and NON-functional requirements (latency, availability, consistency), 2) estimates, 3) API and data model, 4) a simple diagram (client, load balancer, services, cache, DB, queue), 5) dive into the hardest part, 6) bottlenecks, failures and observability. Every decision comes with its trade-off: consistency vs availability (CAP), SQL vs NoSQL, synchronous vs event-driven, cache and its invalidation." }
];

CONCEPTS_EN[20] = [
{ t: "CLAUDE.md: persistent project context",
  d: "A coding assistant performs according to the context you give it. `CLAUDE.md` (or `AGENTS.md`) is a file at the root that is always loaded: how to build and test, conventions, package structure and rules ('do not use field injection', 'every new query gets an index'). Keep it short and concrete. In a test where AI is allowed, having it ready saves you from explaining the same thing in every request." },
{ t: "AI workflow: ask, review, test",
  d: "AI speeds you up, but the responsibility is yours. Ask for small, verifiable changes, with clear acceptance criteria ('this test must pass'). Ask for a plan first and approve it before it writes code. ALWAYS review the whole diff: look for invented logic, libraries that do not exist, missing error handling, security. Have it write the tests first and then the implementation. In an interview where AI is allowed, they evaluate how you direct it and whether you understand what you accept." },
{ t: "MCP: servers, tools and configuration",
  d: "MCP (Model Context Protocol) is an open standard to connect an AI assistant with external tools and data (GitHub, databases, Jira, your own API). An MCP server exposes TOOLS (actions the model can call), RESOURCES (read-only data) and PROMPTS. Transports: `stdio` (local process) and HTTP (remote server). Security: grant the minimum permission (read-only by default), do not put secrets in the repo and treat the content tools return as untrusted data (prompt injection)." },
{ t: "Spring AI: ChatClient and tool calling",
  d: "Spring AI integrates language models into a Spring app with a uniform API (switching provider is configuration). `ChatClient` sends the prompt and receives text or a typed object (`.entity(Class.class)`). With `@Tool` you expose your own methods for the model to invoke (function calling): the model decides when, YOU validate the arguments and decide the permissions. You can add RAG (document search with embeddings and a vector store) so it answers with your own data. The API changes between versions: confirm in the official documentation.",
  w: "Never give a tool write permissions without human confirmation or argument validation." },
{ t: "Reviewing AI-generated code: checklist",
  d: "AI code usually compiles and looks reasonable, but fails in the subtle parts. Check: invented logic or APIs that do not exist; error and null handling; SQL injection from concatenating strings; secrets in the code; N+1 and queries without an index; unclosed resources; race conditions; unnecessary new dependencies; and that the tests verify behavior and do not just repeat the implementation. If you do not understand it, do not accept it: ask it to explain or simplify it." }
];
