import type { SeedTopic } from './types'

export const s8: SeedTopic[] = [
  {
    name: '8. Testing Spring Boot Apps',
    description: 'JUnit 5, Mockito, slice tests (@WebMvcTest/@DataJpaTest), @SpringBootTest, Testcontainers, what to test where.',
    color: 'teal',
    icon: 'beaker',
    order: 8,
    questions: [
      {
        question: `Unit vs integration tests in a Spring backend — what do you test where?`,
        answer: `- **Unit** (no Spring): service/domain logic with mocked repositories — milliseconds, hundreds of them
- **Integration** (Spring context): controller contract via MockMvc, repository SQL against a real DB (Testcontainers), full request-to-response via @SpringBootTest
- **Smoke**: does the whole app boot and answer?

==Many unit tests, fewer integration, a couple of smoke — the test pyramid.== Service = business rules, controller = HTTP contract, repository = SQL correctness.`,
        answerHi: `- **Unit** (Spring nahi): service/domain logic, repositories mocked — milliseconds, sainkdon tests
- **Integration** (Spring context): MockMvc se controller contract, real DB (Testcontainers) pe repository SQL, @SpringBootTest se poora flow
- **Smoke**: app boot hota hai aur jawab deta hai ya nahi?

==Sau unit tests, kam integration, couple smoke — yehi test pyramid hai.== Service = business rules, controller = HTTP contract, repository = SQL correctness.`,
        explanation: `### Think of it like cooking a dish

- **Unit test** = tasting ONE ingredient. Is the salt right? Fast, cheap, repeat it hundreds of times.
- **Integration test** = tasting the cooked dish. Do the salt, masala and paneer actually work together?
- **Smoke test** = serving one table before opening the restaurant. Does the whole thing even start and respond?

### What to test where

| Layer | Test type | Spring context? | You check |
|---|---|---|---|
| Service / domain | unit (mocked repos) | no | business rules |
| Controller | @WebMvcTest + MockMvc | slice only | HTTP contract, 400s, advice |
| Repository | @DataJpaTest + Testcontainers | slice only | SQL correctness |
| Whole app | @SpringBootTest + smoke | full | boots + answers |

### The pyramid — the shape interviewers want

The bottom must be widest: unit tests are milliseconds and catch most bugs. Integration takes seconds and is heavier. E2e smoke takes minutes — keep only a couple.

> INTERVIEW: The line that impresses: ==test business logic at unit level, test the contract at integration level, test the wiring once with a smoke test.== A pure controller often needs only ONE happy-path integration test; heavyweight services deserve deep unit coverage.`,
        explanationHi: `### Khana pakane ki tarah socho

- **Unit test** = ek ingredient taste karna. Namak theek hai? Fast, sasta, sau baar karo.
- **Integration test** = paka hua dish taste karna. Namak, masala aur paneer sach mein saath kaam karte hain?
- **Smoke test** = restaurant kholne se pehle ek table ko serve karna. Poora system chalta bhi hai ya nahi?

### Kya kahan test karna hai

| Layer | Test type | Spring context? | Check kya karte ho |
|---|---|---|---|
| Service / domain | unit (repos mocked) | nahi | business rules |
| Controller | @WebMvcTest + MockMvc | sirf slice | HTTP contract, 400s, advice |
| Repository | @DataJpaTest + Testcontainers | sirf slice | SQL sahi hai ya nahi |
| Poora app | @SpringBootTest + smoke | full | boot + jawab |

### Pyramid — wahi shape jo interviewer chahta hai

Neeche ka layer sabse chauda: unit tests milliseconds ke hote hain aur zyada tar bugs pakadte hain. Integration seconds ka aur bhaari hota hai. E2e smoke minutes ka — sirf ek-do rakho.

> INTERVIEW: Impression banane wali line: ==business logic unit level pe test karo, contract integration level pe, wiring ek baar smoke test se.== Bina logic wale controller ko aksar sirf EK happy-path integration test chahiye; bhaari services ko gehri unit coverage.`,
        diagram: `         /\\
        /  \\      e2e smoke tests
       /    \\     (a couple)
      /------\\
     /        \\    integration tests
    /          \\   (fewer, seconds)
   /------------\\
  /              \\  unit tests
 /                \\ (hundreds, ms)
/------------------\\`,
        memoryHook: `Unit = logic without Spring. Integration = contract with Spring. Smoke = does it boot.`,
        hint: `Which tests run without starting the application context?`,
        tags: `testing, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `JUnit 5 essentials — lifecycle annotations, parameterized tests, assertion styles?`,
        answer: `- Lifecycle: ~@BeforeEach~ / ~@AfterEach~ run per test; ~@BeforeAll~ / ~@AfterAll~ (static) once per class
- Data-driven: ~@ParameterizedTest~ + @ValueSource / @CsvSource / @MethodSource — one test, many inputs
- Assertions: **AssertJ** (~assertThat(x).isEqualTo(y)~ — Boot's default) or JUnit's assertEquals / assertThrows; ~assertAll~ reports all failures at once
- Structure: @DisplayName, @Nested, @Disabled

==spring-boot-starter-test ships JUnit 5 + Mockito + AssertJ together.==`,
        answerHi: `- Lifecycle: ~@BeforeEach~ / ~@AfterEach~ har test ke saath; ~@BeforeAll~ / ~@AfterAll~ (static) class mein ek baar
- Data-driven: ~@ParameterizedTest~ + @ValueSource / @CsvSource / @MethodSource — ek test, kai inputs
- Assertions: **AssertJ** (~assertThat(x).isEqualTo(y)~ — Boot ka default) ya JUnit ka assertEquals / assertThrows; ~assertAll~ saari failures ek saath dikhata hai
- Structure: @DisplayName, @Nested, @Disabled

==spring-boot-starter-test JUnit 5 + Mockito + AssertJ sab saath laata hai.==`,
        explanation: `### Think of it like an exam hall

- ~@BeforeAll~ = set up the hall ONCE (static — before any student enters)
- ~@BeforeEach~ = a fresh answer sheet for every question
- ~@Test~ = one question
- ~@AfterEach~ / ~@AfterAll~ = collect the sheets, clean the hall

### The lifecycle map

~~~
@BeforeAll (once, must be static)
   |
   +-- @BeforeEach -- @Test -- @AfterEach   } repeat N times
   |
@AfterAll (once, static)
~~~

### The annotations that matter

| Annotation | What it does |
|---|---|
| @Test | marks one test method |
| @BeforeEach / @AfterEach | fresh setup/cleanup per test |
| @BeforeAll / @AfterAll | once per class (static) |
| @DisplayName | human-readable name |
| @Nested | group related tests in inner classes |
| @Disabled | skip (with a reason) |

### Parameterized: one test, many inputs

- ~@ParameterizedTest~ + @ValueSource / @EnumSource / @CsvSource / @MethodSource — ==one test method, many inputs==.
- The @CsvSource example runs the SAME test three times: (1,1,2), (5,0,5), (-1,1,0). All three pass: 1+1=2, 5+0=5, -1+1=0.

### Assertions

- JUnit: ~assertEquals~, ~assertThrows~.
- **AssertJ** (Boot's default): ~assertThat(x).isEqualTo(y)~ — fluent chains, far better failure messages.
- ~assertAll~ groups independent assertions — every failure reported in one run.

> TIP: Name tests like ~shouldReject_whenAmountNegative~ — the name is documentation for the next reader.`,
        explanationHi: `### Exam hall ki tarah socho

- ~@BeforeAll~ = hall EK baar set up (static — koi bhi student aane se pehle)
- ~@BeforeEach~ = har question ke liye naya answer sheet
- ~@Test~ = ek question
- ~@AfterEach~ / ~@AfterAll~ = sheets collect karo, hall saaf karo

### Lifecycle map

~~~
@BeforeAll (ek baar, static)
   |
   +-- @BeforeEach -- @Test -- @AfterEach   } N baar
   |
@AfterAll (ek baar, static)
~~~

### Jo annotations matter karte hain

| Annotation | Kya karta hai |
|---|---|
| @Test | ek test method mark karta hai |
| @BeforeEach / @AfterEach | har test ka fresh setup/cleanup |
| @BeforeAll / @AfterAll | class mein ek baar (static) |
| @DisplayName | aasan padhne wala naam |
| @Nested | related tests inner classes mein group |
| @Disabled | skip (reason ke saath) |

### Parameterized: ek test, kai inputs

- ~@ParameterizedTest~ + @ValueSource / @EnumSource / @CsvSource / @MethodSource — ==ek test method, kai inputs==.
- @CsvSource wala example SAME test teen baar chalata hai: (1,1,2), (5,0,5), (-1,1,0). Teeno pass: 1+1=2, 5+0=5, -1+1=0.

### Assertions

- JUnit: ~assertEquals~, ~assertThrows~.
- **AssertJ** (Boot ka default): ~assertThat(x).isEqualTo(y)~ — fluent chains, bahut behtar failure messages.
- ~assertAll~ independent assertions ko group karta hai — saari failures ek hi run mein dikhti hain.

> TIP: Tests ke naam aise rakho: ~shouldReject_whenAmountNegative~ — naam hi agli baar padhne wale ke liye documentation hai.`,
        diagram: `@BeforeAll (once, static)
    |
    +-- @BeforeEach -> @Test -> @AfterEach
    +-- @BeforeEach -> @Test -> @AfterEach
    +-- @BeforeEach -> @Test -> @AfterEach
    |        (repeat for N tests)
    |
 @AfterAll (once, static)

 @ParameterizedTest + @CsvSource:
   (1,1,2) pass   (5,0,5) pass   (-1,1,0) pass`,
        memoryHook: `Before/After each, All once, Nested for structure, Parameterized for data, AssertJ for fluency.`,
        hint: `Which annotation runs one test class with 20 input combinations?`,
        tags: `testing, junit`,
        difficulty: `EASY`,
        codeExample:
          '@ParameterizedTest\n@CsvSource({\n  "1, 1, 2",\n  "5, 0, 5",\n  "-1, 1, 0"\n})\nvoid adds(int a, int b, int expected) {\n  assertThat(calc.add(a, b)).isEqualTo(expected);\n}',
      },
      {
        question: `Mockito core — @Mock vs @InjectMocks, stubbing, verify, ArgumentCaptor?`,
        answer: `- ~@Mock~ = fake dependency (returns null/0/empty until stubbed)
- ~@InjectMocks~ = the real class under test, mocks injected via constructor/setters
- Stub: ~when(repo.findById(1)).thenReturn(Optional.of(u))~; void methods: doThrow / doAnswer; matchers: any(), eq() — never mix raw + matcher
- Verify: ~verify(repo, never()).save(any())~
- ~ArgumentCaptor~ captures what REALLY went in: ~captor.getValue()~

==Mock only boundaries (repos, clients) — never the class under test.==`,
        answerHi: `- ~@Mock~ = nakli dependency (stub karne tak null/0/empty return)
- ~@InjectMocks~ = asli class under test, mocks constructor/setters se inject
- Stub: ~when(repo.findById(1)).thenReturn(Optional.of(u))~; void methods: doThrow / doAnswer; matchers: any(), eq() — raw + matcher mix kabhi nahi
- Verify: ~verify(repo, never()).save(any())~
- ~ArgumentCaptor~ jo ACTUALLY andar gaya use pakadta hai: ~captor.getValue()~

==Sirf boundaries mock karo (repos, clients) — class under test kabhi nahi.==`,
        explanation: `### Think of it like a movie set

- ~@Mock~ = a **stunt double** for OrderRepo. Looks real, does nothing until the director hands it a script (stubbing).
- ~@InjectMocks~ = the **real actor** (your OrderService) — doubles are wired in where the real co-actors would be.
- ~verify~ = the director's checklist: "did that call actually happen?"
- ~ArgumentCaptor~ = the **replay camera**: capture exactly which object was passed, then inspect it.

### The four moves

1. **Stub**: ~when(repo.findById(1)).thenReturn(Optional.of(u))~ — for void methods use ~doThrow~ / ~doAnswer~.
2. **Matchers**: ~any()~, ~eq()~ — but never mix a raw value and a matcher in the same call.
3. **Verify**: ~verify(repo, times(2)).save(any())~ or ~verify(repo, never()).deleteById(any())~.
4. **Capture**: ~@Captor ArgumentCaptor<Order>~ then ~captor.getValue()~ / ~getAllValues()~ — assert on what was ACTUALLY saved, not on a copy you built yourself.

### Reading the example test

~~~
service.place(new Order(-5))
  -> OrderService (real, @InjectMocks)
       uses repo (double) and pay (double)
  -> throws BadRequestException
verify(repo, never()).save(any())
  -> assert NO save happened
~~~

### Where people go wrong

- Over-stubbing: stubbing twenty calls means ==you are testing the mock, not your code==.
- Mocking the class under test — now your test tests nothing at all.

> TIP: BDD style reads nicer: ~given(repo.findById(1)).willReturn(u)~ from BDDMockito. Same machinery, kinder wording.`,
        explanationHi: `### Movie set ki tarah socho

- ~@Mock~ = OrderRepo ka **stunt double**. Asli lagta hai, par director ke script (stubbing) ke bina kuch nahi karta.
- ~@InjectMocks~ = **asli actor** (tumhara OrderService) — jahan asli co-actors hote, wahan double lag jaate hain.
- ~verify~ = director ki checklist: "wo call hui bhi ya nahi?"
- ~ArgumentCaptor~ = **replay camera**: jo object pass hua use exactly capture karo, phir jaancho.

### Chaar moves

1. **Stub**: ~when(repo.findById(1)).thenReturn(Optional.of(u))~ — void methods ke liye ~doThrow~ / ~doAnswer~.
2. **Matchers**: ~any()~, ~eq()~ — par ek hi call mein raw value + matcher kabhi mix mat karo.
3. **Verify**: ~verify(repo, times(2)).save(any())~ ya ~verify(repo, never()).deleteById(any())~.
4. **Capture**: ~@Captor ArgumentCaptor<Order>~ phir ~captor.getValue()~ / ~getAllValues()~ — jo ACTUALLY save hua uspe assert karo, tumhari banayi copy pe nahi.

### Example test padhna

~~~
service.place(new Order(-5))
  -> OrderService (asli, @InjectMocks)
       repo (double) aur pay (double) use karta hai
  -> BadRequestException throw karta hai
verify(repo, never()).save(any())
  -> koi save nahi hua, assert pass
~~~

### Log kahan galti karte hain

- Over-stubbing: bees calls stub karna = ==tum mock test kar rahe ho, apna code nahi==.
- Class under test ko mock karna — ab tumhara test kuch bhi test nahi karta.

> TIP: BDD style behtar padhta hai: BDDMockito ka ~given(repo.findById(1)).willReturn(u)~. Wahi machinery, pyaari wording.`,
        diagram: `OrderServiceTest
+-----------------------------------+
| @Mock OrderRepo repo      (double)|
| @Mock PaymentClient pay   (double)|
|              |                    |
|              v                    |
| @InjectMocks OrderService (REAL)  |
|   constructor gets the doubles    |
+-----------------------------------+

place(order(-5)) -> BadRequestException
verify(repo, never()).save(any())`,
        memoryHook: `@Mock = fake, @InjectMocks = real thing with fakes inside. Captor = see what really went in.`,
        hint: `Which annotation on the service makes Mockito wire mocks into its constructor?`,
        tags: `testing, mockito, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample:
          '@ExtendWith(MockitoExtension.class)\nclass OrderServiceTest {\n  @Mock OrderRepo repo;\n  @Mock PaymentClient pay;\n  @InjectMocks OrderService service;\n\n  @Test\n  void rejectsNegativeAmount() {\n    assertThatThrownBy(() -> service.place(new Order(-5)))\n        .isInstanceOf(BadRequestException.class);\n    verify(repo, never()).save(any());\n  }\n}',
      },
      {
        question: `@MockBean vs plain @Mock — what does each do, and what changed in Boot 3.4?`,
        answer: `- ~@Mock~ — plain Mockito fake in a **unit test**; no Spring anywhere
- ~@MockBean~ (deprecated in Boot 3.4) → ~@MockitoBean~ — **replaces a real bean inside the Spring context**, so slices and @SpringBootTest get a stubbed dependency

==@MockitoBean can dirty the cached context → context rebuilds → slower suite.== Use @Mock for unit tests, slices for web tests, Testcontainers for the DB.`,
        answerHi: `- ~@Mock~ — plain unit test ka Mockito fake; Spring kahin nahi
- ~@MockBean~ (Boot 3.4 mein deprecated) → ~@MockitoBean~ — **Spring context ke andar asli bean ko replace karta hai**, taaki slices aur @SpringBootTest ko stubbed dependency mile

==@MockitoBean context cache dirty kar sakta hai → context rebuild → suite slow.== Unit tests ke liye @Mock, web tests ke liye slices, DB ke liye Testcontainers.`,
        explanation: `### Two different worlds

- ~@Mock~ lives in a plain unit test — no Spring context, pure objects, milliseconds.
- ~@MockitoBean~ lives INSIDE a Spring test: it takes a bean that already exists in the context and swaps it for a Mockito fake. The controller under test gets the fake without knowing.

Think of it like theatre: @Mock is a rehearsal in your living room. @MockitoBean is the real stage — but the lead actor has quietly been replaced by a double.

### Side by side

| | @Mock | @MockitoBean (ex-@MockBean) |
|---|---|---|
| Needs Spring context | no | yes |
| What it does | plain fake object | replaces a bean in the context |
| Home | unit tests | @WebMvcTest / @SpringBootTest |
| Cost | free | can dirty the context cache |

### What changed in Boot 3.4

- ~@MockBean~ / ~@SpyBean~ are deprecated in favour of ~@MockitoBean~ / ~@MockitoSpyBean~ (Spring Framework 6.2). Same idea, cleaner lifecycle.
- The performance trap stays: ==every unique @MockitoBean setup can force a context REBUILD==. A suite with many different mocks = many context startups.

> WARNING: Never use @MockBean/@MockitoBean in a pure unit test — it forces a context boot for nothing. And for the DB, swap the DataSource (Testcontainers) instead of mocking repositories.`,
        explanationHi: `### Do alag duniya

- ~@Mock~ plain unit test mein rehta hai — koi Spring context nahi, pure objects, milliseconds.
- ~@MockitoBean~ Spring test ke ANDAR rehta hai: context mein pehle se maujood bean ko uthata hai aur Mockito fake se swap kar deta hai. Controller ko fake mil jaata hai, use pata bhi nahi chalta.

Theatre ki tarah socho: @Mock = ghar mein rehearsal. @MockitoBean = asli stage — bas lead actor chupke se double se badal diya gaya hai.

### Side by side

| | @Mock | @MockitoBean (pehle @MockBean) |
|---|---|---|
| Spring context chahiye | nahi | haan |
| Kya karta hai | plain fake object | context ke bean ko replace |
| Ghar | unit tests | @WebMvcTest / @SpringBootTest |
| Cost | free | context cache dirty kar sakta hai |

### Boot 3.4 mein kya badla

- ~@MockBean~ / ~@SpyBean~ deprecated — jagah aayi ~@MockitoBean~ / ~@MockitoSpyBean~ (Spring Framework 6.2). Wahi idea, saaf lifecycle.
- Performance trap wahi hai: ==har unique @MockitoBean setup context REBUILD karwa sakta hai==. Kai alag mocks wala suite = kai context startups.

> WARNING: Pure unit test mein @MockBean/@MockitoBean kabhi mat lagao — bekaar mein context boot hoga. Aur DB ke liye repository mock karne ke bajaye DataSource hi badal do (Testcontainers).`,
        diagram: `UNIT TEST (no Spring)      SPRING TEST
+---------------------+   +-----------------------+
| @Mock OrderRepo     |   | context:              |
| @InjectMocks Svc    |   |  Controller (real)    |
|                     |   |  Service   (@Mockito- |
| pure objects, ms    |   |   Bean fake swapped   |
|                     |   |   into the context)   |
+---------------------+   +-----------------------+`,
        memoryHook: `@Mock = in-memory only. @MockitoBean = swap the bean inside the context.`,
        hint: `Which one causes the Spring context to be re-created between test classes?`,
        tags: `testing, mockito, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What does @WebMvcTest load and not load? Show a controller test with validation failure.`,
        answer: `@WebMvcTest(OrderController.class) loads ONLY the web slice: that controller, @ControllerAdvice, filters, converters — NO @Service, no @Repository, no DataSource.

- Fake the service with ~@MockitoBean~
- Drive requests with ~MockMvc~: perform(post(...)) → andExpect(status()..., jsonPath(...))
- Post an invalid body → 400 via the advice — that's your validation test

==Fast because nothing else boots — no DB, no service beans.==`,
        answerHi: `@WebMvcTest(OrderController.class) SIRF web slice load karta hai: wahi controller, @ControllerAdvice, filters, converters — koi @Service nahi, @Repository nahi, DataSource nahi.

- Service ko ~@MockitoBean~ se fake karo
- Requests ~MockMvc~ se chalao: perform(post(...)) → andExpect(status()..., jsonPath(...))
- Invalid body POST karo → advice se 400 — bas yehi validation test hai

==Fast kyunki aur kuch boot hi nahi hota — na DB, na service beans.==`,
        explanation: `### Think of it like testing only the waiter

- The **controller** is the waiter: takes the order (request), brings the dish (response), apologises when the kitchen fails (error handling).
- ~@WebMvcTest~ loads ONLY the waiter — plus the complaint desk (@ControllerAdvice) and the menu rules (converters, filters).
- The kitchen (services) and the pantry (repos, DB) stay closed. You hand the waiter a fake kitchen: ~@MockitoBean OrderService~.

### What loads and what doesn't

| Loads | Does NOT load |
|---|---|
| the controller you name | @Service beans |
| @ControllerAdvice | @Repository / DataSource |
| filters, converters | real security (unless imported) |

==No @Service, no DataSource, no DB — that is why it starts in 1-2 seconds== while @SpringBootTest takes 10+.

### The pattern, step by step

1. Annotate: ~@WebMvcTest(OrderController.class)~
2. Fake the dependency: ~@MockitoBean OrderService service~
3. Autowire ~MockMvc~
4. Happy path: stub the service with given(...), POST valid JSON, expect 201 + jsonPath
5. Validation: POST ~{"amount": -5}~ → expect 400 (the advice answers)

### Reading the example test

- Test 1 stubs ~service.create(any())~ and asserts 201 + the JSON body.
- Test 2 sends an invalid body and asserts only ~status().isBadRequest()~ — validation ran inside the slice, no service needed.

> TIP: Real security not wanted yet? @AutoConfigureMockMvc(addFilters = false) or @Import(SecurityConfig.class) — decide per test what the contract includes.`,
        explanationHi: `### Sirf waiter test karne ki tarah socho

- **Controller** = waiter: order leta hai (request), dish laata hai (response), kitchen fail ho to sorry bolta hai (error handling).
- ~@WebMvcTest~ SIRF waiter load karta hai — plus complaint desk (@ControllerAdvice) aur menu rules (converters, filters).
- Kitchen (services) aur pantry (repos, DB) band rehte hain. Waiter ko fake kitchen de do: ~@MockitoBean OrderService~.

### Kya load hota hai, kya nahi

| Load hota | Load NAHI hota |
|---|---|
| jis controller ka naam diya | @Service beans |
| @ControllerAdvice | @Repository / DataSource |
| filters, converters | real security (import na karo to) |

==Koi @Service nahi, DataSource nahi, DB nahi — isiliye 1-2 second mein start hota hai==, jabki @SpringBootTest ko 10+ lagte hain.

### Pattern, step by step

1. Annotate: ~@WebMvcTest(OrderController.class)~
2. Dependency fake karo: ~@MockitoBean OrderService service~
3. ~MockMvc~ autowire karo
4. Happy path: given(...) se service stub karo, valid JSON POST karo, 201 + jsonPath expect karo
5. Validation: ~{"amount": -5}~ POST karo → 400 expect (advice jawab deta hai)

### Example test padhna

- Test 1 ~service.create(any())~ stub karke 201 + JSON body assert karta hai.
- Test 2 invalid body bhej ke sirf ~status().isBadRequest()~ dekhta hai — validation slice ke andar chali, service ki zaroorat nahi.

> TIP: Abhi real security nahi chahiye? @AutoConfigureMockMvc(addFilters = false) ya @Import(SecurityConfig.class) — har test pe decide karo ki contract mein kya include hai.`,
        diagram: `FULL APP                 @WebMvcTest slice
+----------------+       +----------------+
| Controller     | YES   | Controller     |
+----------------+       +----------------+
| Service        | NO -> | @MockitoBean   |
+----------------+       | (fake service) |
| Repository     | NO    +----------------+
+----------------+       | Advice,        |
| Database       | NO    | filters, conv. |
+----------------+       +----------------+

MockMvc: fake HTTP in, status+jsonPath out`,
        memoryHook: `MVC slice only: controller + advice. Mock the services, assert status + jsonPath.`,
        hint: `Are @Service beans loaded inside @WebMvcTest?`,
        tags: `testing, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample:
          '@WebMvcTest(OrderController.class)\nclass OrderControllerTest {\n  @Autowired MockMvc mvc;\n  @MockitoBean OrderService service;\n\n  @Test\n  void returns201() throws Exception {\n    given(service.create(any())).willReturn(new OrderDto(1L, "NEW"));\n    mvc.perform(post("/api/orders").contentType(APPLICATION_JSON)\n        .content("{\\"amount\\": 100}"))\n      .andExpect(status().isCreated())\n      .andExpect(jsonPath("$.status").value("NEW"));\n  }\n\n  @Test\n  void invalidAmount_returns400() throws Exception {\n    mvc.perform(post("/api/orders").contentType(APPLICATION_JSON)\n        .content("{\\"amount\\": -5}"))\n      .andExpect(status().isBadRequest());\n  }\n}',
      },
      {
        question: `What does @DataJpaTest give you, and how do you make repository tests run against real SQL?`,
        answer: `@DataJpaTest loads ONLY the JPA slice: entities, repositories, Hibernate, a DataSource — and by default swaps in embedded **H2**. Each test runs in a transaction that **rolls back** automatically.

- H2 hides dialect-specific SQL → false greens are possible
- Real SQL: @DataJpaTest + Testcontainers with ~@ServiceConnection~ (Boot 3.1+) → ==real Postgres, zero manual wiring== — test native queries and window functions there`,
        answerHi: `@DataJpaTest SIRF JPA slice load karta hai: entities, repositories, Hibernate, ek DataSource — aur default mein embedded **H2** laga deta hai. Har test ek transaction mein chalta hai jo **roll back** ho jaata hai.

- H2 dialect-specific SQL chhupa deta hai → false green possible
- Real SQL: @DataJpaTest + Testcontainers with ~@ServiceConnection~ (Boot 3.1+) → ==asli Postgres, zero manual wiring== — native queries aur window functions wahan test karo`,
        explanation: `### Think of it like a toy kitchen vs the real kitchen

- **H2** (the default) = a toy kitchen. Fast, runs anywhere — but the knobs work differently (its SQL dialect is its own).
- **Testcontainers Postgres** = the real kitchen. The same stove you use in production.

### What @DataJpaTest gives you

- Loads only: entities, repositories, Hibernate, a DataSource.
- Swaps the database for **embedded H2** by default.
- Runs each test inside a transaction that **rolls back** at the end — every test starts clean, no cleanup code.

### Real SQL: add Testcontainers

- ~@Container @ServiceConnection~ on a ~PostgreSQLContainer~ — ==Boot 3.1+ auto-configures the DataSource from the container==. No URL, no username properties.
- Test there the things H2 gets wrong: native queries, window functions, JSON operators, locking behaviour.

### H2 vs Testcontainers

| | H2 (default) | + Testcontainers |
|---|---|---|
| Speed | fastest | slower (Docker start) |
| Dialect | H2's own (lies) | real Postgres |
| Native SQL | may behave differently | exactly like prod |
| Setup | zero | one annotation |

> TIP: Pragmatism over dogma — let simple derived queries run on H2, keep a few CRITICAL query tests on the real engine.`,
        explanationHi: `### Toy kitchen vs asli kitchen ki tarah socho

- **H2** (default) = toy kitchen. Fast, kahin bhi chalta hai — par knobs alag tarah kaam karte hain (uska apna SQL dialect hai).
- **Testcontainers Postgres** = asli kitchen. Production wala hi chulha.

### @DataJpaTest kya deta hai

- Sirf load karta hai: entities, repositories, Hibernate, ek DataSource.
- Default mein database **embedded H2** se badal deta hai.
- Har test ek transaction mein chalta hai jo end pe **roll back** ho jaata hai — har test clean slate se shuru, koi cleanup code nahi.

### Real SQL: Testcontainers jodo

- ~@Container @ServiceConnection~ ek ~PostgreSQLContainer~ pe — ==Boot 3.1+ container se DataSource auto-configure kar deta hai==. Na URL, na username properties.
- Wahan wo test karo jo H2 galat karta hai: native queries, window functions, JSON operators, locking behaviour.

### H2 vs Testcontainers

| | H2 (default) | + Testcontainers |
|---|---|---|
| Speed | sabse fast | slow (Docker start) |
| Dialect | H2 ka apna (jhooth) | asli Postgres |
| Native SQL | alag behave kar sakta hai | prod jaisa exact |
| Setup | zero | ek annotation |

> TIP: Dogma nahi, pragmatism — simple derived queries H2 pe chalne do, kuch CRITICAL query tests asli engine pe rakho.`,
        diagram: `@DataJpaTest
+------------------------------+
| entities + repositories  YES |
| Hibernate + DataSource   YES |
+------------------------------+
| controllers, services    NO  |
| full app, security       NO  |
+------------------------------+
default DB: embedded H2
each test: BEGIN ... ROLLBACK (clean slate)

real SQL: @Container @ServiceConnection
          PostgreSQLContainer -> real Postgres`,
        memoryHook: `JPA slice + H2 by default + rollback. Real SQL = Testcontainers @ServiceConnection.`,
        hint: `Which JPA features behave differently on H2 than on Postgres?`,
        tags: `testing, jpa, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample:
          '@DataJpaTest\n@Testcontainers\nclass OrderRepoTest {\n  @Container @ServiceConnection\n  static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("postgres:16");\n\n  @Autowired OrderRepo repo;\n\n  @Test\n  void findsByStatusWithJoinFetch() {\n    // seed via repo.save...\n    assertThat(repo.findByStatusWithItems(NEW)).hasSize(2);\n  }\n}',
      },
      {
        question: `@SpringBootTest with MockMvc vs TestRestTemplate vs WebTestClient — which and when?`,
        answer: `~@SpringBootTest~ boots the FULL context.

- **MOCK** (default) + @AutoConfigureMockMvc → ~MockMvc~: requests handled in-process, no real socket — fast, great for controller contracts
- **RANDOM_PORT** → a real embedded server: hit it with **TestRestTemplate** (or WebClient) — filters, serialization, compression exactly like prod. Keep it for a few e2e smoke tests
- **WebTestClient**: fluent API, works for WebFlux AND (Boot 3.2+) MVC

==Never write the whole suite at RANDOM_PORT — it's slow.==`,
        answerHi: `~@SpringBootTest~ FULL context boot karta hai.

- **MOCK** (default) + @AutoConfigureMockMvc → ~MockMvc~: requests in-process, koi real socket nahi — fast, controller contracts ke liye best
- **RANDOM_PORT** → real embedded server: use **TestRestTemplate** (ya WebClient) — filters, serialization, compression bilkul prod jaise. Sirf kuch e2e smoke tests ke liye
- **WebTestClient**: fluent API, WebFlux AUR (Boot 3.2+) MVC dono ke liye

==Poora suite RANDOM_PORT pe kabhi mat likho — slow hai.==`,
        explanation: `### Think of it like tasting in the kitchen vs full room service

- ~webEnvironment = MOCK~ + MockMvc = the chef hands you the plate directly. The full context runs, but there is no real socket and no real HTTP framing. Fast.
- ~RANDOM_PORT~ + TestRestTemplate = full room service. Real server, real port, real bytes over the wire — filters, compression, serialization exactly as in prod. Slower.

### Side by side

| | MOCK + MockMvc | RANDOM_PORT + client |
|---|---|---|
| Real socket | no | yes |
| Speed | faster | slower |
| Prod-accurate HTTP | approximated | exact |
| Best for | many contract tests | a few e2e smoke tests |

### The third client: WebTestClient

- Fluent, non-blocking API.
- Originally for WebFlux; since Boot 3.2 it works for MVC endpoints too.
- It can also bind to MockMvc — same nice assertions either way.

### Choosing, in one breath

Most tests: slices (~@WebMvcTest~, ~@DataJpaTest~). A handful of @SpringBootTest + MOCK for wiring. ==A couple of RANDOM_PORT smoke tests for the real wire.==

> INTERVIEW: "When do you need RANDOM_PORT?" — when the thing under test is the HTTP layer itself: security filters, actual JSON over the socket, timeouts, compression.`,
        explanationHi: `### Kitchen mein taste karna vs full room service

- ~webEnvironment = MOCK~ + MockMvc = chef seedha plate haath mein de deta hai. Poora context chalta hai, par koi real socket nahi, koi asli HTTP framing nahi. Fast.
- ~RANDOM_PORT~ + TestRestTemplate = poora room service. Real server, real port, wire pe asli bytes — filters, compression, serialization bilkul prod jaise. Slow.

### Side by side

| | MOCK + MockMvc | RANDOM_PORT + client |
|---|---|---|
| Real socket | nahi | haan |
| Speed | fast | slow |
| Prod-jaisa HTTP | approximate | exact |
| Best for | kai contract tests | kuch e2e smoke tests |

### Teesra client: WebTestClient

- Fluent, non-blocking API.
- Pehle WebFlux ke liye tha; Boot 3.2 se MVC endpoints pe bhi chalta hai.
- MockMvc se bhi bind ho jaata hai — dono taraf assertions acchi milti hain.

### Ek saans mein choice

Zyada tar tests: slices (~@WebMvcTest~, ~@DataJpaTest~). Chutki bhar @SpringBootTest + MOCK wiring ke liye. ==Couple RANDOM_PORT smoke tests asli wire ke liye.==

> INTERVIEW: "RANDOM_PORT kab chahiye?" — jab under test khud HTTP layer ho: security filters, socket pe asli JSON, timeouts, compression.`,
        diagram: `MOCK (default)             RANDOM_PORT
test                       test
 |                           |
 v                           v
MockMvc                  TestRestTemplate
 |                           |
 v (in-process,              v real HTTP over a
   no socket)                  real socket
dispatcher servlet        embedded server :54321
fast                      filters+serialization like prod`,
        memoryHook: `MOCK + MockMvc = fast full-context. RANDOM_PORT + TestRestTemplate = real HTTP truth.`,
        hint: `Which mode actually opens a socket?`,
        tags: `testing, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What is Testcontainers, why is it better than H2, and how do you wire it in Boot 3.1+?`,
        answer: `Testcontainers runs REAL dependencies — Postgres, Kafka, Redis, LocalStack — as throwaway Docker containers for your tests.

- Boot 3.1+: ~@ServiceConnection~ reads the container and auto-wires the DataSource — no URL/user properties
- Same engine + version + dialect as prod → ==no false greens like H2 gives==
- Speed: static containers shared per class, singleton containers, or reuse mode (~testcontainers.reuse.enable=true~)`,
        answerHi: `Testcontainers REAL dependencies — Postgres, Kafka, Redis, LocalStack — ko tests ke liye throwaway Docker containers mein chalata hai.

- Boot 3.1+: ~@ServiceConnection~ container padh ke DataSource auto-wire kar deta hai — na URL, na user properties
- Prod jaisa engine + version + dialect → ==H2 jaise false greens nahi==
- Speed: static containers per class, singleton containers, ya reuse mode (~testcontainers.reuse.enable=true~)`,
        explanation: `### Think of it like rehearsing on the real stage

- An H2 test = rehearsing in your living room. Different acoustics — the rehearsal can only prove so much.
- Testcontainers = rehearsing on the actual stage with the actual instruments. Real Postgres, real Kafka — started fresh as Docker containers, thrown away after.

### How it works

1. Your test class starts; Testcontainers asks Docker to run ~postgres:16~.
2. ~@ServiceConnection~ (Boot 3.1+) reads the container's JDBC URL and credentials and auto-configures the DataSource. Zero manual properties.
3. Your tests hit the REAL engine — same SQL, same locking, same JSON operators as production.
4. The container stops and is deleted afterwards.

### Why it beats H2

| | H2 | Testcontainers |
|---|---|---|
| Engine | different | same as prod |
| Dialect / functions | lies | exact |
| Locking behaviour | different | real |
| False greens | possible | no |

H2 can pass tests that FAIL on Postgres — and hide real bugs. ==A green H2 suite proves nothing about your production SQL.==

### Beyond databases

~KafkaContainer~ for @KafkaListener flows, a Redis container for cache integration, LocalStack for S3/SQS. The interview line: "we test against the same Postgres image we deploy — H2 green meant nothing anymore."

> TIP: Lifecycle costs: @Container static = one start per class; singleton containers shared across classes; reuse mode keeps containers alive between local runs.`,
        explanationHi: `### Asli stage pe rehearsal ki tarah socho

- H2 test = living room mein rehearsal. Acoustics alag — rehearsal utna hi prove kar sakti hai.
- Testcontainers = asli stage pe, asli instruments ke saath rehearsal. Real Postgres, real Kafka — Docker containers mein fresh start, kaam ke baad phenk do.

### Kaise kaam karta hai

1. Test class start hoti hai; Testcontainers Docker se ~postgres:16~ chalane ko kehta hai.
2. ~@ServiceConnection~ (Boot 3.1+) container ka JDBC URL aur credentials padh ke DataSource auto-configure kar deta hai. Zero manual properties.
3. Tests REAL engine pe chalti hain — wahi SQL, wahi locking, wahi JSON operators jo production mein.
4. Container ruk jaata hai aur delete ho jaata hai.

### H2 se behtar kyun

| | H2 | Testcontainers |
|---|---|---|
| Engine | alag | prod wala |
| Dialect / functions | jhooth bolti hai | exact |
| Locking behaviour | alag | asli |
| False greens | possible | nahi |

H2 aise tests pass karwa deti hai jo Postgres pe FAIL hote hain — aur asli bugs chhupa deti hai. ==H2 ka green suite tumhare production SQL ke baare mein kuch prove nahi karta.==

### DB se aage

~KafkaContainer~ se @KafkaListener flows, Redis container se cache integration, LocalStack se S3/SQS. Interview line: "hum wahi Postgres image deploy karte hain jiske against test karte hain — H2 ka green ab koi matlab nahi rakhta."

> TIP: Lifecycle ka cost: @Container static = class mein ek start; singleton containers classes ke beech share; reuse mode local runs ke beech containers zinda rakhta hai.`,
        diagram: `your @Test class
     |
     | starts
     v
+------------------------------+
| docker run postgres:16       |
| (throwaway container)        |
+------------------------------+
     |
     | @ServiceConnection
     v
DataSource auto-wired (no props)
     |
     v
tests hit REAL Postgres,
then container is thrown away`,
        memoryHook: `Real DB in Docker, @ServiceConnection wires it. H2 lies about dialects.`,
        hint: `Which annotation connects a container to Spring properties automatically?`,
        tags: `testing, testcontainers, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How do you test transactional behavior, async code, and time-dependent logic?`,
        answer: `- **Transactions**: a @Transactional test ROLLS BACK by default — test real commits with ~TransactionTemplate~ (or @Commit)
- **Async**: never ~Thread.sleep~ — use **Awaitility**: ~await().atMost(5, SECONDS).untilAsserted(...)~
- **Time**: inject a ~java.time.Clock~ bean — ==Clock.systemDefaultZone() in prod, Clock.fixed(...) in tests== — and never call Instant.now() directly`,
        answerHi: `- **Transactions**: @Transactional test by default ROLLBACK hota hai — real commit test karne ke liye ~TransactionTemplate~ (ya @Commit)
- **Async**: ~Thread.sleep~ kabhi nahi — **Awaitility** use karo: ~await().atMost(5, SECONDS).untilAsserted(...)~
- **Time**: ~java.time.Clock~ bean inject karo — ==prod mein Clock.systemDefaultZone(), tests mein Clock.fixed(...)== — aur Instant.now() direct kabhi call mat karo`,
        explanation: `### Three hard things, three senior answers

| Problem | Broken way | Senior way |
|---|---|---|
| commit behaviour | @Transactional test (auto-rollback) | ~TransactionTemplate~ / @Commit |
| async results | ~Thread.sleep(1000)~ | Awaitility ~untilAsserted~ |
| "now" | ~Instant.now()~ everywhere | injected ~Clock~ bean |

The pattern repeats: move the hard part behind a bean, and the test gets the controls.

### 1. Transactions

- A @Transactional TEST method rolls back at the end — clean, but you never see a real commit.
- To test REQUIRES_NEW or isolation: run the work inside ~TransactionTemplate~, or annotate with @Commit.
- For concurrency: fire two services on executor threads and assert the winner.

### 2. Async code

Sleeps are slow AND flaky — the answer might arrive at 1.1 seconds. Awaitility polls until the assertion passes (or times out):

~~~
await().atMost(Duration.ofSeconds(5))
       .untilAsserted(() ->
         assertThat(repo.findByEmail("x@y.z")).isPresent());
~~~

Also: inject a test Executor so async work runs synchronously inside tests.

### 3. Time-dependent logic

"How do you unit-test a discount that expires tomorrow?" ==Freeze time.== Inject a ~Clock~ bean: production gets ~Clock.systemDefaultZone()~, the test passes ~Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), UTC)~. Deterministic, instant, zero flake.

> INTERVIEW: All three answers share one idea: make the hard part (the commit, the thread, the clock) INJECTABLE — then the test controls it.`,
        explanationHi: `### Teen mushkil cheezein, teen senior jawab

| Problem | Toota hua tarika | Senior tarika |
|---|---|---|
| commit behaviour | @Transactional test (auto-rollback) | ~TransactionTemplate~ / @Commit |
| async results | ~Thread.sleep(1000)~ | Awaitility ~untilAsserted~ |
| "now" | har jagah ~Instant.now()~ | injected ~Clock~ bean |

Pattern wahi repeat hota hai: mushkil hisse ko bean ke peeche le jao, test ko remote control mil jaata hai.

### 1. Transactions

- @Transactional TEST method end pe rollback hota hai — saaf-suthra, par real commit kabhi nahi dikhta.
- REQUIRES_NEW ya isolation test karne ke liye: kaam ~TransactionTemplate~ ke andar chalao, ya @Commit lagao.
- Concurrency ke liye: do services executor threads pe chalao, winner assert karo.

### 2. Async code

Sleeps slow AUR flaky hain — jawab 1.1 second pe bhi aa sakta hai. Awaitility tab tak poll karta hai jab tak assertion pass na ho (ya timeout ho jaye):

~~~
await().atMost(Duration.ofSeconds(5))
       .untilAsserted(() ->
         assertThat(repo.findByEmail("x@y.z")).isPresent());
~~~

Aur bhi: test Executor inject karo taaki async kaam tests mein synchronous chale.

### 3. Time-dependent logic

"Kal expire hone wala discount unit-test kaise karoge?" ==Time freeze karo.== ~Clock~ bean inject karo: production ko ~Clock.systemDefaultZone()~, test ko ~Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), UTC)~. Deterministic, instant, zero flake.

> INTERVIEW: Teeno jawabon mein ek hi idea hai: mushkil hisse (commit, thread, clock) ko INJECTABLE banao — phir test usse control karta hai.`,
        diagram: `           Clock bean
              |
     +--------+--------+
     |                  |
  prod:              test:
Clock.system-      Clock.fixed(
DefaultZone()        "2026-01-01T00:00Z")
     |                  |
  real "now"       frozen "now"
                   -> deterministic tests

async: Thread.sleep = lottery
       Awaitility   = polls till green

tx: @Transactional test = auto-rollback
    TransactionTemplate = real commits`,
        memoryHook: `Clock bean for time, Awaitility for async, TransactionTemplate for real commits.`,
        hint: `What bean do you inject so tests can freeze "now"?`,
        tags: `testing, advanced`,
        difficulty: `HARD`,
        codeExample:
          '@Bean Clock clock() { return Clock.systemDefaultZone(); }\n// test\nbean = new ExpiryService(Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), UTC));\n\n// async\nawait().atMost(Duration.ofSeconds(5)).untilAsserted(() ->\n    assertThat(repo.findByEmail("x@y.z")).isPresent());',
      },
      {
        question: `What makes a test suite healthy? (AAA, naming, isolation, speed, flakiness)`,
        answer: `- **AAA**: Arrange → Act → Assert, ONE behaviour per test
- Descriptive names: ~shouldRejectOrder_whenAmountNegative~
- Every test builds its OWN data — no shared state, no ordering
- Deterministic: no sleeps, no real network, no real clock
- Fast feedback: unit suite under a minute
- Assert on observable outcomes, not internals

==Flaky test = quarantine and fix immediately. Coverage is a smoke detector, not a KPI.==`,
        answerHi: `- **AAA**: Arrange → Act → Assert, ek test = ek behaviour
- Naam batao kya karta hai: ~shouldRejectOrder_whenAmountNegative~
- Har test apna data KHUD banata hai — no shared state, no ordering
- Deterministic: no sleeps, no real network, no real clock
- Fast feedback: unit suite ek minute se kam
- Observable outcomes pe assert karo, internals pe nahi

==Flaky test = turant quarantine aur fix. Coverage smoke detector hai, KPI nahi.==`,
        explanation: `### Think of it like a smoke detector

- Coverage % is a smoke detector: it beeps "something MIGHT be burning here". It does not tell you the food tastes good.
- **Mutation testing (PIT)** actually tests your tests: it breaks your code in small ways and checks that some test turns red. If nothing fails — your test was decorative.

### The rules of a healthy suite

1. **AAA structure**: Arrange (build data) → Act (call ONE method) → Assert (check the outcome).
2. One behaviour per test, with a name that reads like a sentence.
3. Isolation: each test builds its own data (builders/fixtures). No shared mutable state, no run-order dependence.
4. Deterministic: no sleeps, no real network, no real clock, seeded randomness.
5. Assert on OBSERVABLE outcomes — verify ~repo.save(...)~ only when the side effect IS the contract.
6. CI runs everything on every PR; the unit suite finishes in under a minute.

### An AAA test, visually

~~~
Arrange: Order order = new Order(-5);
Act:     service.place(order);   // throws BadRequest
Assert:  verify(repo, never()).save(any());
~~~

### The flaky policy

A test that randomly goes red-green is worse than no test — it trains the team to ignore failures. Quarantine it, then fix or delete it TODAY.

> INTERVIEW: "80% coverage with assert-not-null tests" — ==coverage finds UNTESTED code; it cannot find BAD tests.== Only mutation testing (PIT) checks if assertions actually bite.`,
        explanationHi: `### Smoke detector ki tarah socho

- Coverage % ek smoke detector hai: "yahan kuch jal SAKTA hai" beeps karta hai. Khana tasty hai ya nahi, yeh nahi batata.
- **Mutation testing (PIT)** asal mein tumhare tests ko test karta hai: chhote-chhote tarike se code todta hai aur dekhta hai ki koi test red hota hai ya nahi. Kuch fail nahi hua — tumhara test decorative tha.

### Healthy suite ke rules

1. **AAA structure**: Arrange (data banao) → Act (EK method call karo) → Assert (result check karo).
2. Ek test = ek behaviour, aur naam sentence jaisa padhe.
3. Isolation: har test apna data khud banata hai (builders/fixtures). Koi shared mutable state nahi, koi run-order dependence nahi.
4. Deterministic: koi sleeps nahi, koi real network nahi, koi real clock nahi, randomness seeded.
5. OBSERVABLE outcomes pe assert karo — ~repo.save(...)~ verify tabhi karo jab side effect hi contract ho.
6. CI har PR pe sab chalaye; unit suite ek minute se kam mein khatam ho.

### AAA test, visually

~~~
Arrange: Order order = new Order(-5);
Act:     service.place(order);   // BadRequest throw
Assert:  verify(repo, never()).save(any());
~~~

### Flaky policy

Randomly red-green hota test, usse koi test na hona behtar hai — team failures ignore karna seekh jaati hai. Quarantine karo, phir AAJ hi fix ya delete karo.

> INTERVIEW: "80% coverage with assert-not-null tests" — ==coverage UNTESTED code dhoondhti hai; BAD tests nahi.== Assertions sach mein kaam karti hain ya nahi, sirf mutation testing (PIT) batata hai.`,
        diagram: `+--------------------------------------+
| Arrange: build order(amount = -5)    |
+--------------------------------------+
                |
                v
+--------------------------------------+
| Act: service.place(order)            |
+--------------------------------------+
                |
                v
+--------------------------------------+
| Assert: BadRequestException thrown,  |
|         repo.save never called       |
+--------------------------------------+

AAA + own data + deterministic = healthy`,
        memoryHook: `AAA, one behavior, own data, zero flake. Coverage is a smoke detector, not a KPI.`,
        hint: `Why is a suite with Thread.sleep considered broken?`,
        tags: `testing, best-practices`,
        difficulty: `MEDIUM`,
      },
    ],
  },
]
