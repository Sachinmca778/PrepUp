import type { SeedTopic } from './types'

export const part1: SeedTopic[] = [
  {
    name: '1. Core Java for Backend',
    description: 'Java 17+ fundamentals every Spring Boot 3 backend developer must be solid on: collections, streams, concurrency, records, exceptions.',
    color: 'amber',
    icon: 'code',
    order: 1,
    questions: [
      {
        question: 'What is the difference between JDK, JRE and JVM?',
        answer:
          'JVM executes bytecode and provides platform independence. JRE = JVM + core libraries, needed to RUN applications. JDK = JRE + development tools (javac compiler, jshell, javadoc, debuggers), needed to DEVELOP applications. So JDK ⊃ JRE ⊃ JVM.',
        explanation:
          'Interview follow-up: since Java 11, Oracle ships the JDK only — there is no separate JRE download anymore. Also mention that JVM is specification + implementation (HotSpot is the common implementation) and it does class loading, verification, JIT compilation and garbage collection.',
        memoryHook: 'Nesting dolls: JVM sits inside JRE, JRE sits inside JDK. Kit > Runtime > Engine.',
        hint: 'Which one contains the compiler javac?',
        tags: 'core-java, frequently-asked',
        difficulty: 'EASY',
      },
      {
        question: 'Why is String immutable in Java? What breaks if it were mutable?',
        answer:
          'Three reasons: (1) Security — file paths, DB URLs, network connections use Strings; mutability would let code change them after security checks. (2) String pool caching — identical literals are shared, only possible if they cannot change. (3) Thread safety — immutable objects can be freely shared between threads. Also, String caches its hashCode, which makes HashMap lookups faster and is only safe because the value never changes.',
        explanation:
          'When you do s.concat("x") you get a NEW String; the original is untouched. That is why repeated string concatenation in loops is slow — use StringBuilder there. This is one of the most asked questions.',
        memoryHook: 'S.P.T. — Security, Pool, Thread-safety. Changeless = safe, shareable, cacheable.',
        hint: 'Think about what would happen to the String pool and hashCode caching.',
        tags: 'core-java, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'String s = "hello";\ns.concat(" world");   // new object, s is still "hello"\ns = s.concat(" world"); // reassign the reference\n// Loop anti-pattern:\nString csv = "";\nfor (String p : parts) csv += p;      // O(n^2)\nStringBuilder sb = new StringBuilder();\nfor (String p : parts) sb.append(p);  // O(n)',
      },
      {
        question: 'What is the contract between equals() and hashCode()? Why must both be overridden together?',
        answer:
          'Contract: equal objects MUST have equal hash codes; unequal objects MAY have equal hash codes (collision). If you override only equals(), two "equal" objects get different hashCodes and land in different HashMap buckets — your map.containsKey(obj) fails even though an equal key exists. If you override only hashCode(), objects that collide will not be considered equal, so HashSet/HashMap duplicates appear.',
        explanation:
          'Use Objects.equals() and Objects.hash() (or IDE/record auto-generation). Interview tip: mention Lombok @EqualsAndHashCode or Java records which generate correct implementations automatically.',
        memoryHook: 'Equal must hash equal. hashCode finds the bucket, equals confirms the match.',
        hint: 'HashMap first finds a bucket using hashCode, then compares keys with equals.',
        tags: 'core-java, collections, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'class User {\n  String email;\n  @Override public boolean equals(Object o) {\n    return o instanceof User u && Objects.equals(email, u.email);\n  }\n  @Override public int hashCode() { return Objects.hash(email); }\n}',
      },
      {
        question: 'How does HashMap work internally in Java 8+?',
        answer:
          'It stores entries in an array of buckets. put() computes hash(key) and spreads high bits, then picks bucket = (n-1) & hash. Collisions become a linked list; since Java 8 a list longer than TREEIFY_THRESHOLD (8) and array length ≥ 64 converts to a red-black tree, making worst-case lookup O(log n) instead of O(n). When size exceeds capacity * loadFactor (0.75), the array resizes (doubles) and entries are rehashed. Average lookup is O(1).',
        explanation:
          'Key details interviewers dig for: capacity is always power of 2 so (n-1)&hash equals modulo; null key goes to bucket 0; Java 8 also re-balances lists on resize instead of rehashing every node. get() is O(1) average, O(log n) worst after treeify.',
        memoryHook: 'Hash → bucket. List till 8, then tree (log n). Grow at 75% full.',
        hint: 'What happens when many keys land in the same bucket?',
        tags: 'core-java, collections, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'ArrayList vs LinkedList — internal structure and when does LinkedList actually win?',
        answer:
          'ArrayList is a dynamic Object[] array: get(i) is O(1), add at end amortized O(1), but insert/remove in the middle is O(n) because elements shift. LinkedList is a doubly linked list: add/remove at both ends is O(1) but random access is O(n) — it must walk the nodes. LinkedList only wins when you repeatedly add/remove at the head/tail while iterating (e.g., implementing a queue/deque). In real backend code, ArrayList wins almost always due to CPU cache friendliness.',
        explanation:
          'Interview point: even for middle insertions, the O(n) walk in LinkedList plus poor cache locality usually makes it slower than ArrayList. Prefer ArrayDeque over LinkedList for queue/stack use.',
        memoryHook: 'Array = fast read, slow middle edits. Linked = fast ends, slow random access.',
        hint: 'Which one needs to traverse nodes to reach index 5000?',
        tags: 'core-java, collections',
        difficulty: 'MEDIUM',
      },
      {
        question: 'What are Java Streams? Explain intermediate vs terminal operations and lazy evaluation.',
        answer:
          'A Stream is a declarative pipeline over data: source → intermediate ops (map, filter, sorted, distinct — lazy, return a new stream) → terminal op (collect, forEach, reduce, findFirst — triggers execution). Laziness means nothing runs until the terminal op, and operations are fused per element: filter runs before map element-by-element, so short-circuiting ops like limit/findFirst can stop early.',
        explanation:
          'Streams are single-use (IllegalStateException on reuse), do not mutate the source, and parallel streams should be avoided for IO-bound work — they use the shared ForkJoinPool, which is bad news inside web servers already running on thread pools.',
        memoryHook: 'Recipe (intermediate) vs cooking (terminal). Nothing cooks until someone orders.',
        hint: 'When does filter() actually execute — at declaration or at collect()?',
        tags: 'core-java, streams, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'List<String> names = users.stream()\n    .filter(u -> u.isActive())          // lazy\n    .map(User::getName)                 // lazy\n    .sorted()                           // lazy\n    .limit(10)                          // lazy + short-circuit\n    .collect(Collectors.toList());      // terminal - now it runs',
      },
      {
        question: 'map() vs flatMap() in Streams — with example?',
        answer:
          'map transforms each element 1:1 — Stream<String> → Stream<Integer>. flatMap transforms each element into a stream and flattens the results 1:N — Stream<List<String>> → Stream<String>. Rule of thumb: use flatMap when your mapping produces "a collection per element" or an Optional and you do not want nesting.',
        explanation:
          'In backend code flatMap is heavily used to merge lists of lists, to stream files line-by-line (Files.lines), and to unwrap Optional chains in Optionals via flatMap.',
        memoryHook: 'map = reshape one. flatMap = open the box and pour contents into one stream.',
        hint: 'What do you get if you map a String into chars() without flattening?',
        tags: 'core-java, streams, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'orders.stream().map(Order::getItems)        // Stream<List<Item>>\norders.stream().flatMap(o -> o.getItems().stream()) // Stream<Item>\n// words per sentence -> all words\nsentences.stream().flatMap(s -> Arrays.stream(s.split(" ")))',
      },
      {
        question: 'What is Optional? Show correct and incorrect usage.',
        answer:
          'Optional<T> is a container that makes "absence of value" explicit in method signatures, replacing null-returning methods. Correct: as a return type (findById returns Optional<User>), combined with map/orElseGet/ifPresentOrElse. Incorrect: Optional fields, method parameters, or calling get() directly — it throws NoSuchElementException and defeats the purpose.',
        explanation:
          'Do not use optional.get() after isPresent() if you can chain instead. orElse() always evaluates its argument; orElseGet() is lazy — matters when the fallback is expensive. Never use Optional.ofNullable on a value you know is non-null.',
        memoryHook: 'Return type only. Never a field, never a parameter, never a bare get().',
        hint: 'Where does Spring Data already return Optionals?',
        tags: 'core-java, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '// Correct\nUser u = repo.findById(id)\n    .orElseGet(() -> loadFromCache(id));\nString city = repo.findById(id)\n    .map(User::getAddress)\n    .map(Address::getCity)\n    .orElse("UNKNOWN");\n// Wrong\nOptional<User> o;  // as field\nvoid m(Optional<String> p); // as param\noptional.get(); // without check',
      },
      {
        question: 'Checked vs unchecked exceptions — when to use which in backend code?',
        answer:
          'Checked exceptions (IOException, SQLException) extend Exception: the compiler forces catch-or-declare. Use them when the caller can realistically recover. Unchecked exceptions (NullPointerException, IllegalStateException, your custom BusinessException) extend RuntimeException: no forced handling — use for programming errors and business-rule violations where recovery is usually "return 4xx". Error (OutOfMemoryError) is for JVM-level fatal problems — never catch.',
        explanation:
          'Modern Spring style: checked exceptions are mostly swallowed by JDBC/JPA (wrapped in DataAccessException, an unchecked RuntimeException hierarchy), and app-level problems are expressed as unchecked custom exceptions handled by @RestControllerAdvice. Never use exceptions for control flow.',
        memoryHook: 'Checked = caller can fix it, compiler enforces. Unchecked = bug or business rule. Error = JVM funeral.',
        hint: 'Which one does the compiler force you to handle?',
        tags: 'core-java, exceptions',
        difficulty: 'MEDIUM',
      },
      {
        question: 'What problem does try-with-resources solve? What interface is required?',
        answer:
          'It auto-closes AutoCloseable resources (streams, connections, statements) in reverse order, even when an exception is thrown — replacing verbose finally blocks and fixing resource leaks. It also supports suppressed exceptions: if both the body and close() throw, the close() exception is attached as suppressed rather than lost.',
        explanation:
          'Since Java 9 you can use effectively-final variables declared outside. Interview tip: this is why HikariDataSource/Connection usage in tutorials is always wrapped in try-with-resources — leaked connections exhaust the pool (see HikariCP leak detection).',
        memoryHook: 'Resources in try = guaranteed close. AutoCloseable is the ticket.',
        hint: 'Which single method does AutoCloseable declare?',
        tags: 'core-java, exceptions',
        difficulty: 'EASY',
        codeExample:
          'try (Connection c = dataSource.getConnection();\n     PreparedStatement ps = c.prepareStatement(SQL)) {\n  ps.setLong(1, id);\n  try (ResultSet rs = ps.executeQuery()) {\n    while (rs.next()) { /* ... */ }\n  }\n} // closed automatically, reverse order',
      },
      {
        question: 'volatile vs synchronized — what does each guarantee?',
        answer:
          'volatile gives visibility + ordering only: writes by one thread are immediately visible to others and instructions are not reordered around it, but it does NOT make compound actions atomic. synchronized gives mutual exclusion + visibility: only one thread enters the block at a time. counter++ with volatile is still broken (read-modify-write race); use synchronized, AtomicInteger, or LongAdder.',
        explanation:
          'Use volatile for simple status flags (boolean running) and the double-checked locking idiom. Use locks/atomics for counters and compound updates. Interview follow-up: happens-before relationship is the formal guarantee both provide.',
        memoryHook: 'volatile = loudspeaker (everyone hears it). synchronized = one-at-a-time door.',
        hint: 'Is count++ atomic if count is volatile?',
        tags: 'core-java, concurrency, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'How does ConcurrentHashMap achieve thread safety without locking the whole map?',
        answer:
          'Java 8+ ConcurrentHashMap uses CAS (compare-and-swap) for empty-bin inserts and synchronized blocks on the individual bin head node for updates — so threads touching different buckets never block each other. Reads are non-locking (volatile semantics). It does not allow null keys or values (null would be ambiguous under concurrency) and its iterators are fail-safe (weakly consistent), unlike HashMap\u2019s fail-fast iterators.',
        explanation:
          'Compare with Collections.synchronizedMap which locks the entire map for every operation and fails during iteration unless manually synchronized. size() and aggregate operations like forEach/search are designed for parallel scanning.',
        memoryHook: 'Lock the bucket, not the map. CAS for empty slots. No nulls allowed.',
        hint: 'What is locked — the whole table or a single bin?',
        tags: 'core-java, concurrency, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'Which Java 17+ features does Spring Boot 3 code actually use? (records, sealed, switch expressions, text blocks)',
        answer:
          'Boot 3 requires Java 17, so you can freely use: records (immutable data carriers — great for DTOs and event payloads), sealed classes/interfaces (restricted hierarchies — good for strategy/result types), switch expressions with pattern matching, text blocks for multi-line strings (SQL/JSON in tests), and var for local inference. Records auto-generate constructor, accessors, equals, hashCode, toString.',
        explanation:
          'Records work well as JPA projections and JSON DTOs (Jackson supports them). Records cannot extend classes and fields are final — they are shallow-immutable, so a record holding a List can still have its list mutated (defensive copy via constructor if needed).',
        memoryHook: 'R-S-S-T: Record, Sealed, Switch, Text block — the Java 17 starter pack.',
        hint: 'What one-line declaration replaces a 40-line DTO class?',
        tags: 'core-java, java17',
        difficulty: 'MEDIUM',
        codeExample:
          'public record OrderDto(Long id, String status, BigDecimal total) {}\n\nsealed interface PayResult permits Ok, Failed {}\nrecord Ok(String txId) implements PayResult {}\nrecord Failed(String reason) implements PayResult {}\n\nString msg = switch (result) {\n  case Ok r -> "paid: " + r.txId();\n  case Failed f -> "failed: " + f.reason();\n};\nString sql = """\n    select id, name from users\n    where status = :s""";',
      },
      {
        question: 'How do you create a truly immutable class in Java?',
        answer:
          'Rules: declare the class final (no subclass overriding), make all fields final and private, initialize everything in the constructor, no setters, and for mutable components (List, Date, arrays) store a defensive copy and return defensive copies from getters — or use List.copyOf to get an unmodifiable copy. Alternatively just use a record and make sure its fields are immutable types.',
        explanation:
          'Why interviewers care: immutable objects are inherently thread-safe, cacheable (String pool), and safe map keys. Common gotcha: an immutable class holding a mutable List without copying it — the object is NOT immutable.',
        memoryHook: 'Final class, final fields, copy in, copy out. Nothing leaks.',
        hint: 'What must you do when an immutable object holds a List?',
        tags: 'core-java, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public final class Order {\n  private final long id;\n  private final List<String> items;\n  public Order(long id, List<String> items) {\n    this.id = id;\n    this.items = List.copyOf(items); // defensive copy\n  }\n  public List<String> getItems() { return items; } // unmodifiable already\n}',
      },
      {
        question: 'What are fail-fast and fail-safe iterators?',
        answer:
          'Fail-fast iterators (HashMap, ArrayList) detect structural modification outside the iterator (modCount check) and throw ConcurrentModificationException on the next access — they fail early but are not thread-safe. Fail-safe iterators (ConcurrentHashMap\u2019s weakly consistent iterator, CopyOnWriteArrayList) work on a snapshot or live copy and never throw CME, at the cost of possibly not seeing latest changes.',
        explanation:
          'The classic bug: removing an element from a list inside a for-each loop. Fix with iterator.remove(), removeIf(predicate), or collect a new filtered list. CME is NOT guaranteed (best-effort detection), so code that "works by luck" is still broken.',
        memoryHook: 'Fail-fast = complains loudly. Fail-safe = works on an old photo.',
        hint: 'Which exception does a for-each loop throw when you remove items mid-loop?',
        tags: 'core-java, collections',
        difficulty: 'MEDIUM',
        codeExample:
          '// Broken - CME\nfor (String s : list) if (s.startsWith("x")) list.remove(s);\n// Fixed\nlist.removeIf(s -> s.startsWith("x"));\n// or\nIterator<String> it = list.iterator();\nwhile (it.hasNext()) { if (it.next().startsWith("x")) it.remove(); }',
      },
      {
        question: 'What is the functional interface behind a lambda, and what are the four core built-in ones?',
        answer:
          'A lambda is an instance of a functional interface — an interface with exactly one abstract method (@FunctionalInterface checks this, allows default/static methods). Core four: Supplier<T> takes nothing returns T, Consumer<T> takes T returns nothing, Function<T,R> takes T returns R, Predicate<T> takes T returns boolean. Plus BiFunction, UnaryOperator and primitives variants (IntPredicate, ToIntFunction) to avoid boxing.',
        explanation:
          'Method references are shorthand lambdas: User::getName = u -> u.getName(). Interview follow-up: Streams are built on these — map takes Function, filter takes Predicate, forEach takes Consumer, generate takes Supplier.',
        memoryHook: 'SPCP: Supplier = supply, Predicate = question, Consumer = eat, Function = transform.',
        hint: 'Which annotation guarantees "exactly one abstract method"?',
        tags: 'core-java, streams',
        difficulty: 'EASY',
        codeExample:
          'Supplier<List<String>> maker = ArrayList::new;\nConsumer<String> printer = System.out::println;\nFunction<String, Integer> len = String::length;\nPredicate<String> empty = String::isEmpty;',
      },
      {
        question: 'What happens in the JVM when you call a method — how does JIT compilation affect performance?',
        answer:
          'Java code compiles to bytecode (.class); JVM interprets it first, then the JIT (Just-In-Time) compiler hot-spots frequently executed paths into native machine code, with optimizations like inlining, loop unrolling, escape analysis (stack allocation, lock elision) and dead-code elimination. This is why microbenchmarks need JMH and warmup — first runs are interpreted and misleading.',
        explanation:
          'Backend relevance: JIT warming explains why production services get faster after traffic starts, and why cold-start latency matters for serverless/native images (GraalVM AOT compiles ahead of time, trading peak throughput for instant startup — Boot 3 supports this natively).',
        memoryHook: 'Interpreter warms up, JIT sprints. Hot code gets compiled, cold code stays interpreted.',
        hint: 'Why is the 100th call to a method faster than the first?',
        tags: 'core-java, jvm',
        difficulty: 'HARD',
      },
      {
        question: 'How does garbage collection work at a high level? What is generational hypothesis?',
        answer:
          'The JVM assumes most objects die young (generational hypothesis), so heap is split: young generation (Eden + two Survivor spaces) where new objects are allocated with fast minor GCs via copying collectors, and old generation for long-lived objects collected with major GC. Objects surviving several minor GCs get promoted. Modern collectors: G1 (default, region-based, pause-target driven), ZGC/Shenandoah (sub-millisecond pauses, huge heaps), Serial/Parallel for simple cases.',
        explanation:
          'Backend diagnosis: GC pauses cause latency spikes — check with jstat -gcutil, GC logs, or -Xlog:gc. OutOfMemoryError: Java heap space means you either need a bigger heap or there is a leak (heap dump via jmap / -XX:+HeapDumpOnOutOfMemoryError, analyze in Eclipse MAT).',
        memoryHook: 'Most objects die young. Eden → Survivor → Old. G1 = default janitor.',
        hint: 'Where do new objects get allocated first?',
        tags: 'core-java, jvm',
        difficulty: 'HARD',
      },
      {
        question: 'How do you expose a REST API list without N+1 issues — what Java-side collection choice helps, and when do you use Set vs List in entities?',
        answer:
          'For @OneToMany collections prefer List when order matters and duplicates are impossible, and Set when uniqueness matters (also avoids HibernateBag quirks); but the real fix for performance is not the collection type — it is fetch strategy. Use LAZY fetch by default, fetch collections with join fetch/@EntityGraph only when needed, and page at the query level. Also avoid unbounded collections on entities entirely for large child sets — query children directly with pagination.',
        explanation:
          'This question links Java collections with JPA: interviewers check you do not memorize collection facts but apply them. Persistent bags (unindexed List) cannot be lazily loaded efficiently by some providers; Set gives deduplication on join-fetch results.',
        memoryHook: 'Entity collections = lazy and bounded. Big data = query, do not navigate.',
        hint: 'What happens to memory when an entity loads 50,000 child rows into a List?',
        tags: 'core-java, collections, jpa',
        difficulty: 'HARD',
      },
    ],
  },
  {
    name: '2. Spring Core & Dependency Injection',
    description: 'IoC container, bean lifecycle, scopes, injection styles, AOP and proxies — the foundation Boot builds on.',
    color: 'violet',
    icon: 'brain',
    order: 2,
    questions: [
      {
        question: 'What is Inversion of Control (IoC) and Dependency Injection (DI)? Why does Spring use it?',
        answer:
          'IoC means the framework creates and wires your objects instead of your code doing new everywhere — control is "inverted" from you to the container. DI is the technique: dependencies are supplied (injected) through constructors/setters/fields. Benefits: loose coupling (depend on interfaces), easier unit testing (inject mocks), centralized configuration, and lifecycle management by the container.',
        explanation:
          'Without DI: OrderService does new PaymentService() — hard-wired, untestable without real payment code. With DI: constructor takes PaymentService interface; Spring supplies the real bean in prod, a Mockito mock in tests. The IoC container (ApplicationContext) is the engine doing this wiring.',
        memoryHook: 'You never cook alone — the container feeds you ingredients. new() is banned from business code.',
        hint: 'Who calls new() — your service or the container?',
        tags: 'spring-core, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          '// Tight coupling\npublic class OrderService {\n  private PaymentService pay = new PaymentService(); // locked in\n}\n// DI\n@Service\npublic class OrderService {\n  private final PaymentService pay; // interface\n  public OrderService(PaymentService pay) { this.pay = pay; }\n}',
      },
      {
        question: 'Constructor vs setter vs field injection — which should you use and why?',
        answer:
          'Constructor injection is the recommended style: dependencies can be final (immutability), the object can never be created in an invalid state, missing dependencies fail fast at startup, and it makes unit tests trivial (just call the constructor with mocks — no reflection needed). Setter injection suits optional/reconfigurable dependencies. Field injection (@Autowired on the field) hides dependencies, prevents final fields, and makes testing painful (reflection to inject) — avoid it.',
        explanation:
          'Spring\u2019s own docs recommend constructor injection. With a single constructor, @Autowired is implicit since Spring 4.3. Constructor injection also surfaces circular dependencies at startup instead of hiding them.',
        memoryHook: 'Constructor = required at birth, final, test-friendly. Field = hidden, banned in prod code reviews.',
        hint: 'Which injection style allows final fields?',
        tags: 'spring-core, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Service\npublic class OrderService {\n  private final PaymentService pay;   // final!\n  private final Notifier notifier;    // optional? no - required\n  OrderService(PaymentService pay, Notifier notifier) { // @Autowired implicit\n    this.pay = pay; this.notifier = notifier;\n  }\n}',
      },
      {
        question: 'Difference between @Component, @Service, @Repository, @Controller and @Bean?',
        answer:
          '@Component is the generic stereotype — any class picked up by component scanning becomes a bean. @Service, @Repository, @Controller are specializations with identical registration behavior plus semantics: @Repository enables exception translation (SQL/JPA exceptions become Spring\u2019s DataAccessException hierarchy), @Controller marks web layer (with @ResponseBody becoming @RestController), @Service declares business layer. @Bean is different — it declares a bean inside a @Configuration class, used for third-party classes you cannot annotate.',
        explanation:
          'Rule: your own classes → stereotype annotations; external library objects (RestClient, ObjectMapper, Clock, DataSource) → @Bean methods. Interview trap: @Repository\u2019s exception translation works through a BeanPostProcessor wrapping the bean in a proxy.',
        memoryHook: 'Component = generic. Repository = DB + exception translation. Bean = for code you do not own.',
        hint: 'How do you turn a third-party class into a Spring bean?',
        tags: 'spring-core, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Configuration\npublic class AppConfig {\n  @Bean\n  RestClient restClient(RestClient.Builder b) {\n    return b.baseUrl("https://api.example.com").build();\n  }\n}',
      },
      {
        question: 'Walk through the Spring bean lifecycle — from creation to destruction.',
        answer:
          '1) Container reads bean definitions. 2) Instantiation (constructor). 3) Populate properties/dependencies (DI). 4) Aware callbacks (BeanNameAware, ApplicationContextAware). 5) BeanPostProcessor.postProcessBeforeInitialization. 6) @PostConstruct / afterPropertiesSet (InitializingBean) / initMethod. 7) BeanPostProcessor.postProcessAfterInitialization (AOP proxies are usually created here). 8) Bean is live. 9) On shutdown: @PreDestroy / destroy callback. Most "magic" (@Autowired fields, @Transactional proxies, @ConfigurationProperties binding) happens via BeanPostProcessors in steps 5/7.',
        explanation:
          'Key interview insight: @Transactional and other AOP annotations only work because a BeanPostProcessor wraps the bean in a proxy after initialization. That is also why calling @Transactional/@Async/@Cacheable methods from inside the same bean bypasses the proxy (self-invocation problem).',
        memoryHook: 'Create → Inject → Aware → Before → Init → After (proxy!) → Live → PreDestroy.',
        hint: 'At which lifecycle step does @Transactional create its proxy?',
        tags: 'spring-core, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '@Component\npublic class CacheWarmer {\n  @PostConstruct void warm() { /* after DI, before traffic */ }\n  @PreDestroy  void close() { /* graceful shutdown */ }\n}',
      },
      {
        question: 'Explain bean scopes: singleton, prototype, request, session. What is the prototype-in-singleton problem?',
        answer:
          'singleton (default): one instance per container — share carefully, no mutable state. prototype: a NEW instance per get/injection request. request/session/application: web-aware scopes, one instance per HTTP request/session. The classic problem: injecting a prototype bean into a singleton captures it once — the singleton keeps using the SAME prototype instance forever. Fix with @Scope(proxyMode = TARGET_CLASS) so a proxy is injected and each call goes to a fresh instance, or use ObjectFactory/Provider.',
        explanation:
          'Interview follow-up: because stateless services are the norm in Spring backends, singleton is correct for 95% of beans. Any mutable per-request state belongs in method parameters or request-scoped beans, never singleton fields.',
        memoryHook: 'Singleton = one per app. Prototype = new every time. Injecting prototype into singleton = frozen forever (use proxyMode).',
        hint: 'What happens if a singleton holds a reference to a prototype?',
        tags: 'spring-core, scopes',
        difficulty: 'MEDIUM',
        codeExample:
          '@Bean\n@Scope(value = "prototype", proxyMode = ScopedProxyMode.TARGET_CLASS)\nTaskProcessor taskProcessor() { return new TaskProcessor(); }\n// or inject Provider:\nObjectProvider<TaskProcessor> tp;',
      },
      {
        question: 'Multiple beans implement one interface — how does @Autowired decide? (@Primary, @Qualifier, generics, @Fallback)',
        answer:
          'Resolution order: exact type match → if multiple candidates, @Primary wins → otherwise @Qualifier("name") filters by qualifier/name → otherwise the field/parameter name is tried as a bean name → otherwise NoUniqueBeanDefinitionException. Alternatives: qualify by annotation (@Qualifier(CustomAnnotation.class)), sort with @Order for collections, or inject all implementations as List<PaymentProvider> and choose at runtime (strategy pattern).',
        explanation:
          'The List injection pattern is a real-world favorite: every new PaymentProvider implementation self-registers, and the service iterates candidates — no if/else chain to modify. Interviewers like hearing that as an OCP (open-closed principle) example.',
        memoryHook: 'Primary = favorite child. Qualifier = call by name. List = take them all.',
        hint: 'What happens with two @Service classes implementing PaymentService?',
        tags: 'spring-core, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Service @Primary\nclass StripePay implements PaymentService {}\n@Service("paypal")\nclass PaypalPay implements PaymentService {}\n\nOrderService(@Qualifier("paypal") PaymentService pay) {}\n// or all of them:\nOrderService(List<PaymentService> providers) {}',
      },
      {
        question: 'BeanFactory vs ApplicationContext — what is the difference?',
        answer:
          'BeanFactory is the minimal container: lazy bean creation and DI only. ApplicationContext extends it and adds everything real apps need: eager singleton pre-instantiation, event publishing (ApplicationEventPublisher), internationalization (MessageSource), resource loading, environment/profiles, and BeanPostProcessor auto-registration (needed for @Autowired, @Transactional, @ConfigurationProperties to work). Spring Boot always uses ApplicationContext.',
        explanation:
          'Practical answer: BeanFactory is the plumbing interface; ApplicationContext is what you actually get. Mention ApplicationEvent publishing (publishEvent → @EventListener) as a decoupling tool for things like sending emails after order creation.',
        memoryHook: 'BeanFactory = engine. ApplicationContext = full car (engine + events + i18n + env).',
        hint: 'Which one publishes events and resolves messages?',
        tags: 'spring-core',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How does Spring handle circular dependencies? Why does constructor injection break them?',
        answer:
          'For field/setter injection, Spring creates A with a placeholder reference, injects it into B early via the three-level (singleton/prototype/exposed) cache, then finishes A — cycles resolve. With constructor injection the object must be FULLY created before it can be injected, so A\u2019s constructor needs B which needs A — deadlock at startup: BeanCurrentlyInCreationException. Fixes: redesign (extract a third service holding shared logic — the correct fix), @Lazy on one injection point (injects a proxy until first use), or setter injection.',
        explanation:
          'Interview framing: Spring allows cycles only reluctantly; since Boot 2.6 circular references are rejected by default (spring.main.allow-circular-references=true to opt back in). The real answer interviewers want: a cycle is a design smell — split responsibilities.',
        memoryHook: 'Fields can be filled later (proxy saves you). Constructors need the object NOW — circular = impossible.',
        hint: 'What did Boot 2.6 change about circular references by default?',
        tags: 'spring-core, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '@Service\nclass A { A(@Lazy B b) { this.b = b; } } // proxy breaks the cycle\n// better: extract C used by both A and B',
      },
      {
        question: 'What does @Lazy do, and where is it genuinely useful?',
        answer:
          '@Lazy defers bean creation until first use; Spring injects a proxy that initializes the real bean on the first method call. Uses: (1) break circular dependencies, (2) skip expensive beans at startup when rarely used (heavy client, report generator), (3) startup-time optimization with @Lazy on @Configuration/classes, (4) optional beans combined with ObjectProvider. Caveat: errors move from startup to first call — a missing dependency fails at runtime instead of at boot.',
        explanation:
          'Boot already applies lazy init globally if you set spring.main.lazy-initialization=true — good for dev speed or serverless cold start, risky in prod because misconfigurations surface late.',
        memoryHook: '@Lazy = "don\u2019t build until needed" — debt moved from startup to first call.',
        hint: 'Where does a lazy bean\u2019s missing dependency error appear?',
        tags: 'spring-core',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Why must @Bean methods live in @Configuration classes, not plain @Component classes? (proxyBeanMethods)',
        answer:
          '@Configuration classes are CGLIB-proxied: calling one @Bean method from another intercepts the call and returns the EXISTING singleton from the container instead of creating a duplicate. In a @Component (lite mode, no proxy), a direct call to another @Bean method executes the method body for real — creating a second, unmanaged instance. Boot 3 added proxyBeanMethods = false for speed when you never call methods cross-bean (Configuration lite).',
        explanation:
          'This "inter-bean method call" question separates people who memorize annotations from people who understand proxies. Classic bug: a @Component config calling this.objectMapper() twice gives two different ObjectMapper instances and "random" serialization bugs.',
        memoryHook: '@Configuration = proxy in the middle (same bean every call). @Component + @Bean = raw call (new object every call!).',
        hint: 'What does the CGLIB proxy intercept inside a @Configuration class?',
        tags: 'spring-core, advanced',
        difficulty: 'HARD',
        codeExample:
          '@Configuration(proxyBeanMethods = false)\nclass FastConfig {\n  @Bean ObjectMapper om() { return new ObjectMapper(); }\n  @Bean JsonMapper jm(ObjectMapper om) { ... } // inject instead of calling om()\n}',
      },
      {
        question: 'What are BeanPostProcessor and BeanFactoryPostProcessor? Where do you meet them in daily work?',
        answer:
          'BeanFactoryPostProcessor runs BEFORE beans are created and can modify bean definitions (config metadata) — PropertySourcesPlaceholderConfigurer resolving ${placeholders} is one. BeanPostProcessor wraps each created bean at two lifecycle hooks (before/after init) — this is how @Autowired injection, @Transactional proxies, @ConfigurationProperties binding, and @PostConstruct invocation actually happen. You rarely write them, but every Spring "magic" annotation rides on one.',
        explanation:
          'Interview angle: answering "how does @Autowired work internally" with "AutowiredAnnotationBeanPostProcessor scans the field/constructor and injects from the container" is exactly the depth senior interviews want.',
        memoryHook: 'FactoryPostProcessor edits the blueprint. BeanPostProcessor dresses the bean (proxy, inject, bind).',
        hint: 'Which processor makes @Transactional create a proxy?',
        tags: 'spring-core, advanced',
        difficulty: 'HARD',
      },
      {
        question: 'What is AOP in Spring? Explain advice types, pointcuts and a real use case.',
        answer:
          'Aspect-Oriented Programming extracts cross-cutting concerns (logging, security, metrics, retries) from business code into aspects. Concepts: @Aspect class, pointcut expression selecting join points (execution(* com.app.service..*(..))), and advice: @Before, @After, @AfterReturning, @AfterThrowing, @Around (most powerful — can time, cache, retry, short-circuit). Spring AOP is proxy-based: JDK dynamic proxies for interfaces or CGLIB subclasses otherwise — which is why self-invocation and final methods break it.',
        explanation:
          'Real uses: @Timed metrics around service methods, a @Around aspect logging slow calls > 500ms, custom annotation like @RateLimit implemented in an aspect. For fine-grained needs mention AspectJ (compile-time weaving) exists.',
        memoryHook: 'Pointcut = WHERE. Advice = WHAT. @Around = the wrap-all superpower.',
        hint: 'Which advice type can both skip the method call and measure its time?',
        tags: 'spring-core, aop',
        difficulty: 'MEDIUM',
        codeExample:
          '@Aspect @Component\npublic class TimingAspect {\n  @Around("@annotation(Monitored)")\n  public Object time(ProceedingJoinPoint pjp) throws Throwable {\n    long t0 = System.nanoTime();\n    try { return pjp.proceed(); }\n    finally { log.info("{} took {} us", pjp.getSignature(), (System.nanoTime()-t0)/1000); }\n  }\n}',
      },
      {
        question: 'What is the difference between a Spring proxy created for an interface vs a class (JDK vs CGLIB)?',
        answer:
          'If the target implements an interface and proxyTargetClass is false, Spring uses a JDK dynamic proxy implementing that interface — the proxy IS-A interface but NOT the target class, so injecting by concrete class fails. CGLIB generates a runtime subclass of the target — works for classes but cannot proxy final classes/methods, and constructors run twice (target + proxy). Boot defaults to CGLIB (spring.aop.proxy-target-class=true) so @Transactional services work regardless of interfaces.',
        explanation:
          'Practical consequences interviewers probe: final classes/methods cannot be proxied (SilentNot proxy → @Transactional silently ignored); package-private @Transactional methods on CGLIB proxies work only with public methods reliably; proxying self-invocation is bypassed.',
        memoryHook: 'JDK proxy = implements the interface. CGLIB = extends the class. Final methods = unproxyable.',
        hint: 'Why does @Transactional fail on a final method?',
        tags: 'spring-core, aop, advanced',
        difficulty: 'HARD',
      },
    ],
  },
]
