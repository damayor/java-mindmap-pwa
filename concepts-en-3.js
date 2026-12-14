/* English overlay for concepts 12-17. Same index order as concepts-3.js. */
window.CONCEPTS_EN = window.CONCEPTS_EN || {};

CONCEPTS_EN[12] = [
{ t: "Constructor dependency injection",
  d: "Spring creates the objects (beans) and hands them to whoever needs them: that is IoC/DI. The preferred way is through the CONSTRUCTOR: fields stay `final` (immutable), dependencies are mandatory and you can test the class without Spring, passing mocks. If the class has a single constructor, Spring uses it without `@Autowired`. Field injection (`@Autowired` on the attribute) hides dependencies and complicates tests.",
  w: "If two beans ask for each other in their constructors you have a circular dependency: redesign, do not patch it." },
{ t: "Beans: @Component, @Configuration, @Bean and scopes",
  d: "Stereotypes (`@Component`, `@Service`, `@Repository`, `@Controller`) register classes as beans when scanning the package. `@Configuration` with `@Bean` methods creates beans by hand: ideal for third-party classes (ObjectMapper, Clock). By default a bean is a singleton (ONE shared instance, so it must not keep mutable state); `prototype` creates a new one on every injection. `@PostConstruct` and `@PreDestroy` hook into the lifecycle." },
{ t: "Configuration: application.yml, profiles and @ConfigurationProperties",
  d: "Externalize configuration (12-factor principle): values in `application.yml`, overridden by environment variables and by profiles (`local`, `prod`). `@ConfigurationProperties` maps a block to a typed, validated record, much better than scattering `@Value` everywhere. Secrets NEVER go in the repo: use environment variables or a manager (Vault, Secrets Manager)." },
{ t: "REST controller with validation",
  d: "The controller only translates HTTP into service calls: no business logic. `@Valid` triggers Bean Validation on the body (`@NotBlank`, `@Positive`, `@Size`) and returns 400 if it fails. Return the right code: 201 with `Location` on creation, 404 if it does not exist, 204 with no body. Use DTOs (records) and do not expose your JPA entities." },
{ t: "Consistent errors: @RestControllerAdvice and ProblemDetail",
  d: "A single place translates exceptions into uniform HTTP responses. `ProblemDetail` (RFC 9457, formerly 7807) is the standard error format: `type`, `title`, `status`, `detail`. This way the client always receives the same shape, and your controllers do not fill up with `try/catch`. Log the error only once here." },
{ t: "Spring Data JPA: entity and repository",
  d: "An `@Entity` maps a table; JPA requires a no-argument constructor (it can be `protected`). Spring Data generates the repository: `findById`, `save`, and queries derived from the method NAME (`findBySellerIdAndPriceLessThan`) or with `@Query` (JPQL). Careful: `@ManyToOne` is EAGER by default; set it to LAZY. Do not use `equals/hashCode` with the generated id without thinking." },
{ t: "The N+1 problem and how to solve it",
  d: "You load N orders (1 query) and when you walk `order.getItems()` JPA makes ONE MORE query per order: 1 + N queries. It is the most common performance bug with JPA and it shows with real data, not in dev. Solutions: fetch the relation in the same query (`join fetch` or `@EntityGraph`), load in batches (`@BatchSize`) or project only what is needed into a DTO. Turn on `spring.jpa.show-sql` in the logs to see it.",
  w: "A join fetch of TWO collections at once produces a Cartesian product. At most one collection per query." },
{ t: "@Transactional: propagation, rollback and self-invocation",
  d: "`@Transactional` opens a transaction on entering the method and commits on leaving; if a `RuntimeException` comes out it rolls back (checked ones do NOT roll back by default: use `rollbackFor`). It works through a proxy, so it is NOT applied if you call the method from the same class (self-invocation) or on private methods. `readOnly = true` optimizes reads. `REQUIRES_NEW` opens an independent transaction (auditing).",
  w: "Do not put slow HTTP calls inside a transaction: they hold the DB connection." },
{ t: "HTTP client with RestClient and timeouts",
  d: "`RestClient` (Spring 6.1) is the modern synchronous client; `WebClient` is the reactive one and `OpenFeign` the declarative one. ALWAYS define connection and read timeouts: without them, a slow service exhausts your threads and everything goes down (cascading failure). Translate the downstream's HTTP errors into exceptions of YOUR domain." },
{ t: "Cache, @Async, @Scheduled and @Retryable",
  d: "Annotations that add behavior without writing infrastructure. `@Cacheable` stores the result by key (Caffeine in memory or distributed Redis) and `@CacheEvict` invalidates it on write. `@Async` runs on another thread. `@Scheduled` runs periodic tasks (with several instances it runs on ALL of them: you need a lock, e.g. ShedLock). `@Retryable` retries with backoff. All of them work through a proxy: same limitations as `@Transactional`." },
{ t: "Basic security: Spring Security with JWT",
  d: "In a stateless API the client sends a JWT token in `Authorization: Bearer ...` and the service validates it with the issuer's public key (resource server). You define which routes are public and which require permissions. Without session cookies you do not need CSRF protection. Never store secrets in the repository and validate `issuer`, `audience` and expiration." },
{ t: "Pagination with Pageable",
  d: "Never return unbounded lists. Spring Data resolves `?page=0&size=20&sort=price,desc` into a `Pageable`. `Page` includes the total number of elements (it runs an extra `COUNT`), `Slice` does not count and is cheaper if you only need 'is there a next'. Limit the maximum `size` so nobody asks for a million rows. On huge tables use keyset pagination instead of offset." }
];

