import type { SeedTopic } from './types'

export const part6: SeedTopic[] = [
  {
    name: '10. Microservices & System Design',
    description: 'Spring Cloud, resilience patterns, messaging, saga/outbox, tracing, Docker/CI-CD, and how to answer design questions.',
    color: 'violet',
    icon: 'briefcase',
    order: 10,
    questions: [
      {
        question: 'Monolith vs microservices — real tradeoffs and when each is the right call?',
        answer:
          'Monolith: one deployable, one DB, simple dev/debug/testing, transactions are free — right for small teams and early products. Microservices: independent deploy/scaling/tech choices per service, team autonomy, fault isolation — at the cost of distributed-systems pain: network failures, eventual consistency, distributed tracing, operational complexity (k8s, service discovery, observability stack). Decision rule: split along business capabilities (Order, Payment, Inventory) ONLY when team size/ scaling needs demand it — a modular monolith (clear module boundaries inside one app) is often the smart middle step.',
        explanation:
          'Interview stance that lands: "start modular monolith, extract services when you feel real pain — independent release cadence or wildly different scaling profiles." Microservices are an organizational solution first, technical second (Conway\u2019s law).',
        memoryHook: 'Monolith = one house (easy until family grows). Modular monolith = rooms. Microservices = separate buildings (plumbing gets real).',
        hint: 'What does it cost you the day you split into 10 services?',
        tags: 'architecture, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'What do service discovery, config server, and API gateway each solve in Spring Cloud?',
        answer:
          'Service discovery (Eureka/Consul): services register with name + IP; clients look up instances by logical name instead of hardcoded URLs — handles dynamic IPs in k8s/cloud (in k8s itself, DNS often replaces Eureka). Config server: central externalized config (git-backed) served to all services at startup with profiles — one place to rotate settings; Bus + refresh or k8s configmaps push changes. API gateway (Spring Cloud Gateway): single entry — routing, TLS termination, auth token validation, rate limiting, CORS, response shaping — so backends stay pure business logic.',
        explanation:
          'Modern k8s reality: Ingress/Gateway-API often replaces Spring Cloud Gateway, DNS replaces Eureka, ConfigMaps/secret managers replace config server — but interviewers still expect the classic stack roles. Spring Cloud Gateway is reactive (Netty) — WebFlux based, do not block inside filters.',
        memoryHook: 'Discovery = phonebook, Config = central settings, Gateway = front desk (auth + routing + limits).',
        hint: 'Which component should validate JWTs before traffic even reaches services?',
        tags: 'microservices, spring-cloud',
        difficulty: 'MEDIUM',
      },
      {
        question: 'What are the responsibilities of an API gateway, and what belongs in it vs the service?',
        answer:
          'Gateway owns: routing to services, authentication (JWT validation/termination), rate limiting, TLS, CORS, request logging/metrics at the edge, response caching, canary/weighted routing, request/response shaping, retry policies. Services own: authorization (business-level — is THIS user allowed to cancel THIS order), business validation, transactions. Anti-patterns: business rules in gateway filters (untestable mess), gateway doing everything (single point of complexity) or nothing (every service repeats auth/limits).',
        explanation:
          'Auth split to remember: gateway authenticates WHO (validates token, forwards X-User-Id header), service authorizes WHAT (business permissions). Spring Cloud Gateway implements this with GlobalFilter/RouteLocator; scg loads routes from yml or Java DSL.',
        memoryHook: 'Gateway = who + how much + where. Service = what is allowed for this data.',
        hint: 'Who checks that a user owns the order — gateway or order service?',
        tags: 'microservices, architecture',
        difficulty: 'MEDIUM',
      },
      {
        question: 'RestTemplate vs WebClient vs RestClient vs OpenFeign — how should services call each other?',
        answer:
          'RestTemplate: legacy, synchronous, in maintenance mode — know it, do not start with it. WebClient: reactive (WebFlux), non-blocking, fluent — the choice for reactive stacks or streaming. RestClient (Boot 3.2+, Spring 6.1): modern SYNCHRONOUS fluent client — RestClient.create() or builder bean with baseUrl, interceptors (auth header), timeouts; the new default for blocking services. OpenFeign (Spring Cloud): declarative clients — @FeignClient(name = "inventory") interface methods become HTTP calls, integrates load balancing + Eureka + easy contracts; best for many inter-service calls with consistent patterns.',
        explanation:
          'Must-mention regardless of client: timeouts (connect + read) ALWAYS set (default infinity hangs threads), retries with backoff + idempotency awareness, circuit breaker around remote calls, connection pooling, and DTO contracts via shared client module or OpenAPI-generated clients.',
        memoryHook: 'RestTemplate = retired. RestClient = modern sync. WebClient = reactive. Feign = declarative.',
        hint: 'Which Boot 3.2 client replaced RestTemplate for blocking calls?',
        tags: 'microservices, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Bean\nRestClient inventoryClient(RestClient.Builder b) {\n  return b.baseUrl("http://inventory")\n      .requestInterceptor(authForwardingInterceptor())\n      .build();\n}\nStockDto stock = inventoryClient.get()\n    .uri("/api/stock/{sku}", sku)\n    .retrieve()\n    .body(StockDto.class);',
      },
      {
        question: 'Explain the Circuit Breaker pattern and Resilience4j states and configuration.',
        answer:
          'Problem: a slow downstream service makes callers wait → caller threads pile up → cascading failure across the platform. Circuit breaker wraps the call: CLOSED (normal) counts failures in a sliding window (count/time-based, e.g., 50% failures of last 100 calls) → OPEN (all calls fail fast with CallNotPermittedException or fallback, no network hit) → after waitDuration HALF_OPEN (limited trial calls) → success closes, failure reopens. Resilience4j: @CircuitBreaker(name = "inventory", fallbackMethod = "stockFallback") — fallback returns cached/default/degraded data. Stack with @Retry (transient errors), @TimeLimiter (cap hangs), @Bulkhead (limit concurrent), @RateLimiter.',
        explanation:
          'Order of decorators matters (Resilience4j applies outermost-last): Retry(CircuitBreaker(TimeLimiter(Bulkhead(method)))). Metrics: breaker state exposed via Micrometer → alert on OPEN. Fallback rules: only for degradation you can honestly serve (cache, defaults) — never swallow a payment failure as "default ok".',
        memoryHook: 'Closed → Open (fail fast) → Half-open (probe). Fallback = honest degraded mode.',
        hint: 'Why does failing fast protect the whole platform?',
        tags: 'microservices, resilience, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '@CircuitBreaker(name = "inventory", fallbackMethod = "fallback")\n@Retry(name = "inventory")\n@TimeLimiter(name = "inventory")\npublic CompletableFuture<Stock> check(String sku) { ... }\n\npublic CompletableFuture<Stock> fallback(String sku, Throwable t) {\n  return CompletableFuture.completedFuture(Stock.unknown(sku));\n}',
      },
      {
        question: 'What is the outbox pattern, and why is calling Kafka inside a @Transactional method wrong?',
        answer:
          'Wrong: save to DB and kafkaTemplate.send() in the same method — if commit fails after the send, consumers see a phantom event; if the app crashes between commit and send, the event is lost. Outbox: write the event to an outbox TABLE in the SAME transaction (atomic), then a relay publishes: (a) simple @Scheduled poller selecting unsent rows, (b) Debezium CDC tailing the WAL — no polling load, near-real-time. Delivery is at-least-once → consumers must be idempotent (dedup key, upsert). Deletion/marking after publish confirmed.',
        explanation:
          'This is the standard answer for "how do services react to another service\u2019s data changes reliably". Combine with idempotency keys and ordering notes: per-key ordering (partition by aggregate id), never global ordering promises.',
        memoryHook: 'Event rides in the same transaction (outbox row). Relay publishes. Consumer dedupes.',
        hint: 'What table guarantees the event lives or dies with the business row?',
        tags: 'microservices, messaging, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'When do you choose messaging (Kafka/RabbitMQ) over synchronous REST between services?',
        answer:
          'Choose messaging when: the consumer action is not needed for the HTTP response (order placed → send email), you need temporal decoupling (producer alive when consumer down), load leveling (spikes absorbed by queue), event broadcasting (multiple consumers of one fact), or ordered/high-volume pipelines. Keep REST when: caller needs the answer NOW (stock check before order), simple request-response, low volume. Danger zone: request-response over messaging (request/reply pattern) adds correlation complexity — only worth it for long-running jobs.',
        explanation:
          'Tradeoff checklist: debugging harder (no single stack trace — need correlation ids), eventual consistency in read models, poison messages need DLQ, exactly-once is a myth (at-least-once + idempotency). Spring: @KafkaListener/@RabbitListener, DeadLetterQueue, retry with backoff via container config.',
        memoryHook: 'Response not needed now? Message. Need the answer now? REST. Never request-response casually.',
        hint: 'Why is "place order" synchronous but "send confirmation email" asynchronous?',
        tags: 'microservices, messaging, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Kafka fundamentals — topics, partitions, consumer groups, ordering, delivery semantics.',
        answer:
          'Topic = named log; partitions = parallel shards, each an ordered append-only log with offsets. Ordering guaranteed ONLY within a partition — publish with a KEY (order id) to route related events to one partition. Consumer group = load-balanced set of consumers; partitions are assigned so ONE partition has exactly one active consumer per group (parallelism = partition count). Rebalancing happens when members join/leave (can pause consumption — static membership + cooperative sticky reduce disruption). Delivery: at-least-once (default with manual commit after processing → duplicates possible → idempotent consumers), exactly-once via transactions/idempotent producer (Kafka 0.11+, between Kafka apps). Retention is time/size-based, not consumer-based — replay by seeking.',
        explanation:
          'Spring: @KafkaListener(groupId, topics), manual ack modes (MANUAL_ACK after success), DefaultErrorHandler with backoff + DeadLetterTopic for poison messages. Interview classic: "why did my ordering break?" — multiple partitions, no key.',
        memoryHook: 'Order lives per partition. Key = same order, same partition. Group = one partition, one consumer. Idempotency = your safety net.',
        hint: 'What breaks when the same orderId is published without a key?',
        tags: 'microservices, kafka, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'RabbitMQ vs Kafka — architecture and use-case differences.',
        answer:
          'RabbitMQ: message BROKER — smart broker, dumb queues; exchanges route messages to queues (direct/topic/fanout/headers), consumers ACK to delete, per-message TTL/priority, routing flexibility, good for work queues, RPC-ish request/reply, complex routing rules; message deleted after consumption. Kafka: distributed LOG — dumb broker, smart consumers; messages retained (days-weeks) regardless of consumption, consumers own offsets and can rewind/replay, high throughput (sequential disk IO, batching), partitions for parallelism, good for event streaming, event sourcing, CDC pipelines, replayable audit trails.',
        explanation:
          'Rule of thumb: RabbitMQ for commands and routing-heavy workflows ("do this job"), Kafka for events and streams ("this happened, whoever cares can replay"). Both need idempotent consumers; both integrate with Spring via starters; DLQ strategies differ (Rabbit DLX exchange, Kafka dead-letter topic).',
        memoryHook: 'Rabbit = post office (deliver and gone). Kafka = security camera recording (rewind anytime).',
        hint: 'Which one lets a NEW consumer read last week\u2019s messages?',
        tags: 'microservices, messaging',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Explain the Saga pattern — choreography vs orchestration, with a real order-payment-inventory example.',
        answer:
          'A saga = a sequence of LOCAL transactions across services with compensating actions for rollback (no distributed ACID). Choreography: services react to each other\u2019s events — Order created → Payment debits → Inventory reserves → Shipping books; on Inventory failure it emits InventoryFailed → Payment compensates (refund) → Order marks cancelled. Simple, loosely coupled, but flow logic is scattered (hard to see the whole journey). Orchestration: an OrderSaga orchestrator commands each step and handles failures centrally — clear visibility, easier to modify, but the orchestrator is a coordination point. Compensations must be idempotent, retry-safe, and designed for partial failure (refund may need its own retry).',
        explanation:
          'Pick: few steps (2-3), stable flow → choreography; many steps, conditional branches, timeouts → orchestration (Temporal/Camunda or hand-rolled state machine persisted in DB). Always answer with the failure example — interviewers want compensation thinking, not diagram names.',
        memoryHook: 'Saga = local commits + undo steps. Choreography = events whisper to each other. Orchestration = conductor with the score.',
        hint: 'Payment succeeded but inventory failed — what exactly happens next?',
        tags: 'microservices, distributed, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'What is database-per-service, and how do you query data owned by another service?',
        answer:
          'Each service owns its schema exclusively — no direct SQL into another service\u2019s DB (that couples releases, schemas, and failure domains). To access foreign data: (1) API call when you need it fresh and small; (2) LOCAL READ MODEL — consume the other service\u2019s events and maintain your own replica table (e.g., Order service keeps customer_name snapshot) — fast reads, eventual consistency; (3) CQRS-style: separate write model + read projections; (4) data federation/API composition at gateway or BFF for multi-service views. Consistency: outbox + idempotent consumers; reconciliation jobs detect drift.',
        explanation:
          'Interview follow-up "how do you join orders with customers now?" — answer with read model/BFF, NOT distributed joins. Mention reporting/analytics: stream everything to a warehouse (Kafka → warehouse) instead of cross-service queries.',
        memoryHook: 'Own your schema. Need foreign data? Subscribe and keep your own snapshot. Joins = read models, not cross-DB SQL.',
        hint: 'Why is SELECT from another service\u2019s database considered a production bug?',
        tags: 'microservices, architecture, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How does distributed tracing work — trace, span, propagation headers?',
        answer:
          'A TRACE is the whole journey of one request across services; a SPAN is one unit of work inside it (HTTP handler, DB query, Kafka send). Spans record start/end, tags (http.status, db.statement), and parent span ids — building a tree you visualize in Jaeger/Zipkin/Tempo. Propagation: the CURRENT trace context travels in W3C traceparent/tracestate headers (Boot 3/Micrometer Tracing default; older B3 X-Benta...) — each service extracts context, creates child spans, injects headers when calling onward — including through Kafka headers. Sampling controls cost (100% dev, 1-10% prod with tail-based sampling for errors).',
        explanation:
          'Spring Boot 3: micrometer-tracing-bridge-otel + zipkin reporter; traceId appears in logs via MDC — the tie-in to debugging. Missing trace segments usually mean a library does not propagate context (async executor, manual HTTP client) — wrap it or use context-propagation library.',
        memoryHook: 'Trace = journey, span = step, traceparent header = baton. Logs carry traceId.',
        hint: 'Which HTTP header carries the trace context in Boot 3?',
        tags: 'microservices, observability',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How does service discovery + health checking work with Eureka (or k8s DNS)?',
        answer:
          'Services self-register (name, IP, port, health) at startup and send heartbeats (default every 30s); Eureka evicts after missing N heartbeats (self-preservation mode resists network flaps). Clients fetch the registry (every 30s) and round-robin via Spring Cloud LoadBalancer — resilient to new/dead instances within TTL windows. Health: actuator /health integrated — DOWN flips the instance status and Eureka pulls it from rotation. In Kubernetes: Services + DNS replace Eureka (kube-proxy routes to ready pods; readiness probes control traffic) — mention both and when each applies.',
        explanation:
          'Interview nuance: Eureka is AP (available, eventually consistent) — stale registry entries during partitions; k8s is stronger on consistency via API server. Caching windows mean dead instances can get traffic for ~30-60s → clients still need timeouts + retries + circuit breakers.',
        memoryHook: 'Register, heartbeat, evict, fetch registry, round-robin. Health = traffic switch.',
        hint: 'Why can traffic still hit a dead instance for 30 seconds?',
        tags: 'microservices, spring-cloud',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How do you dockerize a Spring Boot app properly (layered jars, multi-stage)?',
        answer:
          'Fat jar by itself rebuilds the whole image layer on every code change. Better: Spring Boot layered jars — java -Djarmode=layertools -jar app.jar extract → COPY dependencies, spring-boot-loader, snapshot, then application layers separately → code-only changes reuse cached dependency layers. Or Boot 3 buildpacks: mvn spring-boot:build-image (Paketo, zero Dockerfile, security updates). Multi-stage build: builder stage with JDK builds, runtime stage with JRE-only base (eclipse-temurin:21-jre) — smaller, fewer CVEs. Run as non-root user, set JAVA_TOOL_OPTIONS for memory (-XX:MaxRAMPercentage), add HEALTHCHECK or k8s probes against /actuator/health.',
        explanation:
          'Extras worth naming: JVM container awareness (uses cgroup limits), graceful shutdown env (server.shutdown=graceful) for rolling deploys, one process per container, logs to stdout (no files), config via env vars (12-factor).',
        memoryHook: 'Layered jar = cache dependencies. JRE-only runtime, non-root, stdout logs, env config.',
        hint: 'Why does rebuilding your jar invalidate the whole Docker cache without layering?',
        tags: 'microservices, deployment, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'FROM eclipse-temurin:21-jdk AS build\nWORKDIR /app\nCOPY . .\nRUN ./mvnw -q package -DskipTests\n\nFROM eclipse-temurin:21-jre\nWORKDIR /app\nRUN java -Djarmode=layertools -jar target/app.jar extract\nCOPY --from=build /app/dependencies .\nCOPY --from=build /app/spring-boot-loader .\nCOPY --from=build /app/snapshot-dependencies .\nCOPY --from=build /app/application .\nUSER 1001\nENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]',
      },
      {
        question: 'What does a production CI/CD pipeline for a Spring Boot service look like?',
        answer:
          'Stages: (1) build + unit tests (fast fail, <5 min); (2) static analysis (SonarQube quality gate, dependency CVE scan — OWASP dependency-check/Trivy); (3) integration tests with Testcontainers (real Postgres); (4) build Docker image (layered/buildpacks), tag with git SHA + semantic version; (5) push to registry; (6) deploy to staging automatically — smoke tests + contract tests; (7) deploy to prod via canary or rolling (k8s) — readiness gates on /actuator/health, automatic rollback on error-rate spike (metrics-based); (8) post-deploy: dashboards, alerts. Migrations (Flyway) run BEFORE the new version starts, designed to be backward-compatible with the OLD app version still running (expand-contract pattern).',
        explanation:
          'Expand-contract detail impresses: add column (expand) → deploy app that writes both → backfill → switch reads → drop old column (contract) in a later release. Never run a breaking migration while the old version serves traffic.',
        memoryHook: 'Tests → image → staging → canary → prod. Migrations backward-compatible, expand-contract.',
        hint: 'How do you add a column without downtime while two app versions run?',
        tags: 'microservices, devops, production',
        difficulty: 'HARD',
      },
      {
        question: 'How would you design a URL shortener (or similar) end-to-end? A repeatable framework for system design rounds.',
        answer:
          'Framework: (1) CLARIFY: scale (100M URLs, 10k writes/s), latency (<50ms reads), features (custom aliases, expiry, analytics); (2) ESTIMATE: read-heavy 100:1 → 10k rps reads, storage 100M * 500B ≈ 50GB/year; (3) API: POST /shorten, GET /{code} → 301/302 redirect (302 for analytics tracking); (4) CODE GENERATION: base62 of a counter or hash (6 chars = 62^6 ≈ 56B); uniqueness via pre-generated range allocation per server; (5) STORAGE: key-value (DynamoDB/Redis for hot keys + Postgres for durable) — GET by code is a point lookup; (6) CACHING: Redis in front, cache 301s aggressively, CDN for static; (7) SCALING: stateless services behind LB, cache-aside, rate limiting per IP, analytics async via Kafka → click stream pipeline; (8) FAILURE: cache stampede protection, key collision handling, hot-key replication.',
        explanation:
          'The framework transfers to any design question: clarify → estimate → API → data model → core flow → scale bottlenecks → failure modes → tradeoffs spoken aloud. For Spring-specific roles, end with: "I would build this as two services (shorten + redirect) with Redis + Postgres, virtual threads for redirect throughput, and cache-first redirect path."',
        memoryHook: 'Clarify → Estimate → API → Data → Flow → Scale → Fail → Tradeoffs. Base62 + cache-first redirect.',
        hint: 'Why 302 redirect instead of 301 for a shortener that tracks clicks?',
        tags: 'system-design, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'What are the 12-factor principles and which ones hit Spring Boot apps hardest?',
        answer:
          'Codebase (one repo per service), Dependencies (declare — starters), Config (in environment — env vars, never in code — Boot externalized config nails this), Backing services (attach via URL/creds — DB, Redis as resources), Build-release-run (immutable images, config at deploy), Processes (stateless, share nothing — enables scaling; sessions in Redis if needed), Port binding (self-contained — Boot embedded server), Concurrency (scale by process/replica — not threads inside), Disposability (fast start, graceful shutdown — Boot 3 graceful), Dev/prod parity (Testcontainers, same images), Logs (stdout stream — collected by platform), Admin processes (one-off jobs as separate runs).',
        explanation:
          'Hardest in practice: Processes/statelessness (people stash things in static fields/sessions — breaks on replicas) and Config (hardcoded secrets/URLs). Mention that Boot + k8s basically implement 12-factor when used properly.',
        memoryHook: 'Stateless processes, env config, stdout logs, disposable + parity. Spring Boot was born 12-factor.',
        hint: 'Storing user state in a HashMap field — which factor does that violate?',
        tags: 'architecture, deployment',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How do you make a message consumer idempotent (and why must you)?',
        answer:
          'Messaging delivers at-least-once — retries, rebalances, and publisher duplicates mean the SAME message can arrive twice; a non-idempotent consumer double-charges or double-increments. Techniques: (1) dedup table — store processed message id/uuid with unique constraint; insert first, skip on DuplicateKey; (2) natural idempotency — upsert/set semantics (SET status = PAID) or conditional updates (qty - 1 WHERE qty >= 1); (3) versioned/entity-keyed operations (optimistic version from event payload); (4) outbox event ids as the dedup key. Keep dedup rows with TTL/cleanup. Combine with ordering: same-key messages processed serially per key to avoid out-of-order side effects.',
        explanation:
          'Interview framing: "exactly-once delivery does not exist across arbitrary systems — exactly-once EFFECT does, via idempotency." Kafka transactional producers only cover Kafka-to-Kafka; the DB side always needs your idempotency.',
        memoryHook: 'Duplicates WILL come. Dedup table or natural idempotency = exactly-once effects.',
        hint: 'What happens when a retry hits an INSERT without a unique key?',
        tags: 'microservices, messaging, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '@Transactional\nvoid on(OrderPlaced e) {\n  try {\n    processedRepo.insert(new ProcessedMessage(e.id()));  // unique constraint\n  } catch (DataIntegrityViolationException dup) {\n    return; // already handled - idempotent skip\n  }\n  orderService.apply(e); // real work\n}',
      },
      {
        question: 'Blue-green vs canary vs rolling deployment — which for a Spring Boot service on k8s?',
        answer:
          'Rolling (k8s default): replace pods gradually — zero extra capacity, but two versions coexist → needs backward-compatible API + DB (expand-contract). Blue-green: full new environment (green) verified, then switch traffic — instant rollback (switch back), 2x cost during deploy, DB migrations must serve both versions. Canary: route 1-5% traffic to new version, watch metrics (error rate, p95, business KPIs), progressively increase or auto-rollback — best risk control, needs good observability + traffic splitting (gateway/Istio). Pick: default rolling for low-risk services, canary for high-traffic/critical, blue-green when you need atomic switch (or for schema-heavy deploys via shadow traffic).',
        explanation:
          'The underlying rule interviewers want: ANY strategy assumes version N and N+1 run SIMULTANEOUSLY — so API stability, Flyway expand-contract, and feature flags are prerequisites, not extras.',
        memoryHook: 'Rolling = gradual default. Canary = 1% first + metrics. Blue-green = instant switchback. All need N+1 compatibility.',
        hint: 'What makes it safe that two versions run at once during a rolling update?',
        tags: 'deployment, production',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How do you version contracts between microservices (and shared client libraries) without breaking consumers?',
        answer:
          'Rules: producers never break consumers — additive changes only (new optional fields; consumers ignore unknown fields — Jackson default FAIL_ON_UNKNOWN_PROPERTIES=false in Boot); semantic versioning for shared client/DTO artifacts; for breaking changes: new endpoint or new message schema version (v2 topic/channel or CloudEvents schema version), dual-write during migration, consumer-driven contract tests (Spring Cloud Contract/Pact) so producer CI runs against consumer expectations — a consumer raising expectations fails the PRODUCER build, preventing accidental breakage. Deprecate with warnings + Sunset headers, track consumers, then remove after the agreed window.',
        explanation:
          'Schema registry (Confluent) enforces compatibility modes for Kafka payloads (BACKWARD: new schema reads old data). Mention OpenAPI generation for clients (springdoc + openapi-generator) as the contract source of truth.',
        memoryHook: 'Additive only. Contract tests = consumer rules producer CI. Breaking = new version + dual-write.',
        hint: 'Whose CI fails when a consumer needs a new field the producer does not send?',
        tags: 'microservices, architecture',
        difficulty: 'HARD',
      },
    ],
  },
]
