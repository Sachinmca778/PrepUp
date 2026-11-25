import type { SeedTopic } from './types'

export const part3: SeedTopic[] = [
  {
    name: '5. Spring Data JPA & Hibernate',
    description: 'Entities, relationships, fetch strategies, N+1, queries, locking, caching — the deepest interview section for backend roles.',
    color: 'orange',
    icon: 'database',
    order: 5,
    questions: [
      {
        question: 'JPA vs Hibernate vs Spring Data JPA — what is each one exactly?',
        answer:
          'JPA is a SPECIFICATION (jakarta.persistence interfaces and annotations) — no implementation. Hibernate is the most popular IMPLEMENTATION of that spec (plus extras like second-level cache). Spring Data JPA is an ABSTRACTION layer on top: repositories (JpaRepository), derived queries, Specification API, auditing — it delegates actual persistence to the configured provider (usually Hibernate). You write against Spring Data + JPA APIs; Hibernate does the SQL.',
        explanation:
          'Interview framing: spec → implementation → convenience layer. Follow-up: can you use JPA without Spring? Yes. Hibernate without JPA? Yes (native Session API). EclipseLink/OpenJPA are alternative JPA providers.',
        memoryHook: 'JPA = the rulebook. Hibernate = the player. Spring Data = the coach who writes your queries.',
        hint: 'Which one is just interfaces and annotations?',
        tags: 'jpa, frequently-asked',
        difficulty: 'EASY',
      },
      {
        question: 'Explain the four JPA entity lifecycle states.',
        answer:
          'Transient: new object, no id, unknown to JPA. Managed (persistent): attached to a persistence context — every field change is auto-synced to DB at flush (dirty checking), no save() needed. Detached: was managed but the context closed/serialized — changes NOT tracked; reattach with merge(). Removed: marked for deletion — DELETE executes at flush/commit. The persistence context (first-level cache, one per transaction/@Transactional scope) is the set of managed entities.',
        explanation:
          'The dirty-checking gotcha: inside a @Transactional method, changing a managed entity field WITHOUT calling save() still updates the DB — developers spend hours hunting "phantom updates". merge() copies state onto a NEW managed instance (returns it); the object you passed stays detached.',
        memoryHook: 'new = Transient. Inside @Transactional = Managed (auto-update!). Context closed = Detached. delete() = Removed.',
        hint: 'Why does a field change inside a transaction update the DB without save()?',
        tags: 'jpa, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '@Transactional\nvoid rename(Long id, String name) {\n  User u = repo.findById(id).orElseThrow(); // managed\n  u.setName(name);  // UPDATE at commit - no save() call!\n}',
      },
      {
        question: 'Compare @Id generation strategies: IDENTITY, SEQUENCE, UUID, AUTO. Why does IDENTITY disable JDBC batching?',
        answer:
          'IDENTITY: DB auto-increment column — simple, but Hibernate must EXECUTE the INSERT immediately to learn the id, which disables insert batching and delays writes. SEQUENCE: DB sequence allocated before insert (seq.nextval) — batching works, best for Postgres/Oracle; use @SequenceGenerator with allocationSize=50 to fetch ids in blocks. UUID: app-generated, no DB roundtrip, safe across services, but bigger index and random pages hurt locality. AUTO: lets provider pick. MySQL has no sequences → IDENTITY there.',
        explanation:
          'High-throughput insight: IDENTITY + batching-off turns 1000 inserts into 1000 round trips; SEQUENCE with allocationSize=50 turns it into ~20 sequence calls + batched inserts — orders of magnitude faster. UUIDv7 (time-ordered) mitigates index fragmentation.',
        memoryHook: 'IDENTITY = ask DB first (no batching). SEQUENCE = pre-allocate (fast batches). UUID = offline-safe, fat index.',
        hint: 'Which strategy forces Hibernate to know the id before it can defer the insert?',
        tags: 'jpa, frequently-asked, performance',
        difficulty: 'HARD',
        codeExample:
          '@Id\n@GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "order_seq")\n@SequenceGenerator(name = "order_seq", sequenceName = "order_seq", allocationSize = 50)\nprivate Long id;',
      },
      {
        question: 'How do @OneToMany / @ManyToOne / @ManyToMany work — what is the owning side and mappedBy?',
        answer:
          'The OWNING side is the one whose table holds the foreign key column — always the @ManyToOne side. The inverse side (@OneToMany) declares mappedBy = "order" and is read-only for persistence: changing it does NOT update the DB. So set BOTH sides in helper methods (order.getItems().add(item); item.setOrder(order);). @ManyToMany needs a join table; usually you REPLACE it with two @ManyToOne to an explicit join entity (OrderItem) because you inevitably need extra columns (quantity) or queryability.',
        explanation:
          'Directionality advice: prefer unidirectional ManyToOne + separate queries for children over huge bidirectional graphs — less serialization trouble, clearer queries. Bidirectional + Jackson needs @JsonManagedReference/@JsonBackReference or DTOs to avoid StackOverflowError.',
        memoryHook: 'FK holder = owner = @ManyToOne. OneToMany with mappedBy = mirror only. ManyToMany → two ManyToOnes.',
        hint: 'Which side\u2019s column actually exists in the database?',
        tags: 'jpa, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Entity class Order {\n  @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)\n  private List<OrderItem> items = new ArrayList<>();\n}\n@Entity class OrderItem {\n  @ManyToOne(fetch = FetchType.LAZY)   // owner side\n  @JoinColumn(name = "order_id")\n  private Order order;\n}',
      },
      {
        question: 'LAZY vs EAGER fetching — defaults per relation, and why is EAGER dangerous?',
        answer:
          'Defaults: @ManyToOne and @OneToOne = EAGER; @OneToMany and @ManyToMany = LAZY. EAGER means every load of the parent also loads the association (JOIN), whether or not you need it — chain several EAGER relations and one findById() explodes into a cartesian-product monster or multiple queries. LAZY returns a proxy and loads on first access — but accessing it after the transaction ends throws LazyInitializationException. Best practice: make everything LAZY explicitly and fetch what you need per query with join fetch/@EntityGraph/DTO projections.',
        explanation:
          'Fix LazyInitializationException properly: fetch inside the transaction (join fetch), use @Transactional boundary correctly, or map to DTO inside the transaction (projections). NEVER "fix" it with spring.jpa.open-in-view=true — OSIV keeps a DB connection open during view rendering, killing connection pool throughput under load (Boot logs a warning).',
        memoryHook: 'EAGER default on *ToOne = hidden join tax. Make ALL lazy, fetch on demand. OSIV is a patch, not a fix.',
        hint: 'What does open-in-view=true trade away for convenience?',
        tags: 'jpa, frequently-asked, performance',
        difficulty: 'HARD',
      },
      {
        question: 'What is the N+1 query problem? Show every fix.',
        answer:
          'Loading 100 orders (1 query) then accessing order.getCustomer() lazily fires 100 extra queries — N+1. Fixes: (1) JOIN FETCH in JPQL: select o from Order o join fetch o.customer where ... — one query, rows joined. (2) @EntityGraph(attributePaths = {"customer","items"}) on the repository method. (3) Hibernate batch fetching: @BatchSize(size=50) or hibernate.default_batch_fetch_size=50 — turns N into N/50 IN (...) queries. (4) DTO projection selecting exactly needed columns. (5) Blaze-Persistence/QueryDSL for complex graphs.',
        explanation:
          'Detection: enable hibernate statistics (hibernate.generate_statistics=true) and log SQL in dev (spring.jpa.show-sql + logging level for org.hibernate.stat), or use datasource-proxy/vladmihalcea library that warns about N+1 at runtime. In prod: watch DB query counts per request in tracing.',
        memoryHook: '1 parent query + N child queries = N+1. join fetch or EntityGraph = one query.',
        hint: 'Enable SQL logging on a list endpoint and count the queries — what do you see?',
        tags: 'jpa, performance, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '// Problem\nList<Order> orders = orderRepo.findAll();      // 1 query\norders.forEach(o -> o.getCustomer().getName()); // +N queries\n\n// Fix 1: JPQL\n@Query("select o from Order o join fetch o.customer")\nList<Order> findAllWithCustomer();\n// Fix 2: EntityGraph\n@EntityGraph(attributePaths = "customer")\nList<Order> findAllByStatus(OrderStatus s);',
      },
      {
        question: 'save() vs saveAndFlush() vs persist() — and when does save() issue an UPDATE even though you never asked?',
        answer:
          'save() is Spring Data: id null → persist (INSERT), id present → merge semantics (SELECT then possibly UPDATE). saveAndFlush() additionally pushes SQL to DB immediately (useful inside the same transaction when you need generated ids or native queries to see the row). persist() is pure JPA: marks for insert, no select. The surprise: a MANAGED entity mutated inside @Transactional gets UPDATEd automatically at commit via dirty checking — save() on it is redundant; you only need save() for transient objects.',
        explanation:
          'merge() caveat: it does NOT attach your object — it loads a copy, merges state, returns the managed copy; forgetting to use the returned instance is a classic bug. flush() = push pending SQL; commit = flush + commit transaction.',
        memoryHook: 'save = insert-or-update safety net. saveAndFlush = push NOW. Managed entity = updates itself, save() unneeded.',
        hint: 'Why does calling save() on a managed entity trigger a SELECT first?',
        tags: 'jpa, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How do derived query methods get parsed — findByEmailAndStatus? What are the limitations?',
        answer:
          'Spring Data parses the method NAME: findBy + property (Email) + And/Or + property (Status), plus operators (GreaterThan, Like, In, Between, IsNull, IgnoreCase), OrderByXxxDesc suffix, and Pageable/Sort parameters. Strengths: type-safe, readable, no SQL. Limitations: long names become unreadable for complex conditions; dynamic combinations explode into method combinatorics (findByStatusOrDateAfterAnd...); no control over fetch joins; cannot express grouping/subqueries. Escape hatch: @Query when naming gets silly.',
        explanation:
          'Nice extras: Exists/Count/DeleteBy/First10By prefixes; projections as return types; @Param for named parameters in @Query. Interview tip: mention that name-parsing happens at STARTUP (query derivation) so typos fail fast at boot, not runtime.',
        memoryHook: 'Method name = tiny DSL. Gets ugly at 3+ conditions → switch to @Query.',
        hint: 'What prefix returns only whether a row exists?',
        tags: 'jpa',
        difficulty: 'EASY',
        codeExample:
          'List<Order> findByStatusAndCreatedAtAfter(OrderStatus s, LocalDateTime after, Pageable p);\nPage<User> findByNameContainingIgnoreCase(String q, Pageable p);\nboolean existsByEmail(String email);\n@Modifying @Query("update User u set u.active = false where u.lastLogin < :cut")\nint deactivateOlderThan(@Param("cut") LocalDateTime cut);',
      },
      {
        question: '@Query with JPQL vs native SQL — when do you need which? What is @Modifying?',
        answer:
          'JPQL queries ENTITIES and their fields (select o from Order o where o.status = :s) — portable across databases, type-checked at startup (parsing), still benefits from Hibernate features. Native SQL (nativeQuery=true) queries TABLES — needed for DB-specific features: window functions, JSON operators, CTEs, full-text search, hints. @Modifying marks UPDATE/DELETE queries (requires a transaction, clears persistence context optionally with clearAutomatically=true to avoid stale entities).',
        explanation:
          'Bulk update/delete gotcha: JPQL bulk operations BYPASS the persistence context — managed entities in memory are stale afterward (clearAutomatically or refresh needed). Also bulk DML does not fire @PreUpdate listeners/auditing.',
        memoryHook: 'JPQL = entities, portable, startup-checked. Native = tables, DB superpowers. Bulk = bypasses memory.',
        hint: 'Why can a bulk UPDATE leave your in-memory entities stale?',
        tags: 'jpa',
        difficulty: 'MEDIUM',
        codeExample:
          '@Query("select o from Order o where o.customer.email = :email")\nList<Order> byCustomerEmail(@Param("email") String email);\n\n@Query(value = "select * from orders o where o.meta \u2192> \'tag\' = :tag", nativeQuery = true)\nList<Order> byTag(String tag); // DB-specific operator',
      },
      {
        question: 'How do you do dynamic queries — Specification API and QueryDSL?',
        answer:
          'Specification API (spring-data-jpa): repository extends JpaSpecificationExecutor<T>, then build Predicate trees composable with and()/or(): spec = (root, q, cb) -> cb.equal(root.get("status"), s); chain per optional filter. Ideal for filter endpoints where any combination of params may arrive. QueryDSL: type-safe generated metamodel (QOrder.order.status) with JPAQuery fluent chains — compile-time safety, complex joins, better for big codebases. Both avoid the combinatorial explosion of derived methods.',
        explanation:
          'Interview angle: "search endpoint with 8 optional filters — how?" Answer: Specification per filter, null-safe composition, applied to a pageable query. Mention Criteria API is the raw JPA underneath (verbose — Specifications wrap it).',
        memoryHook: 'Spec = lego predicates, and()/or(). QueryDSL = typesafe fluent SQL builder.',
        hint: 'What do you build when filters are optional at runtime?',
        tags: 'jpa',
        difficulty: 'HARD',
        codeExample:
          'public static Specification<Order> matches(OrderFilter f) {\n  return (root, q, cb) -> {\n    var preds = new ArrayList<Predicate>();\n    if (f.status() != null) preds.add(cb.equal(root.get("status"), f.status()));\n    if (f.from() != null) preds.add(cb.greaterThan(root.get("createdAt"), f.from()));\n    return cb.and(preds.toArray(Predicate[]::new));\n  };\n}\norderRepo.findAll(matches(filter), pageable);',
      },
      {
        question: 'What are JPA projections and why are they faster than loading entities?',
        answer:
          'Projections select ONLY needed columns instead of the whole entity row: interface projection (interface NameView { String getName(); }), class/record projection with constructor expression (select new com.app.UserDto(u.id, u.name) from User u), or dynamic Tuple. Benefits: smaller payload, no dirty-checking overhead, no lazy-loading traps, works great with aggregate queries (counts, sums). Spring Data auto-implements interface projections from repository methods (findBy...By with projection return type).',
        explanation:
          'Rule of thumb: read-only lists/reports → projections (or native + DTO mapping); write flows → entities. Interface projections use proxies — getters must match property names exactly. Records + constructor expression is the Boot 3 favorite.',
        memoryHook: 'Need 3 columns? Fetch 3 columns. select new Dto(...) = the record trick.',
        hint: 'What JPQL keyword instantiates a DTO directly in the query?',
        tags: 'jpa, performance',
        difficulty: 'MEDIUM',
        codeExample:
          'interface UserSummary {\n  String getName();\n  String getEmail();\n}\nList<UserSummary> findByStatus(UserStatus status);\n\n@Query("select new com.app.dto.UserDto(u.id, u.name) from User u where u.active = true")\nList<UserDto> activeUsers();',
      },
      {
        question: 'How does optimistic locking with @Version work? What do you do when OptimisticLockException fires?',
        answer:
          'Add @Version private Long version; Hibernate includes it in every UPDATE: ... set version = version+1 where id = ? and version = ? — 0 rows updated means someone changed it concurrently → OptimisticLockException (ObjectOptimisticLockingFailureException in Spring). No DB locks held; conflicts detected at write time. Handling: retry the whole operation (catch, reload, reapply — e.g., Spring Retry @Retryable), or surface "resource changed, refresh" to the client (409 Conflict).',
        explanation:
          'Use whenever concurrent edits are plausible: inventory decrement, booking, profile editing. Under the hood versions also protect against lost updates in long conversations. Pessimistic locking (SELECT ... FOR UPDATE) is the alternative when conflicts are frequent and retries are expensive.',
        memoryHook: 'Version column = seatbelt. Conflict = reload + retry or 409.',
        hint: 'Which extra WHERE clause does every update get?',
        tags: 'jpa, concurrency, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '@Entity\nclass Inventory {\n  @Id Long sku;\n  int qty;\n  @Version Long version;\n}\n// two threads read qty=10, both set qty=9 → second commit fails\n// → catch ObjectOptimisticLockingFailureException → retry with fresh read',
      },
      {
        question: 'When do you need PESSIMISTIC locking? How do you apply it in JPA?',
        answer:
          'When the SAME row is updated constantly and optimistic retries would thrash (hot inventory item, seat booking, balance transfer). Options: @Lock(LockModeType.PESSIMISTIC_WRITE) on a repository method → SELECT ... FOR UPDATE (holds a row lock until transaction end); PESSIMISTIC_READ (shared) for consistent reads; lock timeout via @QueryHints(hint = "javax.persistence.lock.timeout", value = 3000). The lock is released only when the enclosing transaction commits/rolls back — keep the transaction short.',
        explanation:
          'Gotchas: FOR UPDATE locks block OTHER transactions (careful with pool exhaustion); in Postgres use SKIP LOCKED for job-queue patterns (multiple workers claim different rows without blocking); deadlocks appear with inconsistent lock ordering — always lock rows in a fixed order.',
        memoryHook: 'Optimistic = try and see. Pessimistic = reserve the seat. FOR UPDATE until commit.',
        hint: 'Which SQL suffix implements PESSIMISTIC_WRITE?',
        tags: 'jpa, concurrency, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '@Lock(LockModeType.PESSIMISTIC_WRITE)\n@Query("select i from Inventory i where i.sku = :sku")\nInventory lockItem(@Param("sku") String sku);\n\n// job queue: Postgres SKIP LOCKED\n@Query(value = "select * from jobs where status = \'NEW\' order by id limit 10 for update skip locked", nativeQuery = true)',
      },
      {
        question: 'Cascade types and orphanRemoval — what is the difference between CascadeType.ALL and orphanRemoval=true, and what are the dangers?',
        answer:
          'cascade propagates operations from parent to children: PERSIST (save children with parent), MERGE, REMOVE (delete children when parent deleted), REFRESH, DETACH. orphanRemoval=true is stronger for collections: a child REMOVED FROM THE COLLECTION is deleted from DB (baggage check). ALL + orphanRemoval = full parent-owned lifecycle. Dangers: CascadeType.REMOVE on @ManyToOne can cascade up the graph (deleting a tag deletes shared orders!); ALL on @ManyToMany with shared entities is almost always wrong; REMOVE cascades bypass bulk-delete performance.',
        explanation:
          'Decision rule: cascade PERSIST (and MERGE) for true parent-child aggregates (Order-OrderItem). Do NOT cascade to SHARED references (Customer, Product) — deleting an order must not delete its customer. orphanRemoval only on OneToMany collections you fully own.',
        memoryHook: 'Cascade = do to children what I do. orphanRemoval = child off the list = child off the planet. Never cascade REMOVE to shared things.',
        hint: 'Deleting one order deletes the customer too — which cascade mistake is that?',
        tags: 'jpa, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Why does @Transactional belong on the service layer, not the repository or controller?',
        answer:
          'Service = one business use case = one transaction boundary ("unit of work"): multiple repository calls commit atomically together. Repositories already have simple transactions per method (SimpleJpaRepository is @Transactional) — putting your own there means each repo call is a SEPARATE transaction with no cross-call atomicity. Controllers should stay transaction-free: the transaction would span network I/O (sending emails, calling other APIs) held inside a DB transaction — long transactions, pool exhaustion, locks held during slow calls.',
        explanation:
          'The rule: acquire transaction → read/write DB → flush → commit BEFORE any slow non-DB work. If you must notify inside a use case, use @TransactionalEventListener(AFTER_COMMIT) so the email/message only goes out after the commit succeeded.',
        memoryHook: 'Transaction = business use case. Controller = no. Repository = too small. Service = just right.',
        hint: 'Where do multiple repository calls become one atomic unit?',
        tags: 'jpa, transactions, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'First-level vs second-level cache in Hibernate — how do they differ?',
        answer:
          'First-level cache = the persistence context itself: per-transaction, always on; findById twice in one transaction = one SQL query, second call hits memory; enables dirty checking. Second-level cache = optional, shared across sessions/transactions, pluggable providers (Ehcache, Infinispan, Hazelcast), configured per entity (@Cacheable + cache concurrency strategies like READ_ONLY/READ_WRITE) — fits reference data (countries, product catalog) that rarely changes. Query cache is a separate third beast caching query RESULT IDS — strict invalidation requirements.',
        explanation:
          'Dangers of L2 cache: stale reads in clustered environments unless using distributed invalidation; performance win only for read-heavy rarely-changed data. Modern alternative: skip L2 cache, use application-level cache (@Cacheable with Redis/Caffeine) — more explicit control. Many teams simply disable it.',
        memoryHook: 'L1 = your pocket (per transaction, always). L2 = the office fridge (shared, optional).',
        hint: 'Why does calling findById twice in one transaction run one query?',
        tags: 'jpa, caching',
        difficulty: 'HARD',
      },
      {
        question: 'How do you implement auditing (createdAt, updatedAt, createdBy) in Spring Data JPA?',
        answer:
          '@EnableJpaAuditing on a config class + @EntityListeners(AuditingEntityListener.class) on entities + fields annotated @CreatedDate/@LastModifiedDate (Instant/LocalDateTime), @CreatedBy/@LastModifiedUuid with AuditorAware bean returning the current user from SecurityContext. Alternative: database columns with DEFAULT CURRENT_TIMESTAMP and ON UPDATE, or Hibernate @CreationTimestamp/@UpdateTimestamp annotations — simplest when user tracking is not needed.',
        explanation:
          'Trap: bulk JPQL updates (update ... set) bypass entity listeners — auditing fields go stale; use entity-managed updates for audited fields or update them explicitly in the query. @EnableJpaAuditing(dateTimeProviderRef = ...) lets you inject a test Clock.',
        memoryHook: 'Enable auditing + listener on entity + @CreatedDate fields. AuditorAware = who am I.',
        hint: 'Which interface supplies the current user for @CreatedBy?',
        tags: 'jpa',
        difficulty: 'MEDIUM',
        codeExample:
          '@Configuration\n@EnableJpaAuditing\npublic class AuditConfig {\n  @Bean\n  AuditorAware<String> auditor() {\n    return () -> Optional.ofNullable(SecurityContextHolder.getContext().getAuthentication())\n        .filter(Authentication::isAuthenticated)\n        .map(Authentication::getName);\n  }\n}\n@EntityListeners(AuditingEntityListener.class)\nclass Order {\n  @CreatedDate Instant createdAt;\n  @LastModifiedDate Instant updatedAt;\n}',
      },
      {
        question: 'What is the difference between flush() and commit()? What is FlushModeType.COMMIT vs AUTO?',
        answer:
          'flush() pushes pending SQL (INSERT/UPDATE/DELETE) to the DB but the transaction is NOT committed — rollback still undoes everything; useful to sync state before native queries or to get generated ids early. commit() = flush + transaction commit (permanent). Hibernate flush mode AUTO (default) flushes before queries that could see stale results (before JPQL touching those tables) and at transaction commit; COMMIT mode flushes only at commit — faster but native queries mid-transaction may miss pending changes unless you flush manually.',
        explanation:
          'The classic bug: persist an entity, then run a NATIVE query searching for it — AUTO may not flush before native queries → row "missing". Fix: entityManager.flush() before the native query, or FlushModeType.ALWAYS.',
        memoryHook: 'flush = send the letter. commit = delivery confirmed. Native query mid-transaction = flush yourself.',
        hint: 'Can a flushed-but-not-committed row still be rolled back?',
        tags: 'jpa, transactions',
        difficulty: 'HARD',
      },
      {
        question: 'Why do query parameters and entity IDs use Wrapper types/Optionals — and what NULL pitfalls exist in JPQL and databases?',
        answer:
          'Primitive int cannot be null but a DB column can — primitives silently become 0 and corrupt semantics; use Long/Integer or Optional in APIs. NULL comparisons in SQL use IS NULL (= NULL is never true) so derived methods IsNull exist; JPQL: (u.deletedAt = null) is a trap — use IS NULL. NOT IN with NULL subquery results returns empty sets (classic SQL trap); COALESCE/NVL handles defaults; three-valued logic (true/false/unknown) makes NOT (x = y) not match NULL rows either.',
        explanation:
          'Boot-specific: @RequestParam(required=false) Integer status + derived queries handle optional filters naturally. In entities, primitive fields also defeat dirty checking on "was it ever set" — prefer wrappers everywhere on entities and DTOs.',
        memoryHook: 'Wrappers for nullability. = NULL lies, IS NULL tells the truth. NOT IN + NULL = empty.',
        hint: 'What does (column = NULL) evaluate to in SQL?',
        tags: 'jpa, sql',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How do you map enums and JSON columns in JPA properly?',
        answer:
          'Enums: @Enumerated(EnumType.STRING) — ALWAYS; ORDINAL stores an int index, and inserting a new enum value in the middle silently corrupts all existing rows (0,1,2 shift). For enums with stable DB codes, use a @Converter (AttributeConverter<Status, String>) mapping explicitly. JSON columns (Postgres jsonb): Hibernate 6 has @JdbcTypeCode(SqlTypes.JSON) — maps a POJO/Map field via Jackson automatically; for advanced querying use native queries or hypersistence-utils @Type(JsonType.class).',
        explanation:
          'Interview trap: "why is EnumType.ORDINAL dangerous?" — the middle-insert corruption story is the expected answer. For jsonb filtering at scale, mention generated columns/GIN indexes exist but that relational normalization is often better than deep JSON.',
        memoryHook: 'STRING or converter — never ORDINAL. jsonb = @JdbcTypeCode(SqlTypes.JSON).',
        hint: 'What happens to ORDINAL data when a new enum constant is added at position 1?',
        tags: 'jpa, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Enumerated(EnumType.STRING)\n@Column(length = 20)\nprivate OrderStatus status;\n\n// Postgres jsonb\n@JdbcTypeCode(SqlTypes.JSON)\n@Column(columnDefinition = "jsonb")\nprivate Map<String, Object> metadata;',
      },
      {
        question: 'What are the best practices for designing a JPA entity (the checklist)?',
        answer:
          'Checklist: no-arg constructor (at least protected); @Id with SEQUENCE (or UUIDv7) not IDENTITY for batching; all relations LAZY explicitly; no equals/hashCode over lazy collections (business key or id-based with care — entities in Sets need stable identity); no @GeneratedValue + Set with HashSet rehash bugs; toString excluding lazy relations (proxy init bombs); DTOs out, entities never serialized directly; version field for optimistic locking on hot entities; auditing fields; index definitions via @Table(indexes=...) matching real queries; schema owned by Flyway not ddl-auto.',
        explanation:
          'equals/hashCode detail: for entities use id-based equality only when id assigned, else business keys; the safe pattern is getClass() check + id (or a natural key like code). Putting collections in toString triggers lazy loading during logging — N+1 in your logs.',
        memoryHook: 'Lazy relations, SEQUENCE ids, safe toString, version column, Flyware owns schema.',
        hint: 'What does a toString() that includes a lazy collection do when you log the entity?',
        tags: 'jpa, best-practices',
        difficulty: 'HARD',
        codeExample:
          '@Entity\n@Table(indexes = @Index(name = "idx_order_status", columnList = "status, createdAt"))\nclass Order {\n  @Id @GeneratedValue(strategy = SEQUENCE) Long id;\n  @Enumerated(EnumType.STRING) OrderStatus status;\n  @OneToMany(mappedBy = "order", fetch = LAZY, cascade = PERSIST) List<OrderItem> items;\n  @Version Long version;\n  @Override public String toString() { return "Order[" + id + ", " + status + "]"; } // no relations!\n}',
      },
    ],
  },
  {
    name: '6. Transactions & Data Integrity',
    description: '@Transactional internals, rollback rules, propagation, isolation levels, locking decisions, self-invocation traps.',
    color: 'rose',
    icon: 'calculator',
    order: 6,
    questions: [
      {
        question: 'What does @Transactional actually do under the hood?',
        answer:
          'It is Spring AOP: a TransactionInterceptor proxy wraps your bean. On method entry it asks PlatformTransactionManager (DataSourceTransactionManager for JDBC/JPA) to begin a transaction and binds it to the thread (JDBC connection + Hibernate Session via TransactionSynchronizationManager/ThreadLocal). All repository calls inside reuse that same connection. On normal exit → commit; on matching exception → rollback. That is why @Transactional is a proxy-based feature: self-invocation, non-public methods, and new-ed objects bypass it.',
        explanation:
          'Deeper: with JPA, the EntityManager is opened lazily and the DataSource connection is held from first DB access until commit — this is exactly why doing slow HTTP calls inside a transaction holds a pool connection the whole time.',
        memoryHook: 'Proxy opens the transaction, ThreadLocal carries the connection, commit/rollback at the door.',
        hint: 'Why does calling this.someTransactionalMethod() not start a transaction?',
        tags: 'transactions, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'Which exceptions trigger rollback by default? How do you change that?',
        answer:
          'By default only UNCHECKED exceptions (RuntimeException and Error) roll back; checked exceptions COMMIT — the most surprising default in Spring. Override: @Transactional(rollbackFor = Exception.class) to roll back on checked too, or noRollbackFor = BusinessException.class to commit despite a runtime exception. Logic behind it: checked = "recoverable" by convention, but in a DB use case a failed business rule usually means partial work must be undone.',
        explanation:
          'The classic bug: throwing a checked IOException (e.g., file parsing) inside @Transactional and assuming rollback — data was committed. teams standardize on rollbackFor = Exception.class or unchecked-only exception hierarchies.',
        memoryHook: 'Runtime rolls back, checked rolls ON. rollbackFor flips it.',
        hint: 'Does a thrown checked exception roll back by default?',
        tags: 'transactions, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Explain transaction propagation — REQUIRED vs REQUIRES_NEW vs NESTED vs MANDATORY vs SUPPORTS vs NEVER vs NOT_SUPPORTED.',
        answer:
          'REQUIRED (default): join existing transaction or create one. REQUIRES_NEW: suspend current, run in a FRESH transaction — inner commits even if outer rolls back (audit log that survives a failed business op). NESTED: savepoint inside the current tx — inner can roll back to savepoint while outer still commits (JDBC savepoints, same connection). MANDATORY: must already be in a tx else IllegalTransactionStateException. SUPPORTS: join if exists else run non-transactionally. NEVER: fail if a tx exists. NOT_SUPPORTED: suspend any tx, run without one.',
        explanation:
          'REQUIRES_NEW cost: second connection from the pool while the first is suspended — two connections held by one thread; deep stacks with many REQUIRES_NEW can exhaust the pool (classic deadlock: outer holds connection, inner needs another). NESTED needs savepoint support (not all DBs/dialects).',
        memoryHook: 'REQUIRED = join. REQUIRES_NEW = own room. NESTED = savepoint. MANDATORY = must be inside.',
        hint: 'Which propagation makes an audit-log write survive an outer rollback?',
        tags: 'transactions, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '@Transactional\nvoid register(User u) {\n  userRepo.save(u);        // REQUIRED - joins\n  auditService.log("register", u); // REQUIRES_NEW - survives rollback\n  throw new IllegalStateException("boom");\n} // user insert rolled back, audit row committed',
      },
      {
        question: 'Explain isolation levels and the anomalies they prevent (dirty read, non-repeatable read, phantom read).',
        answer:
          'READ_UNCOMMITTED: can read uncommitted rows — dirty reads possible. READ_COMMITTED (default in Postgres/Oracle): only committed data — prevents dirty reads, but re-reading the same row can give different values (non-repeatable read). REPEATABLE_READ: snapshot of rows you read is stable — prevents non-repeatable, but new matching rows may appear (phantoms) unless range-locked (MySQL InnoDB gap locks actually prevent phantoms; Postgres\u2019 REPEATABLE_READ = snapshot isolation and DOES prevent phantoms but with serialization failures possible). SERIALIZABLE: as if transactions ran one after another — safest, most conflicts/retries.',
        explanation:
          'Interview tip: name the default for YOUR DB (Postgres = READ_COMMITTED, MySQL = REPEATABLE_READ). Spring annotation: @Transactional(isolation = Isolation.SERIALIZABLE) — note many providers implement higher levels via MVCC snapshots and throw serialization failures you must RETRY, not real blocking.',
        memoryHook: 'Dirty (uncommitted) → non-repeatable (row changed) → phantom (rows added). Each level up kills one anomaly.',
        hint: 'Reading a row twice and getting two different values — which anomaly?',
        tags: 'transactions, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'What is the @Transactional self-invocation problem and every way to fix it?',
        answer:
          'Calling a @Transactional method from ANOTHER method of the same bean goes through the real this — not the proxy — so transaction semantics are silently ignored. Fixes: (1) split into two beans (cleanest — also improves design); (2) inject the bean into itself (self-injection) or use ObjectProvider/AopContext.currentProxy(); (3) move the boundary to the outer method; (4) TransactionTemplate for programmatic demarcation inside one bean. Detection: debug log for o.s.t.a.AnnotationTransactionAttributeSource or a startup-time aspect test.',
        explanation:
          'Same root cause applies to @Async, @Cacheable, @Retryable — any proxy-based annotation. Senior answer: restructure so cross-cutting boundaries live between beans, not within one.',
        memoryHook: 'this.method() skips the proxy = annotation vanishes. Split the bean.',
        hint: 'What object receives the call — the proxy or the raw bean?',
        tags: 'transactions, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '@Service\nclass OrderService {\n  private final AuditService audit; // separate bean\n  void place(Order o) {\n    saveOrder(o);        // outer @Transactional starts here\n    audit.log(o);        // REQUIRES_NEW inside AuditService works\n  }\n}',
      },
      {
        question: 'When does @Transactional silently NOT work? (top failures checklist)',
        answer:
          'Checklist: (1) self-invocation (this.method()); (2) non-public methods (CGLIB cannot proxy private — since Spring 6 protected/package work with proxyTargetClass but public is the safe rule); (3) final methods/classes (CGLIB cannot subclass); (4) object created with new instead of from the container; (5) checked exceptions committed by default (no rollbackFor); (6) exception caught INSIDE the method before the proxy sees it (rollback never triggered — or worse, UnexpectedRollbackException when an inner REQUIRED marked rollbackOnly); (7) wrong transaction manager in multi-DataSource apps; (8) @Transactional on an interface with CGLIB proxying.',
        explanation:
          'The caught-exception subtlety: swallowing an exception after an inner @Transactional(REQUIRED) method marked rollbackOnly makes the OUTER commit attempt throw UnexpectedRollbackException — transaction silently poisoned. Fix: catch inside REQUIRES_NEW, or rethrow and decide at the boundary.',
        memoryHook: 'Self-call, private, final, new(), caught exception, checked default, wrong manager — the seven silent killers.',
        hint: 'You caught the exception and continued — why does commit now throw UnexpectedRollbackException?',
        tags: 'transactions, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'Why are long transactions bad, and what is the prescription for keeping them short?',
        answer:
          'A transaction holds: DB row locks (blocking other writers), a connection from HikariCP (finite — 10 by default), WAL/undo pressure, and MVCC snapshot age (vacuum pressure in Postgres). Long tx under load → pool exhaustion (all requests wait), lock queues, replication lag. Prescription: open the transaction LATE (read inputs, call external APIs BEFORE), keep only DB work inside, fetch with join fetch to avoid round trips, process big batches in CHUNKS (each chunk its own transaction), never do HTTP/Kafka/email inside, and monitor tx duration (Hikari metrics, DB pg_stat_activity).',
        explanation:
          'Pattern for "process 100k rows": read ids in pages → for each page @Transactional(chunk) process → commit per chunk; resume later. Also mention TransactionTemplate for programmatic control of inner scopes.',
        memoryHook: 'Tx = holding the door. Do everything else OUTSIDE the door. Chunk big jobs.',
        hint: 'What happens to the whole app when a transaction waits 30s on an HTTP call?',
        tags: 'transactions, performance, production',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Optimistic vs pessimistic locking — how do you decide for a real feature?',
        answer:
          'Optimistic (@Version): no locks held, conflicts rare, retry on conflict — best when collisions are infrequent (profile edits, document metadata). Pessimistic (FOR UPDATE): blocks concurrent writers — needed when collisions are frequent or correctness demands immediate serialization (seat booking on the last seats, stock decrement of a hot item, balance transfer) or when you cannot cleanly retry. Middle ground: atomic UPDATE with condition (update inventory set qty = qty - 1 where sku = ? and qty > 0 — check rows affected) — no locks held, no retry needed, perfect for counters.',
        explanation:
          'Interview gem: the conditional-atomic-update pattern solves most "concurrent decrement" cases with zero locking machinery; reach for pessimistic locks only for multi-row invariants (transfer both accounts atomically).',
        memoryHook: 'Rare conflict = optimistic + retry. Constant conflict = pessimistic. Simple counter = atomic UPDATE ... WHERE qty > 0.',
        hint: 'What single SQL statement decrements stock safely without any lock API?',
        tags: 'transactions, concurrency, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Modifying\n@Query("update Inventory i set i.qty = i.qty - :n where i.sku = :sku and i.qty >= :n")\nint decrement(@Param("sku") String sku, @Param("n") int n);\n// returns 0 → out of stock → no retry machinery needed',
      },
      {
        question: 'What are ACID properties, and what replaces "A" in distributed systems?',
        answer:
          'Atomicity: all-or-nothing (transaction log/undo). Consistency: constraints and FKs hold before/after. Isolation: concurrent txs do not see each other\u2019s partial work (levels above). Durability: committed data survives crashes (WAL, fsync). In distributed systems, a transaction spanning two services\u2019 databases cannot use one ACID transaction — you trade to eventual consistency with patterns: Saga (compensating transactions), outbox + message relay, idempotent consumers, and reconciliation jobs. BASE (Basically Available, Soft state, Eventually consistent) is the counterpart.',
        explanation:
          'Two-phase commit (XA/JTA) achieves distributed atomicity but with coordinator blocking and latency — modern microservice stacks avoid it in favor of sagas. Interview framing: "ACID inside one DB, sagas across services."',
        memoryHook: 'ACID in one DB. Across services = saga + outbox + idempotency + eventual consistency.',
        hint: 'Why can\u2019t two microservices share one @Transactional?',
        tags: 'transactions, distributed, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'What is the transactional outbox pattern and why is "save entity then publish event" broken?',
        answer:
          'Broken flow: @Transactional saves the row then calls kafka.send() INSIDE the method — if commit fails after the message went out, consumers processed a ghost event; if you publish AFTER commit and the app dies between commit and publish, the event is lost. Outbox fix: write the event into an outbox TABLE in the SAME transaction as the business data (atomic by ACID), then a separate relay (poller or Debezium CDC) reads the outbox and publishes, deleting rows on success. Consumers must be idempotent (at-least-once delivery means duplicates happen).',
        explanation:
          'This is THE standard answer for "how do I reliably publish events after a DB write" and connects transactions with messaging. Mention dedup keys/consumer idempotency table and that Debezium turns the outbox into CDC streams without polling.',
        memoryHook: 'Same transaction = business row + outbox row. Relay publishes later. Consumer dedupes.',
        hint: 'Where does the event go first if it must live or die with the transaction?',
        tags: 'transactions, messaging, advanced',
        difficulty: 'HARD',
        codeExample:
          '@Transactional\nvoid place(Order o) {\n  orderRepo.save(o);\n  outboxRepo.save(new OutboxEvent("OrderPlaced", json(o), Instant.now()));\n}\n// separate @Scheduled relay: select unpublished order by id limit 100 → publish → mark sent',
      },
    ],
  },
]