CONCEPTS_EN[13] = [
{ t: "Essential SQL: JOIN, GROUP BY and HAVING",
  d: "The LOGICAL execution order is not the writing order: `FROM/JOIN` first, then `WHERE` (filters rows), `GROUP BY`, `HAVING` (filters groups), `SELECT`, `ORDER BY` and `LIMIT`. `INNER JOIN` returns only matches; `LEFT JOIN` keeps all rows from the left even if they have no match (with NULL). Knowing this solves most interview questions." },
{ t: "Indexes: what they are, costs and EXPLAIN",
  d: "An index (usually a B-tree) lets you find rows without reading the whole table. ADVANTAGE: reads with filters, joins and sorting are much faster. COST: every INSERT, UPDATE and DELETE must also update the index (slower writes), and it takes disk and memory. That is why you do not index everything. With `EXPLAIN` you see whether the engine does an Index Scan or a Seq Scan (full table scan, which reads the whole table). The optimizer may prefer the Seq Scan if the filter returns a large part of the table (low selectivity)." },
{ t: "Composite indexes and when they are NOT used",
  d: "In a composite index the ORDER of the columns matters: it serves queries that filter by the left prefix (`a`, or `a` and `b`), not just by `b`. Put equality columns first and then range or sort ones. Also, some queries 'break' the index even if it exists: applying a function to the column, comparing different types (implicit conversion) or a `LIKE` with a leading wildcard." },
{ t: "Transactions, ACID and isolation levels",
  d: "ACID: Atomicity (all or nothing), Consistency, Isolation and Durability. Isolation defines what concurrent transactions see. `READ COMMITTED` (the Postgres default) only sees committed data, but two consecutive reads can give different values. `REPEATABLE READ` (MySQL) gives stable reads within the transaction. `SERIALIZABLE` simulates running one after another but can abort and you must retry. Anomalies: dirty read, non-repeatable read, phantom read and lost update." },
{ t: "Concurrency: optimistic, pessimistic locking and conditional UPDATE",
  d: "Two users buy the last product at the same time: the interview case. OPTIMISTIC (`@Version`): does not lock; when saving, JPA checks that the version has not changed and if it has it throws an exception so you retry (good if conflicts are rare). PESSIMISTIC (`SELECT ... FOR UPDATE`): locks the row until done (good if there is a lot of conflict). The simplest and most robust: an atomic conditional `UPDATE` that checks the number of affected rows." },
{ t: "Keyset (seek) pagination vs OFFSET",
  d: "`OFFSET 100000` forces the engine to read and discard 100,000 rows: each page is slower than the previous one. Keyset pagination uses the last seen element as the starting point and always takes advantage of the index, at constant cost. It needs a deterministic order (break ties with the id) and an index to back it. Downside: you cannot jump straight to page 50." },
{ t: "Connection pool: HikariCP",
  d: "Opening a DB connection is expensive, so they are reused with a pool. A LARGER pool is not faster: the DB has few cores and too many connections only create contention. A reasonable starting point is small (10 to 20) and tune with metrics. Configure the timeout for waiting for a connection and the leak detector, which warns if someone holds a connection too long (typical: an HTTP call inside a transaction)." },
{ t: "Cache: cache-aside pattern, TTL and stampede",
  d: "Cache-aside: the application checks the cache first, if it is not there (miss) it goes to the DB and stores it with a TTL. When the data is modified, the key is invalidated. Risks: stale data (use a short TTL or invalidate on write), and the cache stampede: a popular key expires and a thousand requests hit the DB at once. Mitigation: TTL with jitter (random), a single request reloads (single-flight, e.g. Caffeine's `cache.get(key, loader)`) and serving the old data while it reloads." },
{ t: "Idempotency in writes: Idempotency-Key",
  d: "If a client retries a payment because it did not receive the response, you must NOT charge twice. The client sends a unique `Idempotency-Key` per intent; the server stores the key with the result and, if it arrives again, returns the SAME result without repeating. The real guarantee comes from a UNIQUE constraint on the key (two simultaneous requests: one wins, the other fails and rereads)." },
{ t: "Migrations with Flyway and compatible changes",
  d: "Schema changes are versioned as migrations (Flyway or Liquibase) and run at startup, the same in every environment. NEVER edit an already applied migration. Since old and new versions of the service coexist in production during deployment, changes must be backward compatible: they are done in steps (expand/contract). Adding a nullable column is safe; renaming or dropping directly breaks the previous version." },
{ t: "Window functions",
  d: "They compute over a 'frame' of related rows WITHOUT collapsing them like `GROUP BY` does. `ROW_NUMBER` numbers within each group (the classic 'latest per seller'), `SUM() OVER` gives running totals, and `LAG`/`LEAD` look at the previous or next row. They show up a lot in SQL interviews." },
{ t: "NoSQL and Redis: structures, TTL and trade-offs",
  d: "NoSQL is not 'better', it is a different trade-off: key-value (Redis, DynamoDB) for ultra-fast key access and horizontal scaling; documents (MongoDB) for flexibly shaped data; columnar (Cassandra) for massive writes. Many give up joins and transactions for scale and offer eventual consistency (CAP theorem: under a network partition you choose consistency or availability). Redis stores in memory and offers structures (hash, sorted set) with TTL." }
];

