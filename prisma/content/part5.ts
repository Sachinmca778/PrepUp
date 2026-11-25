import type { SeedTopic } from './types'

export const part5: SeedTopic[] = [
  {
    name: '8. Testing Spring Boot Apps',
    description: 'JUnit 5, Mockito, slice tests (@WebMvcTest/@DataJpaTest), @SpringBootTest, Testcontainers, what to test where.',
    color: 'teal',
    icon: 'beaker',
    order: 8,
    questions: [
      {
        question: 'Unit vs integration tests in a Spring backend — what do you test where?',
        answer:
          'Unit tests (no Spring context): domain logic, service methods with mocked repositories — fast (ms), hundreds of them. Integration tests (Spring context): web layer via MockMvc (validation, status codes, advice), repository queries against real DB (Testcontainers), security config, full request-to-response flows via @SpringBootTest. Pyramide: many unit tests, fewer integration tests, a couple of end-to-end smoke tests. Testing goal per layer: service = business rules; controller = HTTP contract; repository = queries/SQL correctness.',
        explanation:
          'Rule of thumb that impresses interviewers: "test business logic at unit level, test contract at integration level, test wiring once with a smoke test." Pure controllers with no logic often need only one happy-path integration test; heavyweight services deserve deep unit coverage.',
        memoryHook: 'Unit = logic without Spring. Integration = contract with Spring. Smoke = does it boot.',
        hint: 'Which tests run without starting the application context?',
        tags: 'testing, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'JUnit 5 essentials — lifecycle annotations, parameterized tests, assertion styles?',
        answer:
          '@Test methods; @BeforeEach/@AfterEach run per test; @BeforeAll/@AfterAll (static) once per class; @DisplayName for readable names; @Nested for grouping; @Disabled. Parameterized: @ParameterizedTest + @ValueSource/@EnumSource/@CsvSource/@MethodSource for data-driven tests. Assertions: JUnit\u2019s assertEquals/assertThrows or AssertJ (assertThat(x).isEqualTo...).with fluent chains and better failure messages — Boot ships AssertJ by default. assertAll groups independent assertions so all failures report at once.',
        explanation:
          'Naming convention worth mentioning: method_shouldDoX_whenY or backtick names. JUnit 5 = Jupiter engine; vintage engine runs JUnit 4 tests. spring-boot-starter-test brings JUnit 5, Mockito, AssertJ, Hamcrest, JSONassert, Spring Test.',
        memoryHook: 'Before/After each, All once, Nested for structure, Parameterized for data, AssertJ for fluency.',
        hint: 'Which annotation runs one test class with 20 input combinations?',
        tags: 'testing, junit',
        difficulty: 'EASY',
        codeExample:
          '@ParameterizedTest\n@CsvSource({\n  "1, 1, 2",\n  "5, 0, 5",\n  "-1, 1, 0"\n})\nvoid adds(int a, int b, int expected) {\n  assertThat(calc.add(a, b)).isEqualTo(expected);\n}',
      },
      {
        question: 'Mockito core — @Mock vs @InjectMocks, stubbing, verify, ArgumentCaptor?',
        answer:
          '@Mock creates a fake (all methods return null/0/empty until stubbed); @InjectMocks builds the real class and injects the mocks via constructor/setters. Stub: when(mock.repo.findById(1)).thenReturn(Optional.of(u)); for void methods doThrow/doAnswer; argument matchers any(), eq() (never mix raw + matcher in one call). Verify: verify(repo).save(expected); verify(repo, never()).deleteById(any()); times(2). ArgumentCaptor captures the object passed at runtime: captor.getValue()/getAllValues() — assert on what was actually saved, not a pre-built expectation.',
        explanation:
          'BDD style given().willReturn() from BDDMockito reads nicer. Warning: over-stubbing = testing the mock, not the code; mock only the boundary (repositories, gateways), never the class under test.',
        memoryHook: '@Mock = fake, @InjectMocks = real thing with fakes inside. Captor = see what really went in.',
        hint: 'Which annotation on the service makes Mockito wire mocks into its constructor?',
        tags: 'testing, mockito, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@ExtendWith(MockitoExtension.class)\nclass OrderServiceTest {\n  @Mock OrderRepo repo;\n  @Mock PaymentClient pay;\n  @InjectMocks OrderService service;\n\n  @Test\n  void rejectsNegativeAmount() {\n    assertThatThrownBy(() -> service.place(new Order(-5)))\n        .isInstanceOf(BadRequestException.class);\n    verify(repo, never()).save(any());\n  }\n}',
      },
      {
        question: '@MockBean vs plain @Mock — what does each do, and what changed in Boot 3.4?',
        answer:
          '@Mock adds a Mockito fake inside a plain unit test — no Spring involved. @MockBean REPLACES an existing bean of that type in the Spring context with a Mockito fake (context-cache aware) — used in slice/full tests so the web layer gets a stubbed service. Boot 3.4 deprecates @MockBean/@SpyBean in favor of @MockitoBean/@MockitoSpyBean (from Spring Framework 6.2) — same idea, cleaner lifecycle. Caution: @MockBean dirties the context → context rebuilt → slower suite; prefer slices where possible.',
        explanation:
          'Decision: unit test → @Mock. @WebMvcTest with a mocked service → @MockitoBean/@MockBean. Never @MockBean in pure unit tests (it forces context startup). For DB you usually swap the DataSource (Testcontainers) instead of mocking the repository.',
        memoryHook: '@Mock = in-memory only. @MockitoBean = swap the bean inside the context.',
        hint: 'Which one causes the Spring context to be re-created between test classes?',
        tags: 'testing, mockito, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'What does @WebMvcTest load and not load? Show a controller test with validation failure.',
        answer:
          '@WebMvcTest(OrderController.class) loads ONLY the MVC slice: the controller, @ControllerAdvice handlers, filters/converters, message converters — NOT @Service/@Repository beans (so you mock dependencies with @MockitoBean). Autowire MockMvc, then perform(get(...)) with expectations: status(), jsonPath(), content type. Validation: posting an invalid body returns 400 with the advice\u2019s error shape; happy path asserts the serialized DTO and status 201 with Location.',
        explanation:
          'Speed comes from NOT booting the full app: no DataSource, no real security unless you add @Import(SecurityConfig.class) or @AutoConfigureMockMvc(addFilters = false) to bypass — decide per test what the contract under test includes.',
        memoryHook: 'MVC slice only: controller + advice. Mock the services, assert status + jsonPath.',
        hint: 'Are @Service beans loaded inside @WebMvcTest?',
        tags: 'testing, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@WebMvcTest(OrderController.class)\nclass OrderControllerTest {\n  @Autowired MockMvc mvc;\n  @MockitoBean OrderService service;\n\n  @Test\n  void returns201() throws Exception {\n    given(service.create(any())).willReturn(new OrderDto(1L, "NEW"));\n    mvc.perform(post("/api/orders").contentType(APPLICATION_JSON)\n        .content("{\\"amount\\": 100}"))\n      .andExpect(status().isCreated())\n      .andExpect(jsonPath("$.status").value("NEW"));\n  }\n\n  @Test\n  void invalidAmount_returns400() throws Exception {\n    mvc.perform(post("/api/orders").contentType(APPLICATION_JSON)\n        .content("{\\"amount\\": -5}"))\n      .andExpect(status().isBadRequest());\n  }\n}',
      },
      {
        question: 'What does @DataJpaTest give you, and how do you make repository tests run against real SQL?',
        answer:
          '@DataJpaTest loads the JPA slice only: entities, repositories, Hibernate, a DataSource — and by default swaps in an EMBEDDED database (H2) and rolls back each test transaction (@Transactional on the test). H2 hides dialect-specific SQL, so for production truth use @DataJpaTest + Testcontainers @ServiceConnection PostgreSQLContainer (Boot 3.1+) — real Postgres, zero manual wiring. Native queries, window functions, JSON operators only behave correctly against the real engine.',
        explanation:
          'Alternatives: @AutoConfigureTestDatabase(replace = NONE) to use the configured DataSource; TestSql via @Sql scripts for fixtures. Keep a few CRITICAL query tests on real DB and let pure derived methods run on H2 — pragmatism over dogma.',
        memoryHook: 'JPA slice + H2 by default + rollback. Real SQL = Testcontainers @ServiceConnection.',
        hint: 'Which JPA features behave differently on H2 than on Postgres?',
        tags: 'testing, jpa, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@DataJpaTest\n@Testcontainers\nclass OrderRepoTest {\n  @Container @ServiceConnection\n  static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("postgres:16");\n\n  @Autowired OrderRepo repo;\n\n  @Test\n  void findsByStatusWithJoinFetch() {\n    // seed via repo.save...\n    assertThat(repo.findByStatusWithItems(NEW)).hasSize(2);\n  }\n}',
      },
      {
        question: '@SpringBootTest with MockMvc vs TestRestTemplate vs WebTestClient — which and when?',
        answer:
          '@SpringBootTest boots the full context. webEnvironment MOCK (default) + @AutoConfigureMockMvc = requests handled in-process without a real port — full context but no real socket (fast, convenient). RANDOM_PORT starts a real embedded server → use TestRestTemplate (REST convenience) or WebClient to hit real HTTP including filters, compression, serialization exactly as prod; works for multi-instance/microservice-ish tests. WebTestClient can test BOTH WebFlux and (Boot 3.2+) MVC endpoints with a fluent API.',
        explanation:
          'Guideline: MockMvc for controller contract at speed; RANDOM_PORT + real client for a small number of end-to-end smoke tests (security filters, actual JSON over the wire, timeouts). Never write your whole suite at RANDOM_PORT — slow.',
        memoryHook: 'MOCK + MockMvc = fast full-context. RANDOM_PORT + TestRestTemplate = real HTTP truth.',
        hint: 'Which mode actually opens a socket?',
        tags: 'testing, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'What is Testcontainers, why is it better than H2, and how do you wire it in Boot 3.1+?',
        answer:
          'Testcontainers runs REAL dependencies (Postgres, Redis, Kafka, LocalStack) as throwaway Docker containers per test session. Boot 3.1+ @ServiceConnection auto-configures the DataSource/ConnectionDetails from the container — no manual URL/username properties. Benefits: same engine, same version, same SQL behavior as prod; H2 differences (dialect, functions, locking) cause false-green tests. Lifecycle: static containers shared per class (@Container static) — start once; singleton containers or @Testcontainers reuse (testcontainers.reuse.enable=true) speed up local runs.',
        explanation:
          'Beyond DBs: KafkaContainer + @KafkaListener tests, RedisContainer for cache integration, LocalStack for S3/SQS. Interview line: "we test against the same Postgres image we deploy — H2 green meant nothing anymore."',
        memoryHook: 'Real DB in Docker, @ServiceConnection wires it. H2 lies about dialects.',
        hint: 'Which annotation connects a container to Spring properties automatically?',
        tags: 'testing, testcontainers, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How do you test transactional behavior, async code, and time-dependent logic?',
        answer:
          'Transactions: integration test with @Transactional commits disabled by default (rollback) — to see actual commit behavior use TransactionTemplate explicitly or @Commit; test REQUIRES_NEW/isolation via two services + concurrent executor threads, or by asserting after-TX state from another connection (@Transactional(propagation = NOT_SUPPORTED) on the test method). Async: awaitility (await().atMost(5,SECONDS).untilAsserted(...)) instead of Thread.sleep; inject a test Executor. Time: inject java.time.Clock bean (Clock.systemDefaultZone() in prod, Clock.fixed(...) in tests) — never call Instant.now() directly.',
        explanation:
          'These three show senior-level test engineering: the Clock injection pattern is also the answer to "how do you unit-test a discount expiring tomorrow". Awaitility prevents flaky sleeps; deterministic tests > fast sleeps.',
        memoryHook: 'Clock bean for time, Awaitility for async, TransactionTemplate for real commits.',
        hint: 'What bean do you inject so tests can freeze "now"?',
        tags: 'testing, advanced',
        difficulty: 'HARD',
        codeExample:
          '@Bean Clock clock() { return Clock.systemDefaultZone(); }\n// test\nbean = new ExpiryService(Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), UTC));\n\n// async\nawait().atMost(Duration.ofSeconds(5)).untilAsserted(() ->\n    assertThat(repo.findByEmail("x@y.z")).isPresent());',
      },
      {
        question: 'What makes a test suite healthy? (AAA, naming, isolation, speed, flakiness)',
        answer:
          'Rules: Arrange-Act-Assert structure, ONE behavior per test, descriptive names (shouldRejectOrder_whenAmountNegative), no test-to-test dependencies (each test builds its own data — builders/fixtures, no shared mutable state), deterministic (no sleeps, no real network, no clock, seeded randomness), fast feedback (unit suite under a minute, parallel slices), assert on OBSERVABLE outcomes not internals (verify repo.save only when the side effect is the contract), and CI runs everything on every PR. Flaky test policy: quarantine and fix or delete immediately — a red-green lottery suite trains people to ignore failures.',
        explanation:
          'Metrics to mention: coverage is a smell-detector not a target (80% meaningless if all tests assert non-null); mutation testing (PIT) checks whether assertions actually test anything. Testcontainers/slices for integration, JMH untouched by tests.',
        memoryHook: 'AAA, one behavior, own data, zero flake. Coverage is a smoke detector, not a KPI.',
        hint: 'Why is a suite with Thread.sleep considered broken?',
        tags: 'testing, best-practices',
        difficulty: 'MEDIUM',
      },
    ],
  },
  {
    name: '9. Performance, Caching & Observability',
    description: 'Cache abstraction, Redis, HikariCP, JVM tuning, virtual threads, Micrometer metrics, tracing, rate limiting.',
    color: 'amber',
    icon: 'cpu',
    order: 9,
    questions: [
      {
        question: 'How does Spring\u2019s cache abstraction work — @Cacheable, @CacheEvict, @CachePut, keys?',
        answer:
          'Enable with @EnableCaching; @Cacheable("orders", key = "#id") checks a CacheManager BEFORE the method runs — hit returns cached value without invoking the method; miss invokes and stores. @CachePut always executes and refreshes the cache; @CacheEvict removes (beforeInvocation=true for evict-before to avoid caching failures). Keys default to params via SimpleKeyGenerator; always define explicit keys for multi-arg methods. Proxies again: self-invocation bypasses caching, methods must be public, return values should be immutable/DTO (mutating a cached object corrupts the cache).',
        explanation:
          'Configuration: @Cacheable(unless = "#result == null", condition = "#id > 0") — unless blocks caching the result, condition blocks the call from even checking. TTL/size are provider settings (Caffeine spec, Redis with spring.cache.redis.time-to-live).',
        memoryHook: 'Cacheable = check first, skip if hit. Evict = clear. Put = refresh. Same proxy traps as @Transactional.',
        hint: 'What happens if a cached DTO is mutated by one request?',
        tags: 'caching, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Cacheable(value = "users", key = "#id", unless = "#result == null")\nUserDto getUser(Long id) { return slowRepo.find(id); }\n\n@CacheEvict(value = "users", key = "#user.id")\nUserDto updateUser(UserDto user) { ... }',
      },
      {
        question: 'Caffeine vs Redis — which cache for which job, and what are the pitfalls of each?',
        answer:
          'Caffeine: in-process, nanosecond reads, size+WLI/expireAfterWrite policies, free — best for hot small datasets per instance; lost on restart, NOT shared between instances (each pod has its own copy → staleness across pods). Redis: shared central cache, survives restarts, TTL per key, can hold big values — but network hop (0.5-2ms), serialization cost, needs infra and has its own limits. Common production setup: L1 Caffeine (seconds TTL) + L2 Redis (minutes) for read-heavy reference data; invalidation via pub/sub or short TTLs so cross-pod staleness is bounded.',
        explanation:
          'Pitfalls: Redis cache values must be serializable (Jackson GenericJackson2JsonRedisSerializer — store DTOs, not Hibernate proxies!); cache stampede on TTL expiry (many threads rebuild at once — Caffeine refreshAfterWrite, Redis lock/singleflight); never cache request-specific data (user-specific) under global keys.',
        memoryHook: 'Caffeine = per-pod pocket (fast, private). Redis = shared fridge (survives, small hop). DTOs only, never entities.',
        hint: 'Why does one pod see fresh data while another still serves the old value?',
        tags: 'caching, redis, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'Beyond caching — what else is Redis used for in Spring backends?',
        answer:
          'Sessions (Spring Session Redis — shared login across pods), distributed locks (Redisson with watchdog renewal — safe against crashes), rate limiting (sliding window INCR+EXPIRE or Redisson RRateLimiter), leader election/scheduler locks (ShedLock with Redis provider), pub/sub for cache invalidation and lightweight events, idempotency-key store, leaderboards (sorted sets), and geospatial queries (GEO commands). Spring Data Redis (RedisTemplate/StringRedisTemplate) or Redisson client wraps these.',
        explanation:
          'Interview framing: Redis = data structure server, not just a cache. Tradeoff note: everything in Redis is volatile-by-design — durability config (AOF/RDB) is a choice; never store the single source of truth there.',
        memoryHook: 'Cache + sessions + locks + rate limits + pub/sub = the Redis five.',
        hint: 'Which Redis library gives you a renewing distributed lock?',
        tags: 'caching, redis',
        difficulty: 'MEDIUM',
      },
      {
        question: 'What is HikariCP, why is it the default, and how do you tune it?',
        answer:
          'HikariCP is the fastest JDBC connection pool (Boot default): pre-warmed connections, fast validation, leak detection. Tuning: maximumPoolSize — counter-intuitively SMALL (10-20) beats hundreds; every connection is a DB session (memory, locks); DB throughput peaks around 2-4x CPU cores of the DB server. connectionTimeout (default 30s → fail fast, e.g., 3-5s), maxLifetime < DB/firewall idle timeout, leakDetectionThreshold=60000 in prod-ish envs to catch unclosed connections, minimumIdle for pre-warming. Watch actuator metrics hikaricp.connections.active/pending/wait — pending > 0 under load = pool starvation (long transactions!).',
        explanation:
          'The classic incident: one slow endpoint holding transactions while calling an HTTP API → pool exhausts → whole app times out. Fix = short transactions (move HTTP out), then pool size, then timeout budgets. Interview line: "pool pending metric is the smoke alarm of Spring apps."',
        memoryHook: 'Small pool, fail fast, leak detection on. Pending connections = alarm.',
        hint: 'Why does raising the pool size to 200 usually make things worse?',
        tags: 'performance, database, production',
        difficulty: 'MEDIUM',
        codeExample:
          'spring.datasource.hikari:\n  maximum-pool-size: 15\n  connection-timeout: 4000\n  max-lifetime: 900000        # < DB idle timeout\n  leak-detection-threshold: 60000',
      },
      {
        question: 'LazyInitializationException — why does it happen and what are ALL the fixes (ranked)?',
        answer:
          'You accessed a LAZY association after the Hibernate session (persistence context) closed — e.g., serializing an entity in the controller when the service transaction already ended. Fixes ranked: (1) fetch what you need INSIDE the transaction (join fetch/@EntityGraph); (2) map to DTO inside the transaction and return DTOs (best architecture anyway); (3) keep the transaction open through the use case boundary correctly; (4) @Transactional(readOnly=true) on the whole service method including mapping; (5) NEVER as a default fix: open-in-view=true (holds connection through rendering — throughput killer) or Hibernate.initialize()/JOIN proxy hacks.',
        explanation:
          'Root cause framing: the exception is a DESIGN signal — your transaction boundary and your data-usage boundary disagree. Answering "enable OSIV" in an interview is a red flag; explaining why OSIV hurts (connection held during serialization, slow clients starve the pool) is a green flag.',
        memoryHook: 'Session closed = lazy access dies. Fetch inside, map to DTO inside, OSIV = the wrong medicine.',
        hint: 'Where exactly does the session end in a typical @Service → @Controller flow?',
        tags: 'jpa, performance, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'What JVM memory and GC settings matter for a Spring Boot backend?',
        answer:
          'Heap: -Xms = -Xmx (equal, avoid resize pauses; e.g., 2g in containers — also -XX:MaxRAMPercentage=75 for container-aware sizing). Default GC = G1 (balanced, pause-target -XX:MaxGCPauseMillis=200); ZGC/Shenandoah for huge heaps/sub-ms pauses. Non-heap: metaspace, code cache, direct byte buffers count against container memory — set container limit > Xmx (else OOMKilled by cgroup, not GC). Diagnostics: -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath, GC logs (-Xlog:gc*), jcmd/jstat; memory leaks = growing old-gen after full GCs → heap dump into Eclipse MAT (dominator tree).',
        explanation:
          'Container gotcha interviewers love: java 8u191+/10+ respect cgroup limits, but direct buffers + metaspace still escape heap limits → Pod killed with "137". Set requests/limits ≈ Xmx + 25-30% headroom.',
        memoryHook: 'Xms = Xmx, G1 default, ZGC for pauses, container limit = heap + 30%.',
        hint: 'Why does a pod get OOMKilled even though heap usage is under -Xmx?',
        tags: 'performance, jvm, production',
        difficulty: 'HARD',
      },
      {
        question: 'What are virtual threads (Boot 3.2+/Java 21) and when do they help a backend?',
        answer:
          'Virtual threads are JVM-managed lightweight threads (thousands to millions) that UNMOUNT during blocking IO — each request can get its own thread without the memory cost of platform threads (1MB stacks). Enable: spring.threads.virtual.enabled=true on Java 21. Effect: blocking code (JDBC, RestClient) scales like async without reactive complexity — Tomcat\u2019s thread pool no longer caps concurrency the same way. Limits: does NOT help CPU-bound work (same core count), pinning issues with synchronized blocks around IO (use ReentrantLock), connection pools remain the real bottleneck.',
        explanation:
          'Before/after framing: 200 Tomcat threads + 10 DB connections = 10 real concurrency for DB work; virtual threads remove the thread bottleneck but Hikari pool sizing still rules. WebFlux exists for extreme concurrency pre-21; on Java 21+, blocking + virtual threads is often the simpler win.',
        memoryHook: 'Thread blocks on IO = JVM swaps it out. Cheap threads, blocking code, still limited by DB pool.',
        hint: 'Does a virtual thread make a CPU-heavy loop faster?',
        tags: 'performance, concurrency, advanced',
        difficulty: 'HARD',
      },
      {
        question: 'How do you build observability — metrics, traces, logs (the three pillars) with Spring Boot 3?',
        answer:
          'Metrics: Micrometer (actuator/micrometer-registry-prometheus) — JVM, HTTP (per-endpoint p50/p95/p99), Hikari, cache stats; custom with Counter/Timer/@Timed. Tracing: Micrometer Tracing (replaced Sleuth in Boot 3) + bridge (OTel or Brave) — traceId/spanId auto-propagated over HTTP/Kafka (W3C traceparent), export to Zipkin/Tempo/Jaeger; logback pattern includes traceId so logs join traces. Logs: structured JSON (logstash encoder), MDC context (traceId, userId), levels per package via actuator loggers at runtime. One traceId ties a request across services — the debugging superpower.',
        explanation:
          'Interview demo answer: "a slow checkout request: find traceId from the user log → open trace in Tempo → see 900ms in DB span → jump to slow query via linked logs." That story is what "observability" means vs plain logging.',
        memoryHook: 'Metrics = how much, Traces = where in the journey, Logs = what happened. traceId stitches all three.',
        hint: 'Which single field connects logs from three microservices?',
        tags: 'observability, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '<dependency> micrometer-registry-prometheus </dependency>\nmanagement.tracing.sampling.probability: 1.0   # dev; 0.1 in prod\nlogging.pattern.level: "%5p [${spring.application.name:},%X{traceId:-},%X{spanId:-}]"',
      },
      {
        question: 'A production endpoint got slow — walk through your diagnosis process.',
        answer:
          '1) Quantify: which endpoint, p95 vs p50 (actuator/metrics/http.server.requests?uri=...), started when? 2) Look for the phase: app CPU high → profiling (async-profiler flame graph); DB time high → slow query log/pg_stat_statements, EXPLAIN ANALYZE, missing index, N+1 (query count per request in traces). 3) External calls: trace shows the span (HTTP client, Kafka) — timeout/retry storms? 4) Pool pressure: hikaricp.connections.pending, GC pauses, thread dumps (threaddump endpoint — blocked threads). 5) Recent change: deploy diff, config change, traffic spike. Fix with evidence: index, join fetch, cache, connection pool, backpressure — then verify metrics improved.',
        explanation:
          'Structure beats heroics: measure → localize → explain → fix → verify. Mentioning flame graphs (async-profiler), pg_stat_statements and trace-based diagnosis covers app+DB+infra — exactly the trio senior interviews expect.',
        memoryHook: 'Percentiles first, trace next, then flame graph or EXPLAIN — evidence before fix.',
        hint: 'Which two actuator endpoints do you open first?',
        tags: 'performance, observability, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'How do you rate-limit an API — approaches from simple to distributed?',
        answer:
          'In-app: Bucket4j token bucket per API key/user (in-memory — per pod only), or a servlet filter/interceptor returning 429 + Retry-After. Distributed: Redis-based counters (INCR with EXPIRE, sliding window with sorted sets) or Redisson RRateLimiter — consistent across pods. Gateway-level: Spring Cloud Gateway RequestRateLimiter (Redis Lua) — the standard place for platform-wide limits. Tuning: limits per principal (not per IP behind NAT), burst allowance vs sustained rate, 429 with headers (X-RateLimit-Remaining), and different tiers (free/pro).',
        memoryHook: 'One pod = Bucket4j. Many pods = Redis. Whole platform = gateway limiter. Always 429 + Retry-After.',
        hint: 'Where do you put a limiter so it applies to every service?',
        tags: 'performance, security, production',
        difficulty: 'MEDIUM',
        codeExample:
          'Bucket bucket = Bucket.builder()\n    .addLimit(Bandwidth.classic(100, Refill.greedy(100, Duration.ofMinutes(1))))\n    .build();\nif (!bucket.tryConsume(1)) {\n  res.setStatus(429);\n  res.setHeader("Retry-After", "10");\n  return;\n}',
      },
      {
        question: 'How does @Async work, and what are its classic pitfalls?',
        answer:
          '@EnableAsync + @Async method runs on a TaskExecutor thread instead of the caller\u2019s. Pitfalls: (1) proxy-based — self-invocation does not trigger async; (2) default executor = SimpleAsyncTaskExecutor (Boot auto-configures an application TaskExecutor since 2.1 — but define your own ThreadPoolTaskExecutor: core/max/queue capacity, thread name prefix for debugging); (3) exceptions vanish (fire-and-forget) unless the method returns CompletableFuture or you register AsyncUncaughtExceptionHandler; (4) SecurityContext/RequestAttributes/Transaction do NOT propagate to the new thread (use DelegatingSecurityContextAsyncTaskExecutor; transaction started inside the async method is a NEW one); (5) queue full → CallerRunsPolicy or rejection — decide explicitly.',
        explanation:
          'Good uses: sending emails, thumbnail generation, webhook fan-out — never anything whose result the HTTP response needs (that would need CompletableFuture joining anyway). For order: publish after commit via @TransactionalEventListener(phase = AFTER_COMMIT) + @Async.',
        memoryHook: 'Proxy again! Own executor, name threads, catch exceptions, context does not follow.',
        hint: 'Why does an @Async call from the same class run synchronously?',
        tags: 'performance, concurrency, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Bean(name = "appExecutor")\nThreadPoolTaskExecutor executor() {\n  var ex = new ThreadPoolTaskExecutor();\n  ex.setCorePoolSize(8); ex.setMaxPoolSize(16);\n  ex.setQueueCapacity(200);\n  ex.setThreadNamePrefix("async-");\n  ex.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());\n  return ex;\n}\n@Async("appExecutor")\npublic CompletableFuture<Report> generate(Long id) { ... }',
      },
      {
        question: 'How do you safely handle big exports and large result sets without OOM?',
        answer:
          'Never load a whole table into memory. Options: (1) pagination loop (page size 500-1000, stop when empty); (2) Hibernate streaming — ScrollableResults/Stream with fetch size (hibernate.jdbc.fetch_size, MySQL needs Integer.MIN_VALUE fetch) inside a readOnly transaction, processing per row; (3) keyset pagination (WHERE id > :last ORDER BY id LIMIT n) — stable and fast regardless of depth; (4) for HTTP exports: stream the response (ResponseBodyEmitter/StreamingResponseBody, CSV/XLSX written incrementally, Content-Disposition) so bytes flow while rows are fetched; (5) for heavy jobs: async job + status endpoint + S3 link, or Spring Batch for massive ETL with restartability.',
        explanation:
          'Interview trap: "export 2M rows to Excel" — the correct answer includes streaming write (SXSSFWorkbook for POI with sliding window), bounded memory, transaction-per-chunk, and resumability; loading List<Order> of 2M entities is instant fail.',
        memoryHook: 'Page, keyset, or stream. Chunk the transaction. SXSSF for giant Excel.',
        hint: 'What happens to heap when you fetch 2 million entities into a List?',
        tags: 'performance, jpa, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '@Transactional(readOnly = true)\nvoid streamAll(Consumer<Order> sink) {\n  try (Stream<Order> s = repo.findAllByStream()) { // @QueryHints(fetchSize=1000)\n    s.forEach(sink);\n  }\n}\n// or keyset loop:\nLong last = null;\nwhile (true) {\n  var page = repo.findNextPage(last, 1000);\n  if (page.isEmpty()) break;\n  last = page.get(page.size() - 1).getId();\n  process(page);\n}',
      },
      {
        question: 'How do you cache a user-specific endpoint without leaking one user\u2019s data to another?',
        answer:
          'Include the user identity IN THE KEY: @Cacheable(value = "dashboard", key = "T(org.springframework.security.core.context.SecurityContextHolder).getContext().getAuthentication().getName() + \u0027:\u0027 + #id") — ugly; better: pass principal as an argument and use key = "#principal.name + \u0027:\u0027 + #id", or a custom KeyGenerator. Never cache user-specific data under a global key; never cache Authorization-bearing responses at a shared proxy level without Vary: Authorization. Data shared across users (catalog) uses global keys with short TTL; truly private data often should not be cached at all or only for seconds.',
        explanation:
          'Also relevant: Cache-Control headers for HTTP-level caching — private endpoints need Cache-Control: private/no-store, shared endpoints may use public max-age. Interview depth: caching at CDN with Authorization header requires explicit Vary handling or signed URLs.',
        memoryHook: 'User id inside the key or no cache at all. Vary: Authorization for HTTP caches.',
        hint: 'What must every cache key contain for a personalized endpoint?',
        tags: 'caching, security, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Cacheable(value = "feed", key = "#username + \u0027:\u0027 + #page")\nFeedDto feed(String username, int page) { ... }\n// caller passes principal.getName() explicitly — key is self-contained',
      },
    ],
  },
]
