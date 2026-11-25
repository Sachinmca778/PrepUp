import type { SeedTopic } from './types'

export const part2: SeedTopic[] = [
  {
    name: '3. Spring Boot 3 Fundamentals',
    description: 'Auto-configuration, starters, properties, profiles, embedded servers, Actuator and what changed in Boot 3 (Java 17, jakarta).',
    color: 'emerald',
    icon: 'layers',
    order: 3,
    questions: [
      {
        question: 'What problems does Spring Boot solve compared to plain Spring?',
        answer:
          'Plain Spring requires heavy manual setup: dozens of XML/Java configs, dependency version hunting, and deploying WARs to an external server. Spring Boot adds: (1) starters — curated dependency bundles with compatible versions, (2) auto-configuration — sensible defaults created conditionally, (3) embedded servers — run as a plain jar with java -jar, (4) production features — Actuator, externalized config, metrics, (5) opinionated defaults you can override everywhere. Result: from zero to a running REST API in minutes.',
        explanation:
          'Key framing: Boot is opinionated auto-configuration on top of Spring, NOT a different framework. Everything Spring offers still applies. "Convention over configuration" is the motto.',
        memoryHook: 'Boot = Spring minus setup: starters, auto-config, embedded server, actuator.',
        hint: 'How many XML files did a plain Spring MVC app need before Boot?',
        tags: 'spring-boot, frequently-asked',
        difficulty: 'EASY',
      },
      {
        question: 'What exactly does @SpringBootApplication do?',
        answer:
          'It is a shortcut for three annotations: @SpringBootConfiguration (a @Configuration marking this class as config), @EnableAutoConfiguration (turn on auto-configuration based on classpath), and @ComponentScan (scan this package and below for @Component/@Service/@Repository/@Controller). That is why your main class must sit at the ROOT package — component scanning and auto-config only look below it.',
        explanation:
          'Common bug: beans in a package ABOVE or BESIDE the main class are silently not scanned. Fix: move the class or add explicit @ComponentScan("com.app").',
        memoryHook: 'Three-in-one: Config + EnableAutoConfig + ComponentScan. Main class = root of the tree.',
        hint: 'Which of the three bundled annotations decides what the classpath scan finds?',
        tags: 'spring-boot, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          '@SpringBootApplication\npublic class App {\n  public static void main(String[] args) {\n    SpringApplication.run(App.class, args);\n  }\n}',
      },
      {
        question: 'How does Spring Boot auto-configuration work internally?',
        answer:
          '@EnableAutoConfiguration imports AutoConfigurationImportSelector, which reads candidate classes from META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports (Boot 3; Boot 2 used spring.factories). Each candidate is a @Configuration with @Conditional annotations: @ConditionalOnClass (classpath has this class), @ConditionalOnMissingBean (user did not define their own), @ConditionalOnProperty, @ConditionalOnWebApplication, etc. So DataSourceAutoConfiguration creates HikariDataSource only if JDBC drivers are present and you did not define your own DataSource.',
        explanation:
          'This "conditions" model explains Boot\u2019s core promise: defaults that disappear when you take over. Debugging tool: run with --debug (or ConditionEvaluationReport) to see every matched/missing condition. Boot 3 renamed spring.factories → AutoConfiguration.imports for registration.',
        memoryHook: 'Classpath decides. @ConditionalOnClass = gate, @ConditionalOnMissingBean = your bean always wins.',
        hint: 'Which file (in Boot 3) lists all auto-configuration candidates?',
        tags: 'spring-boot, frequently-asked, advanced',
        difficulty: 'HARD',
        codeExample:
          '@AutoConfiguration\n@ConditionalOnClass(DataSource.class)\n@ConditionalOnMissingBean(DataSource.class)\npublic class DataSourceAutoConfiguration { ... }\n// debug: java -jar app.jar --debug',
      },
      {
        question: 'What are starters? Why does spring-boot-starter-web pull in an entire stack?',
        answer:
          'Starters are dependency aggregates: one artifact that transitively brings a consistent, version-managed set of libraries. spring-boot-starter-web brings Spring MVC + Jackson + embedded Tomcat + validation starter; spring-boot-starter-data-jpa brings JPA API + Hibernate + Spring Data + JDBC. Versions come from the parent BOM (spring-boot-dependencies), so you never write version numbers and never hit incompatible-library hell.',
        explanation:
          'Common starters to name: web, data-jpa, security, validation, actuator, test, webflux, data-redis, mail. Exclude a transitive piece with <exclusions> (e.g., swap Tomcat for Jetty). Custom starters are just POMs + an AutoConfiguration.imports file — companies build internal ones.',
        memoryHook: 'Starter = combo meal. One order, full stack, versions pre-matched.',
        hint: 'Where do the versions of transitively included libraries come from?',
        tags: 'spring-boot',
        difficulty: 'EASY',
        codeExample:
          '<dependency>\n  <groupId>org.springframework.boot</groupId>\n  <artifactId>spring-boot-starter-web</artifactId>\n  <exclusions>\n    <exclusion>\n      <groupId>org.springframework.boot</groupId>\n      <artifactId>spring-boot-starter-tomcat</artifactId>\n    </exclusion>\n  </exclusions>\n</dependency>',
      },
      {
        question: 'How do you override or disable a specific auto-configuration?',
        answer:
          'Three ways: (1) Just define your own bean of that type — @ConditionalOnMissingBean backs off automatically (the cleanest way). (2) Exclude it: @SpringBootApplication(exclude = DataSourceAutoConfiguration.class) or in properties: spring.autoconfigure.exclude=com...X,Y. (3) Change its inputs — most config beans bind to properties (spring.datasource.*, spring.kafka.*), so setting properties is usually the right override instead of fighting the auto-config.',
        explanation:
          'Interview nuance: excluding is rarely needed; setting properties or defining your own bean covers 95% of cases. Exclusion is for when the auto-config brings unwanted side effects (e.g., disabling DataSource for a pure integration module).',
        memoryHook: 'Your bean wins. Exclude = last resort. Properties = the normal override path.',
        hint: 'Which @Conditional makes user-defined beans beat auto-configured ones?',
        tags: 'spring-boot',
        difficulty: 'MEDIUM',
      },
      {
        question: 'What are the baseline changes in Spring Boot 3 vs Boot 2? (Java 17, jakarta, Spring Framework 6)',
        answer:
          'Boot 3 requires Java 17+ (LTS) and is built on Spring Framework 6. Big change: javax.* → jakarta.* (Jakarta EE 9+) — every import in servlets, JPA, validation moved (javax.persistence → jakarta.persistence). Other changes: WebSecurityConfigurerAdapter removed (use SecurityFilterChain beans), Micrometer Tracing replaces Spring Cloud Sleuth, @MockBean deprecated in 3.4 in favor of @MockitoBean, native image compilation (AOT) is first-class, and virtual threads support from 3.2 on Java 21.',
        explanation:
          'Migration pain points from Boot 2: all javax imports, security config rewrite, property renames (spring.redis → spring.data.redis), tracing stack change. Tools: OpenRewrite recipes and spring-boot-migrator automate much of it.',
        memoryHook: 'Boot 3 = Java 17 + jakarta.* + Framework 6. javax is dead, SecurityFilterChain is king.',
        hint: 'Which single package-name change breaks most Boot 2 code?',
        tags: 'spring-boot, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How does Spring Boot externalized configuration work — property sources and precedence?',
        answer:
          'Boot loads configuration from many sources with defined precedence (higher wins): command-line args (--server.port=9090) > SPRING_APPLICATION_JSON > OS env vars > JAR-external application-{profile}.properties/yml > JAR-internal profile files > JAR-external application.properties > JAR-internal application.properties > @PropertySource > defaults. This lets the SAME jar run unchanged in dev (file), test (env vars), prod (command line).',
        explanation:
          'Rule of thumb: build once, configure outside. Secrets never go into the jar — env vars or a config server/vault. Application code reads values via @ConfigurationProperties or Environment, never caring where they came from.',
        memoryHook: 'Command line shouts loudest. Env vars beat files. Inner jar is the last resort.',
        hint: 'Who wins: application.properties inside the jar or an environment variable?',
        tags: 'spring-boot, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: '@Value vs @ConfigurationProperties — which and why? Show type-safe binding with validation.',
        answer:
          '@Value("${key}") injects single values, supports SpEL, but no binding/validation/metadata and awkward for groups. @ConfigurationProperties(prefix = "app.mail") binds a whole namespace to a POJO/record: relaxed binding maps app.mail.host-name to hostName, supports nested objects, Lists/Maps, durations (Duration), sizes (DataSize), validation via @Validated + JSR-303, and IDE autocomplete via annotation processor (spring-boot-configuration-processor). For anything beyond a one-off value, prefer @ConfigurationProperties.',
        explanation:
          'Records are supported since Boot 2.6/3.x with constructor binding (@ConfigurationProperties on the record + @EnableConfigurationProperties or @ConfigurationPropertiesScan). This is the standard Boot 3 pattern for app config.',
        memoryHook: '@Value = one straw. @ConfigurationProperties = the whole pipe with type-safety and validation.',
        hint: 'How does app.smtp-port become smtpPort automatically?',
        tags: 'spring-boot, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@ConfigurationProperties(prefix = "app.mail")\n@Validated\npublic record MailProps(\n  @NotBlank String host,\n  @Min(1) int port,\n  @Email String from) {}\n// application.yml:\n// app:\n//   mail:\n//     host: smtp.gmail.com\n//     port: 587\n//     from: noreply@x.io',
      },
      {
        question: 'How do profiles work — @Profile, application-{profile}.yml, activation order?',
        answer:
          'Profiles isolate environment config: application-dev.yml and application-prod.yml override the base application.yml when the profile is active (spring.profiles.active=prod, or env var SPRING_PROFILES_ACTIVE). @Profile("prod") gates beans by profile, @ActiveProfiles("test") in tests. Since Boot 2.4, profile-specific files always beat the base file, and spring.config.import allows compositing; profile groups (spring.profiles.group.prod=db,cache) activate several profiles at once.',
        explanation:
          'Anti-pattern to mention: @Profile in business code everywhere. Better: different property values per profile, profiles only for genuinely different wiring (e.g., in-memory repo bean in dev vs real DataSource in prod).',
        memoryHook: 'Base file = common. Profile file = override. Env var SPRING_PROFILES_ACTIVE = switch in prod.',
        hint: 'Which env variable activates a profile without touching the jar?',
        tags: 'spring-boot',
        difficulty: 'EASY',
        codeExample:
          'application.yml:      server.port: 8080\napplication-dev.yml:   server.port: 8081, logging.level: DEBUG\napplication-prod.yml:  server.port: 8080, logging.level: WARN\n\n@Bean\n@Profile("dev") DataSource h2() { ... }\n@Bean\n@Profile("!dev") DataSource pg() { ... }',
      },
      {
        question: 'How does Spring Boot serve an application without installing Tomcat? How do you swap the embedded server?',
        answer:
          'spring-boot-starter-web ships Tomcat as an embedded library: Boot starts it programmatically inside your java -jar process (TomcatServletWebServerFactory). No WAR deployment, no shared server. Swap by excluding starter-tomcat and adding starter-jetty or starter-undertow; or configure via properties (server.port, server.tomcat.threads.max, server.compression). For reactive stacks, starter-webflux runs Netty by default.',
        explanation:
          'Follow-ups: to deploy externally as WAR you extend SpringBootServletInitializer and switch packaging — but that is now rare. container port vs server.port: in Docker, EXPOSE is documentation; -p maps host to server.port. Thread pool sizing: server.tomcat.threads.max=200 default — tune with Hikari pool in mind.',
        memoryHook: 'Server inside the jar. java -jar = your app IS the server.',
        hint: 'Which starter brings Tomcat, and how do you replace it?',
        tags: 'spring-boot, deployment',
        difficulty: 'MEDIUM',
      },
      {
        question: 'What is Spring Boot Actuator? Which endpoints matter and how do you secure them?',
        answer:
          'Actuator exposes production-grade operational endpoints: /actuator/health (liveness/readiness probes with details per component — DB, Kafka, disk), /actuator/info (build/git info), /actuator/metrics (JVM, HTTP percentiles, Hikari pool), /actuator/prometheus (scrape format), /actuator/env, /actuator/beans, /actuator/loggers (change log level AT RUNTIME), /actuator/threaddump, /actuator/heapdump. Only health and info are exposed over web by default — expose more via management.endpoints.web.exposure.include.',
        explanation:
          'Security: keep actuator on a separate port (management.server.port) or guard with roles (hasRole("ACTUATOR")); never expose /env or /heapdump publicly (they leak secrets). Health groups: management.endpoint.health.probes.enabled=true drives k8s liveness/readiness.',
        memoryHook: 'Health for k8s, metrics for Prometheus, loggers for live debugging, heapdump for emergencies.',
        hint: 'Which endpoint lets you flip a logger level without a restart?',
        tags: 'spring-boot, actuator, observability',
        difficulty: 'MEDIUM',
        codeExample:
          'management:\n  endpoints:\n    web:\n      exposure:\n        include: health,info,metrics,prometheus\n  server:\n    port: 9090   # separate ops port',
      },
      {
        question: 'What is AOT / GraalVM native image in Spring Boot 3, and when is it worth it?',
        answer:
          'Spring AOT analyzes the app at build time and generates the code (bean wiring hints, proxies, reflection metadata) that GraalVM native-image compiles into a native executable. Benefits: instant startup (~50ms vs seconds), tiny memory footprint, no JIT warmup — perfect for serverless/FaaS and scale-to-zero. Costs: build time is minutes, peak throughput can be lower than JIT, runtime reflection requires hints, some libraries are incompatible.',
        explanation:
          'Boot 3.3+ includes buildpacks support: mvn -Pnative spring-boot:build-image. Decision rule: serverless/CLI/edge → native; long-running high-throughput service → JVM usually still wins.',
        memoryHook: 'Native = start in a blink, run smaller — pay with build time and hints.',
        hint: 'Why does a native image start instantly but need reflection metadata?',
        tags: 'spring-boot, advanced, deployment',
        difficulty: 'HARD',
      },
      {
        question: 'What does Spring Boot DevTools do, and is it for production?',
        answer:
          'DevTools speeds up development: automatic restart on classpath changes (fast restart classloader, not full JVM boot), live browser reload trigger, caching disabled for template engines, and the H2 console enabled. It is auto-disabled inside fat jars — running java -jar turns it off, so it never leaks to production; you can also exclude it in repackaging explicitly.',
        explanation:
          'Restart vs hot swap: DevTools restarts the app context quickly (1-2s) rather than doing JVM hotswap which cannot add methods/fields. For DB-schema-less full reloads, JRebel/HotswapAgent exist commercially. Many devs skip DevTools and just use IDEA spring-boot run config with build-on-save.',
        memoryHook: 'Dev = fast restart + reload. Jar = DevTools asleep.',
        hint: 'What happens to DevTools when the app is packaged as a fat jar?',
        tags: 'spring-boot, developer-experience',
        difficulty: 'EASY',
      },
      {
        question: 'What are the ways to initialize data in a Spring Boot app, and when do you use a migration tool?',
        answer:
          'Options: (1) schema.sql/data.sql — Boot auto-runs them at startup (spring.sql.init.mode=always, default only for embedded DBs); fine for demos/tests. (2) JPA ddl-auto=update/create — NEVER for production schema management (unsafe, drifts, drops in create mode). (3) CommandLineRunner/ApplicationRunner beans — programmatic seeding via the repository layer. (4) Flyway/Liquibase versioned migrations — the production standard: V1__create_tables.sql, V2__add_index.sql applied in order, tracked in a table, repeatable on every environment.',
        explanation:
          'Interview stance: in real projects Flyway (or Liquibase) owns the schema; ddl-auto=validate only. Migration files are reviewed like code — this is how teams evolve DBs safely across services and environments.',
        memoryHook: 'Demo → data.sql. Test → ddl-auto=create. Production → Flyway migrations, ddl-auto=validate.',
        hint: 'Which tool tracks applied SQL scripts in a table so every env stays in sync?',
        tags: 'spring-boot, database',
        difficulty: 'MEDIUM',
        codeExample:
          'src/main/resources/db/migration/\n  V1__create_orders.sql\n  V2__add_status_index.sql\n# application.yml\nspring:\n  jpa:\n    hibernate:\n      ddl-auto: validate\n  flyway:\n    enabled: true',
      },
      {
        question: 'How does @Scheduled work and how do you make scheduled jobs production-safe?',
        answer:
          '@Scheduled(cron="0 0 * * * *", fixedRate=60000) on a bean method (plus @EnableScheduling) runs tasks on a TaskScheduler. By default it is a SINGLE thread — one slow job delays all others; configure a ThreadPoolTaskScheduler. Production-safety: multiple instances of your service would run the same job N times → use ShedLock (DB/Redis-based lock), Quartz (clustering, misfire policies), or run schedulers in a dedicated instance. Prefer fixedDelay over fixedRate when executions may overlap, and always log failures — a swallowed exception kills future runs of some configurations.',
        explanation:
          'Cron format here has 6 fields (second minute hour day month weekday). Common traps: @Scheduled methods with parameters (not allowed), jobs needing distributed locks, and timezone handling (zone attribute).',
        memoryHook: 'One thread by default. Many pods = many fires → ShedLock.',
        hint: 'What happens when two pods both run @Scheduled jobs?',
        tags: 'spring-boot, scheduling, production',
        difficulty: 'HARD',
        codeExample:
          '@Component\npublic class CleanupJob {\n  @Scheduled(fixedDelay = 3600_000, initialDelay = 30_000)\n  @SchedulerLock(name = "cleanup", lockAtMostFor = "PT10M") // ShedLock\n  public void clean() { ... }\n}',
      },
      {
        question: 'What are the phases of the Spring application lifecycle in Boot — from main() to shutdown?',
        answer:
          '1) SpringApplication.run: creates ApplicationContext, registers ShutdownHook. 2) Prepares Environment (property sources, profiles). 3) Prints banner, creates/refreshes context: instantiates beans (auto-config runs here), BeanPostProcessors wire in @Autowired/@Transactional. 4) Starts embedded web server. 5) After startup: ApplicationRunner/CommandLineRunner callbacks execute. 6) Running phase — request handling. 7) Graceful shutdown (SIGTERM → ShutdownHook → context close → @PreDestroy calls → server stops accepting, waits for in-flight requests if server.shutdown=graceful).',
        explanation:
          'Graceful shutdown detail: server.shutdown=graceful + spring.lifecycle.timeout-per-shutdown-phase=30s makes k8s rollouts zero-downtime. Mention readiness probe turning to "down" during shutdown so LB stops routing.',
        memoryHook: 'Env → beans → server → runners → serve → graceful stop.',
        hint: 'Which setting makes in-flight requests finish before the app stops?',
        tags: 'spring-boot, lifecycle, production',
        difficulty: 'MEDIUM',
      },
    ],
  },
  {
    name: '4. REST API Development',
    description: 'Controllers, DTOs, validation, global error handling, HTTP semantics, pagination, CORS, interceptors — building production APIs.',
    color: 'cyan',
    icon: 'globe',
    order: 4,
    questions: [
      {
        question: '@Controller vs @RestController — what changes in the response flow?',
        answer:
          '@Controller returns a view name resolved by a ViewResolver (server-rendered HTML). @RestController = @Controller + @ResponseBody: every method return value is written directly to the HTTP response body, serialized by HttpMessageConverters (Jackson for JSON). No view resolution at all — it is for APIs. Adding @ResponseBody to individual methods of a @Controller gives a hybrid.',
        explanation:
          'Under the hood: RequestResponseBodyMethodProcessor handles @ResponseBody, picking the converter by Content-Type negotiation. Mention produces = MediaType.APPLICATION_JSON_VALUE to lock the response type per endpoint.',
        memoryHook: '@RestController = JSON machine. @Controller = HTML page machine.',
        hint: 'Which extra annotation turns @Controller into @RestController?',
        tags: 'rest, frequently-asked',
        difficulty: 'EASY',
      },
      {
        question: '@PathVariable vs @RequestParam vs @RequestBody vs @RequestHeader — when is each used?',
        answer:
          '@PathVariable extracts URI template segments (/users/{id} → identifies THE resource). @RequestParam reads query parameters (/users?page=2 → filtering/sorting/paging, not identity). @RequestBody binds the request body to a DTO via a message converter (POST/PUT payloads). @RequestHeader reads headers (Authorization, custom headers); @CookieValue for cookies. Since Spring 5/6 these can also be composed in record-style handler params, and Map<String,String> variants capture all.',
        explanation:
          'Design principle: identity in path, modifiers in query, data in body, context in headers. Spring Boot 3 uses @RequestParam names inferred via -parameters compile flag; be explicit with @RequestParam("q") when obfuscation/minification may strip names.',
        memoryHook: 'Path = who. Query = modifiers. Body = data. Header = context.',
        hint: 'Where does the resource identifier conventionally live?',
        tags: 'rest, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          '@GetMapping("/users/{userId}/orders")\nList<OrderDto> list(@PathVariable Long userId,\n                    @RequestParam(defaultValue = "0") int page,\n                    @RequestParam(required = false) String status,\n                    @RequestHeader(value = "X-Trace-Id", required = false) String traceId)',
      },
      {
        question: 'Why should you never expose JPA entities directly as REST responses?',
        answer:
          'Entities leak internals: lazy fields (proxy → serialization crashes like LazyInitializationException or infinite recursion on bidirectional relations), internal fields (id, version, audit data), and they let clients WRITE fields they should never control (status, roles, createdAt). Entities also couple your API contract to your DB schema — every rename breaks clients. Use DTOs: request DTOs with validation, response DTOs with exactly the contract you want.',
        explanation:
          'BONUS dangers: mass assignment attacks (client sets isAdmin=true on an entity bound directly), accidental DB writes during serialization when getters trigger lazy loads, and Hibernate proxies failing Jackson without a MapperFeature. Records make great response DTOs in Boot 3.',
        memoryHook: 'Entity = DB shape, DTO = API shape. Never let clients see or steer your tables.',
        hint: 'What happens when Jackson serializes a lazy proxy?',
        tags: 'rest, frequently-asked, security',
        difficulty: 'MEDIUM',
        codeExample:
          'public record UserResponse(Long id, String name, String email) {\n  static UserResponse from(User u) {\n    return new UserResponse(u.getId(), u.getName(), u.getEmail());\n  }\n}\n// request DTO with validation\npublic record CreateUserRequest(\n  @NotBlank @Size(max = 50) String name,\n  @NotBlank @Email String email) {}',
      },
      {
        question: 'How does Bean Validation work in Spring — @Valid, constraint annotations, and what exception surfaces?',
        answer:
          'Annotate DTO fields with constraints (@NotNull, @NotBlank, @Size, @Min, @Email, @Pattern, @Past) and add @Valid on the handler parameter; Spring validates BEFORE the method runs and throws MethodArgumentNotValidException (400 by default). Validate nested objects with @Valid on the nested field; validate lists with @Valid List<@Valid Item> on containers; class-level constraints (@Constraint) validate cross-field rules like password == confirm. Message templates support i18n via ValidationMessages.properties.',
        explanation:
          'For manual validation inject Validator and validate programmatically. Controller-level rules like "email unique" are NOT bean validation — throw a custom exception and handle it in advice; bean validation is for shape, not state.',
        memoryHook: 'Constraints on the DTO, @Valid on the door. Shape = validator, state = service.',
        hint: 'Which exception does a failed @RequestBody validation throw?',
        tags: 'rest, validation, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public record SignupRequest(\n  @NotBlank String name,\n  @Email @NotBlank String email,\n  @Size(min = 8) String password) {}\n\n@PostMapping("/signup")\nUserResponse signup(@Valid @RequestBody SignupRequest req)',
      },
      {
        question: 'How do you write a custom validator annotation?',
        answer:
          'Three pieces: (1) the annotation with @Constraint(validatedBy = ...), attributes message/groups/payload; (2) the validator class implementing ConstraintValidator<Annotation, Type> with isValid(); (3) usage on fields/params. Spring injects dependencies into validators (ConstraintValidator instances are Spring beans when managed), so isValid can query services/DB — e.g., a @UniqueEmail annotation that checks the repository.',
        explanation:
          'Careful with DB-validators on high-traffic endpoints (extra query per request) — a unique index + DataIntegrityViolationException handling is often better. Cross-field validators go at class level with the whole object as T.',
        memoryHook: 'Annotation + validator class + @Constraint link. Spring beans inside = DB checks possible.',
        hint: 'Which interface does the validator class implement?',
        tags: 'rest, validation',
        difficulty: 'HARD',
        codeExample:
          '@Target({FIELD, PARAMETER})\n@Retention(RUNTIME)\n@Constraint(validatedBy = PhoneValidator.class)\npublic @interface Phone {\n  String message() default "invalid phone";\n  Class<?>[] groups() default {};\n  Class<? extends Payload>[] payload() default {};\n}\npublic class PhoneValidator implements ConstraintValidator<Phone, String> {\n  public boolean isValid(String v, ConstraintValidatorContext ctx) {\n    return v == null || v.matches("\\\\+?[0-9]{10,15}");\n  }\n}',
      },
      {
        question: 'Design a global error handling strategy with @RestControllerAdvice. What structure should an error response have?',
        answer:
          '@RestControllerAdvice + @ExceptionHandler methods centralize conversion of exceptions to HTTP responses: MethodArgumentNotValidException → 400 with field errors list, custom NotFoundException → 404, custom ConflictException → 409, AccessDeniedException → 403, catch-all Exception → 500 without stack trace. Response structure: a stable machine-readable shape like { timestamp, status, error, message, path, traceId, fieldErrors[] } — clients parse ONE format everywhere. Log with the traceId, never leak internals (SQL, class names) in messages.',
        explanation:
          'Alternatives to mention: @ControllerAdvice is global; @ExceptionHandler inside one controller is local; for RFC 7807, Spring 6 offers ProblemDetail and spring.mvc.problemdetails.enabled=true. Validation errors: bindException vs MethodArgumentNotValidException for body vs params.',
        memoryHook: 'One advice to rule all errors. Stable JSON shape. traceId for support, no stack leaks.',
        hint: 'Which annotation class-level catches exceptions from ALL controllers?',
        tags: 'rest, frequently-asked, error-handling',
        difficulty: 'MEDIUM',
        codeExample:
          '@RestControllerAdvice\npublic class GlobalExceptionHandler {\n  @ExceptionHandler(NotFoundException.class)\n  ResponseEntity<ApiError> notFound(NotFoundException ex, HttpServletRequest req) {\n    return ResponseEntity.status(404).body(\n      new ApiError(404, ex.getMessage(), req.getRequestURI()));\n  }\n  @ExceptionHandler(MethodArgumentNotValidException.class)\n  ResponseEntity<ApiError> invalid(MethodArgumentNotValidException ex) {\n    var fields = ex.getBindingResult().getFieldErrors().stream()\n      .map(f -> new FieldError(f.getField(), f.getDefaultMessage())).toList();\n    return ResponseEntity.badRequest().body(new ApiError(400, "validation failed", fields));\n  }\n}',
      },
      {
        question: 'When do you return which HTTP status code? (200/201/204/400/401/403/404/409/422/429/500)',
        answer:
          '200 OK normal success; 201 + Location header after POST creates a resource; 204 No Content for successful DELETE/PUT with no body; 400 malformed request/validation; 401 unauthenticated (no/invalid token — client should authenticate); 403 authenticated but forbidden; 404 resource does not exist; 409 conflict (duplicate email, version clash, state transition illegal); 422 semantics wrong though syntax fine (business rule violation — often merged into 400); 429 rate limit exceeded (with Retry-After); 500 server bug; 503 overloaded/maintenance (with Retry-After).',
        explanation:
          'Auth subtlety interviewers test: 401 = "who are you?" (missing/invalid credentials), 403 = "I know you, but no" (insufficient permission). Returning 404 on another user\u2019s resource is a security choice (do not leak existence).',
        memoryHook: '401 identity, 403 permission, 404 absent, 409 clash, 422 rule, 429 slow down.',
        hint: 'Duplicate email during signup — 400, 404 or 409?',
        tags: 'rest, http, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'PUT vs PATCH — and what does idempotency mean for HTTP methods?',
        answer:
          'PUT replaces the resource entirely with the given representation — sending the same PUT twice leaves the same final state, so it is idempotent; clients must send ALL fields (missing ones become null). PATCH applies a partial change — sending only changed fields — and its idempotency depends on implementation ({"op":"set"} is idempotent, {"op":"increment"} is not). Idempotency ladder: GET/PUT/DELETE idempotent (repeat-safe), POST not (repeat creates duplicates — hence idempotency keys), PATCH implementation-dependent.',
        explanation:
          'Real-world pattern: POST /payments with an Idempotency-Key header; server stores key + response for 24h and replays it on retry — this is exactly how Stripe handles network retries. Spring-side: implement via a unique constraint on key + upsert.',
        memoryHook: 'PUT = full replacement (safe to retry). PATCH = diff. POST retries need an idempotency key.',
        hint: 'Why does the payments API send an Idempotency-Key header?',
        tags: 'rest, http, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'What are REST resource naming and endpoint design best practices?',
        answer:
          'Nouns in plural, not verbs: /orders not /getOrders or /createOrder. Hierarchy for containment: /users/{id}/orders/{orderId}. Filters/sort/page as query params: /orders?status=PAID&sort=createdAt,desc&page=2. Actions that do not fit CRUD get a sub-resource verb-ish name in POST: POST /orders/{id}/cancel (not PUT /orders/{id}?cancel=true). Content types via Accept/Content-Type, not URL suffixes. Consistent error format and consistent casing (camelCase JSON usually).',
        explanation:
          'Interview classic: "how do you model a password change?" Answer: POST /users/{id}/password-change or POST /users/{id}:changePassword (Google style) — a resource-like noun for the action, because REST maps to resource state transitions.',
        memoryHook: 'Plural nouns, nested ownership, verbs only as sub-resources, modifiers in query.',
        hint: 'Why is /getAllUsers a bad endpoint name?',
        tags: 'rest, frequently-asked',
        difficulty: 'EASY',
      },
      {
        question: 'How do you version a REST API? Compare URL, header and query-param versioning.',
        answer:
          'URL path versioning: /api/v1/orders — simplest, cache-friendly, visible in logs, most common in practice. Header versioning: Accept: application/vnd.myapp.v2+json — keeps URLs clean but harder to debug/test/share. Query param: /orders?version=2 — easy but pollutes URLs and caching gets tricky. Also client-driven change without versioning: additive changes only (new optional fields) since clients ignore unknown fields. Whatever you choose: version the CONTRACT (DTOs), run v1 and v2 controllers side by side during migration, deprecate with Sunset headers.',
        explanation:
          'Pragmatic stance most teams take: path versioning + additive-only changes between majors; breaking changes = new major version with a migration window. Mention Spring\u2019s @RequestMapping(value="/api/v1/orders") as literal implementation.',
        memoryHook: 'v1 in the URL = simple and visible. Header = clean but hidden.',
        hint: 'Which versioning style does Stripe, GitHub and most public APIs use?',
        tags: 'rest, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How does pagination work in Spring Data REST endpoints — Pageable, Page vs Slice vs List?',
        answer:
          'Controller takes Pageable (Spring builds it from ?page=0&size=20&sort=createdAt,desc) and returns Page<T> (content + totalElements + totalPages) or Slice<T> (content + hasNext — no COUNT query) or List<T> (raw). Page is right for UI page numbers; Slice is right for infinite scroll (cheaper — skips the expensive COUNT on big tables); List for "get all capped" endpoints. Cap size (max 100) to prevent ?size=10000000 DoS-style queries.',
        explanation:
          'Performance nuance: OFFSET pagination degrades at deep pages (DB still scans skipped rows) — for very large datasets use keyset/seek pagination (WHERE id < :lastId ORDER BY id DESC LIMIT 20), exposed as cursor pagination in modern APIs.',
        memoryHook: 'Page = total + numbers (COUNT). Slice = hasNext only (fast). Deep data = keyset/cursor.',
        hint: 'Which one avoids the COUNT query entirely?',
        tags: 'rest, jpa, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@GetMapping("/orders")\nPage<OrderDto> list(Pageable pageable) {\n  return orderRepo.findBy(pageable).map(OrderDto::from);\n}\n// ?page=0&size=20&sort=createdAt,desc',
      },
      {
        question: 'What is CORS, what is a preflight request, and how do you configure it in Spring?',
        answer:
          'CORS is the browser mechanism blocking JS on origin A from calling origin B unless B permits it. Simple requests go through; non-simple ones (custom headers like Authorization, JSON content type, PUT/DELETE methods) trigger an OPTIONS preflight that must return Access-Control-Allow-Origin/-Methods/-Headers. Configure globally: WebMvcConfigurer.addCorsMappings or, with security, http.cors(Customizer.withDefaults()) + CorsConfigurationSource bean — the security one wins when both exist. @CrossOrigin works per controller but scatters config.',
        explanation:
          'Common trap: Authorization header in preflight → must be in allowedHeaders or Access-Control-Request-Headers fail. CORS is browser-enforced only — curl/Postman ignore it, so "works in Postman, fails in Angular" = CORS. allowCredentials(true) forbids wildcard "*" origin.',
        memoryHook: 'OPTIONS before the real call. Allow origin + methods + headers or the browser refuses.',
        hint: 'Why does the failing request never appear in your controller logs?',
        tags: 'rest, security, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Bean\nCorsConfigurationSource corsSource() {\n  CorsConfiguration c = new CorsConfiguration();\n  c.setAllowedOrigins(List.of("https://app.example.com"));\n  c.setAllowedMethods(List.of("GET","POST","PUT","DELETE"));\n  c.setAllowedHeaders(List.of("Authorization","Content-Type"));\n  UrlBasedCorsConfigurationSource s = new UrlBasedCorsConfigurationSource();\n  s.registerCorsConfiguration("/**", c);\n  return s;\n}',
      },
      {
        question: 'Servlet Filter vs HandlerInterceptor vs AOP — where does each sit and what belongs there?',
        answer:
          'Filter (jakarta.servlet.Filter) wraps the ENTIRE servlet pipeline: sees raw request/response before DispatcherServlet — use for auth tokens, CORS, request logging with body masking, compression, XSS guards. HandlerInterceptor runs INSIDE Spring MVC around handler execution (preHandle/postHandle/afterCompletion) — has access to handler metadata and model — use for handler-level checks, locale, audit. AOP sits around Java method calls — no HTTP knowledge, use for transaction/metrics/authorization on service methods.',
        explanation:
          'Order matters: filters run before interceptors, so a filter that rejects a request means interceptors never run. OncePerRequestFilter is the base class ensuring single execution per request despite forwards. Security\u2019s SecurityFilterChain is a chain of filters near the front.',
        memoryHook: 'Filter = door of the building. Interceptor = door of the room. AOP = around the worker.',
        hint: 'Which one can read the URL pattern BEFORE deciding to run logic?',
        tags: 'rest, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Component\npublic class TraceIdFilter extends OncePerRequestFilter {\n  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)\n      throws ServletException, IOException {\n    String traceId = Optional.ofNullable(req.getHeader("X-Trace-Id"))\n        .orElse(UUID.randomUUID().toString());\n    MDC.put("traceId", traceId);\n    res.setHeader("X-Trace-Id", traceId);\n    chain.doFilter(req, res);\n    MDC.clear();\n  }\n}',
      },
      {
        question: 'What is content negotiation and how do you support multiple response formats?',
        answer:
          'Content negotiation selects the response format from the request: Accept header is primary (spring.mvc.contentnegotiation), with URL suffix as legacy fallback (favorPathExtension=false by default since 5.3 — deprecated for good reason). Jackson handles JSON; add MappingJackson2XmlHttpMessageConverter (or another converter) for XML; handler-level produces/consumes constrains per endpoint; 406 Not Acceptable when nothing matches, 415 Unsupported Media Type for wrong request body type.',
        explanation:
          'Practical guidance: modern APIs ship JSON only; support a second format only with a real consumer contract. Watch out: clients sending Accept: */* always get JSON (first converter wins).',
        memoryHook: 'Accept header = menu order. No matching converter = 406.',
        hint: 'Which header tells the server "I want XML please"?',
        tags: 'rest, http',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How do you implement file upload and download endpoints safely?',
        answer:
          'Upload: multipart/form-data with MultipartFile parameter (spring.servlet.multipart.max-file-size limits), validate content type AND magic bytes (extension lies), sanitize the filename (never trust user input into paths — path traversal), store OUTSIDE the app or object storage (S3), generate your own storage name, scan for malware if public. Download: return ResponseEntity<Resource> (FileSystemResource/InputStreamResource) with Content-Disposition attachment; filename= header; stream instead of loading whole file in memory; for private files, never expose the storage path — stream through a controller after authorization (or signed S3 URLs).',
        explanation:
          'Big files: do not buffer — copy to storage via InputStream transfer directly, consider chunked/resumable upload (tus protocol, S3 multipart) for 100MB+ payloads. Set sensible multipart limits to protect memory.',
        memoryHook: 'Validate bytes not names, store outside app, stream don\u2019t buffer, authorize every download.',
        hint: 'What is dangerous about using the uploaded file\u2019s original name as the storage path?',
        tags: 'rest, security',
        difficulty: 'MEDIUM',
        codeExample:
          '@PostMapping(value = "/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)\nFileMeta upload(@RequestParam MultipartFile file) throws IOException {\n  if (file.isEmpty()) throw new BadRequestException("empty file");\n  String key = UUID.randomUUID() + "-" + sanitize(file.getOriginalFilename());\n  Path target = uploadDir.resolve(key);\n  try (InputStream in = file.getInputStream()) {\n    Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);\n  }\n  return new FileMeta(key, file.getSize());\n}\n\n@GetMapping("/files/{key}")\nResponseEntity<Resource> download(@PathVariable String key) {\n  var res = new FileSystemResource(uploadDir.resolve(key).normalize());\n  if (!res.exists()) throw new NotFoundException();\n  return ResponseEntity.ok()\n    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\\"" + key + "\\"")\n    .contentLength(res.contentLength())\n    .body(res);\n}',
      },
      {
        question: 'How would you make a REST API backward-compatible while adding features? What breaks clients?',
        answer:
          'Safe changes: add new optional response fields (clients ignore unknown JSON), add new endpoints, add optional query params, relax validation. Breaking changes: removing/renaming fields, changing field types, making optional required, changing status codes or error shape, changing URL semantics. Tactics: additive evolution between versions, contract tests (Pact) to catch accidental breaks, Deprecation/Sunset headers before removal, keep old DTOs as separate v1 records, and consumer-driven contract testing in CI.',
        explanation:
          'Jackson nuance: FAIL_ON_UNKNOWN_PROPERTIES must be off for clients (default off in Boot) and tolerant readers on the server. Interview story: "we renamed status→state and 40 mobile apps crashed; now every change ships behind additive-first rules" — that is the level they want.',
        memoryHook: 'Add is safe, remove is a bomb. Contract tests = seatbelt.',
        hint: 'Is adding a new field to a response DTO breaking?',
        tags: 'rest, design',
        difficulty: 'HARD',
      },
    ],
  },
]