CONCEPTS_EN[14] = [
{ t: "SOLID and dependency inversion (ports and adapters)",
  d: "S: one class, one reason to change. O: you extend without modifying what exists. L: a child must be able to replace its parent without breaking anything. I: small, specific interfaces. D: high-level code (business) depends on ABSTRACTIONS, not details (DB, HTTP). In practice: the domain defines an interface (port) and the infrastructure implements it (adapter); that way swapping JPA for DynamoDB touches neither the business logic nor its tests." },
{ t: "Strategy and Factory",
  d: "STRATEGY encapsulates interchangeable algorithms behind an interface, to eliminate `if/else` or `switch` chains that grow with every new case. With lambdas, a `Map` from key to function is enough. FACTORY centralizes how the right strategy is created. It applies the open/closed principle: adding a case means adding an entry, not modifying the algorithm." },
{ t: "Builder",
  d: "When an object has many parameters, several optional ones or requires validation as it is assembled, a constructor with 8 arguments is unreadable and easy to mix up. The Builder assembles the object step by step with clear names and validates everything in `build()`. For immutable objects it is the classic tool (Lombok generates it with `@Builder`, but understanding the manual one is what they ask)." },
{ t: "Decorator",
  d: "A Decorator wraps an object with the SAME interface and adds behavior (cache, logging, metrics, retries) without modifying the original class or using inheritance. They can be stacked. It is the basis of many Spring proxies and of any client with a cache on top." },
{ t: "Observer: domain events in Spring",
  d: "Observer decouples whoever produces a fact from those who react to it. In Spring: you publish an event and several listeners receive it without the emitter knowing them (send an email, update metrics). With `@TransactionalEventListener(AFTER_COMMIT)` you react only if the transaction committed, avoiding emails for an order that was later rolled back. To decouple BETWEEN services the same concept is used with a queue (Kafka)." },
{ t: "Hexagonal architecture: package structure",
  d: "The domain (business rules) goes in the center and depends on nothing external: no Spring, no JPA, no HTTP. The application layer orchestrates the use cases. The infrastructure contains the 'adapters': REST controllers (input), JPA repositories and Kafka clients (output). Dependencies always point toward the domain. Result: business logic testable without a framework and easy to move to another technology. It is what they expect to see in a senior technical test." },
{ t: "REST API design: verbs, codes and errors",
  d: "Resources are plural nouns (`/orders/42`), the verb expresses the action. `GET` does not modify; `PUT` and `DELETE` are idempotent (repeating them leaves the same state), `POST` is not (that is why Idempotency-Key exists). Filters and pagination go in the query string. Use precise codes: 201 on creation, 204 with no body, 409 for conflicts, 422 for business rules, 429 for rate limit. Version by URL or by header and keep a single error format." },
{ t: "Retry with exponential backoff and jitter",
  d: "Retrying carelessly makes an outage worse: if a thousand clients retry at the same time every 100 ms, they take down the service that is trying to recover (retry storm). Good practices: retry ONLY transient errors (timeouts, 503), with exponential backoff to space out attempts, random jitter to desynchronize clients, a maximum number of attempts and an idempotent operation." },
{ t: "Circuit breaker with Resilience4j",
  d: "If a service you depend on is down, continuing to call it only piles up threads waiting. The circuit breaker has three states: CLOSED (normal), OPEN (fails fast without calling, for some time) and HALF-OPEN (lets a few test calls through). It is combined with timeouts, bulkhead (limits concurrency toward a dependency) and a fallback with a degraded response. It prevents cascading failures." },
{ t: "Outbox: publishing events without losing them",
  d: "Problem: you save the order in the DB and then publish the event to Kafka; if the process dies between the two steps, you either lose the event or publish it without a saved order (there is no transaction between DB and broker). Outbox solves it: in the SAME DB transaction you save the order and a row in the `outbox` table. A separate process (poller or CDC like Debezium) reads the pending rows, publishes them and marks them. It gives at-least-once delivery, so consumers must be idempotent." }
];

