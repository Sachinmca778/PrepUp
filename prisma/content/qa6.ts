import type { SeedTopic } from './types'

export const qa6: SeedTopic[] = [
  {
    name: '35. QA: TestNG & Framework Design',
    description: 'TestNG annotations, DataProvider, parallel execution, listeners, retry for flaky tests, Maven — plus the classic "explain your framework structure" answer.',
    color: 'rose',
    icon: 'wrench',
    order: 35,
    questions: [
      {
        question: `TestNG vs JUnit — why do Selenium frameworks usually pick TestNG?`,
        answer: `Both are test runners; TestNG ships framework-grade features out of the box:

| Need | TestNG | JUnit 5 |
|---|---|---|
| Grouping tests | ~@Test(groups={"smoke"})~ | ~@Tag~ (weaker) |
| Depends-on | ~dependsOnMethods~ ✅ | ❌ (by design) |
| Data-driven | ~@DataProvider~ built-in | needs ~@ParameterizedTest~ |
| Parallel | ~parallel="tests"~ in XML | needs config |
| Ordering control | ~priority~ + ~preserve-order~ | ~@Order~ |

==TestNG's grouping + parallel + DataProvider trio is why Java UI automation is synonymous with it.== JUnit 5 is beautifully modern for unit tests — devs' choice; QA frameworks pick TestNG.`,
        answerHi: `Dono test runners hain; TestNG framework-grade features saath deta hai:

| Zaroorat | TestNG | JUnit 5 |
|---|---|---|
| Tests grouping | ~@Test(groups={"smoke"})~ | ~@Tag~ (kamzor) |
| Depends-on | ~dependsOnMethods~ ✅ | ❌ (jaan-boojh ke) |
| Data-driven | ~@DataProvider~ built-in | ~@ParameterizedTest~ chahiye |
| Parallel | XML mein ~parallel="tests"~ | config chahiye |
| Ordering | ~priority~ + ~preserve-order~ | ~@Order~ |

==TestNG ka grouping + parallel + DataProvider trio — isi liye Java UI automation ka naam hi TestNG ban gaya.== JUnit 5 unit tests ke liye shaandaar — devs ka pasand; QA frameworks TestNG uthaati hain.`,
        explanation: `### Where each actually lives in 2024+ teams

- **Debs unit-test with JUnit 5** (Spring Boot default) — modern assertions, extension model
- **QA automation suites overwhelmingly TestNG** — because grouping, ordering, parallel and data-driven are CONFIG, not code
- API microservice tests: both appear; REST Assured works with either

### The features that matter for Selenium suites, concretely

**1. Groups** — one suite, many purposes:

~~~
@Test(groups = {"smoke"})
public void loginWorks() { ... }

@Test(groups = {"regression"})
public void fullCheckout() { ... }

// run only smoke from testng.xml:
<groups><run><include name="smoke"/></run></groups>
~~~

==This is the "which tests run in CI vs nightly" mechanism — Jenkins job just picks the group.==

**2. Parallel by config** — no code change:

~~~
<!-- testng.xml -->
<suite name="Suite" parallel="tests" thread-count="3">
~~~

Three browsers/machines at once (with a ThreadLocal driver).

**3. DataProvider** — one test method × N datasets (the BVA engine).

### What JUnit fans correctly point at (be balanced in interviews)

- JUnit 5's ~@ParameterizedTest~ + ~@MethodSource~ is genuinely good now
- ~dependsOnMethods~ is a TEST SMELL when overused — hidden sequential coupling, parallel impossible; use sparingly (login-fail → skip everything else is the legit case)
- TestNG XML config can get crufty; JUnit is leaner for pure unit scope

> INTERVIEW: "Can a project have both?" — yes (different modules/scopes), and
> it's common: devs' unit tests on JUnit, QA's E2E on TestNG, one Maven build
> runs both at different phases. Shows you see the whole build, not just your layer.`,
        explanationHi: `### 2024+ teams mein dono kahan rehte hain

- **Dev unit-tests JUnit 5 se** (Spring Boot default) — modern assertions, extension model
- **QA automation suites khaas kar TestNG** — kyunki grouping, ordering, parallel aur data-driven CONFIG hai, code nahi
- API microservice tests: dono dikhte hain; REST Assured dono ke saath chalta hai

### Selenium suites ke liye jo features matter karte hain, concrete roop mein

**1. Groups** — ek suite, kai maqsad:

~~~
@Test(groups = {"smoke"})
public void loginWorks() { ... }

@Test(groups = {"regression"})
public void fullCheckout() { ... }

// testng.xml se sirf smoke chalao:
<groups><run><include name="smoke"/></run></groups>
~~~

==Yehi "CI mein kaunse tests vs nightly mein" wala mechanism hai — Jenkins job bas group chunti hai.==

**2. Config se parallel** — code change zero:

~~~
<!-- testng.xml -->
<suite name="Suite" parallel="tests" thread-count="3">
~~~

Teen browsers/machines ek saath (ThreadLocal driver ke saath).

**3. DataProvider** — ek test method × N datasets (BVA engine).

### JUnit fans jo sahi kehte hain (interview mein santulit raho)

- JUnit 5 ka ~@ParameterizedTest~ + ~@MethodSource~ ab sach mein achha hai
- ~dependsOnMethods~ zyada use par TEST SMELL hai — chhupa sequential coupling, parallel namumkin; kam use karo (login-fail → baaki skip = legit case)
- TestNG XML config ghisa-pita ho sakta hai; pure unit scope ke liye JUnit patla hai

> INTERVIEW: "Project mein dono ho sakte hain?" — haan (alag modules/scopes), aur
> common hai: dev ke unit tests JUnit pe, QA ke E2E TestNG pe, ek Maven build
> dono alag phases pe chalata hai. Isse lagta hai aap poora build dekhte ho, sirf apni layer nahi.`,
        diagram: `WHY TESTNG FOR SELENIUM
──────────────────────────
groups ──────► smoke | regression | ci
parallel ────► thread-count in XML
DataProvider ► 1 method × N datasets
priority ────► order without pain

dev unit tests → JUnit 5 ✓
QA E2E ──────────► TestNG ✓
both in one build = normal`,
        memoryHook: `TestNG = grouping + parallel + data-driven as config. JUnit = the dev unit-test darling. Both live in one build.`,
        hint: `Grouping, parallelism, and data-driven out of the box.`,
        tags: `testng, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `List the TestNG annotations in EXECUTION order. What runs once vs per-test?`,
        answer: `The full ladder, in order:

~~~
@BeforeSuite → @BeforeTest → @BeforeClass
  → @BeforeMethod → @Test → @AfterMethod
  → @AfterClass → @AfterTest → @AfterSuite
~~~

- **Once per suite/test/class**: BeforeSuite/BeforeTest/BeforeClass
- **Around EVERY @Test**: BeforeMethod/AfterMethod

==Selenium mapping: driver creation in @BeforeMethod (fresh browser per test), quit in @AfterMethod; report init in @BeforeSuite, flush in @AfterSuite.==`,
        answerHi: `Poori seedhi, order mein:

~~~
@BeforeSuite → @BeforeTest → @BeforeClass
  → @BeforeMethod → @Test → @AfterMethod
  → @AfterClass → @AfterTest → @AfterSuite
~~~

- **Suite/test/class pe ek baar**: BeforeSuite/BeforeTest/BeforeClass
- **HAR @Test ke aage-peeche**: BeforeMethod/AfterMethod

==Selenium mapping: @BeforeMethod mein driver banao (har test ko naya browser), @AfterMethod mein quit; @BeforeSuite mein report init, @AfterSuite mein flush.==`,
        explanation: `### The nesting picture (how to remember forever)

~~~
Suite ─────────────────────────────────────
 Test (tag in XML) ────────────────────────
  Class ───────────────────────────────────
   Method1: BeforeMethod → @Test → AfterMethod
   Method2: BeforeMethod → @Test → AfterMethod
  AfterClass
 AfterTest
AfterSuite
~~~

It's Russian dolls: suite wraps tests, tests wrap classes, classes wrap methods. Each @Before opens its doll, each @After closes it.

### The real-world placement table (framework answer)

| Annotation | Selenium/framework job |
|---|---|
| @BeforeSuite | start Extent report, load config |
| @BeforeTest | (XML-test scoped) set browser from parameter |
| @BeforeClass | page objects init |
| @BeforeMethod | **driver create + login to app** |
| @AfterMethod | **screenshot on fail + driver.quit()** |
| @AfterClass | — |
| @AfterTest | — |
| @AfterSuite | flush report, cleanup downloads folder |

### The traps that get asked

1. **@BeforeMethod runs for EVERY test** — putting driver creation in @BeforeClass makes tests share one browser (test pollution; one failure poisons the rest)
2. **@BeforeTest ≠ @BeforeClass** — ~Test~ is the ~<test>~ block in testng.xml, can span multiple classes
3. **Inheritance order** — parent @Before runs before child's; same annotation in superclass AND class = both run (parent first)
4. ==Exceptions in @BeforeMethod: the @Test is SKIPPED (marked skip), not failed — a config failure looks different in reports, know why your tests "skipped"==

### The interview bonus: @Parameters

~~~
// testng.xml: <parameter name="browser" value="chrome"/>
@BeforeMethod
@Parameters("browser")
public void setUp(String browser) {
  driver = DriverFactory.create(browser);  // cross-browser from XML
}
~~~

> INTERVIEW: "Where do you create the driver and why there?" — @BeforeMethod:
> full isolation per test, parallel-safe with ThreadLocal, one broken logout
> can't cascade. The few seconds per browser is the price of deterministic
> suites — worth it.`,
        explanationHi: `### Nesting picture (hamesha yaad rakhne ka tarika)

~~~
Suite ─────────────────────────────────────
 Test (XML ka tag) ────────────────────────
  Class ───────────────────────────────────
   Method1: BeforeMethod → @Test → AfterMethod
   Method2: BeforeMethod → @Test → AfterMethod
  AfterClass
 AfterTest
AfterSuite
~~~

Yeh Russian dolls hain: suite tests ko wrap karta hai, tests classes ko, classes methods ko. Har @Before apni doll kholta hai, har @After band karta hai.

### Real-world placement table (framework jawab)

| Annotation | Selenium/framework ka kaam |
|---|---|
| @BeforeSuite | Extent report start, config load |
| @BeforeTest | (XML-test scoped) parameter se browser set |
| @BeforeClass | page objects init |
| @BeforeMethod | **driver banaо + app login** |
| @AfterMethod | **fail pe screenshot + driver.quit()** |
| @AfterClass | — |
| @AfterTest | — |
| @AfterSuite | report flush, downloads folder saaf |

### Wo traps jo pooche jaate hain

1. **@BeforeMethod HAR test ke liye chalta hai** — @BeforeClass mein driver banana = saare tests ek browser share karte hain (test pollution; ek failure baaki sab ko zeher deti hai)
2. **@BeforeTest ≠ @BeforeClass** — ~Test~ testng.xml ka ~<test>~ block hai, kai classes span kar sakta hai
3. **Inheritance order** — parent ka @Before pehle; superclass AUR class dono mein same annotation = dono chalte hain (parent pehle)
4. ==@BeforeMethod mein exception: @Test FAIL nahi SKIP hota hai — config failure report mein alag dikhti hai, samjho tests "skip" kyun hue==

### Interview bonus: @Parameters

~~~
// testng.xml: <parameter name="browser" value="chrome"/>
@BeforeMethod
@Parameters("browser")
public void setUp(String browser) {
  driver = DriverFactory.create(browser);  // XML se cross-browser
}
~~~

> INTERVIEW: "Driver kahan banate ho aur kyun wahin?" — @BeforeMethod:
> har test poora isolated, ThreadLocal ke saath parallel-safe, ek toota logout
> cascade nahi kar sakta. Browser ke kuch second = deterministic suite ka daan
> — iske layak hai.`,
        diagram: `ANNOTATION NESTING (Russian dolls)

Suite ▏BeforeSuite
 Test ▏BeforeTest
  Class ▏BeforeClass
   ▏BeforeMethod → @Test → AfterMethod  ← per test!
   ▏BeforeMethod → @Test → AfterMethod
  ▏AfterClass
 ▏AfterTest
▏AfterSuite

driver: create @BeforeMethod / quit @AfterMethod
config exception ⇒ tests SKIP (not fail)`,
        memoryHook: `Suite→Test→Class→Method, Before opens, After closes. Driver lives inside BeforeMethod/AfterMethod.`,
        hint: `Russian dolls — each level's Before/After wraps everything inside it.`,
        tags: `testng, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `How do @DataProvider, priority, and dependsOnMethods work? Show all three in one class.`,
        answer: `~~~
public class CheckoutTests {

  @Test(priority = 1)
  public void login() { ... }                    // runs first

  @Test(priority = 2, dependsOnMethods = "login")
  public void addAddress() { ... }               // skipped if login fails

  @Test(dataProvider = "paymentData", priority = 3)
  public void pay(String card, String result) {  // ×N rows!
    Assert.assertEquals(checkout.pay(card), result);
  }

  @DataProvider(name = "paymentData")
  Object[][] payData() {
    return new Object[][] {
      { "4111111111111111", "SUCCESS" },   // valid visa
      { "123",              "CARD_INVALID" }, // too short
      { "9999999999999995", "DECLINED" }   // declined test card
    };
  }
}
~~~

- **priority** — smaller runs first (default 0)
- **dependsOnMethods** — dependency fails/skips → yours SKIPS (not fails)
- **DataProvider** — method runs once PER row; each row = separate report entry`,
        answerHi: `~~~
public class CheckoutTests {

  @Test(priority = 1)
  public void login() { ... }                    // pehle chalega

  @Test(priority = 2, dependsOnMethods = "login")
  public void addAddress() { ... }               // login fail = skip

  @Test(dataProvider = "paymentData", priority = 3)
  public void pay(String card, String result) {  // N rows = N baar!
    Assert.assertEquals(checkout.pay(card), result);
  }

  @DataProvider(name = "paymentData")
  Object[][] payData() {
    return new Object[][] {
      { "4111111111111111", "SUCCESS" },   // valid visa
      { "123",              "CARD_INVALID" }, // chhota
      { "9999999999999995", "DECLINED" }   // declined test card
    };
  }
}
~~~

- **priority** — chhota pehle (default 0)
- **dependsOnMethods** — dependency fail/skip → aapka SKIP (fail nahi)
- **DataProvider** — method HAR row ke liye ek baar; har row = report mein alag entry`,
        explanation: `### DataProvider — the BVA engine of your framework

~~~
@DataProvider(name = "paymentData")
Object[][] payData() {
  return new Object[][] {
    { "4111111111111111", "SUCCESS" },      // happy
    { "123",              "CARD_INVALID" }, // boundary-ish: too short
    { "4111111111111112", "DECLINED" },     // declined test card
    { "",                 "REQUIRED" }      // empty
  };
}
~~~

- ==Each row becomes its OWN test in the report~ — "pay[2](999..., DECLINED)" — one bad row doesn't hide behind the others
- Data can come from Excel/CSV/JSON: the DataProvider reads the file and returns ~Object[][]~ — your test code doesn't change
- ~parallel=true~ attribute can even run rows in parallel

### priority — ordering without alphabetical roulette

- Default: methods run in an UNSPECIFIED order (often alphabetical-ish) — ==tests that depend on order without priority are random failures waiting to happen==
- Any priority number works, gaps allowed: 1, 5, 10 (room to insert later)

### dependsOnMethods — powerful, handle with care

~~~
@Test(dependsOnMethods = {"login", "createCart"})
public void checkout() { ... }
~~~

- Dependency FAILED or SKIPPED → this is SKIPPED (yellow in reports, not red) — correct semantics: you couldn't test it, not that it's broken
- **The dark side**: chains of depends = sequential coupling → parallel breaks, one flaky login skips 40 tests (reports scream, nothing diagnosed)
- ==Rule of thumb: dependency only for true PRECONDITIONS (login/session), never for business-order cosmetics. Independent tests > ordered tests.==

### The senior combo to quote

"We keep dependencies to login flows only; everything else is independent with its own data via DataProvider — so a flaky address form doesn't skip payment tests. Priority only exists for readability; correctness never depends on it."

> INTERVIEW: "dependsOnMethods vs @BeforeMethod login?" — if EVERY test needs
> login → that's a setup, put it in @BeforeMethod (report stays green per test).
> If only SOME tests need a flow's state → dependsOnMethods. Setup ≠ dependency.`,
        explanationHi: `### DataProvider — framework ka BVA engine

~~~
@DataProvider(name = "paymentData")
Object[][] payData() {
  return new Object[][] {
    { "4111111111111111", "SUCCESS" },      // happy
    { "123",              "CARD_INVALID" }, // boundary-ish: chhota
    { "4111111111111112", "DECLINED" },     // declined test card
    { "",                 "REQUIRED" }      // khali
  };
}
~~~

- ==Har row report mein APNI test banti hai~ — "pay[2](999..., DECLINED)" — ek kharab row doosron ke peeche nahi chhupti
- Data Excel/CSV/JSON se bhi aa sakta hai: DataProvider file padh ke ~Object[][]~ return karta hai — test code nahi badalta
- ~parallel=true~ attribute rows ko parallel bhi chala sakta hai

### priority — alphabetical roulette ke bina ordering

- Default: methods UNSPECIFIED order mein chalte hain (aksar alphabetical-ish) — ==bina priority ke order-dependent tests aise hi random failures hain jo ghadi lagate hain==
- Koi bhi number chalega, gaps allowed: 1, 5, 10 (baad mein ghusane ki jagah)

### dependsOnMethods — powerful, sambhal ke

~~~
@Test(dependsOnMethods = {"login", "createCart"})
public void checkout() { ... }
~~~

- Dependency FAIL ya SKIP → yeh SKIP (report mein peela, laal nahi) — sahi semantics: aap test nahi kar paye, yeh toota nahi
- **Andhere wala hissa**: depends ki chains = sequential coupling → parallel toot jaata hai, ek flaky login 40 tests skip kar deti hai (report chillata hai, kuch diagnose nahi)
- ==Rule of thumb: dependency sirf TRUE PRECONDITIONS (login/session) ke liye, business-order cosmetics ke liye kabhi nahi. Independent tests > ordered tests.==

### Senior combo jo quote karo

"Dependencies sirf login flows pe rakhte hain; baaki sab independent, DataProvider se apna data — taaki flaky address form payment tests skip na kare. Priority sirf readability ke liye hai; correctness kabhi uspe nahi tiki."

> INTERVIEW: "dependsOnMethods vs @BeforeMethod login?" — agar HAR test ko
> login chahiye → woh setup hai, @BeforeMethod mein dalo (report har test ke
> liye green rehta hai). Agar KUCH tests ko flow ki state chahiye →
> dependsOnMethods. Setup ≠ dependency.`,
        diagram: `THREE CONTROLS

priority: 1 → 2 → 3        (ordering for humans)
dependsOnMethods:          (skip if precondition broke)
   login ✗ ──► addAddress ⏭ SKIP (not fail!)
dataProvider:              (1 method × N rows)
   pay ✗──row1 ✓
       ├──row2 ✓
       └──row3 ✗  ← visible per-row in report

setup (@BeforeMethod) ≠ dependency (@depends)`,
        memoryHook: `Priority orders, depends skips-not-fails, DataProvider multiplies. Setup for everyone, dependency for the few.`,
        hint: `Ordering, skipping on broken preconditions, and one-method-many-datasets.`,
        tags: `testng, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How does TestNG parallel execution work? How do you make a Selenium framework thread-safe?`,
        answer: `Parallel comes from config:

~~~
<!-- testng.xml -->
<suite name="Suite" parallel="tests" thread-count="3">
  <test name="Chrome"><classes>...</classes></test>
  <test name="Firefox"><classes>...</classes></test>
  <test name="Edge"><classes>...</classes></test>
</suite>
~~~

Thread-safety in the framework = **every thread owns its driver**:

~~~
private static final ThreadLocal<WebDriver> DRIVER
    = new ThreadLocal<>();

public static WebDriver getDriver() { return DRIVER.get(); }

@BeforeMethod
public void setUp() { DRIVER.set(DriverFactory.create(browser)); }

@AfterMethod
public void tearDown() {
  DRIVER.get().quit();
  DRIVER.remove();          // prevent leakage
}
~~~

==Static WebDriver + parallel = tests sharing one browser = chaos. ThreadLocal is the fix.==`,
        answerHi: `Parallel config se aata hai:

~~~
<!-- testng.xml -->
<suite name="Suite" parallel="tests" thread-count="3">
  <test name="Chrome"><classes>...</classes></test>
  <test name="Firefox"><classes>...</classes></test>
  <test name="Edge"><classes>...</classes></test>
</suite>
~~~

Framework mein thread-safety = **har thread apna driver**:

~~~
private static final ThreadLocal<WebDriver> DRIVER
    = new ThreadLocal<>();

public static WebDriver getDriver() { return DRIVER.get(); }

@BeforeMethod
public void setUp() { DRIVER.set(DriverFactory.create(browser)); }

@AfterMethod
public void tearDown() {
  DRIVER.get().quit();
  DRIVER.remove();          // leak rokо
}
~~~

==Static WebDriver + parallel = saare tests ek browser = hungama. ThreadLocal ilaaj hai.==`,
        explanation: `### The four levels of ~parallel~ (know what you picked)

| Value | What runs together |
|---|---|
| ~parallel="tests"~ | each ~<test>~ block = 1 thread |
| ~parallel="classes"~ | each class = 1 thread |
| ~parallel="methods"~ | each method = 1 thread (max speed, max risk) |
| ~parallel="none"~ | sequential (default) |

And ~thread-count="N"~ = the pool size. ==Start with parallel="tests" (browser split), graduate to methods only when tests are truly independent.==

### Why static-single-driver explodes

Two threads, one static driver: thread A navigates to checkout while thread B is mid-login on the SAME browser → both fail "randomly". The bug report says "flaky Selenium"; the cause is shared mutable state. ==ThreadLocal gives each thread its own copy — same static ACCESS pattern, zero sharing.==

### The checklist for a parallel-ready framework

1. **ThreadLocal driver** (above)
2. **No shared mutable test data** — DB rows with the SAME unique key collide; generate per-thread data (~qa_user_ + Thread.currentThread().getId()~)
3. **Screenshots/reports must be per-test** — a shared report instance also corrupts under threads (ExtentReports: use ~ExtentTest~ per thread, again ThreadLocal)
4. **Page objects are stateless-per-use** — construct them with the thread's driver in the test/base, never static
5. **Session isolation at the APP level** — parallel tests using one test USER will kick each other's sessions; use separate accounts
6. ~@DataProvider(parallel=true)~ — rows in parallel too (same caveats)

### The Grid connection (the 3-yr picture)

Local parallel hits one machine's RAM (3 Chrome instances ≈ 3× memory). When suite grows:

~~~
tests → hub → nodes (docker containers: chrome, firefox, edge)
~~~

==Same testng.xml, drivers become RemoteWebDriver(capabilities) pointed at the hub — the framework's DriverFactory is the ONLY file that changes.== That's why driver creation lives in one factory.

> INTERVIEW: "Your parallel run has 10% random failures sequential doesn't" —
> classic shared-state: check driver (static?), test data (same user?), report
> (shared writer?), screenshots (same filename overwriting each other?). Fix
> thread-isolation first; blame the network last.`,
        explanationHi: `### ~parallel~ ke chaar level (jaano kya chuna hai)

| Value | Kya saath chalta hai |
|---|---|
| ~parallel="tests"~ | har ~<test>~ block = 1 thread |
| ~parallel="classes"~ | har class = 1 thread |
| ~parallel="methods"~ | har method = 1 thread (max speed, max risk) |
| ~parallel="none"~ | sequential (default) |

Aur ~thread-count="N"~ = pool size. ==parallel="tests" se shuru karo (browser split), methods tab jab tests sach mein independent hon.==

### Static-single-driver kyun phat-ta hai

Do threads, ek static driver: thread A checkout pe navigate karta hai jab thread B usi browser mein mid-login hai → dono "randomly" fail. Bug report bolti hai "flaky Selenium"; wajah shared mutable state hai. ==ThreadLocal har thread ko apni copy deta hai — wahi static ACCESS pattern, sharing zero.==

### Parallel-ready framework ki checklist

1. **ThreadLocal driver** (upar wala)
2. **Shared mutable test data nahi** — same unique key wali DB rows takraati hain; per-thread data banao (~qa_user_ + Thread.currentThread().getId()~)
3. **Screenshots/reports per-test** — shared report instance threads mein corrupt hota hai (ExtentReports: ~ExtentTest~ per thread, phir ThreadLocal)
4. **Page objects per-use stateless** — thread ke driver ke saath construct karo, static kabhi nahi
5. **App level pe session isolation** — ek test USER wale parallel tests ek doosre ki session maar dete hain; alag accounts
6. ~@DataProvider(parallel=true)~ — rows bhi parallel (wahi caveats)

### Grid connection (3-saal wala manzar)

Local parallel ek machine ki RAM pe chalti hai (3 Chrome ≈ 3× memory). Suite badi hone par:

~~~
tests → hub → nodes (docker containers: chrome, firefox, edge)
~~~

==Wahi testng.xml, drivers RemoteWebDriver(capabilities) ban ke hub ki taraf — framework mein sirf DriverFactory badalta hai.== Isliye driver creation ek factory mein rehta hai.

> INTERVIEW: "Parallel run mein 10% random failures jo sequential mein nahi" —
> classic shared-state: driver (static?), test data (same user?), report
> (shared writer?), screenshots (wahi filename ek doosre ko overwrite?) — check
> karo. Thread-isolation pehle theek karo; network ko aakhri mein blame karo.`,
        diagram: `PARALLEL ANATOMY

testng.xml: parallel="tests" thread-count=3
   ├─ thread-1 → Chrome → ThreadLocal driver A
   ├─ thread-2 → Firefox → ThreadLocal driver B
   └─ thread-3 → Edge → ThreadLocal driver C

shared static driver = 💥 (browsers swap mid-test)
per-thread test data + reports + screenshots
scale up: hub → grid nodes`,
        memoryHook: `parallel in XML, ThreadLocal in code, unique data per thread. Shared static state is the flake factory.`,
        hint: `Config gives threads; ThreadLocal gives each thread its own driver.`,
        tags: `testng, parallel, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `What are TestNG Listeners? Implement ITestListener for automatic screenshots and logging on failure.`,
        answer: `**Listeners** = hooks into test lifecycle events — write once, apply to every test:

~~~
public class TestListener implements ITestListener {

  @Override
  public void onTestStart(ITestResult r) {
    ExtentManager.startTest(r.getMethod().getMethodName());
  }

  @Override
  public void onTestFailure(ITestResult r) {
    WebDriver d = DriverFactory.getDriver();
    File shot = ((TakesScreenshot) d)
        .getScreenshotAs(OutputType.FILE);
    // timestamped name + attach to report
    // log r.getThrowable() — the actual exception!
  }

  @Override
  public void onTestSkipped(ITestResult r) { ... }
}
// testng.xml: <listeners>
//   <listener class-name="core.TestListener"/>
// </listeners>
~~~

==The listener is where framework polish lives: failure screenshots, skip reasons, retry decisions, report steps — all WITHOUT touching test code.==`,
        answerHi: `**Listeners** = test lifecycle events ke hooks — ek baar likho, har test pe lagо:

~~~
public class TestListener implements ITestListener {

  @Override
  public void onTestStart(ITestResult r) {
    ExtentManager.startTest(r.getMethod().getMethodName());
  }

  @Override
  public void onTestFailure(ITestResult r) {
    WebDriver d = DriverFactory.getDriver();
    File shot = ((TakesScreenshot) d)
        .getScreenshotAs(OutputType.FILE);
    // timestamped naam + report mein attach
    // r.getThrowable() log karo — asli exception!
  }

  @Override
  public void onTestSkipped(ITestResult r) { ... }
}
// testng.xml: <listeners>
//   <listener class-name="core.TestListener"/>
// </listeners>
~~~

==Listener wahi jagah hai jahan framework polish rehti hai: failure screenshots, skip ki wajah, retry decisions, report steps — test code ko CHHOE bina.==`,
        explanation: `### The two listeners QA actually implements

**1. ITestListener** — per-test events: onTestStart / onTestSuccess / onTestFailure / onTestSkipped / onFinish

**2. IRetryAnalyzer** — decide if a failed test should retry (next question)

Plus ~IAnnotationTransformer~ to wire retry into ALL tests without editing them — the trio that powers a professional suite.

### The full production-grade listener (memorize the shape)

~~~
public class TestListener implements ITestListener {

  @Override
  public void onTestStart(ITestResult result) {
    String name = result.getMethod().getMethodName();
    ExtentTest test = ExtentReportsManager
        .createTest(name);
    TestContextHolder.setExtent(test);   // ThreadLocal again!
  }

  @Override
  public void onTestSuccess(ITestResult result) {
    TestContextHolder.getExtent()
        .pass("PASSED in " + (result.getEndMillis()
            - result.getStartMillis()) + "ms");
  }

  @Override
  public void onTestFailure(ITestResult result) {
    Throwable t = result.getThrowable();      // the WHY
    WebDriver d = DriverFactory.getDriver();

    try {
      String path = "screenshots/"
          + result.getMethod().getMethodName() + "_"
          + System.currentTimeMillis() + ".png";
      Files.copy(((TakesScreenshot) d)
          .getScreenshotAs(OutputType.FILE),
          new File(path));
      TestContextHolder.getExtent()
          .fail("FAILED: " + t.getMessage())
          .addScreenCaptureFromPath(path);
    } catch (Exception e) {
      TestContextHolder.getExtent()
          .fail("Screenshot also failed: " + e);
    }
  }

  @Override
  public void onTestSkipped(ITestResult result) {
    TestContextHolder.getExtent()
        .skip("SKIPPED: " + result.getThrowable());
  }
}
~~~

### The details that earn the title "framework"

- ==ThreadLocal again~: parallel runs fire listener callbacks from many threads — the Extent test instance must be per-thread or reports interleave
- ~result.getThrowable()~ gives the real exception — log it, don't just "Test failed"
- ==Screenshot code wrapped in try-catch~: if the driver already died, the listener must still write the failure reason — a listener that throws hides the original bug
- Timing available via ~result.getStartMillis()/getEndMillis()~ — free performance trend data per test

### Registering — two ways

~~~
<!-- testng.xml -->
<listeners>
  <listener class-name="com.core.TestListener"/>
</listeners>

// or on the class itself:
@Listeners(TestListener.class)
public class CheckoutTests { ... }
~~~

> INTERVIEW: "Difference between Listener and a try-catch in @AfterMethod?" —
> try-catch swallows the failure semantics (TestNG sees nothing); the listener
> keeps TestNG's verdict INTACT and reacts to it. Also one listener serves the
> whole suite — @AfterMethod code must be in a base class you own.`,
        explanationHi: `### Do listeners jo QA sach mein implement karta hai

**1. ITestListener** — per-test events: onTestStart / onTestSuccess / onTestFailure / onTestSkipped / onFinish

**2. IRetryAnalyzer** — fail hui test retry kare ya nahi (agli sawaal)

Aur ~IAnnotationTransformer~ retry ko SAB tests pe wire karta hai bina unhe edit kiye — professional suite powers yeh trio.

### Full production-grade listener (shape yaad karo)

~~~
public class TestListener implements ITestListener {

  @Override
  public void onTestStart(ITestResult result) {
    String name = result.getMethod().getMethodName();
    ExtentTest test = ExtentReportsManager
        .createTest(name);
    TestContextHolder.setExtent(test);   // phir ThreadLocal!
  }

  @Override
  public void onTestSuccess(ITestResult result) {
    TestContextHolder.getExtent()
        .pass("PASSED in " + (result.getEndMillis()
            - result.getStartMillis()) + "ms");
  }

  @Override
  public void onTestFailure(ITestResult result) {
    Throwable t = result.getThrowable();      // KYUN
    WebDriver d = DriverFactory.getDriver();

    try {
      String path = "screenshots/"
          + result.getMethod().getMethodName() + "_"
          + System.currentTimeMillis() + ".png";
      Files.copy(((TakesScreenshot) d)
          .getScreenshotAs(OutputType.FILE),
          new File(path));
      TestContextHolder.getExtent()
          .fail("FAILED: " + t.getMessage())
          .addScreenCaptureFromPath(path);
    } catch (Exception e) {
      TestContextHolder.getExtent()
          .fail("Screenshot bhi fail: " + e);
    }
  }

  @Override
  public void onTestSkipped(ITestResult result) {
    TestContextHolder.getExtent()
        .skip("SKIPPED: " + result.getThrowable());
  }
}
~~~

### Wo details jo "framework" ka title dilate hain

- ==Phir ThreadLocal~: parallel runs listener callbacks kai threads se chalate hain — Extent test instance per-thread hona chahiye warna reports mil-jul jaati hain
- ~result.getThrowable()~ asli exception deta hai — use log karo, sirf "Test failed" nahi
- ==Screenshot code try-catch mein~: driver pehle mar chuka ho to listener ko failure ki wajah likhni hi chahiye — jo listener throw kare woh asli bug chhupa deta hai
- ~result.getStartMillis()/getEndMillis()~ se timing free mein — per-test performance trend

### Register — do raste

~~~
<!-- testng.xml -->
<listeners>
  <listener class-name="com.core.TestListener"/>
</listeners>

// ya class pe hi:
@Listeners(TestListener.class)
public class CheckoutTests { ... }
~~~

> INTERVIEW: "Listener vs @AfterMethod mein try-catch?" — try-catch failure ki
> semantics nigal jaata hai (TestNG ko kuch nahi dikhta); listener TestNG ke
> verdict KO INTACT rakhta hai aur uspe react karta hai. Aur ek listener poori
> suite ke liye — @AfterMethod wala code base class mein hona chahiye jo aapke paas ho.`,
        diagram: `LISTENER = the invisible helper

@Test runs ──► onTestStart ────► report node opens
   │
   ├─ pass ──► onTestSuccess ──► green + timing
   ├─ fail ──► onTestFailure ──► screenshot + throwable
   └─ skip ──► onTestSkipped ──► reason logged

registered once in XML → every test covered
parallel-safe = ThreadLocal report nodes`,
        memoryHook: `One listener, every test: start opens the report node, failure grabs screenshot + throwable, skip logs the reason.`,
        hint: `Lifecycle hooks registered once — screenshots and reporting without touching tests.`,
        tags: `testng, listeners, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `How do you handle FLAKY tests? Implement the RetryAnalyzer.`,
        answer: `**Flaky** = same code, different verdicts across runs. Two-part battle:

**1. Fix the cause** (wait strategy, shared state, test data, race conditions)
**2. Quarantine genuine flakes** — RetryAnalyzer:

~~~
public class RetryAnalyzer implements IRetryAnalyzer {
  private int count = 0;
  private static final int MAX = 2;

  public boolean retry(ITestResult result) {
    return count++ < MAX;   // retry failed test up to 2×
  }
}

@Test(retryAnalyzer = RetryAnalyzer.class)
public void checkout() { ... }
~~~

==Retry is a BANDAGE, not a cure — track flake rates and fix root causes, or your suite becomes green noise.==`,
        answerHi: `**Flaky** = same code, alag runs mein alag verdict. Do hisson ki ladai:

**1. Wajah theek karo** (wait strategy, shared state, test data, race conditions)
**2. Asli flakes ko quarantine karo** — RetryAnalyzer:

~~~
public class RetryAnalyzer implements IRetryAnalyzer {
  private int count = 0;
  private static final int MAX = 2;

  public boolean retry(ITestResult result) {
    return count++ < MAX;   // fail test max 2× retry
  }
}

@Test(retryAnalyzer = RetryAnalyzer.class)
public void checkout() { ... }
~~~

==Retry BANDAGE hai, ilaaj nahi — flake rates track karo aur root cause theek karo, warna suite green shor ban jayegi.==`,
        explanation: `### The flake taxonomy (diagnose before retrying)

| Flake family | Signature | Fix |
|---|---|---|
| Timing | fails on slow envs, passes locally | explicit waits for STATE |
| Shared state | only in parallel | ThreadLocal, unique data per thread |
| Test data | first run passes, rerun fails (duplicate email) | generate unique data, cleanup |
| Animations/overlay | intermittent click misses | wait invisibility of overlay |
| Environment | staging-only, 5xx in logs | infra fix — NOT a test problem |

==Diagnosis discipline: rerun a failed test 10 times locally. 10/10 fail = real bug. 6/10 = flake. Find WHICH family before touching retry.==

### The production retry (with reporting awareness)

~~~
public class RetryAnalyzer implements IRetryAnalyzer {
  private int count = 0;
  private static final int MAX_RETRY = 2;

  @Override
  public boolean retry(ITestResult result) {
    if (count < MAX_RETRY) {
      count++;
      return true;
    }
    return false;
  }
}

// apply to ALL tests without editing them:
public class RetryTransformer implements IAnnotationTransformer {
  @Override
  public void transform(ITestAnnotation annotation,
      Class testClass, Constructor ctor, Method method) {
    annotation.setRetryAnalyzer(RetryAnalyzer.class);
  }
}
~~~

### The dark side (what seniors warn about)

- ==Retry can hide real intermittent BUGS== — a race condition in the app that fails 1-in-3 becomes invisible. Mitigation: REPORT retries — a "passed after retry" must show as flaky (yellow), not clean green
- Retries multiply CI time (2× worst case per flake)
- The honest KPI: **flake rate %** = retried tests / total. If it crosses ~5%, stop retrying and start an engineering fix

### The interview story to tell

"We had 12 flaky tests in a 400-test suite. First we classified: 7 were timing (no waits on async grids), 3 were shared test data, 2 were a real race in the app itself. ==The 7 got proper waits, the 3 got unique data, the 2 went to dev as bugs with repro logs.== RetryAnalyzer covers only genuinely env-random cases now — flake rate sits under 1%."

> INTERVIEW: "Is retrying a failed test good practice?" — the balanced answer:
> "As a temporary containment strategy with full reporting visibility, yes. As
> a permanent policy, no — it launders real defects. The metric I manage is
> flake rate, not green-ness."`,
        explanationHi: `### Flake taxonomy (retry karne se pehle diagnosis)

| Flake family | Pehchaan | Fix |
|---|---|---|
| Timing | slow envs pe fail, local pass | STATE ke explicit waits |
| Shared state | sirf parallel mein | ThreadLocal, per-thread unique data |
| Test data | pehli run pass, rerun fail (duplicate email) | unique data, cleanup |
| Animations/overlay | kabhi-kabhi click miss | overlay ke invisibility ka wait |
| Environment | sirf staging, logs mein 5xx | infra fix — test ka problem NAHI |

==Diagnosis discipline: fail hui test 10 baar locally chalao. 10/10 fail = asli bug. 6/10 = flake. Retry ko haath lagane se pehle family pakdo.==

### Production retry (reporting awareness ke saath)

~~~
public class RetryAnalyzer implements IRetryAnalyzer {
  private int count = 0;
  private static final int MAX_RETRY = 2;

  @Override
  public boolean retry(ITestResult result) {
    if (count < MAX_RETRY) {
      count++;
      return true;
    }
    return false;
  }
}

// SAB tests pe bina edit kiye lagane ka tarika:
public class RetryTransformer implements IAnnotationTransformer {
  @Override
  public void transform(ITestAnnotation annotation,
      Class testClass, Constructor ctor, Method method) {
    annotation.setRetryAnalyzer(RetryAnalyzer.class);
  }
}
~~~

### Andhere wala hissa (jo seniors warn karte hain)

- ==Retry asli intermittent BUGS chhupa sakta hai== — app ka race condition jo 1-in-3 fail karta hai, gayab ho jata hai. Bachav: retries REPORT karo — "passed after retry" flaky (peela) dikhe, saaf green nahi
- Retries CI time badhaate hain (har flake pe 2× worst case)
- Imaandar KPI: **flake rate %** = retried / total. ~5% cross ho jaye to retry band, engineering fix shuru

### Woh interview kahani jo sunani hai

"400-test suite mein 12 flaky tests thi. Pehle classify kiya: 7 timing (async grids pe wait nahi), 3 shared test data, 2 app ke asli race. ==7 ko proper waits, 3 ko unique data, 2 dev ke paas repro logs ke saath bug banе.== RetryAnalyzer ab sirf sach mein env-random cases ke liye — flake rate 1% se neeche."

> INTERVIEW: "Fail hui test retry karna achha practice hai?" — santulit jawab:
> "Temporary containment, poori reporting visibility ke saath — haan. Permanent
> policy — nahi, woh asli defects dhо deta hai. Metric jo manage karta hoon flake
> rate hai, green-ness nahi."`,
        diagram: `FLAKY TEST PROTOCOL

fail ──► rerun ×10 locally
          ├─ 10/10 fail → REAL BUG → file it
          └─ mixed ──► classify:
                timing ──► explicit waits
                state ───► ThreadLocal/unique data
                app race ► dev bug + logs
                env ─────► RetryAnalyzer (last resort)

KPI: flake rate < 5% — or STOP retrying,
     START engineering`,
        memoryHook: `Classify first, fix causes, retry last — and always report "passed after retry" as flaky.`,
        hint: `Diagnose the family, fix the cause, retry only env-random cases with visibility.`,
        tags: `testng, flaky, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `What's in your Extent/Allure report? What makes a test report actually USEFUL?`,
        answer: `A useful report answers 3 questions in 30 seconds:

1. **What broke?** — failed tests with screenshot + exception at the failing STEP
2. **Where exactly?** — the step log (~clicking Pay → waiting for confirmation → TIMEOUT at 10s~)
3. **Is it the app or the test?** — category: BUG vs FLAKY vs ENV DOWN vs DATA

The framework plumbing:

~~~
ExtentTest test = extent.createTest("checkout");
test.info("logged in as qa_user_1");
test.info("cart total = 1400");
test.fail("Pay button never enabled", 
          MediaEntityBuilder.createScreenCaptureFromPath(shot).build());
~~~

==Green dashboards are decoration; a report's job is triage speed when red.==`,
        answerHi: `Useful report 30 second mein 3 sawaalon ka jawab de:

1. **Kya toota?** — fail tests screenshot + exception ke saath, toote hue STEP pe
2. **Kahan exactly?** — step log (~Pay click → confirmation wait → 10s pe TIMEOUT~)
3. **App hai ya test?** — category: BUG vs FLAKY vs ENV DOWN vs DATA

Framework plumbing:

~~~
ExtentTest test = extent.createTest("checkout");
test.info("logged in as qa_user_1");
test.info("cart total = 1400");
test.fail("Pay button never enabled", 
          MediaEntityBuilder.createScreenCaptureFromPath(shot).build());
~~~

==Green dashboards decoration hain; report ka kaam hai tab triage ki speed jab laal ho.==`,
        explanation: `### The anatomy of a triage-grade report

**1. The step trail** (the biggest lever — log INTENT at each step):

~~~
public void pay() {
  log.info("paying with saved card");
  payButton.click();
  log.info("clicked Pay, waiting for confirmation");
  wait.until(confirmation);
  log.info("confirmation received, total=" + readTotal());
}
~~~

When the test dies, the last line tells you WHERE — ==no step logs = "some test failed somewhere" = 20 minutes of rerunning.==

**2. Failure evidence pack** — screenshot + URL + title + throwable, automatically via the listener. Bonus gold: browser console errors captured at failure.

**3. Environment header** — URL, build number, browser, data-set version. =="Fails on staging, passes on QA" investigations end instantly when the report shows which env ran.==

**4. Categories/tags** — smoke/regression, feature area, author. Flaky category for retry-passed tests.

**5. Trend history** — Allure's killer feature: pass-rate over time, flake growth charts. Management sees the suite getting healthier or rotting — with dates.

### Extent vs Allure (the honest comparison)

| | Extent | Allure |
|---|---|---|
| Style | rich HTML, simple API | modals, categories, graphs |
| History/trends | weaker out-of-box | excellent (with CI integration) |
| Setup weight | light | heavier (allure CLI + results dir) |
| Sweet spot | quick professional reports | long-lived suites needing analytics |

Both attach screenshots, both integrate with TestNG listeners. ==Pick one, add step logging + categories — the tool matters less than the step trail and evidence pack.==

### The metrics that matter (beyond pass/fail)

- Flake rate (retried / total)
- Avg test duration + slowest 10 (they rot CI time)
- Defect escape count: how many failures turned out to be real bugs this month — ==the ONLY metric that proves the suite pays rent==

> INTERVIEW: "Your suite is 95% green — is that good?" — trap: green is only
> meaningful with flake-rate + escape-analysis. A suite that never fails is a
> suite testing nothing (or retrying everything into green). Quote your real
> numbers: "we hold 97-98% stable green, ~1% flake, and ~2-3 genuine app bugs
> surfaced per release cycle."`,
        explanationHi: `### Triage-grade report ki anatomy

**1. Step trail** (sabse bada lever — har step pe INTENT log karo):

~~~
public void pay() {
  log.info("saved card se payment");
  payButton.click();
  log.info("Pay click, confirmation ka wait");
  wait.until(confirmation);
  log.info("confirmation aaya, total=" + readTotal());
}
~~~

Test marne par aakhri line batati hai KAHAN — ==step logs nahi = "koi test kahin fail hui" = 20 minute rerun.==

**2. Failure evidence pack** — screenshot + URL + title + throwable, listener se automatic. Bonus: failure ke waqt browser console errors.

**3. Environment header** — URL, build number, browser, data-set version. =="staging pe fail, QA pe pass" wali investigation turant khatam jab report dikhaye konsa env chala.==

**4. Categories/tags** — smoke/regression, feature area, author. Retry-passed tests ke liye flaky category.

**5. Trend history** — Allure ka killer feature: time ke saath pass-rate, flake growth charts. Management dekhta hai suite healthy ho rahi hai ya sad rahi hai — dates ke saath.

### Extent vs Allure (imaandar comparison)

| | Extent | Allure |
|---|---|---|
| Style | rich HTML, simple API | modals, categories, graphs |
| History/trends | out-of-box kamzor | shaandaar (CI integration ke saath) |
| Setup weight | halka | bhaari (allure CLI + results dir) |
| Sweet spot | jaldi professional reports | lambi suites jo analytics chahti hain |

Dono screenshots attach karte hain, dono TestNG listeners se integrate. ==Ek chuno, step logging + categories jodo — tool se zyada matter karta hai step trail aur evidence pack.==

### Metrics jo matter karte hain (pass/fail se aage)

- Flake rate (retried / total)
- Avg duration + slowest 10 (ye CI time sadaate hain)
- Defect escape count: is mahine kitni failures asli bug nikli — ==EK hi metric jo sabit karta hai suite kiraya deti hai==

> INTERVIEW: "Suite 95% green — achha hai?" — trap: green tab hi meaningful hai
> jab flake-rate + escape-analysis ho. Jo suite kabhi fail nahi hoti woh kuch
> test nahi kar rahi (ya sab retry karke green kar rahi hai). Apne asli numbers
> bolo: "97-98% stable green, ~1% flake, aur per release cycle 2-3 genuine app
> bugs surface karte hain."`,
        diagram: `TRIAGE IN 30 SECONDS
──────────────────────────────
FAILED: checkout_TC042
  step: clicked Pay → waiting… → TIMEOUT 10s
  shot: screenshot_042_1432.png
  url:  staging.app.com/checkout
  env:  staging · build 218 · chrome
  cat:  BUG (not flaky)

→ dev gets repro, QA gets respect
green dashboards ≠ value; triage speed = value`,
        memoryHook: `Step trail + evidence pack + env header + categories. A report exists for the day it's red.`,
        hint: `Failing step, screenshot, environment, category — built for fast triage when red.`,
        tags: `testng, reporting, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `"Explain your automation framework structure" — the classic. Give the 3-minute answer.`,
        answer: `The layered answer:

~~~
project/
├─ src/test/java/
│   ├─ core/        ← DriverFactory (ThreadLocal), Waits,
│   │                 Config reader, Screenshot util
│   ├─ pages/       ← POM: LoginPage, CheckoutPage…
│   ├─ tests/       ← TestNG: smoke/ + regression/
│   └─ listeners/   ← Screenshot, Retry, Report
├─ src/test/resources/
│   ├─ config.properties   (url, timeouts, browser)
│   └─ testdata/           (users.xlsx, payloads.json)
├─ testng.xml      ← smoke suite, regression suite
└─ pom.xml + Jenkinsfile
~~~

Sentence version: ==TestNG runner → POM pages → core utilities (ThreadLocal driver factory, wait helpers) → config-driven (env/browser from properties) → listeners for screenshots/retry/reports → runs in Jenkins nightly + per-commit smoke.==`,
        answerHi: `Layered jawab:

~~~
project/
├─ src/test/java/
│   ├─ core/        ← DriverFactory (ThreadLocal), Waits,
│   │                 Config reader, Screenshot util
│   ├─ pages/       ← POM: LoginPage, CheckoutPage…
│   ├─ tests/       ← TestNG: smoke/ + regression/
│   └─ listeners/   ← Screenshot, Retry, Report
├─ src/test/resources/
│   ├─ config.properties   (url, timeouts, browser)
│   └─ testdata/           (users.xlsx, payloads.json)
├─ testng.xml      ← smoke suite, regression suite
└─ pom.xml + Jenkinsfile
~~~

Sentence version: ==TestNG runner → POM pages → core utilities (ThreadLocal driver factory, wait helpers) → config-driven (env/browser properties se) → screenshots/retry/reports ke liye listeners → Jenkins nightly + per-commit smoke mein chalti hai.==`,
        explanation: `### Why this question is really asked

It's 5 questions in one: have you BUILT (not used) a framework? Do you separate concerns? Do you think about maintenance and parallelism? ==The mistake candidates make: reciting a folder tree without explaining WHY each layer exists.==

### The answer, layer by layer (with the WHY)

**1. Core layer** — the engine room:

- ~DriverFactory~: one place that creates drivers (local or RemoteWebDriver for Grid), ThreadLocal for parallel
- ~Waits~: wrapped explicit waits (~untilVisible(by)~) — no raw sleeps anywhere in pages
- ~ConfigReader~: env, browser, timeouts from properties — ==switching QA→staging touches ONE file, zero code==
- Screenshot + API client (REST Assured for data setup)

**2. Pages layer (POM)** — each page/component: locators + behaviors, returns next page. No assertions here.

**3. Tests layer** — TestNG classes by feature (smoke/ and regression/ packages), data via ~@DataProvider~ (Excel/JSON for regression values), assertions only here.

**4. Listeners** — screenshot on failure, retry analyzer (with flake reporting), Extent report nodes.

**5. Config + suites** — ~testng.xml~ variants (smoke for per-commit, full for nightly); Jenkins picks the suite.

### The flow of one test (narrate this — it's the money moment)

"Test starts → @BeforeMethod asks DriverFactory for a thread-local driver with the configured browser → LoginPage is constructed → ~loginAs()~ waits and acts → returns DashboardPage → the test asserts on dashboard state → failure anywhere: listener screenshots + logs → @AfterMethod quits. Nightly: same code, ~regression~ suite, Grid nodes, parallel=tests."

### The upgrades that impress (drop 1-2, not all)

- API+UI hybrid: test DATA arranged via REST Assured (fast), UI verifies the interesting part
- Dockerized Grid: browsers in containers, suite scales by config
- Test data builder pattern: unique data per run (~qa_+timestamp@...~)
- ==Flake budget: suite tracked by flake-rate KPI, not pass-rate vanity==

### Common follow-ups, pre-answered

- "Why not keyword-driven?" — readability of code + IDE support beats XML keyword tables for a Java team; keyword frameworks shine with non-coder testers
- "How long to add a new test?" — your metric: ~30 min for a page-flow test (new page object + test + data row)
- "Who maintains it?" — QA owns pages/core; when devs change UI, the POM is the contract — ideally updated in the same PR

> TIP: Practice this answer ALOUD in under 3 minutes with a real tree from YOUR
> project. Interviewers smell the difference between "I built this" and
> "I read about this" within the first 30 seconds.`,
        explanationHi: `### Yeh sawaal sach mein kyun poocha jaata hai

Yeh ek sawaal mein 5 hain: kya aapne framework BANAYA hai (use nahi kiya)? Concerns alag karte ho? Maintenance aur parallelism ke baare mein sochte ho? ==Candidates ki galti: folder tree ratna bina YE samjhaye ki har layer KYUN exist karti hai.==

### Jawab, layer by layer (WHY ke saath)

**1. Core layer** — engine room:

- ~DriverFactory~: driver banane ki EK jagah (local ya Grid ke liye RemoteWebDriver), parallel ke liye ThreadLocal
- ~Waits~: wrapped explicit waits (~untilVisible(by)~) — pages mein kahin raw sleep nahi
- ~ConfigReader~: env, browser, timeouts properties se — ==QA→staging switch EK file, code zero==
- Screenshot + API client (data setup ke liye REST Assured)

**2. Pages layer (POM)** — har page/component: locators + behaviors, agli page return. Assertions yahan nahi.

**3. Tests layer** — feature-wise TestNG classes (smoke/ aur regression/ packages), ~@DataProvider~ se data (regression values ke liye Excel/JSON), assertions sirf yahan.

**4. Listeners** — failure pe screenshot, retry analyzer (flake reporting ke saath), Extent report nodes.

**5. Config + suites** — ~testng.xml~ variants (per-commit smoke, nightly full); Jenkins suite chunti hai.

### Ek test ka flow (yahi narrate karo — paisa wali moment)

"Test shuru → @BeforeMethod DriverFactory se thread-local driver maangta hai configured browser ke saath → LoginPage banta hai → ~loginAs()~ wait karke act karta hai → DashboardPage return → test dashboard state assert karti hai → kahin bhi failure: listener screenshot + log → @AfterMethod quit. Nightly: wahi code, ~regression~ suite, Grid nodes, parallel=tests."

### Impress karne wale upgrades (1-2 bolo, sab nahi)

- API+UI hybrid: test DATA REST Assured se arrange (fast), UI interesting part verify kare
- Dockerized Grid: browsers containers mein, suite config se scale
- Test data builder pattern: har run unique data (~qa_+timestamp@...~)
- ==Flake budget: suite ka KPI flake-rate hai, pass-rate ka show nahi==

### Common follow-ups, pehle se jawabit

- "Keyword-driven kyun nahi?" — Java team ke liye code ki readability + IDE support, XML keyword tables se aage; keyword frameworks non-coder testers ke saath chamakte hain
- "Naya test add karne mein kitna time?" — aapka metric: page-flow test ke liye ~30 min (naya page object + test + data row)
- "Kaun maintain karta hai?" — QA pages/core ka malik; dev UI badlein to POM contract hai — ideally usi PR mein update

> TIP: Yeh jawab APNE project ki asli tree ke saath 3 minute mein BOL ke practice
> karo. Interviewor 30 second mein sun lete hain "maine banaya" aur "maine
> padha hai" ka fark.`,
        diagram: `THE FRAMEWORK, one glance

tests (TestNG) ── WHAT to verify
   │ uses
pages (POM) ──── HOW to drive UI
   │ built on
core ─────────── driver/waits/config/shots
   │ fed by
resources ────── env + data
   │ executed as
suites (XML) ─── smoke | regression
   │ in
CI (Jenkins) ─── commit smoke, nightly full

parallel-safe │ listener-polished │ API-hybrid`,
        memoryHook: `Core engine, pages as contracts, tests for intent, listeners for polish, config for one-file env switches.`,
        hint: `Layers with reasons: core, pages, tests, listeners, config — and the one-test flow story.`,
        tags: `testng, framework, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Maven for QA: what do the lifecycle phases mean, and what's actually inside your pom.xml?`,
        answer: `**Lifecycle phases** (in order):

~~~
clean → validate → compile → test → package → verify → install → deploy
~~~

- QA cares most about: ~mvn clean test~ (runs TestNG via Surefire), ~mvn verify~ (integration tests, reports)

**pom.xml essentials for a QA framework:**

~~~
<dependencies>   selenium, testng, rest-assured,
                  extentreports, poi (Excel), lombok </dependencies>

<build><plugins>
  surefire    ← runs testng.xml suites, forks, reports
  compiler    ← Java version pin
</plugins></build>

<profiles>       ← qa | staging | prod env switching
  <profile><id>staging</id>
    <properties><env>staging</env></properties>
  </profile>
</profiles>
~~~

==One command runs everything: ~mvn clean test -Pstaging -Dsuite=regression~ — that's what Jenkins calls.==`,
        answerHi: `**Lifecycle phases** (order mein):

~~~
clean → validate → compile → test → package → verify → install → deploy
~~~

- QA ko sabse zyada: ~mvn clean test~ (Surefire se TestNG chalati hai), ~mvn verify~ (integration tests, reports)

**QA framework ke pom.xml ki essentials:**

~~~
<dependencies>   selenium, testng, rest-assured,
                  extentreports, poi (Excel), lombok </dependencies>

<build><plugins>
  surefire    ← testng.xml suites, forks, reports
  compiler    ← Java version pin
</plugins></build>

<profiles>       ← qa | staging | prod env switching
  <profile><id>staging</id>
    <properties><env>staging</env></properties>
  </profile>
</profiles>
~~~

==Ek command sab chalati hai: ~mvn clean test -Pstaging -Dsuite=regression~ — yahi Jenkins call karta hai.==`,
        explanation: `### The phases QA actually uses

| Command | What happens | When QA runs it |
|---|---|---|
| ~mvn clean~ | deletes ~target/~ | before every serious run |
| ~mvn compile~ | compiles + validates | quick sanity |
| ~mvn test~ | runs unit + **Surefire** → TestNG suites | daily driver |
| ~mvn verify~ | + integration tests (Failsafe) | gate releases |
| ~mvn package~ | jar the code | rarely (frameworks are run, not shipped) |
| ~mvn install~ | jar into local repo | shared library teams |

==Interview trap: ~mvn test~ runs Surefire (unit/TestNG); integration tests bound to Failsafe run at ~verify~ — that's the standard convention devs expect you to know.==

### The Surefire block that runs your suites

~~~
<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-surefire-plugin</artifactId>
  <version>3.2.5</version>
  <configuration>
    <suiteXmlFiles>
      <suiteXmlFile>suites/\${suite}.xml</suiteXmlFile>
    </suiteXmlFiles>
    <parallel>methods</parallel>
    <threadCount>4</threadCount>
  </configuration>
</plugin>
~~~

- ~\${suite}~ comes from the command line: ==~-Dsuite=smoke~ or ~-Dsuite=regression~ — same repo, same Jenkins job, parameter dropdown==. That trick alone is worth the question
- Surefire reads ~testng.xml~, forks the JVM, produces surefire-reports HTML

### Profiles = environment switching without code edits

~~~
mvn clean test -Pstaging          → env=staging
mvn clean test -Pproduction-smoke → careful smoke only
~~~

Your ~ConfigReader~ picks up ~\${env}~ and loads ~staging.properties~. ==No hardcoded URLs anywhere in tests — the #1 code-review comment on QA frameworks.==

### Dependency scopes (the grown-up detail)

- ~test~ scope: Selenium/TestNG (not shipped) — correct for frameworks
- ~provided~: Lombok (compile-time only)
- Version pinning + ~<dependencyManagement>~ = reproducible builds — =="works on Jenkins but not locally" is usually a version-drift problem==

### The QA-in-CI picture (tie it together)

~~~
Jenkins:  mvn clean test -Pstaging -Dsuite=smoke
   └─► surefire → testng.xml smoke → screenshots →
       Extent report → publish artifacts + email/slack
~~~

> INTERVIEW: "How do you run only ONE test from the CLI?" —
> ~mvn test -Dtest=CheckoutTests#payWithSavedCard~ — instant answer wins the
> "actually-runs-things" badge.`,
        explanationHi: `### Woh phases jo QA sach mein use karta hai

| Command | Kya hota hai | QA kab chalata hai |
|---|---|---|
| ~mvn clean~ | ~target/~ delete | har serious run se pehle |
| ~mvn compile~ | compile + validate | quick sanity |
| ~mvn test~ | unit + **Surefire** → TestNG suites | roz ka |
| ~mvn verify~ | + integration tests (Failsafe) | release gate |
| ~mvn package~ | code ka jar | rarely (frameworks ship nahi hoti, chalti hain) |
| ~mvn install~ | local repo mein jar | shared library teams |

==Interview trap: ~mvn test~ Surefire chalata hai (unit/TestNG); Failsurface se judі integration tests ~verify~ pe — yahi standard convention hai jo dev expect karte hain.==

### Woh Surefire block jo suites chalata hai

~~~
<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-surefire-plugin</artifactId>
  <version>3.2.5</version>
  <configuration>
    <suiteXmlFiles>
      <suiteXmlFile>suites/\${suite}.xml</suiteXmlFile>
    </suiteXmlFiles>
    <parallel>methods</parallel>
    <threadCount>4</threadCount>
  </configuration>
</plugin>
~~~

- ~\${suite}~ command line se: ==~-Dsuite=smoke~ ya ~-Dsuite=regression~ — same repo, same Jenkins job, parameter dropdown==. Yeh akela trick sawaal ka pura paisa hai
- Surefire ~testng.xml~ padhta hai, JVM fork karta hai, surefire-reports HTML banata hai

### Profiles = bina code edit ke environment switch

~~~
mvn clean test -Pstaging          → env=staging
mvn clean test -Pproduction-smoke → dhyan se sirf smoke
~~~

Aapka ~ConfigReader~ ~\${env}~ uthata hai aur ~staging.properties~ load karta hai. ==Tests mein kahin hardcoded URLs nahi — QA frameworks pe #1 code-review comment.==

### Dependency scopes (bada hua detail)

- ~test~ scope: Selenium/TestNG (ship nahi hoti) — frameworks ke liye sahi
- ~provided~: Lombok (sirf compile-time)
- Version pinning + ~<dependencyManagement>~ = reproducible builds — =="Jenkins pe chalta hai local pe nahi" aksar version-drift problem hai==

### QA-in-CI ka manzar (jodо)

~~~
Jenkins:  mvn clean test -Pstaging -Dsuite=smoke
   └─► surefire → testng.xml smoke → screenshots →
       Extent report → artifacts publish + email/slack
~~~

> INTERVIEW: "CLI se sirf EK test kaise chalate ho?" —
> ~mvn test -Dtest=CheckoutTests#payWithSavedCard~ — instant jawab "sach mein
> chalata hai" wala badge dilata hai.`,
        diagram: `MAVEN FOR QA, one picture

mvn clean test -Pstaging -Dsuite=smoke
 │     │     │       │          └─► suites/smoke.xml
 │     │     │       └─► staging.properties
 │     │     └─► runs Surefire → TestNG → reports
 │     └─► compile first
 └─► wipe target/

same repo → any env → any suite → one Jenkins job`,
        memoryHook: `clean-test-verify are QA's phases; suite and env come from -D parameters; Surefire is the engine.`,
        hint: `Phases run in order; Surefire runs the suites; profiles switch envs; -D picks the suite.`,
        tags: `maven, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `How do you connect Jenkins to your Maven automation suite? What does the pipeline look like?`,
        answer: `The minimal loop:

~~~
Jenkins job (Jenkinsfile):
1. Pull from Git (webhook on merge)
2. ~mvn clean test -Pstaging -Dsuite=\${SUITE}~
3. Publish: test reports, screenshots, Extent HTML
4. Notify: Slack/email with summary
~~~

Two schedules:
- **Per-commit / PR** → smoke suite (10-15 min cap)
- **Nightly** → full regression on Grid (~parallel="tests"~)

==Jenkins is just the trigger + reporter — the suite must be parameter-driven (~suite~, ~env~) so Jenkins never edits code.==`,
        answerHi: `Minimal loop:

~~~
Jenkins job (Jenkinsfile):
1. Git se pull (merge pe webhook)
2. ~mvn clean test -Pstaging -Dsuite=\${SUITE}~
3. Publish: test reports, screenshots, Extent HTML
4. Notify: Slack/email summary ke saath
~~~

Do schedules:
- **Per-commit / PR** → smoke suite (10-15 minute cap)
- **Nightly** → Grid pe full regression (~parallel="tests"~)

==Jenkins bas trigger + reporter hai — suite parameter-driven (~suite~, ~env~) honi chahiye taaki Jenkins kabhi code na chhooe.==`,
        explanation: `### A declarative Jenkinsfile for a QA suite

~~~
pipeline {
  agent any
  parameters {
    choice(name: 'SUITE', choices: ['smoke','regression'])
    choice(name: 'ENV',   choices: ['qa','staging'])
  }
  stages {
    stage('Checkout') { steps { checkout scm } }

    stage('Run Suite') {
      steps {
        sh 'mvn clean test -P\${ENV} -Dsuite=\${SUITE}'
      }
    }
  }
  post {
    always {
      publishHTML(target: [reportDir: 'reports',
              reportFiles: 'Extent.html',
              reportName: 'Automation Report'])
      archiveArtifacts artifacts: 'screenshots/**/*.png'
      junit '**/surefire-reports/*.xml'      // trend graphs!
    }
    failure {
      slackSend(channel: '#qa-alerts',
        message: "FAILED: \${SUITE} on \${ENV} — \${env.BUILD_URL}")
    }
  }
}
~~~

### The design decisions that make it production-grade

**1. Suites by TIME BUDGET, not by feature:**
- smoke = 10-15 min max (per-commit; broken build feedback within one coffee)
- regression = nightly, however long, on Grid
- ==The cardinal sin: 90-minute suite on every PR — devs start ignoring red builds==

**2. Environments via Maven profiles, never hardcoded** — staging down? ~-Pqa~ rerun, zero code change.

**3. Artifacts always published** — report + screenshots + JUnit XML:
- JUnit XML → Jenkins trend graphs (pass-rate history per job — your flake-ratio evidence)
- Extent HTML → deep-dive triage
- ==Screenshots only on failure folders to save space==

**4. Fail-fast smoke, full-report nightly** — smoke fails → skip the rest, Slack immediately

**5. Test data hygiene across runs** — nightly needs SELF-CLEANING data (unique per run or teardown deletes it), or Saturday's run fails on Friday's leftovers

### The follow-ups interviewers attach

- "How do you run tests against a feature branch build?" — parameterize the app URL too (~-DappUrl=...~), or deploy branch → then test
- "Suite takes 6 hours nightly — reduce?" — parallel + Grid first (config), then cut breadth: risk-based selection of P0 flows, API tests replacing slow UI journeys
- "Flaky test at 2 AM — pipeline?" — retry analyzer (marked flaky) + morning triage queue; the nightly shouldn't rerun the world for one flake

> INTERVIEW: "What breaks Jenkins runs most?" — honest answers: env down,
> test-data collisions, and zombie chromedrivers from leaked close() calls.
> Naming those three = you've operated pipelines, not just read about them.`,
        explanationHi: `### QA suite ke liye declarative Jenkinsfile

~~~
pipeline {
  agent any
  parameters {
    choice(name: 'SUITE', choices: ['smoke','regression'])
    choice(name: 'ENV',   choices: ['qa','staging'])
  }
  stages {
    stage('Checkout') { steps { checkout scm } }

    stage('Run Suite') {
      steps {
        sh 'mvn clean test -P\${ENV} -Dsuite=\${SUITE}'
      }
    }
  }
  post {
    always {
      publishHTML(target: [reportDir: 'reports',
              reportFiles: 'Extent.html',
              reportName: 'Automation Report'])
      archiveArtifacts artifacts: 'screenshots/**/*.png'
      junit '**/surefire-reports/*.xml'      // trend graphs!
    }
    failure {
      slackSend(channel: '#qa-alerts',
        message: "FAILED: \${SUITE} on \${ENV} — \${env.BUILD_URL}")
    }
  }
}
~~~

### Wo design decisions jo ise production-grade banate hain

**1. Suites TIME BUDGET se, feature se nahi:**
- smoke = max 10-15 min (per-commit; toota build feedback ek coffee ke andar)
- regression = nightly, jitna lamba ho, Grid pe
- ==Cardinal paap: har PR pe 90-minute suite — dev laal builds ignore karna shuru kar dete hain==

**2. Environments Maven profiles se, hardcoded kabhi nahi** — staging down? ~-Pqa~ se rerun, code change zero.

**3. Artifacts hamesha publish** — report + screenshots + JUnit XML:
- JUnit XML → Jenkins trend graphs (per-job pass-rate history — aapka flake-ratio evidence)
- Extent HTML → deep-dive triage
- ==Screenshots sirf failure folders pe, jagah bachane ke liye==

**4. Fail-fast smoke, full-report nightly** — smoke fail → baaki skip, turant Slack

**5. Runs ke paar test data hygiene** — nightly ko SELF-CLEANING data chahiye (har run unique ya teardown delete kare), warna Shanivar ki run Friday ke bachе pe fail hogi

### Wo follow-ups jo interviewer jodte hain

- "Feature branch build ke against test kaise?" — app URL bhi parameterize (~-DappUrl=...~), ya branch deploy → phir test
- "Nightly 6 ghante leti hai — kam kaise?" — pehle parallel + Grid (config), phir breadth kaato: P0 flows ka risk-based selection, slow UI journeys ki jagah API tests
- "Raat 2 baje flaky test — pipeline?" — retry analyzer (flaky mark) + subah triage queue; ek flake ke liye nightly poori duniya rerun na kare

> INTERVIEW: "Jenkins runs sabse zyada kya todte hain?" — imaandar jawab: env
> down, test-data collisions, aur leak hue close() calls ke zombie chromedrivers.
> Yeh teen naam lena = aapne pipelines CHALAYE hain, sirf padhe nahi.`,
        diagram: `JENKINS × QA SUITE

merge/PR ──webhook──► smoke job (≤15 min)
nightly 2AM ────────► regression job (Grid, parallel)

job = mvn clean test -P\${ENV} -Dsuite=\${SUITE}
        │
        ├─► surefire XML ─► trend graphs
        ├─► Extent HTML ──► triage
        ├─► screenshots ──► evidence
        └─► fail ─► Slack #qa-alerts

suite owns params; jenkins just triggers`,
        memoryHook: `Trigger, run via Maven params, publish reports and artifacts, notify. Smoke fast on PRs, nightly full on Grid.`,
        hint: `Webhook/nightly trigger, parameterized Maven run, published reports, Slack on failure.`,
        tags: `jenkins, ci, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How do you pick WHAT to automate? (the ROI question)`,
        answer: `Automate by value/effort, not by excitement:

**Automate first:**
- **Regression suites** — repeated every build, stable flows
- **Smoke** — every commit needs it
- **Data-driven** scenarios (50 form variants = one script)
- **API tests** — fast, stable, high coverage per hour

**Don't automate (yet):**
- One-time exploratory checks
- UX/visual judgment (partially — visual tools exist)
- Badly-flaky flows — ==fix stability first, automate second==
- Features changing every sprint (POM rots faster than it pays)

==The 3-yr formula: automate what you'd otherwise do BORINGLY AND REPEATEDLY.== If a human must run it every build and it's deterministic — automate it.`,
        answerHi: `Value/effort se automate karo, josh se nahi:

**Pehle automate karo:**
- **Regression suites** — har build repeat, stable flows
- **Smoke** — har commit ko chahiye
- **Data-driven** scenarios (50 form variants = ek script)
- **API tests** — fast, stable, per-hour coverage zyada

**Automate mat karo (abhi):**
- One-time exploratory checks
- UX/visual judgment (partially — visual tools hain)
- Zyada-flaky flows — ==pehle stability fix, phir automate==
- Har sprint badalne wale features (POM utna bhugtan kare se pehle sad jaata hai)

==3-saal formula: jo cheez BORINGLY AUR BAAR-BAAR karni padti hai, woh automate karo.== Har build human chalaye aur deterministic hai — automate.`,
        explanation: `### The automation pyramid, funded

| Layer | What | Why automate |
|---|---|---|
| API/service | contracts, business rules | ms per test, few flake sources — **best ROI** |
| UI regression | stable user journeys | expensive but repeated every build |
| UI exploratory | new features, edge UX | HUMAN — curiosity doesn't script well |

===The anti-pattern: automating everything as UI tests because "that's what Selenium does" — the inverted pyramid: slow, flaky, 6-hour suites.=== Push coverage DOWN into API/unit wherever the behavior isn't about the pixels.

### The selection checklist (score before writing code)

For each candidate flow, check:

1. **Repeated?** — runs every build/nightly (yes → points)
2. **Stable?** — the flow itself stops changing (yes → points)
3. **Deterministic?** — same input, same outcome (yes → points; ad-dependent flows are automation poison)
4. **High cost if broken?** — payments, login, checkout (points)
5. **Effort?** — new POM pages × flow length (inverse points)

Then automate top of the list. ==Everything scoring low is exploratory/manual work — and that's FINE: manual testing isn't inferior, it's a different tool.==

### The maintenance reality (say this number)

Industry rule of thumb: **every automated UI test costs ~10-20% of its build time per year in maintenance**. A 500-test suite with 30% rotting = a person's whole job just keeping it alive. That's why:
- less, smarter tests beat more, duplicated tests
- delete tests whose feature died (suite hygiene in retros)
- ==the suite is a product with users (devs) — manage it like one==

### The interview story

"I inherited a 900-test UI suite taking 7 hours with 15% flake. We cut to 380: moved validation-heavy coverage to REST Assured tests, kept UI for the top 20 journeys, deleted dead tests, added waits hygiene. ==Result: 90-minute stable nightly, and defect catch-rate actually went UP== because the signal stopped drowning in flaky noise."

> INTERVIEW: "Manager says automate 100% of test cases — your response?" — the
> consulting answer: "I'd ask what problem we're solving. Automation ROI drops
> as coverage rises; the last 20% (visual, exploratory, one-offs) costs more
> than it returns. I'd show the pyramid + flake-rate math and propose 100%
> of REGRESSION as the target, not 100% of everything."`,
        explanationHi: `### Automation pyramid, funding ke saath

| Layer | Kya | Kyun automate |
|---|---|---|
| API/service | contracts, business rules | test per ms, flake kam — **best ROI** |
| UI regression | stable user journeys | mehenga par har build repeat |
| UI exploratory | naye features, edge UX | HUMAN — curiosity script nahi hoti |

===Anti-pattern: sab kuch UI tests ke roop mein automate karna kyunki "Selenium yahi karta hai" — ulta pyramid: slow, flaky, 6-ghante ki suite.=== Jahan behavior pixels ke baare mein nahi hai, coverage NEECHE API/unit mein dhakelo.

### Selection checklist (code likhne se pehle score)

Har candidate flow ke liye check karo:

1. **Repeat hota hai?** — har build/nightly (haan → points)
2. **Stable?** — flow khud badalna band hai (haan → points)
3. **Deterministic?** — same input, same outcome (haan → points; ad-dependent flows automation ka zeher)
4. **Tutne par mehenga?** — payment, login, checkout (points)
5. **Effort?** — naye POM pages × flow lambai (ulta points)

Phir list ke top automate karo. ==Score kam wala sab exploratory/manual kaam hai — aur woh THEEK hai: manual testing chhota nahi hai, alag tool hai.==

### Maintenance ki reality (yeh number bolo)

Industry rule of thumb: **har automated UI test apne build time ka ~10-20% per year maintenance leti hai**. 500-test suite jisme 30% sade = ek insaakji ka poora kaam sirf use zinda rakhne mein. Isliye:
- kam, smart tests zyada, duplicate tests se behtar
- marе hue feature ki tests delete karo (retros mein suite hygiene)
- ==suite ek product hai jiske users (devs) hain — product ki tarah sambhalo==

### Interview kahani

"Merе paas 900-test UI suite aayi thi — 7 ghante, 15% flake. Humne 380 pe kaata: validation-heavy coverage REST Assured tests mein, UI top 20 journeys ke liye, murda tests delete, waits hygiene. ==Result: 90-minute stable nightly, aur defect catch-rate SACH MEIN badha== kyunki signal flaky shor mein doobna band hua."

> INTERVIEW: "Manager bole 100% test cases automate karo — jawab?" — consulting
> jawab: "Poochhunga kya problem solve kar rahe hain. Coverage badhne par
> automation ROI girta hai; aakhri 20% (visual, exploratory, one-off) jitna
> deta hai usse zyada leta hai. Pyramid + flake-rate math dikha ke 100%
> REGRESSION target propose karunga, 100% sab kuch nahi."`,
        diagram: `AUTOMATE? — score it

repeated? +1 │ stable? +1 │ deterministic? +1
critical? +1 │ low effort? +1

5/5 → automate NOW (smoke, regression, data-driven)
3-4 → API layer instead of UI?
0-2 → keep manual/exploratory

pyramid: fat API base ▲ thin UI top
never: 100% automation (the last 20% eats the ROI)`,
        memoryHook: `Repeated + stable + deterministic + critical = automate. The rest is human craft. Fat API pyramid, thin UI tip.`,
        hint: `ROI: repeated, stable, deterministic, critical flows first; push the rest down the pyramid.`,
        tags: `automation-strategy, frequently-asked`,
        difficulty: `MEDIUM`,
      },
    ],
  },
  {
    name: '36. QA: Playwright & Modern E2E',
    description: 'Why teams are moving from Selenium to Playwright: auto-waiting, locators, codegen, trace viewer, fixtures, API+UI hybrid — with the Java/API flavors a QA meets in 2025.',
    color: 'fuchsia',
    icon: 'cpu',
    order: 36,
    questions: [
      {
        question: `Why are teams moving from Selenium to Playwright? Be honest about both sides.`,
        answer: `**Playwright's wins:**

- **Auto-waiting everywhere** — clicks, fills, asserts all wait for actionable state by default (the #1 Selenium flake source, gone)
- **One API, all browsers** — Chromium/Firefox/WebKit (Safari!) incl. mobile emulation
- **Network control built-in** — intercept/mock APIs without CDP gymnastics
- **codegen, trace viewer, HTML reports** — debugging UX Selenium never had
- **Speed** — client runs in-process, persistent contexts, parallel by default

**Selenium still wins:**
- Language breadth (Java enterprise suites), ecosystem maturity, 20 years of StackOverflow, Grid at massive scale

==Auto-waiting + trace viewer kill most flakiness and debugging pain — that's the headline.==`,
        answerHi: `**Playwright ke jeet:**

- **Har jagah auto-waiting** — clicks, fills, asserts sab actionable state ka wait default mein (Selenium ka #1 flake source, gaya)
- **Ek API, saare browsers** — Chromium/Firefox/WebKit (Safari!) mobile emulation samet
- **Network control built-in** — CDP ke khelon ke bina APIs intercept/mock
- **codegen, trace viewer, HTML reports** — debugging UX jo Selenium ke paas kabhi nahi tha
- **Speed** — client in-process, persistent contexts, default parallel

**Selenium ab bhi jeet-ta hai:**
- Language breadth (Java enterprise suites), ecosystem maturity, 20 saal ka StackOverflow, bade scale pe Grid

==Auto-waiting + trace viewer zyada tar flakiness aur debugging dard maarte hain — headline yahi hai.==`,
        explanation: `### The honest comparison table

| Dimension | Selenium | Playwright |
|---|---|---|
| Waiting | manual (your waits layer) | automatic, element-level |
| Browsers | real ones (drivers) | real engines, incl. WebKit |
| Speed | HTTP per command | in-process protocol, faster |
| Parallelism | you wire it (TestNG/Grid) | workers built-in |
| Network mock | CDP tricks / extra libs | first-class ~page.route()~ |
| Debugging | screenshots + logs | trace viewer, video, DOM snapshots |
| Java support | native king | good (~playwright-java~) but TS-first |
| Mobile emulation | limited | devices descriptors built-in |

### The deeper point: architecture

Selenium drives the browser FROM OUTSIDE via a driver binary (HTTP per command). Playwright ships browser-specific drivers speaking a faster protocol, and the API surfaces browser-native capabilities directly — auto-wait, interception, tracing — ==things Selenium bolted on later via CDP, Playwright designed-in from day one.==

### What auto-waiting actually means (the flake-killer)

~~~
// Selenium: your responsibility
wait.until(elementToBeClickable(btn)); btn.click();

// Playwright: built-in
page.click("button");   // waits for: visible, stable, enabled,
                        // receives events, NOT covered by overlay
~~~

ALL five conditions, every action, by default. That's why "Playwright tests are less flaky" isn't marketing — the top flake families (timing, overlays) are structurally handled.

### When Selenium remains the right answer (say this, look senior)

- Java-only enterprise teams with deep TestNG/POM investment — migration cost is real
- Grid at massive scale with vendor integrations (BrowserStack/Sauce legacy setups)
- ==The mature take: new greenfield E2E → Playwright; existing healthy Selenium suite → keep, don't rewrite for fashion.== Rewrite when maintenance pain (flake rate, suite duration) crosses the migration cost

> INTERVIEW: "We use Selenium — would you push Playwright?" — "I'd show data:
> our flake rate, debugging time, and suite duration vs. a Playwright POC on
> two painful flows. If the numbers justify migration, do it incrementally —
> both suites can coexist during transition. Tools serve metrics, not egos."`,
        explanationHi: `### Imaandar comparison table

| Dimension | Selenium | Playwright |
|---|---|---|
| Waiting | manual (aapki waits layer) | automatic, element-level |
| Browsers | asli (drivers) | asli engines, WebKit samet |
| Speed | per command HTTP | in-process protocol, fast |
| Parallelism | aap wire karo (TestNG/Grid) | workers built-in |
| Network mock | CDP tricks / extra libs | first-class ~page.route()~ |
| Debugging | screenshots + logs | trace viewer, video, DOM snapshots |
| Java support | native raja | achha (~playwright-java~) par TS-first |
| Mobile emulation | limited | devices descriptors built-in |

### Gehri baat: architecture

Selenium browser ko BAHAR se driver binary se chalata hai (per command HTTP). Playwright browser-specific drivers deta hai fast protocol bolte hue, aur API browser-native capabilities seedha dikhata hai — auto-wait, interception, tracing — ==jo cheezein Selenium ne baad mein CDP se jodi, Playwright ne din ek se design-in ki.==

### Auto-waiting ka matlab (flake-killer)

~~~
// Selenium: aapki zimmedari
wait.until(elementToBeClickable(btn)); btn.click();

// Playwright: built-in
page.click("button");   // wait karta hai: visible, stable, enabled,
                        // events receive, overlay se dhaka nahi
~~~

PAANCHON conditions, har action pe, default mein. Isliye "Playwright kam flaky hai" marketing nahi — top flake families (timing, overlays) structurally handle hoti hain.

### Selenium kab sahi jawab rehta hai (yeh bolo, senior lago)

- Java-only enterprise teams jahan gehri TestNG/POM investment — migration cost asli hai
- Bade scale pe Grid vendor integrations ke saath (BrowserStack/Sauce legacy setups)
- ==Pakaa jawab: naya greenfield E2E → Playwright; existing healthy Selenium suite → rakho, fashion ke liye rewrite mat karo.== Migration tab jab maintenance dard (flake rate, suite duration) migration cost cross kare

> INTERVIEW: "Hum Selenium use karte hain — Playwright push karoge?" — "Main
> data dikhaunga: hamara flake rate, debugging time, suite duration vs. do
> painful flows pe Playwright POC. Numbers justify karein to incremental —
> transition mein dono suites saath reh sakti hain. Tools metrics ke liye hain,
> ego ke liye nahi."`,
        diagram: `SELENIUM vs PLAYWRIGHT

Selenium: your-code → HTTP → driver → browser
  (waits: yours │ mock: CDP │ debug: screenshots)

Playwright: your-code ↔ fast protocol ↔ browser
  auto-wait ✓ │ page.route() ✓ │ trace viewer ✓
  parallel workers ✓ │ webkit+mobile ✓

new suite → Playwright
healthy Selenium suite → keep (metrics first!)`,
        memoryHook: `Playwright auto-waits, mocks, traces and parallelizes out of the box. Selenium stays for Java enterprise + big Grid. Let flake-rate drive the choice.`,
        hint: `Auto-waiting, speed, network control, debugging — vs Selenium's language breadth and maturity.`,
        tags: `playwright, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Explain Playwright auto-waiting precisely. What does an action wait for before doing anything?`,
        answer: `Before ~click()~ / ~fill()~ / ~press()~ acts, Playwright waits for the element to be ALL of:

1. **Visible** (has non-empty bounding box)
2. **Stable** (not animating/moving)
3. **Receiving events** (not blocked by another element)
4. **Enabled** (not ~disabled~)
5. For clicks: the element hit-test point actually hits IT (==not covered by an overlay==)

Timeout → clear error with the *reason* (what condition failed). Assertions (~expect~) also **auto-retry** until timeout.

~~~
page.click("#pay");        // all 5 conditions, built-in
expect(page.locator(".msg"))
  .toHaveText("Confirmed"); // retries until true or timeout
~~~

==No waits layer to build — that's the mental shift coming from Selenium.==`,
        answerHi: `~click()~ / ~fill()~ / ~press()~ kaam karne se pehle Playwright element ke liye SAB ka wait karta hai:

1. **Visible** (khali bounding box nahi)
2. **Stable** (animate/hil raha nahi)
3. **Events receive kar raha** (koi doosra element block nahi kar raha)
4. **Enabled** (~disabled~ nahi)
5. Clicks ke liye: hit-test point USI pe lage (==overlay se dhaka nahi==)

Timeout → saaf error *reason* ke saath (kaunsi condition fail hui). Assertions (~expect~) bhi timeout tak **auto-retry** karti hain.

~~~
page.click("#pay");        // paanchon conditions, built-in
expect(page.locator(".msg"))
  .toHaveText("Confirmed"); // true ya timeout tak retry
~~~

==Waits layer banane ki zaroorat nahi — Selenium se aaye to yahi mental shift hai.==`,
        explanation: `### Contrast with your Selenium scars

| Selenium pain | Playwright's structural answer |
|---|---|
| click intercepted by cookie banner | condition 5: hit-point must hit the element |
| clicked mid-animation, nothing happened | condition 2: stability |
| filled a hidden field | condition 1: visible |
| asserted too early, false fail | expect() auto-retries |
| "element found but not clickable" mysteries | error says WHICH condition failed |

### The actionable-ness list, visualized

~~~
page.click("#pay") happens ONLY when:
  ┌─────────────────────────────────┐
  │ ✓ visible   ✓ stable   ✓ enabled│
  │ ✓ receives events                │
  │ ✓ nothing covers the click point │
  └─────────────────────────────────┘
  each checked continuously until timeout (default 30s)
~~~

===The Selenium interview question "how do you handle waits?" collapses in Playwright into "you don't — except when you need MORE than actionable":===

~~~
// still YOUR job — waiting for a CONDITION, not an element:
page.waitForResponse("**/api/orders/**");     // API call done
page.waitForURL("**/orders/**");              // navigation
page.waitForLoadState("networkidle");         // network settles (use sparingly!)
expect(locator).toHaveCount(25);              // list finished
~~~

### Configuring timeouts (know the knobs)

~~~
// global
playwright: { use: { actionTimeout: 15000 } }
// per action
page.click("#pay", new Page.ClickOptions()
  .setTimeout(5000));
// expect
expect.setTimeout(10_000);
~~~

- Keep default generous in CI, tight locally (speed)
- ==~networkidle~ is a smell for most modern apps (polling/websockets keep the network busy forever) — prefer explicit ~waitForResponse~==

### The debug story that sells it

Timeout error in Playwright shows: the locator, the condition that failed, a DOM snippet, AND (with traces on) a full timeline screenshot. ==Compare: Selenium's "TimeoutException: expected condition failed" — Playwright's error is practically a bug report starter.==

> INTERVIEW: "Does auto-wait make waits unnecessary?" — "For element actions,
> yes structurally. But business conditions — 'order status becomes CONFIRMED'
> — still need explicit expects with retry. Auto-wait handles readiness of
> elements, not the truth of the app."`,
        explanationHi: `### Apne Selenium ke nishaanon se compare karo

| Selenium dard | Playwright ka structural jawab |
|---|---|
| cookie banner se click intercept | condition 5: hit-point element pe hi lage |
| animation ke beech click, kuch nahi hua | condition 2: stability |
| hidden field fill kar diya | condition 1: visible |
| jaldi assert, false fail | expect() auto-retry |
| "found but not clickable" ke mysteries | error batata hai KAUNSI condition fail hui |

### Actionable-ness list, picture mein

~~~
page.click("#pay") SIRF tab jab:
  ┌─────────────────────────────────┐
  │ ✓ visible   ✓ stable   ✓ enabled│
  │ ✓ events receive kar raha        │
  │ ✓ click point pe kuch dhaka nahi │
  └─────────────────────────────────┘
  har ek timeout tak continuously check (default 30s)
~~~

===Selenium ka interview sawaal "waits kaise handle karte ho?" Playwright mein simat jaata hai "nahi karte — jab aapko actionable se ZYADA chahiye":===

~~~
// ab bhi AAPKA kaam — CONDITION ka wait, element ka nahi:
page.waitForResponse("**/api/orders/**");     // API call hui
page.waitForURL("**/orders/**");              // navigation
page.waitForLoadState("networkidle");         // network shaant (kam use!)
expect(locator).toHaveCount(25);              // list complete
~~~

### Timeouts configure karna (knobs jaano)

~~~
// global
playwright: { use: { actionTimeout: 15000 } }
// per action
page.click("#pay", new Page.ClickOptions()
  .setTimeout(5000));
// expect
expect.setTimeout(10_000);
~~~

- CI mein default bada rakho, local mein chhota (speed)
- ==~networkidle~ zyada tar modern apps ke liye smell hai (polling/websockets network hamesha busy rakhte hain) — explicit ~waitForResponse~ behtar==

### Wo debug story jo bech deti hai

Playwright ka timeout error dikhata hai: locator, jo condition fail hui, DOM snippet, AUR (traces on) poora timeline screenshot. ==Compare: Selenium ka "TimeoutException: expected condition failed" — Playwright ka error bug report ka draft hai.==

> INTERVIEW: "Auto-wait waits zaroorat khatam kar deta hai?" — "Element actions
> ke liye, structurally haan. Par business conditions — 'order status CONFIRMED
> ho jaye' — explicit expects with retry maangti hain. Auto-wait elements ki
> readiness sambhalta hai, app ki sachai nahi."`,
        diagram: `AUTO-WAIT CHECKLIST (every action)

 ✓ visible      ✓ stable (no anim)
 ✓ enabled      ✓ receives events
 ✓ click-point not covered

fail? → error names the failed condition
       + DOM snippet + (trace) timeline

still yours: waitForResponse │ waitForURL
             expect(...).toHaveText (auto-retry)`,
        memoryHook: `Visible, stable, enabled, receptive, uncovered — five gates, every action, then a self-explaining error.`,
        hint: `Five actionable conditions per action, and assertions that retry themselves.`,
        tags: `playwright, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What's different about Playwright locators? Why is getByRole preferred over CSS/XPath?`,
        answer: `Locators built on HOW USERS PERCEIVE elements:

~~~
page.getByRole("button", new Locator.GetByRoleOptions()
    .setName("Pay Now"));          // role + accessible name
page.getByLabel("Email");           // form label
page.getByPlaceholder("Search..."); 
page.getByText("Order Confirmed");  // visible text
page.getByTestId("checkout-card");  // last resort, stable
~~~

**Why role-first beats CSS/XPath:**

- Queries the **accessibility tree** — ==if your locator finds it, a screen reader finds it too== (free a11y validation)
- Resilient: survives class/DOM refactors (roles and names don't change)
- Stricter: ~getByRole("button")~ fails if devs swap to a ~<div>~ — catching REAL UX regressions

==CSS/XPath see the DOM; getByRole sees the USER'S page. Test what users experience.==`,
        answerHi: `Locators banе hain US PAR jaise USER element dekhta hai:

~~~
page.getByRole("button", new Locator.GetByRoleOptions()
    .setName("Pay Now"));          // role + accessible naam
page.getByLabel("Email");           // form label
page.getByPlaceholder("Search..."); 
page.getByText("Order Confirmed");  // visible text
page.getByTestId("checkout-card");  // aakhri option, stable
~~~

**Role-first CSS/XPath se behtar kyun:**

- **Accessibility tree** query karta hai — ==locator se mila to screen reader ko bhi milega== (free a11y validation)
- Resilient: class/DOM refactor se bachta hai (roles aur naam nahi badalte)
- Stricter: ~getByRole("button")~ fail hoga agar dev ~<div>~ pe lage — REAL UX regression pakadti hai

==CSS/XPath DOM dekhta hai; getByRole USER ka page dekhta hai. Jo users experience karte hain woh test karo.==`,
        explanation: `### The locator priority (Playwright's own guidance)

~~~
1. getByRole        ★ user-facing, accessible
2. getByLabel       ★ forms (label ↔ input)
3. getByPlaceholder / getByText
4. getByTestId      — stable, but not user-visible
5. css / xpath      — structural, last resort
~~~

### The a11y dividend (this is the pitch)

~~~
getByRole("button", withName("Checkout"))
~~~

- The accessibility tree is what screen readers use. ==A test passing via getByRole = a blind user CAN reach that control.== Your E2E suite becomes a continuous accessibility smoke test for free
- ~<div onClick>~ pretends to be a button visually but has NO button role → ==getByRole("button") fails → you just caught a real defect== (keyboard users can't tab to it, screen readers skip it) that CSS ~div.checkout-btn~ would happily pass

### Strictness = silent-bug protection

~~~
// if TWO elements match "button Pay":
getByRole("button", name("Pay"))   // ❌ ERROR: strict mode violation
                                   // forces you to disambiguate
cssSelector(".pay-btn")            // ✅ quietly clicks the FIRST
~~~

Playwright locators are strict by default — ambiguity is surfaced, not luck-resolved. After years of Selenium's first-match-wins flakiness, this feels like spellcheck.

### Filtering & chaining (the powerful part)

~~~
page.getByRole("listitem")
     .filter(hasText("iPhone 15"))
     .getByRole("button", name("Add to cart"));

page.getByRole("row", new Locator.GetByRoleOptions())
     .filter(new Locator.FilterOptions()
        .setHas(page.getByText("CONFIRMED")))
     .first();
~~~

Find the row containing "CONFIRMED", act within it — readable intent, no XPath ancestor gymnastics.

### When CSS/testId still earn their place

- ~getByTestId~ — when the text is dynamic/multilingual (i18n suites: "Pay Now" becomes "Jetzt zahlen") and roles are ambiguous — ==the same data-testid discipline you'd want in Selenium==
- CSS for purely structural needs (~nth-child~ layouts in test SETUP, not assertions)

> INTERVIEW: "How do you make Playwright locators stable?" — "Role/label first,
> testId as the deliberate fallback, never auto-generated XPath. And strict mode
> is a feature — ambiguous locators SHOULD fail loudly in CI, not click
> randomly in production tests."`,
        explanationHi: `### Locator priority (Playwright ka apna guidance)

~~~
1. getByRole        ★ user-facing, accessible
2. getByLabel       ★ forms (label ↔ input)
3. getByPlaceholder / getByText
4. getByTestId      — stable, par user-visible nahi
5. css / xpath      — structural, aakhri option
~~~

### A11y dividend (yahi pitch hai)

~~~
getByRole("button", withName("Checkout"))
~~~

- Accessibility tree wahi hai jo screen readers use karte hain. ==getByRole se test pass = blind user US control tak pahunch SAKTA hai.== Aapki E2E suite free mein continuous accessibility smoke test ban gayi
- ~<div onClick>~ dikne mein button hai par uska button role NAHI → ==getByRole("button") fail → aapne asli defect pakda== (keyboard users tab nahi kar sakte, screen readers skip) jo CSS ~div.checkout-btn~ khushi se pass kar deti

### Strictness = silent-bug protection

~~~
// agar DO elements "button Pay" se match karte hain:
getByRole("button", name("Pay"))   // ❌ ERROR: strict mode violation
                                   // disambiguate karna padega
cssSelector(".pay-btn")            // ✅ chup-chaap PEHLA click
~~~

Playwright locators default mein strict hain — ambiguity surface hoti hai, luck se resolve nahi. Selenium ke first-match-wins flakiness ke saalon baad yeh spellcheck lagta hai.

### Filtering aur chaining (powerful part)

~~~
page.getByRole("listitem")
     .filter(hasText("iPhone 15"))
     .getByRole("button", name("Add to cart"));

page.getByRole("row", new Locator.GetByRoleOptions())
     .filter(new Locator.FilterOptions()
        .setHas(page.getByText("CONFIRMED")))
     .first();
~~~

"CONFIRMED" wali row dhoondo, uske andar kaam karo — padhne-layak intent, XPath ancestor ke khel nahi.

### CSS/testId apni jagah kab kamate hain

- ~getByTestId~ — jab text dynamic/multilingual ho (i18n suites: "Pay Now" → "Jetzt zahlen") aur roles ambiguous hon — ==wahi data-testid discipline jo Selenium mein bhi chahiye==
- CSS purely structural zarooraton ke liye (~nth-child~ layouts test SETUP mein, assertions mein nahi)

> INTERVIEW: "Playwright locators stable kaise banate ho?" — "Pehle role/label,
> testId jaan-boojh ke fallback, auto-generated XPath kabhi nahi. Strict mode
> feature hai — ambiguous locators CI mein zor se fail hon, production tests
> mein random click na karein."`,
        diagram: `LOCATOR LADDER (user → structure)

getByRole("button", name:"Pay") ★ a11y tree
getByLabel("Email")              ★ form semantics
getByText("Confirmed")             visible copy
getByTestId("pay-btn")             stable fallback (i18n!)
css(".pay-btn")                    structure — last resort

strict mode: 2 matches = ERROR (good!)
<a11y bonus>: role-located = screen-reader reachable`,
        memoryHook: `Role > Label > Text > TestId > CSS. Query the accessibility tree, catch UX regressions, fail loudly on ambiguity.`,
        hint: `Locators mirror user perception — roles and labels first, structure last.`,
        tags: `playwright, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `What are Playwright codegen and trace viewer? How do they change a QA's daily debugging?`,
        answer: `**Codegen** — record a session, get REAL locator code:

~~~
npx playwright codegen https://staging.app.com
# → writes:
page.getByRole("button", name("Add to cart")).click();
page.getByLabel("Email").fill("qa@test.com");
~~~

**Trace viewer** — a "black box flight recorder" for failed tests:

~~~
npx playwright test --trace on     # (or retain-on-failure)
npx playwright show-trace trace.zip
~~~

Then scrub the timeline: every action, DOM snapshot BEFORE/AFTER each step, network calls, console logs — ==you literally watch the failure happen in slow motion.==

Together: 10× faster "what happened here?" answers.`,
        answerHi: `**Codegen** — session record karo, ASLI locator code lo:

~~~
npx playwright codegen https://staging.app.com
# → likhta hai:
page.getByRole("button", name("Add to cart")).click();
page.getByLabel("Email").fill("qa@test.com");
~~~

**Trace viewer** — fail tests ke liye "black box flight recorder":

~~~
npx playwright test --trace on     # (ya retain-on-failure)
npx playwright show-trace trace.zip
~~~

Timeline scrub karo: har action, har step ke PEHLE/BAAD DOM snapshot, network calls, console logs — ==failure ko slow motion mein dekhte ho.==

Saath mein: "yahan kya hua?" ke jawab 10× fast.`,
        explanation: `### Codegen — the honest workflow

1. ~npx playwright codegen~ → interactive browser + code editor side by side
2. Click through a flow → ==it generates BEST-PRACTICE locators (getByRole etc.), not brittle recordings== — the polar opposite of Selenium IDE's xpath dumps
3. Paste into your test → **then edit**: add assertions, data, cleanup

- Codegen output is a STARTING DRAFT, not a suite: no waits intent, no data strategy, no assertions on business meaning — those are still your brain
- ==Perfect for onboarding: point a new QA at codegen, they're productive day one, learning locators from generated output==

### Trace viewer — the debugging revolution

Configure per-test:

~~~
playwright.config.ts:
use: {
  trace: 'retain-on-failure'   // record, keep only fails
}
~~~

On failure, ~test-results/.../trace.zip~ opens into:

| Timeline scrubber | every action in order, click any step |
|---|---|
| DOM snapshots | page BEFORE and AFTER each action |
| Network log | every request/response with bodies |
| Console | browser errors at each step |
| Source | which line of test code ran |

===The Selenium equivalent of this experience: screenshots (after the fact) + logs + your memory of the run. Trace viewer is a replay.=== The difference between "a witness" and "a camera".

### The daily workflow that changes

**Before (Selenium habit):**
failure → rerun locally → can't reproduce → add screenshots+logging → rerun nightly → maybe catch it → read stack traces

**After (Playwright):**
failure → ~show-trace trace.zip~ → scrub to the failing step → see the DOM, the overlay that appeared, the 500 response → ==file the bug with the exact state, first time==

### Cost control (the grown-up detail)

- ~trace: 'on'~ for everything = heavy artifacts; use ~retain-on-failure~ in CI, ~on~ when hunting
- Video + screenshots also available but trace usually makes both redundant
- Team habit: ==attach trace.zip links to bug reports — devs stop asking "how to reproduce"==

> INTERVIEW: "How do you debug a flaky Playwright test?" — "Rerun with
> ~--trace on~ and ~--repeat-each 10~: trace shows exactly which condition
> raced. Usually it's an app-level race (double render) or a missing
> waitForResponse — the trace makes it visible instead of guessable."`,
        explanationHi: `### Codegen — imaandar workflow

1. ~npx playwright codegen~ → interactive browser + code editor saath-saath
2. Flow pe click karo → ==best-practice locators generate hote hain (getByRole wagairah), brittle recordings nahi== — Selenium IDE ke xpath dumps ka bilkul ulta
3. Test mein paste karo → **phir edit karo**: assertions, data, cleanup jodo

- Codegen output STARTING DRAFT hai, suite nahi: waits intent nahi, data strategy nahi, business meaning ki assertions nahi — woh ab bhi aapka dimaag hai
- ==Onboarding ke liye perfect: naye QA ko codegen do, din ek productive, generated output se locators seekh rahe hain==

### Trace viewer — debugging ka inqilaab

Per-test config:

~~~
playwright.config.ts:
use: {
  trace: 'retain-on-failure'   // record, sirf fails rakho
}
~~~

Failure pe ~test-results/.../trace.zip~ khulta hai:

| Timeline scrubber | har action order mein, koi bhi step click |
|---|---|
| DOM snapshots | har action ke PEHLE aur BAAD page |
| Network log | har request/response bodies ke saath |
| Console | har step pe browser errors |
| Source | test code ki kaunsi line chali |

===Is experience ka Selenium equivalent: screenshots (baad mein) + logs + run ki yaad. Trace viewer replay hai.=== "gawah" aur "camera" ka fark.

### Roz ka workflow jo badalta hai

**Pehle (Selenium aadat):**
failure → locally rerun → reproduce nahi hoti → screenshots+logging jodo → nightly rerun → shayad pakdo → stack traces padho

**Baad (Playwright):**
failure → ~show-trace trace.zip~ → failing step pe scrub → DOM dikhe, jo overlay aaya woh dikhe, 500 response dikhe → ==pehli baar mein exact state ke saath bug file==

### Cost control (bada hua detail)

- sab pe ~trace: 'on'~ = bhaari artifacts; CI mein ~retain-on-failure~, hunt karte waqt ~on~
- Video + screenshots bhi hain par trace aksar dono ko bekaar kar deta hai
- Team aadat: ==bug reports mein trace.zip ka link lagao — devs "reproduce kaise karun" poochna band kar dete hain==

> INTERVIEW: "Flaky Playwright test debug kaise karoge?" — "~--trace on~ aur
> ~--repeat-each 10~ ke saath rerun: trace dikhata hai kaunsi condition race
> kar rahi thi. Aksar app-level race (double render) ya missing waitForResponse
> — trace use guessable ki jagah visible banata hai."`,
        diagram: `CODEGEN:  clicks ──► clean role-based code (draft to edit)
         (IDE-quality locators, free)

TRACE:   test fails ──► trace.zip
              │
   ┌──────────▼───────────┐
   │ timeline ▶ scrub     │
   │ DOM before/after     │
   │ network + console    │
   │ source line          │
   └──────────┬───────────┘
bug report with proof, first try ✓`,
        memoryHook: `Codegen drafts with best-practice locators; trace viewer replays failures step by step, DOM included.`,
        hint: `One writes your first draft, the other replays your failures.`,
        tags: `playwright, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `What are Playwright fixtures? How do they replace the @Before/@After pattern?`,
        answer: `**Fixtures** = built-in, on-demand setup/teardown objects — replacing annotation plumbing:

~~~
// built-in fixtures you get free:
test('checkout', async ({ page, context, request }) => {
  // page: fresh browser page, auto-launched, auto-closed
  // request: API client — no browser needed!
});

// YOUR fixture — e.g., a logged-in page:
test('dashboard', async ({ loggedInPage }) => {
  await loggedInPage.goto('/dashboard');
});
~~~

~~~
// fixtures.ts — setup/teardown in one declaration
export const test = base.test.extend({
  loggedInPage: async ({ page }, use) => {
    await page.goto('/login');
    await page.getByLabel("Email").fill(USER);
    await page.click("text=Sign in");
    await use(page);            // ← test runs HERE
  },                            // ← teardown after
});
~~~

==Fixtures are lazy (only created if used), isolated, composable — the @BeforeMethod inheritance chains you know from TestNG become declarative.==`,
        answerHi: `**Fixtures** = built-in, on-demand setup/teardown objects — annotation plumbing ki jagah:

~~~
// built-in fixtures free mein milte hain:
test('checkout', async ({ page, context, request }) => {
  // page: naya browser page, auto-launch, auto-close
  // request: API client — browser ki zaroorat nahi!
});

// APNA fixture — jaise logged-in page:
test('dashboard', async ({ loggedInPage }) => {
  await loggedInPage.goto('/dashboard');
});
~~~

~~~
// fixtures.ts — setup/teardown ek declaration mein
export const test = base.test.extend({
  loggedInPage: async ({ page }, use) => {
    await page.goto('/login');
    await page.getByLabel("Email").fill(USER);
    await page.click("text=Sign in");
    await use(page);            // ← test YAHAN chalti hai
  },                            // ← baad mein teardown
});
~~~

==Fixtures lazy (use tabhi bante), isolated, composable hain — TestNG ke @BeforeMethod inheritance chains declarative ban jaate hain.==`,
        explanation: `### Coming from TestNG: the translation

| TestNG habit | Playwright fixture |
|---|---|
| ~@BeforeMethod~ create driver | ~page~ fixture — free |
| ~@AfterMethod~ quit | automatic teardown |
| Base-class inheritance ladder | ~test.extend({yourFixture})~ |
| ThreadLocal for parallel | worker isolation built-in |
| ~@DataProvider~ | loops / fixture arrays |

===The conceptual upgrade: TestNG runs your setup for EVERY test whether needed or not; fixtures are LAZY — a test that doesn't ask for ~loggedInPage~ never pays for login.===

### The killer fixture: authenticated state via storageState (login ONCE)

~~~
// auth.setup.ts — one login per WORKER, stored:
test('authenticate', async ({ page }) => {
  await page.goto('/login');
  await performLogin(page);
  await page.context()
      .storageState({ path: 'state.json' });   // cookies+localStorage
});

// playwright.config.ts:
use: { storageState: 'state.json' }   // every test starts LOGGED IN
~~~

==The biggest suite-speed lever: 200 tests stop paying 200 logins.== (The Playwright equivalent of what you'd hack into @BeforeSuite in TestNG, but native and parallel-safe.)

### Composition: fixtures using fixtures

~~~
const test = base.test.extend({
  seededCart: async ({ loggedInPage, request }, use) => {
    await request.post('/api/cart', { data: items });  // API seeding!
    await loggedInPage.goto('/cart');
    await use(loggedInPage);
  },
});
~~~

API-data-arrangement as a fixture — the hybrid pattern, now declarative.

### The auto-fixture (run for every test, implicitly)

~~~
test.extend({
  auto: [async ({}, use) => {
    startTiming();
    await use();
    attachTiming();          // after every test, invisibly
  }, { auto: true }],
});
~~~

> INTERVIEW: "Fixture vs beforeEach?" — fixtures compose and lazy-load and
> clean up their OWN scope; beforeEach always runs, fights inheritance, and
> can't be parameterized per-dependency. Same job, better economics.`,
        explanationHi: `### TestNG se aaye ho to: translation

| TestNG aadat | Playwright fixture |
|---|---|
| ~@BeforeMethod~ driver banao | ~page~ fixture — free |
| ~@AfterMethod~ quit | automatic teardown |
| Base-class inheritance seedhi | ~test.extend({yourFixture})~ |
| Parallel ke liye ThreadLocal | worker isolation built-in |
| ~@DataProvider~ | loops / fixture arrays |

===Conceptual upgrade: TestNG aapka setup HAR test ke liye chalata hai chahiye ya nahi; fixtures LAZY hain — jo test ~loggedInPage~ nahi maangti woh login ka daan nahi deti.===

### Killer fixture: storageState se authenticated state (login EK baar)

~~~
// auth.setup.ts — per WORKER ek login, stored:
test('authenticate', async ({ page }) => {
  await page.goto('/login');
  await performLogin(page);
  await page.context()
      .storageState({ path: 'state.json' });   // cookies+localStorage
});

// playwright.config.ts:
use: { storageState: 'state.json' }   // har test LOGGED IN shuru
~~~

==Suite-speed ka sabse bada lever: 200 tests 200 logins ka daan band.== (Wahi jo TestNG mein ~@BeforeSuite~ mein jhaankа, par native aur parallel-safe.)

### Composition: fixtures ke andar fixtures

~~~
const test = base.test.extend({
  seededCart: async ({ loggedInPage, request }, use) => {
    await request.post('/api/cart', { data: items });  // API seeding!
    await loggedInPage.goto('/cart');
    await use(loggedInPage);
  },
});
~~~

API-data-arrangement ek fixture ban gaya — hybrid pattern, ab declarative.

### Auto-fixture (har test pe implicit)

~~~
test.extend({
  auto: [async ({}, use) => {
    startTiming();
    await use();
    attachTiming();          // har test ke baad, binа dikhe
  }, { auto: true }],
});
~~~

> INTERVIEW: "Fixture vs beforeEach?" — fixtures compose aur lazy-load hote
> hain aur apna scope khud saaf karte hain; beforeEach hamesha chalta hai,
> inheritance se ladta hai, aur per-dependency parameterize nahi hota. Same
> kaam, behtar economics.`,
        diagram: `TESTNG → PLAYWRIGHT FIXTURES

@BeforeMethod ──► { page }            (free, lazy)
inheritance ────► test.extend({ ... }) (compose)
ThreadLocal ────► worker isolation     (built-in)
login every test ► storageState        (login once/worker)

fixture lifecycle:
  create ──► use(page) ──► test runs ──► teardown
  (only if the test ASKS for it)`,
        memoryHook: `Fixtures: lazy, composable, self-cleaning. storageState kills the per-test login tax.`,
        hint: `Declarative setup/teardown, lazy and composable — the @Before/@After killer.`,
        tags: `playwright, frequently-asked`,
        difficulty: `HARD`,
      },
      {
        question: `How do you combine UI and API testing in one Playwright test? (the hybrid pattern)`,
        answer: `The ~request~ fixture is a full API client — use it beside ~page~:

~~~
test('order appears in history', async ({ page, request }) => {
  // 1. ARRANGE via API — fast, no UI clicking
  const res = await request.post('/api/orders', {
    data: { sku: 'TSHIRT-42', qty: 2 }
  });
  const { orderId } = await res.json();

  // 2. VERIFY via UI — the part users actually see
  await page.goto(\`/orders/\${orderId}\`);
  await expect(page.getByTestId('status'))
    .toHaveText('CONFIRMED');

  // 3. CLEANUP via API
  await request.delete(\`/api/orders/\${orderId}\`);
});
~~~

==API arranges, UI verifies, API cleans — minutes become seconds.==`,
        answerHi: `~request~ fixture ek poora API client hai — ~page~ ke saath use karo:

~~~
test('order history mein dikhe', async ({ page, request }) => {
  // 1. API se ARRANGE — fast, UI click nahi
  const res = await request.post('/api/orders', {
    data: { sku: 'TSHIRT-42', qty: 2 }
  });
  const { orderId } = await res.json();

  // 2. UI se VERIFY — jo users sach mein dekhte hain
  await page.goto(\`/orders/\${orderId}\`);
  await expect(page.getByTestId('status'))
    .toHaveText('CONFIRMED');

  // 3. API se CLEANUP
  await request.delete(\`/api/orders/\${orderId}\`);
});
~~~

==API arrange karta hai, UI verify karta hai, API saaf karta hai — minute second ban jaate hain.==`,
        explanation: `### Why hybrid is THE professional pattern

Pure-UI suites die of their own weight: every test logs in via UI, creates data via UI, navigates via UI — ==95% of test time spent on ARRANGEMENT, 5% on the assertion.== The hybrid moves arrangement to the API (milliseconds) and spends browser time only on what only a browser can prove.

### The three roles, formalized

| Phase | Tool | Why |
|---|---|---|
| Arrange (data setup) | ~request~ / REST Assured | fast, deterministic |
| Act + Assert (user value) | ~page~ | pixels & interaction are the product |
| Cleanup | API | no UI clicks to delete rows |

### Level 2: API responses DURING UI actions (interception)

~~~
// assert the FRONTEND fired the right API call on checkout:
const orderApi = page.waitForResponse(resp =>
  resp.url().includes('/api/orders') && resp.status() === 201);

await page.getByRole("button", name("Place order")).click();

const resp = await orderApi;
expect((await resp.json()).coupon).toBe('SAVE100');
~~~

- ==Asserting both the API contract AND the UI outcome in ONE test = integration-grade confidence in an E2E test.==
- Reverse: ~page.route()~ to MOCK an API for UI edge cases:

~~~
// simulate payment decline without touching real gateway
await page.route('**/api/payments', route =>
  route.fulfill({ json: { status: 'DECLINED' } }));
await page.getByRole("button", name("Pay")).click();
await expect(page.getByText("Payment failed"))
  .toBeVisible();
~~~

===Mocked-UI tests are fast and deterministic — but remember: you're testing the UI's handling of a PROMISED response, not the API itself. Keep a smaller true-API suite for contract.===

### Level 3: API-only tests (no browser at all)

~~~
test('GET orders contract', async ({ request }) => {
  const r = await request.get('/api/orders?page=1');
  expect(r.status()).toBe(200);
  const body = await r.json();
  expect(body.items.length).toBeLessThanOrEqual(25);
});
~~~

No browser startup → ==thousands of these run in minutes — the broad base of your pyramid.==

### The suite shape this produces

~~~
API-only contract tests      (many, seconds)
Hybrid E2E critical flows    (top 20 journeys, minutes)
Mocked-UI edge cases         (declines, errors, timeouts)
100% pure UI everything      (dead — buried, mourned)
~~~

> INTERVIEW: "What do you test where?" — "Business rules and contracts at API
> level (fast, broad), the top user journeys through the real UI (thin), and
> UI error-handling via mocked responses. The browser is for proving user
> experience — not for typing test data."`,
        explanationHi: `### Hybrid professional pattern kyun hai

Pure-UI suites apne hi wajan se marti hain: har test UI se login, UI se data banaо, UI se navigate — ==95% time ARRANGEMENT, 5% assertion.== Hybrid arrangement ko API pe le jaata hai (milliseconds) aur browser time sirf us pe jo sirf browser sabit kar sakta hai.

### Teen roles, formal

| Phase | Tool | Kyun |
|---|---|---|
| Arrange (data setup) | ~request~ / REST Assured | fast, deterministic |
| Act + Assert (user value) | ~page~ | pixels aur interaction hi product hai |
| Cleanup | API | rows delete karne ke liye UI click nahi |

### Level 2: UI actions ke DARMYAN API responses (interception)

~~~
// checkout pe frontend ne sahi API call fire ki ya nahi:
const orderApi = page.waitForResponse(resp =>
  resp.url().includes('/api/orders') && resp.status() === 201);

await page.getByRole("button", name("Place order")).click();

const resp = await orderApi;
expect((await resp.json()).coupon).toBe('SAVE100');
~~~

- ==EK test mein API contract AUR UI outcome — E2E test mein integration-grade bharosa.==
- Ulta: ~page.route()~ se UI edge cases ke liye API MOCK:

~~~
// asli gateway chhue bina payment decline simulate
await page.route('**/api/payments', route =>
  route.fulfill({ json: { status: 'DECLINED' } }));
await page.getByRole("button", name("Pay")).click();
await expect(page.getByText("Payment failed"))
  .toBeVisible();
~~~

===Mocked-UI tests fast aur deterministic hain — par yaad rakho: aap UI ka PROMISED response handle karna test kar rahe ho, API khud nahi. Contract ke liye chhoti sachchi API suite rakho.===

### Level 3: API-only tests (browser zero)

~~~
test('GET orders contract', async ({ request }) => {
  const r = await request.get('/api/orders?page=1');
  expect(r.status()).toBe(200);
  const body = await r.json();
  expect(body.items.length).toBeLessThanOrEqual(25);
});
~~~

Browser startup nahi → ==hazaaron minute mein — pyramid ka mota base.==

### Isse suite ka shape jo banta hai

~~~
API-only contract tests      (bahut, seconds)
Hybrid E2E critical flows    (top 20 journeys, minutes)
Mocked-UI edge cases         (decline, error, timeout)
100% pure UI sab kuch        (murda — dafna do)
~~~

> INTERVIEW: "Kya kahan test karte ho?" — "Business rules aur contracts API
> level pe (fast, broad), top user journeys asli UI se (patli), aur UI
> error-handling mocked responses se. Browser user experience sabit karne ke
> liye hai — test data type karne ke liye nahi."`,
        diagram: `HYBRID TEST ANATOMY

request.post(/api/orders) ──► data ready (ms)
        │
page.goto(/orders/123)   ──► user view
expect .toHaveText        ──► PROOF
        │
request.delete(...)       ──► cleanup (ms)

interception bonus:
waitForResponse → assert UI fired the right call
page.route(mock)  → test UI against DECLINED/timeout`,
        memoryHook: `API arranges, UI verifies, API cleans. Intercept to prove, mock to simulate.`,
        hint: `One fixture each: request for data, page for proof — plus route mocking for edge cases.`,
        tags: `playwright, hybrid, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Playwright config essentials: browsers, headless, parallel workers, retries, projects. What are YOUR settings for CI?`,
        answer: `~~~
export default defineConfig({
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,     // retry only in CI
  workers: process.env.CI ? 4 : undefined, // fixed in CI, local default
  reporter: [['html', { open: 'never' }],
             ['list']],

  use: {
    baseURL: 'https://staging.app.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',                      // trace covers it
  },

  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'mobile',   use: devices['iPhone 13'] },
    { name: 'api-only', testMatch: '**/api/**.spec.ts' },
  ],
});
~~~

==The CI-vs-local split is the pro move: local = fast feedback (no retries), CI = resilience (retries 2, fixed workers, traces on failure).==`,
        answerHi: `~~~
export default defineConfig({
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,     // retry sirf CI mein
  workers: process.env.CI ? 4 : undefined, // CI mein fixed, local default
  reporter: [['html', { open: 'never' }],
             ['list']],

  use: {
    baseURL: 'https://staging.app.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',                      // trace kaafi hai
  },

  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'mobile',   use: devices['iPhone 13'] },
    { name: 'api-only', testMatch: '**/api/**.spec.ts' },
  ],
});
~~~

==CI-vs-local ka bantwara pro move hai: local = fast feedback (retry nahi), CI = resilience (retries 2, fixed workers, traces on failure).==`,
        explanation: `### Each knob, and the reasoning (interviews want the WHY)

**~workers~** — parallel test processes:
- Local: default (= CPU/2) — leave it
- CI: ==FIX the number== (4, or machine-based) — "works on my CI credit" chaos comes from auto-scaling workers against constrained runners
- Playwright runs tests in the same file SEQUENTIALLY by default (stable), different files in parallel (fast) — a sane default most people don't know

**~retries~** — same flake discipline as TestNG:
- 0 locally (see flakes immediately), 2 in CI (don't page people at 2 AM for one timing race)
- Retry-passed tests appear "flaky" (yellow) in the HTML report — ==keep that visible; it's your flake-rate data source==

**~projects~** — the multi-config superpower:

~~~
projects: [
  { name: 'chromium',      use: ... },
  { name: 'firefox',       use: ... },
  { name: 'webkit',        use: ... },        // Safari engine!
  { name: 'mobile-chrome', use: devices['Pixel 7'] },
  { name: 'api',           testMatch: '**/api/**', use: { ... } },
]
~~~

- One test file runs across every project — ==cross-browser via config, not a rewrite
- API-only tests get their own project (no browser overhead) — the pyramid base again

**~reporter~** — HTML for humans (self-contained, attach to CI artifacts), list/junit for machines (Jenkins graphs)

**~baseURL~** — env switch via ~PLAYWRIGHT_BASE_URL~ env var; ==zero hardcoded URLs in tests==

### The ~--headed~ / ~--debug~ extras

~~~
npx playwright test --headed        # watch it run
npx playwright test --debug         # inspector + step-through
npx playwright test --ui            # time-travel UI mode
~~~

==--ui mode is the local dev superpower: watch, hover DOM, edit, re-run just that test — adoption of the suite inside dev teams skyrockets when devs discover this.==

### CI headless truth

CI is headless by default — but "headless" differs subtly from headed (fonts, GPU). Docker images ~mcr.microsoft.com/playwright~ ship the matching browsers+deps — ==pin the image version to your @playwright/test version or CI breaks randomly on updates.==

> INTERVIEW: "Suite slow in CI, fast locally?" — check: workers fixed? trace
> 'on' instead of retain-on-failure? video+screenshots both on? CI runner
> underpowered for the fixed worker count? Usually it's artifacts overhead, not
> the tests.`,
        explanationHi: `### Har knob, aur reasoning (interviewer WHY chahte hain)

**~workers~** — parallel test processes:
- Local: default (= CPU/2) — chhod do
- CI: ==number FIX karo== (4, ya machine ke hisaab se) — "meri CI credit pe chalta hai" wala hungama constrained runners ke against auto-scale hote workers se aata hai
- Playwright same file ke tests default mein SEQUENTIAL chalata hai (stable), alag files parallel (fast) — samajhdaar default jo zyada log nahi jaante

**~retries~** — wahi flake discipline jo TestNG mein:
- Local 0 (flakes turant dikhen), CI mein 2 (raat 2 baje ek timing race ke liye log ko na jagao)
- Retry-passed tests HTML report mein "flaky" (peeli) dikhti hain — ==woh visible rakho; woh aapka flake-rate data source hai==

**~projects~** — multi-config superpower:

~~~
projects: [
  { name: 'chromium',      use: ... },
  { name: 'firefox',       use: ... },
  { name: 'webkit',        use: ... },        // Safari engine!
  { name: 'mobile-chrome', use: devices['Pixel 7'] },
  { name: 'api',           testMatch: '**/api/**', use: { ... } },
]
~~~

- Ek test file har project pe chalti hai — ==config se cross-browser, rewrite nahi
- API-only tests ka apna project (browser overhead zero) — phir se pyramid ka base

**~reporter~** — HTML insaano ke liye (self-contained, CI artifacts mein), list/junit machines ke liye (Jenkins graphs)

**~baseURL~** — ~PLAYWRIGHT_BASE_URL~ env se env switch; ==tests mein hardcoded URL zero==

### ~--headed~ / ~--debug~ extras

~~~
npx playwright test --headed        # chalte dekho
npx playwright test --debug         # inspector + step-through
npx playwright test --ui            # time-travel UI mode
~~~

==--ui mode local dev ka superpower hai: dekho, DOM hover karo, edit karo, wahi test rerun — jab devs yeh khoj lete hain to suite ki adoption dev teams mein aasman chhooti hai.==

### CI headless sach

CI default mein headless hai — par headless aur headed mein patla fark hai (fonts, GPU). Docker images ~mcr.microsoft.com/playwright~ matching browsers+deps deti hain — ==image version ko @playwright/test version se pin karo warna CI update pe random tootegi.==

> INTERVIEW: "Suite CI mein slow, local fast?" — check: workers fixed? trace
> 'on' retain-on-failure ki jagah? video+screenshots dono on? CI runner fixed
> workers ke liye kamzor? Aksar artifacts ka overhead hota hai, tests nahi.`,
        diagram: `CONFIG = POLICY

local:  workers=auto │ retries 0 │ list
        ▼ fast feedback, see flakes raw
CI:     workers=4 fix │ retries 2 │ html+trace
        ▼ resilient nights, flaky=yellow

projects: chromium │ firefox │ webkit
          mobile   │ api-only (no browser)
reports:  html (humans) + junit (Jenkins)
env:      PLAYWRIGHT_BASE_URL — zero hardcode`,
        memoryHook: `Local fast and honest, CI fixed and forgiving. Projects = cross-browser by config. Traces on failure, video off.`,
        hint: `Local vs CI split, fixed workers, retries 2 in CI, traces only on failure, projects for browsers.`,
        tags: `playwright, config, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Playwright assertions: what's special about expect()? Name the ones you use daily.`,
        answer: `Playwright asserts are **auto-retrying** — they poll until true or timeout (no more assert-before-render false fails):

~~~
await expect(page.getByRole('heading'))
  .toHaveText('Order Confirmed');      // retries ~100ms until 30s

await expect(page.getByTestId('cart-count'))
  .toHaveText('3');                    // string compare, built-in

await expect(page.locator('.result-card'))
  .toHaveCount(25);                    // list settled

await expect(page).toHaveURL(/orders\/\d+/);
await expect(locator).toBeVisible();
await expect(locator).toBeEnabled();
await expect(locator).toHaveAttribute('href', '/help');
await expect(locator).toContainText('CONFIRMED');
~~~

==Soft assertions (~expect.soft~) let a test collect ALL failures, not die on the first — one run, full damage report.==`,
        answerHi: `Playwright asserts **auto-retrying** hain — true ya timeout tak poll karti hain (render-se-pehle-assert wali false fail band):

~~~
await expect(page.getByRole('heading'))
  .toHaveText('Order Confirmed');      // ~100ms pe 30s tak retry

await expect(page.getByTestId('cart-count'))
  .toHaveText('3');                    // built-in string compare

await expect(page.locator('.result-card'))
  .toHaveCount(25);                    // list settle hui

await expect(page).toHaveURL(/orders\/\d+/);
await expect(locator).toBeVisible();
await expect(locator).toBeEnabled();
await expect(locator).toHaveAttribute('href', '/help');
await expect(locator).toContainText('CONFIRMED');
~~~

==Soft assertions (~expect.soft~) test ko SAARE failures collect karne deti hain, pehle pe marna nahi — ek run, poora damage report.==`,
        explanation: `### Why auto-retry changes assertion philosophy

Selenium pattern: ~getText()~ → assert → (page not updated yet?) → FALSE FAILURE → add sleep → rerun... Playwright inverts it:

~~~
// Selenium: snapshot assert (races the render)
Assert.assertEquals(el.getText(), "Confirmed");

// Playwright: watch the target until it matches
await expect(el).toHaveText("Confirmed");
~~~

==The assertion IS a wait. Your "waits layer" from Selenium merges into the asserts themselves.==

### The daily dozen (know these cold)

| Assertion | Use |
|---|---|
| ~toHaveText(s)~ | exact text match |
| ~toContainText(s)~ | partial (dynamic parts around it) |
| ~toHaveCount(n)~ | lists finished loading |
| ~toBeVisible() / toBeHidden()~ | element state |
| ~toBeEnabled() / toBeDisabled()~ | form logic (Pay disabled until T&C) |
| ~toHaveURL(pattern)~ | redirects asserted |
| ~toHaveAttribute(name, val)~ | href, data-* |
| ~toHaveValue(v)~ | input field value |
| ~toBeChecked()~ | checkboxes |
| ~toHaveClass(pattern)~ | state classes (~.error~, ~.active~) |
| ~toHaveScreenshot()~ | visual regression (pixel diff) |
| ~expect.poll(() => api())~ | wait on NON-page state |

### expect.poll — asserting beyond the page

~~~
// DB/API state settled? poll it:
await expect.poll(async () =>
  (await request.get(\`/api/orders/\${id}\`)).status()
).toBe(200);
~~~

Assert on API responses, DB checks via process — the async world beyond the DOM.

### Soft asserts — the report-shaped feature

~~~
test('profile page', async ({ page }) => {
  await page.goto('/profile');
  await expect.soft(page.getByTestId('name'))
    .toHaveText('Riya');
  await expect.soft(page.getByTestId('plan'))
    .toHaveText('PREMIUM');    // both checked even if first fails
});
~~~

==Perfect for page-content tests: one run reports everything wrong with the page, not one issue per run.==

### Visual regression (the showstopper feature)

~~~
await expect(page).toHaveScreenshot('checkout.png');
// pixel-diff on every run; diffs highlighted, updateable:
npx playwright test --update-snapshots
~~~

Careers of UI-regression catchers in one line — but keep masks/margins tolerant (~maxDiffPixels~) or animation noise drives you mad.

> INTERVIEW: "What if an element keeps flipping text?" — combine
> ~toContainText~ (stable substring) or assert the API call fired
> (~waitForResponse~) instead of the flickering UI copy — assert the STABLE
> truth, not the visual noise.`,
        explanationHi: `### Auto-retry assertion philosophy kyun badalta hai

Selenium pattern: ~getText()~ → assert → (page update nahi hua?) → FALSE FAILURE → sleep jodo → rerun... Playwright ulta karta hai:

~~~
// Selenium: snapshot assert (render se race)
Assert.assertEquals(el.getText(), "Confirmed");

// Playwright: target ko match hone tak dekho
await expect(el).toHaveText("Confirmed");
~~~

==Assertion HI wait hai. Selenium wali "waits layer" asserts mein samā jaati hai.==

### Daily dozen (yeh thanda yaad rakho)

| Assertion | Use |
|---|---|
| ~toHaveText(s)~ | exact text match |
| ~toContainText(s)~ | partial (aas-paas dynamic parts) |
| ~toHaveCount(n)~ | list load complete |
| ~toBeVisible() / toBeHidden()~ | element state |
| ~toBeEnabled() / toBeDisabled()~ | form logic (T&C tak Pay disabled) |
| ~toHaveURL(pattern)~ | redirects assert |
| ~toHaveAttribute(name, val)~ | href, data-* |
| ~toHaveValue(v)~ | input ki value |
| ~toBeChecked()~ | checkboxes |
| ~toHaveClass(pattern)~ | state classes (~.error~, ~.active~) |
| ~toHaveScreenshot()~ | visual regression (pixel diff) |
| ~expect.poll(() => api())~ | page ke bahar ka state |

### expect.poll — page se aage assert karna

~~~
// DB/API state settle hui? poll karo:
await expect.poll(async () =>
  (await request.get(\`/api/orders/\${id}\`)).status()
).toBe(200);
~~~

API responses, DB checks via process pe assert — DOM se aage ki async duniya.

### Soft asserts — report-shaped feature

~~~
test('profile page', async ({ page }) => {
  await page.goto('/profile');
  await expect.soft(page.getByTestId('name'))
    .toHaveText('Riya');
  await expect.soft(page.getByTestId('plan'))
    .toHaveText('PREMIUM');    // pehla fail, phir bhi dono check
});
~~~

==Page-content tests ke liye perfect: ek run page ki SAARI galtiyan batata hai, ek run mein ek nahi.==

### Visual regression (showstopper feature)

~~~
await expect(page).toHaveScreenshot('checkout.png');
// har run pe pixel-diff; diff highlight, updateable:
npx playwright test --update-snapshots
~~~

UI-regression pakadne wali poori duniya ek line mein — par masks/margins tolerant rakho (~maxDiffPixels~) warna animation ka shor pagal kar dega.

> INTERVIEW: "Element baar-baar text flip karta hai?" — ~toContainText~
> (stable substring) combine karo ya API call fire hona assert karo
> (~waitForResponse~) flickering UI copy ki jagah — STABLE truth assert karo,
> visual shor nahi.`,
        diagram: `ASSERT = WAIT (the inversion)

Selenium:  getText → assert → race → sleep 😩
Playwright: expect(el).toHaveText(x)
             └─ polls until true / timeout ✓

daily: toHaveText │ toContainText │ toHaveCount
       toBeVisible/Enabled │ toHaveURL │ toHaveValue
power: expect.poll(api) │ expect.soft (collect all)
       toHaveScreenshot (visual regression)`,
        memoryHook: `Assertions that wait: toHaveText/Count/URL/Value, visible/enabled, poll for APIs, soft for full damage reports.`,
        hint: `Auto-retrying matchers — the assertion is the wait.`,
        tags: `playwright, assertions, frequently-asked`,
        difficulty: `MEDIUM`,
      },
    ],
  },
]