CONCEPTS_EN[15] = [
{ t: "Kafka: topics, partitions and producer",
  d: "A TOPIC is split into PARTITIONS; each message has an offset within its partition. Order is only guaranteed WITHIN a partition, and the message key decides the partition (same key, same partition, same order). That is why you use the user id or order id as the key. To avoid losing messages: `acks=all` (wait for the replicas) and an idempotent producer (avoids duplicates from internal retries)." },
{ t: "Consumer groups, offsets and lag",
  d: "Consumers in the same group SHARE the partitions: each partition is read by only one member of the group. More consumers than partitions means the extra ones sit idle. Different groups all receive every message (each service has its own group). The 'offset' marks how far the group has read; committing it AFTER processing gives at-least-once delivery. The 'lag' (pending messages) is the key metric to know whether the consumer is falling behind." },
{ t: "Idempotent consumer",
  d: "With at-least-once the same message can arrive twice (retry, rebalance, crash before the commit). The defense is that processing twice gives the same result: you deduplicate by `eventId`, storing the already processed ones in the same transaction that applies the effect. That way the effect and the mark are committed together or not at all. It is the required complement of outbox." },
{ t: "Retries and Dead Letter Queue",
  d: "A 'poison' message (invalid JSON, data impossible to process) can block the partition forever if you retry it endlessly. Strategy: retry a few times with backoff in case the failure is transient and, if it keeps failing, send it to a Dead Letter Queue (DLQ) to review later, and move on to the next one. Deserialization or validation errors are NOT retried (they would always fail)." },
{ t: "HTTP/1.1, HTTP/2 and HTTP/3 in practice",
  d: "HTTP/1.1 is text and handles one request at a time per connection (others wait: head-of-line blocking), which is why several connections are opened. HTTP/2 is binary and MULTIPLEXES many requests over a single TCP connection, with header compression. HTTP/3 runs over QUIC (UDP) and prevents one lost packet from stalling all requests. Everything goes over TLS: the handshake costs, which is why connections are reused (keep-alive). WebSocket is bidirectional; SSE is a server-to-client channel; gRPC uses HTTP/2 with Protobuf and streaming." },
{ t: "Back-pressure and Reactive Streams (Flow API)",
  d: "Back-pressure: letting the slow consumer control the producer's pace so it does not get overwhelmed. Reactive Streams achieves it with `request(n)`: the subscriber ASKS for how many elements it wants and the publisher sends no more. Java includes it in `java.util.concurrent.Flow` (9); Project Reactor (WebFlux) and RxJava implement it. You also get it with bounded queues (`put` blocks) or with Kafka (the consumer reads at its own pace).",
  s: "Java 9" },
{ t: "Schemas and compatible evolution (Avro, Schema Registry)",
  d: "Producers and consumers are deployed separately, so the message format must evolve without breaking them. With Avro or Protobuf and a Schema Registry you define compatibility rules. Safe changes: adding a NEW field with a default value. Breaking changes: renaming or deleting a required field, or changing its type. With schema-less JSON the same thing happens, you just discover it in production." }
];

CONCEPTS_EN[16] = [
{ t: "Structured logs with a correlation id (MDC)",
  d: "A useful log is structured (JSON), has a correlation identifier that travels with the whole request and has NO sensitive data. `MDC` stores that context per thread and the JSON format includes it on every line, so you filter a request's whole story in a single query. Use `{}` parameters instead of concatenating (the text is not built if the level is off) and the right level: ERROR only if someone must act." },
{ t: "Metrics with Micrometer: counters, timers and the RED method",
  d: "Micrometer is Spring's metrics facade (to Prometheus, Datadog, etc.). `Counter` only goes up (events), `Timer` measures duration and count, `Gauge` a value that goes up and down (queue size). The RED method summarizes a service: Rate (requests per second), Errors (failure percentage) and Duration (latency at p50, p95, p99; the average misleads). Beware of high-cardinality tags (user id): they blow up the metrics store." },
{ t: "Health checks: liveness, readiness and graceful shutdown",
  d: "LIVENESS answers 'is the process alive?': if it fails, Kubernetes RESTARTS the pod. READINESS answers 'can I receive traffic?': if it fails, it TAKES it out of the load balancer without restarting it (starting up, or with a dependency down). Mixing them up is a classic: putting the DB in liveness can restart all the pods when the DB goes down. Graceful shutdown finishes in-flight requests before shutting down, so they are not lost during a deployment." },
{ t: "Distributed tracing with OpenTelemetry",
  d: "A trace follows ONE request through several services: each step is a 'span' with duration and attributes, linked by a trace id that travels in headers (`traceparent`). It tells you where time is lost in a flow of 6 microservices. The OpenTelemetry agent instruments Spring, JDBC, HTTP and Kafka without touching the code; you can add manual spans for your own logic. It is exported to a collector (Jaeger, Tempo, Datadog)." },
{ t: "SLI, SLO and useful alerts",
  d: "SLI (indicator): availability, latency, error rate. SLO (objective): '99.9% of requests respond well and in under 500 ms'. The error budget is what you allow yourself to fail (99.9% is about 43 minutes a month): if you exhaust it, you stop features and fix stability. Alert on SYMPTOMS users feel (errors, latency) and not on causes (high CPU), with a runbook that says what to do." },
{ t: "Kubernetes: requests, limits and autoscaling",
  d: "`requests` is what the scheduler RESERVES for your pod; `limits` is the ceiling. If you go over the memory limit you get killed (OOMKilled). In Java, set the heap as a percentage of the container's memory so the JVM respects the limit (leave margin: besides the heap there is metaspace, threads and buffers). The HPA adds or removes replicas based on CPU or custom metrics; the service must be stateless to scale horizontally." }
];

CONCEPTS_EN[17] = [
{ t: "JUnit 5: structure, Arrange-Act-Assert and @Nested",
  d: "Test pyramid: many unit tests (fast, no I/O), some integration tests and few end-to-end ones. Each test follows Arrange (set up), Act (run), Assert (verify), tests ONE thing and its name tells the behavior. `@BeforeEach` prepares the state, `assertThrows` verifies exceptions and `@Nested` groups scenarios ('when the cart is empty')." },
{ t: "Parameterized tests",
  d: "Instead of copying a test with different data, you write it once and pass it a table of cases. `@CsvSource` for short rows, `@ValueSource` for a single parameter, `@MethodSource` for complex cases and `@EnumSource` for all the values of an enum. Each row is reported as a separate test, so you cover edge cases without duplicating code." },
{ t: "Mockito: when, verify and ArgumentCaptor",
  d: "Mockito replaces real dependencies with doubles to test a class in isolation. Mock: a fake object whose calls you verify. Stub: returns fixed answers. Spy: a real object partially spied on. Fake: a truly simple implementation (in-memory repository). Verify relevant BEHAVIOR (it was saved, the gateway was not called) and not every internal detail, or your tests break with every refactor. Do not mock what is not yours (HTTP client, JPA): use Testcontainers." },
{ t: "AssertJ: readable assertions",
  d: "AssertJ offers fluent assertions with error messages much clearer than `assertEquals`. For lists (`hasSize`, `contains`, `containsExactly`, `filteredOn`, `extracting`), for `BigDecimal` (`isEqualByComparingTo`, which ignores the scale) and for exceptions. When it fails, it tells you what it expected and what it got, with nothing to decipher." },
{ t: "@WebMvcTest: testing the controller in isolation",
  d: "Spring 'slices' start only a part of the application: `@WebMvcTest` loads only the web layer (controllers, validation, JSON serialization) and replaces the services with mocks. It is fast and tests what matters about the controller: routes, status codes, validation and the shape of the JSON. `@MockitoBean` (Spring 6.2 / Boot 3.4+) replaces the old `@MockBean`. Always choose the smallest slice that tests what you need." },
{ t: "Testcontainers: integration with the real DB",
  d: "Testing with in-memory H2 lies: it has different SQL, different types and different index and locking behavior. Testcontainers starts REAL Postgres, Kafka or Redis in Docker during the test and destroys them when finished. With `@ServiceConnection` (Boot 3.1+) Spring connects by itself without configuring URLs. It is the way to test queries, migrations and repositories with the production technology." },
{ t: "Deterministic tests: Clock, Awaitility and controlled data",
  d: "A flaky test (sometimes passes, sometimes fails) is worse than no test. Typical causes: depending on the real clock (inject `Clock`), using `Thread.sleep` to wait for asynchronous processes (use Awaitility, which retries until the condition is met or the deadline passes), execution order between tests and shared data. Each test creates its own data and does not depend on another." }
];
