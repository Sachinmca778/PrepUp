import type { SeedQuestion } from './types'

// Extra questions for topics 35 & 36 — keyed by exact topic name.
export const qa12: Record<string, SeedQuestion[]> = {
  '35. QA: TestNG & Framework Design': [
    {
      question: `What is testng.xml? Walk me through its structure — what all can you control from it?`,
      answer: `TestNG's **suite config file** — you control WHAT runs and HOW, without touching Java code:

- **What**: which classes/groups/packages run (~<classes>~, ~<groups>~, ~<packages>~)
- **How**: parallelism (~parallel="tests"~, ~thread-count="4"~), listeners, parameters (~<parameter>~)
- **Suites**: separate files per need — ~smoke.xml~, ~regression.xml~, ~nightly.xml~

~~~
<suite name="Smoke" parallel="tests" thread-count="4">
  <listeners><listener class-name="com.qa.ExtentListener"/></listeners>
  <test name="chrome"><classes><class name="com.qa.tests.CheckoutTest"/></classes></test>
</suite>
~~~

==testng.xml is the remote control of the suite — no recompile to change what runs.==`,
      answerHi: `TestNG ka **suite config file** — kya chalega aur KAISE, sab bina Java code chhue:

- **Kya**: kaunsi classes/groups/packages chalengi (~<classes>~, ~<groups>~, ~<packages>~)
- **Kaise**: parallel (~parallel="tests"~, ~thread-count="4"~), listeners, parameters (~<parameter>~)
- **Suites**: zarurat ke hisaab se alag files — ~smoke.xml~, ~regression.xml~, ~nightly.xml~

~~~
<suite name="Smoke" parallel="tests" thread-count="4">
  <listeners><listener class-name="com.qa.ExtentListener"/></listeners>
  <test name="chrome"><classes><class name="com.qa.tests.CheckoutTest"/></classes></test>
</suite>
~~~

==testng.xml suite ka remote control hai — kya chalana hai badalne ke liye recompile nahi.==`,
      explanation: `### The wedding invite analogy

Your test classes are guests; testng.xml is the **invitation card**: who is invited (classes), which table they sit at (tests), the order of events, and rules like "two events in parallel". The guests do not change — the card decides the ceremony.

### Anatomy, block by block

~~~
<suite name="Regression" verbose="1"
       parallel="methods" thread-count="4">      <- HOW it runs

  <listeners>
    <listener class-name="com.qa.listeners.ScreenshotListener"/>
  </listeners>

  <parameter name="env" value="qa"/>             <- feeds @Parameters("env")

  <test name="core-flows">
    <groups>
      <run>
        <include name="smoke"/>
        <exclude name="broken"/>
      </run>
    </groups>
    <classes>
      <class name="com.qa.tests.LoginTest"/>
      <class name="com.qa.tests.CheckoutTest">
        <methods>
          <include name="payWithUpi"/>
          <exclude name="flakyCod"/>            <- quarantine 1 method only
        </methods>
      </class>
    </classes>
  </test>
</suite>
~~~

### What each knob buys you

| Knob | Use |
|---|---|
| ~parallel="methods"~ + ~thread-count~ | methods run concurrently (needs ThreadLocal driver) |
| ~<groups>~ include/exclude | smoke vs regression from the SAME code |
| ~<parameter>~ + ~@Parameters~ | env/url from XML, not code |
| ~<packages>~ | run every class in a package, no listing |
| Multiple ~<test>~ blocks | group configs (e.g., "db-tests" vs "ui-tests") |

### Running it

~~~
mvn test -Dsurefire.suiteXmlFiles=src/test/resources/smoke.xml
~~~

In CI, the pipeline stage chooses the XML: PR builds run ~smoke.xml~ (8 min), the nightly job runs ~regression.xml~ (70 min).

> WARNING: ~parallel="methods"~ with a **static** WebDriver = every thread fights
> over one browser. The rule: one driver per thread via ~ThreadLocal<WebDriver>~
> — say this in the interview before they ask.`,
      explanationHi: `### Shadi ke card wali analogy

Test classes mehman hain; testng.xml **invitation card** hai: kaun aaya (classes), kis table pe baithega (tests), events ka order, aur rules jaise "do events parallel". Mehman nahi badle — card ceremony decide karta hai.

### Anatomy, block by block

~~~
<suite name="Regression" verbose="1"
       parallel="methods" thread-count="4">      <- KAISE chalega

  <listeners>
    <listener class-name="com.qa.listeners.ScreenshotListener"/>
  </listeners>

  <parameter name="env" value="qa"/>             <- @Parameters("env") ko khilata hai

  <test name="core-flows">
    <groups>
      <run>
        <include name="smoke"/>
        <exclude name="broken"/>
      </run>
    </groups>
    <classes>
      <class name="com.qa.tests.LoginTest"/>
      <class name="com.qa.tests.CheckoutTest">
        <methods>
          <include name="payWithUpi"/>
          <exclude name="flakyCod"/>            <- sirf 1 method quarantine
        </methods>
      </class>
    </classes>
  </test>
</suite>
~~~

### Har knob kya detaa hai

| Knob | Use |
|---|---|
| ~parallel="methods"~ + ~thread-count~ | methods saath chalte hain (ThreadLocal driver chahiye) |
| ~<groups>~ include/exclude | same code se smoke vs regression |
| ~<parameter>~ + ~@Parameters~ | env/url XML se, code se nahi |
| ~<packages>~ | package ki har class chalao, list likhe bina |
| Kai ~<test>~ blocks | configs ka grouping (jaise "db-tests" vs "ui-tests") |

### Chalana

~~~
mvn test -Dsurefire.suiteXmlFiles=src/test/resources/smoke.xml
~~~

CI mein pipeline stage XML choose karti hai: PR build ~smoke.xml~ (8 min), nightly ~regression.xml~ (70 min).

> WARNING: ~parallel="methods"~ **static** WebDriver ke saath = har thread ek
> browser pe ladai. Rule: har thread ka apna driver, ~ThreadLocal<WebDriver>~
> se — interview mein poochne se PEHLE bol do.`,
      diagram: `Suite hierarchy

<suite>                      the run: Regression
  ├── <listeners>            report + screenshot hooks
  ├── <parameter>            env=qa -> @Parameters("env")
  └── <test name="core">     a batch (can have own params/parallel)
        ├── <groups>         smoke in, broken out
        └── <classes>
              └── <class> LoginTest
                    └── <methods> include/exclude single methods

mvn test -Dsurefire.suiteXmlFiles=smoke.xml   <- pick the remote control`,
      memoryHook: `Suite -> test -> classes -> methods, with groups and parameters steering from XML.`,
      hint: `How do you run only the smoke-tagged tests from 50 test classes without changing code?`,
      tags: `testng, framework, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '<suite name="Smoke" parallel="tests" thread-count="4">\n\n  <listeners>\n    <listener class-name="com.qa.listeners.ReportListener"/>\n  </listeners>\n\n  <parameter name="env" value="qa"/>\n\n  <test name="smoke-core">\n    <groups>\n      <run>\n        <include name="smoke"/>\n      </run>\n    </groups>\n    <classes>\n      <class name="com.qa.tests.LoginTest"/>\n      <class name="com.qa.tests.CheckoutTest">\n        <methods>\n          <exclude name="temporarilyBrokenCod"/>\n        </methods>\n      </class>\n    </classes>\n  </test>\n</suite>\n\n// In Java: pick up the env parameter\n@Parameters("env")\n@BeforeMethod\npublic void setUp(String env) {\n    DriverFactory.init(env);   // qa | staging | prod-read-only\n}',
    },
    {
      question: `PageFactory (@FindBy) vs plain Page Object Model with explicit waits — which do you use and why?`,
      answer: `Both are POM; the difference is **how elements get found**:

- **PageFactory**: ~@FindBy~ annotations + ~initElements~, elements are lazy proxies
- **Plain POM**: ~By~ locators as fields, you call ~findElement~ + explicit waits yourself

~~~
@FindBy(id = "user") WebElement user;      // factory
By user = By.id("user");                   // plain
~~~

==Modern consensus: plain POM + explicit waits — PageFactory's proxying hides timing and confuses debugging. Know both; recommend explicit waits.==`,
      answerHi: `Dono POM hain; farak ye hai ki **elements kaise milte hain**:

- **PageFactory**: ~@FindBy~ annotations + ~initElements~, elements lazy proxies
- **Plain POM**: ~By~ locators fields hote hain, aap khud ~findElement~ + explicit wait lagate ho

~~~
@FindBy(id = "user") WebElement user;      // factory
By user = By.id("user");                   // plain
~~~

==Aaj ka consensus: plain POM + explicit waits — PageFactory ka proxying timing chhupata hai aur debugging confuse karta hai. Dono jaano; explicit waits recommend karo.==`,
      explanation: `### The travel-agent analogy

PageFactory is a travel agent: you ask for "the element" and they fetch it — convenient, but you never know WHEN they actually called the hotel (lazy proxy — the lookup happens at action time, invisibly). Plain POM is booking directly: you see every call, every timestamp, every wait. When something goes wrong at 2 AM, direct booking is easier to debug.

### Side by side

~~~
// PageFactory flavour
public class LoginPage {
    @FindBy(id = "username") WebElement username;
    @FindBy(id = "password") WebElement password;
    @FindBy(id = "submit")   WebElement login;

    public LoginPage(WebDriver driver) {
        PageFactory.initElements(driver, this);
    }
    public void login(String u, String p) {
        username.sendKeys(u);      // proxy finds it NOW (implicitly)
        password.sendKeys(p);
        login.click();
    }
}

// Plain POM flavour
public class LoginPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    private final By username = By.id("username");
    private final By password = By.id("password");
    private final By login    = By.id("submit");

    public LoginPage(WebDriver driver) {
        this.driver = driver;
        this.wait   = new WebDriverWait(driver, Duration.ofSeconds(10));
    }
    public void login(String u, String p) {
        wait.until(ExpectedConditions.visibilityOfElementLocated(username)).sendKeys(u);
        wait.until(ExpectedConditions.elementToBeClickable(login)).click();
    }
}
~~~

### The honest comparison

| | PageFactory | Plain POM |
|---|---|---|
| Boilerplate | less (annotations) | a bit more |
| Timing control | hidden in proxy | explicit, visible |
| Dynamic locators (row 5 of a table) | clumsy | natural — build ~By~ on the fly |
| Debugging a slow find | harder (where did it wait?) | obvious (the wait line) |
| Stale handling | ~AjaxElementLocatorFactory~ helps | you handle with ~refreshed()~ |

### What to say in the interview

1. "I have used both. I prefer plain POM with explicit waits because ==timing is visible and dynamic elements compose cleanly==."
2. Mention ~AjaxElementLocatorFactory~ (PageFactory + a time budget per find) — shows you know the tool, not just the opinion
3. Never say "PageFactory is deprecated" — it is not; it is a style choice

> TIP: The killer follow-up: "How do you wait for row N of a dynamic table with
> PageFactory?" — you cannot parametrize ~@FindBy~ per row cleanly; with plain
> POM it is one line: ~By.xpath("//tr[" + n + "]/td[2]")~.`,
      explanationHi: `### Travel-agent wali analogy

PageFactory travel agent hai: aap "element" maangte ho, woh laa deta hai — aaraam hai, par pata nahi KAB usne hotel ko call kiya (lazy proxy — lookup action ke waqt hota hai, chhupe se). Plain POM seedha booking hai: har call dikhta hai, har timestamp, har wait. Raat 2 baje kuch gadbad ho to direct booking debug karna aasaan hai.

### Side by side

~~~
// PageFactory wala
public class LoginPage {
    @FindBy(id = "username") WebElement username;
    @FindBy(id = "password") WebElement password;
    @FindBy(id = "submit")   WebElement login;

    public LoginPage(WebDriver driver) {
        PageFactory.initElements(driver, this);
    }
    public void login(String u, String p) {
        username.sendKeys(u);      // proxy AB dhundta hai (implicitly)
        password.sendKeys(p);
        login.click();
    }
}

// Plain POM wala
public class LoginPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    private final By username = By.id("username");
    private final By password = By.id("password");
    private final By login    = By.id("submit");

    public LoginPage(WebDriver driver) {
        this.driver = driver;
        this.wait   = new WebDriverWait(driver, Duration.ofSeconds(10));
    }
    public void login(String u, String p) {
        wait.until(ExpectedConditions.visibilityOfElementLocated(username)).sendKeys(u);
        wait.until(ExpectedConditions.elementToBeClickable(login)).click();
    }
}
~~~

### Imaandaar comparison

| | PageFactory | Plain POM |
|---|---|---|
| Boilerplate | kam (annotations) | thoda zyada |
| Timing ka control | proxy mein chhupa | explicit, dikhta hai |
| Dynamic locators (table ki row 5) | bhaari | natural — ~By~ udte hui banao |
| Slow find debug karna | mushkil (kahan wait hua?) | obvious (wait wali line) |
| Stale handling | ~AjaxElementLocatorFactory~ madad karta hai | ~refreshed()~ se khud karo |

### Interview mein kya bolna

1. "Dono use kiye. Plain POM + explicit waits prefer karta hoon kyunki ==timing dikhta hai aur dynamic elements saaf bante hain==."
2. ~AjaxElementLocatorFactory~ ka zikr karo (PageFactory + per-find time budget) — tool bhi jaante ho, sirf opinion nahi
3. Kabhi mat bolo "PageFactory deprecated hai" — nahi hai; style ka chunaav hai

> TIP: Killer follow-up: "Dynamic table ki row N ka wait PageFactory se kaise?"
> — ~@FindBy~ per row parametrize hota hi nahi saaf se; plain POM mein ek line:
> ~By.xpath("//tr[" + n + "]/td[2]")~.`,
      diagram: `When does the element actually get looked up?

PageFactory:
  initElements() ---(no lookup yet)---
  username.sendKeys(u) -> proxy looks up NOW -> acts
  (every action = hidden find; timing invisible)

Plain POM:
  wait.until(visibilityOfElementLocated(username))  <- VISIBLE wait
       .sendKeys(u)                                  -> acts
  (you SEE the wait, the timeout, the condition)`,
      memoryHook: `Factory hides the clock. Plain POM shows the clock. You will need the clock at 2 AM.`,
      hint: `With @FindBy, when does Selenium actually search the DOM for the element?`,
      tags: `testng, pom, framework, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '// Plain POM with explicit waits (the recommended pattern)\npublic class LoginPage {\n    private final WebDriver driver;\n    private final WebDriverWait wait;\n\n    private final By username = By.id("username");\n    private final By password = By.id("password");\n    private final By submit   = By.id("submit");\n    private final By error    = By.cssSelector(".error-msg");\n\n    public LoginPage(WebDriver driver) {\n        this.driver = driver;\n        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));\n    }\n\n    public DashboardPage login(String u, String p) {\n        wait.until(ExpectedConditions.visibilityOfElementLocated(username)).sendKeys(u);\n        driver.findElement(password).sendKeys(p);\n        wait.until(ExpectedConditions.elementToBeClickable(submit)).click();\n        return new DashboardPage(driver);          // fluent navigation\n    }\n\n    public String errorForWrongPassword() {\n        return wait.until(ExpectedConditions.visibilityOfElementLocated(error)).getText();\n    }\n}',
    },
    {
      question: `How do you manage CONFIGURATION in your framework — environments, URLs, credentials, browser settings?`,
      answer: `Externalize everything environment-specific into ~config.properties~; read it once in a ~ConfigReader~; switch environments with a system property: ~mvn test -Denv=staging~.

~~~
# config-qa.properties
baseUrl=https://qa.shop.com
browser=chrome
apiTimeout=10
~~~

==One framework, many environments — the env name is the ONLY thing that changes.== Credentials never sit in the repo: env vars or a vault.`,
      answerHi: `Jo bhi environment-specific hai sab ~config.properties~ mein nikaalo; ek baar ~ConfigReader~ se padho; environment system property se badlo: ~mvn test -Denv=staging~.

~~~
# config-qa.properties
baseUrl=https://qa.shop.com
browser=chrome
apiTimeout=10
~~~

==Ek framework, kai environments — sirf env ka naam badalta hai.== Credentials repo mein kabhi nahi: env vars ya vault.`,
      explanation: `### The kitchen analogy

A good cook does not keep sugar in five different jars with five spoons. One jar, one spoon, labelled. Config is the labelled jar: the recipe (test code) says "add sugar" — where the sugar comes from (which jar/env) is written in ONE place, switched in ONE move.

### The layout

~~~
src/test/resources/
  config-qa.properties        <- baseUrl, creds keys, timeouts
  config-staging.properties
  config-prod-readonly.properties
ConfigReader.java             <- loads ONE of them, exposes get(key)
~~~

~~~java
public class ConfigReader {
    private static final Properties props = new Properties();
    static {
        String env = System.getProperty("env", "qa");   // -Denv=staging
        try (InputStream in = ConfigReader.class
                .getResourceAsStream("/config-" + env + ".properties")) {
            props.load(in);
        } catch (Exception e) { throw new IllegalStateException(e); }
    }
    public static String get(String key) { return props.getProperty(key); }
}
~~~

### What belongs in config (and what does not)

| Yes — config | No — keep in code/data providers |
|---|---|
| URLs, env names | test data values |
| browser, headless, timeouts | expected results |
| DB connection strings | locators |
| report flags (screenshots on/off) | assertion logic |

### Credentials — the rule

- Config stores the **key name**: ~password.env.var=QA_ADMIN_PWD~
- The VALUE lives in the environment/Jenkins credentials/vault
- ~.gitignore~ any real secret; CI injects it at runtime
- ==A password committed to a repo is a password published to the world== — even private repos (contractors, ex-employees, token leaks)

### The payoff

~~~
mvn test -Denv=qa       -> runs against QA
mvn test -Denv=staging  -> same tests, staging
Jenkins nightly: -Denv=staging -Dheadless=true
~~~

No code edits, no recompile, no "who changed the URL" archaeology in git blame.

> TIP: Add a startup log line: "Running against https://qa.shop.com (env=qa)".
> Half of all "wrong bug" reports start with a test silently pointing at the
> wrong environment.`,
      explanationHi: `### Kitchen wali analogy

Achhe cook paanch alag jar mein paanch chamchi nahi rakhte. Ek jar, ek chamchi, label ke saath. Config wahi labeled jar hai: recipe (test code) bolta hai "cheeni daalo" — cheeni kahan se aayi (kaunsa jar/env) EK jagah likha hai, EK jhatke se badalti hai.

### Layout

~~~
src/test/resources/
  config-qa.properties        <- baseUrl, creds keys, timeouts
  config-staging.properties
  config-prod-readonly.properties
ConfigReader.java             <- unme se EK load karta hai, get(key) deta hai
~~~

~~~java
public class ConfigReader {
    private static final Properties props = new Properties();
    static {
        String env = System.getProperty("env", "qa");   // -Denv=staging
        try (InputStream in = ConfigReader.class
                .getResourceAsStream("/config-" + env + ".properties")) {
            props.load(in);
        } catch (Exception e) { throw new IllegalStateException(e); }
    }
    public static String get(String key) { return props.getProperty(key); }
}
~~~

### Config mein kya (aur kya NAHI)

| Haan — config | Nahi — code/data providers mein |
|---|---|
| URLs, env names | test data values |
| browser, headless, timeouts | expected results |
| DB connection strings | locators |
| report flags (screenshots on/off) | assertion logic |

### Credentials — rule

- Config mein sirf **key ka naam**: ~password.env.var=QA_ADMIN_PWD~
- VALUE environment/Jenkins credentials/vault mein rehti hai
- Koi asli secret ~.gitignore~ mein; CI runtime pe inject karti hai
- ==Repo mein commit password = duniya ko publish kiya password== — private repo bhi (contractors, ex-employees, token leaks)

### Faayda

~~~
mvn test -Denv=qa       -> QA pe chalega
mvn test -Denv=staging  -> wahi tests, staging pe
Jenkins nightly: -Denv=staging -Dheadless=true
~~~

Code edit nahi, recompile nahi, git blame mein "URL kisne badla" ki khudai nahi.

> TIP: Startup pe ek log line: "Running against https://qa.shop.com (env=qa)".
> Aadhe "galat bug" report wahi se shuru hote hain jab test chupke galat env pe
> point kar raha ho.`,
      diagram: `Config flow

 mvn test -Denv=staging
        |
        v
 ConfigReader loads config-staging.properties
        |
   ┌────┴─────────────────────┐
   v                          v
 baseUrl, browser,     password -> from ENV VAR
 timeouts (in file)    QA_ADMIN_PWD (injected by Jenkins)
   |                          |
   └──────> tests read ───────┘
        |
   log: "Running against https://staging.shop.com"`,
      memoryHook: `Env in a filename, secrets in the environment, and log the target env on startup.`,
      hint: `Why should the password never be inside config.properties even in a private repo?`,
      tags: `framework, config, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: '// ConfigReader.java — env-switchable configuration\nimport java.io.InputStream;\nimport java.util.Properties;\n\npublic class ConfigReader {\n    private static final Properties props = new Properties();\n\n    static {\n        String env = System.getProperty("env", "qa");    // -Denv=staging\n        String file = "/config-" + env + ".properties";\n        try (InputStream in = ConfigReader.class.getResourceAsStream(file)) {\n            if (in == null) throw new IllegalStateException("No config: " + file);\n            props.load(in);\n        } catch (Exception e) {\n            throw new IllegalStateException("Failed to load config: " + file, e);\n        }\n    }\n\n    public static String get(String key)              { return props.getProperty(key); }\n    public static int    getInt(String key)            { return Integer.parseInt(get(key)); }\n    public static boolean getBool(String key)          { return Boolean.parseBoolean(get(key)); }\n    public static String secret(String envVarName)     { return System.getenv(envVarName); }\n}\n\n// usage: driver.get(ConfigReader.get("baseUrl"));\n//        if (ConfigReader.getBool("headless")) options.addArguments("--headless=new");\n//        login(ConfigReader.get("adminUser"), ConfigReader.secret("QA_ADMIN_PWD"));',
    },
    {
      question: `What is the difference between @Factory and @DataProvider in TestNG? When would you use @Factory?`,
      answer: `- **@DataProvider** — one test method, many **data rows** (same setup, different values)
- **@Factory** — many **instances of the whole test class**, each with its own constructor state (e.g., one instance per browser)

~~~
@DataProvider  -> login("a","b"), login("x","y")   // rows of ONE method
@Factory       -> new LoginTest("chrome"), new LoginTest("firefox")  // class instances
~~~

==Data changes → DataProvider. The test class itself needs different configuration → @Factory.== They can even be combined (browsers × data).`,
      answerHi: `- **@DataProvider** — ek test method, kai **data rows** (same setup, alag values)
- **@Factory** — poore **test class ke kai instances**, har ek apna constructor state (jaise har browser ka ek instance)

~~~
@DataProvider  -> login("a","b"), login("x","y")   // EK method ki rows
@Factory       -> new LoginTest("chrome"), new LoginTest("firefox")  // class instances
~~~

==Data badla → DataProvider. Test class ka khud ka configuration badla → @Factory.== Dono jod bhi sakte hain (browsers × data).`,
      explanation: `### The restaurant analogy

**@DataProvider** = one chef, cooking the same dish from a list of orders (data rows). **@Factory** = hiring three chefs, each with their OWN station (chrome station, firefox station) — every chef then cooks their whole menu at their station.

### @DataProvider — the familiar one

~~~
@DataProvider(name = "logins")
public Object[][] logins() {
    return new Object[][] {
        {"rahul", "Passw0rd!"},
        {"priya", "Passw0rd!"}
    };
}

@Test(dataProvider = "logins")
public void login(String user, String pwd) { ... }   // runs 2x
~~~

### @Factory — the instance multiplier

~~~
public class LoginTest {
    private final String browser;

    public LoginTest(String browser) { this.browser = browser; }

    @Test public void validLogin() { runOn(browser); }
    @Test public void invalidLogin() { runOn(browser); }
}

public class AllBrowsersFactory {
    @Factory
    public Object[] create() {
        return new Object[] {
            new LoginTest("chrome"),
            new LoginTest("firefox")
        };
    }
}
~~~

Each instance runs ALL its ~@Test~ methods — chrome runs 2 tests, firefox runs 2 tests, ==the constructor argument travels with the instance everywhere==. With a DataProvider the row is only visible inside the one method.

### Choosing between them

| Question | Answer → use |
|---|---|
| Same setup, different inputs? | ~@DataProvider~ |
| Whole class must run once per browser/per env/per role? | ~@Factory~ |
| Want per-instance ~@BeforeClass~ state? | ~@Factory~ (instances own their state) |
| Data from Excel/CSV? | ~@DataProvider~ (feed it from the file) |

### Combined (the power move)

~~~
@Factory: instances for chrome, firefox      (2 browsers)
@DataProvider on login: 3 credential rows    (3 datasets)
-> login test runs 2 x 3 = 6 times
~~~

> WARNING: Factories multiply everything — a 20-method class with 3 factory
> instances + a 50-row data provider = 3,000 executions. ==Suite time explodes
> silently; always multiply before you write the combination.==`,
      explanationHi: `### Restaurant wali analogy

**@DataProvider** = ek chef, ek hi dish, orders ki list se (data rows). **@Factory** = teen chef hire karna, har ek ki APNI station (chrome station, firefox station) — har chef apni poori menu apni station pe banata hai.

### @DataProvider — jaana-pehchaana

~~~
@DataProvider(name = "logins")
public Object[][] logins() {
    return new Object[][] {
        {"rahul", "Passw0rd!"},
        {"priya", "Passw0rd!"}
    };
}

@Test(dataProvider = "logins")
public void login(String user, String pwd) { ... }   // 2 baar chalega
~~~

### @Factory — instance multiplier

~~~
public class LoginTest {
    private final String browser;

    public LoginTest(String browser) { this.browser = browser; }

    @Test public void validLogin() { runOn(browser); }
    @Test public void invalidLogin() { runOn(browser); }
}

public class AllBrowsersFactory {
    @Factory
    public Object[] create() {
        return new Object[] {
            new LoginTest("chrome"),
            new LoginTest("firefox")
        };
    }
}
~~~

Har instance apne SAB ~@Test~ methods chalata hai — chrome 2 tests, firefox 2 tests, ==constructor ka argument instance ke saath har jagah jaata hai==. DataProvider mein row sirf usi ek method ke andar dikhti hai.

### Chunna kaise

| Sawaal | Jawab → use |
|---|---|
| Same setup, alag inputs? | ~@DataProvider~ |
| Poori class har browser/env/role pe ek baar? | ~@Factory~ |
| Per-instance ~@BeforeClass~ state chahiye? | ~@Factory~ (state instance ka) |
| Data Excel/CSV se? | ~@DataProvider~ (file se khilao) |

### Dono milake (power move)

~~~
@Factory: chrome, firefox ke instances      (2 browsers)
@DataProvider login pe: 3 credential rows   (3 datasets)
-> login test 2 x 3 = 6 baar chalega
~~~

> WARNING: Factory sab kuch multiply karti hai — 20-method class pe 3 factory
> instances + 50-row data provider = 3,000 executions. ==Suite ka time chupke
> phat jaata hai; combination likhne se pehle multiply karke dekho.==`,
      diagram: `Same class, two engines

@DataProvider (rows feed ONE method):
  LoginTest ──> login() <── [row1, row2, row3]

@Factory (instances feed the WHOLE class):
  new LoginTest("chrome")  ──> validLogin(), invalidLogin() (chrome)
  new LoginTest("firefox") ──> validLogin(), invalidLogin() (firefox)

combined: 2 instances x 3 rows = 6 runs of login()`,
      memoryHook: `DataProvider varies the data; Factory varies the class instance. Multiply carefully.`,
      hint: `You need the whole LoginTest class to run once per browser — which annotation and where?`,
      tags: `testng, framework, frequently-asked`,
      difficulty: `HARD`,
      codeExample: 'public class BrowserFactory {\n\n    // One LoginTest instance per browser; each instance runs ALL its @Test methods\n    @Factory(dataProvider = "browsers")\n    public Object[] create(String browser) {\n        return new Object[]{ new CrossBrowserTest(browser) };\n    }\n\n    @DataProvider(name = "browsers")\n    public Object[][] browsers() {\n        return new Object[][] { {"chrome"}, {"firefox"}, {"edge"} };\n    }\n}\n\npublic class CrossBrowserTest {\n    private final String browser;\n    public CrossBrowserTest(String browser) { this.browser = browser; }\n\n    @BeforeMethod\n    public void setUp() { DriverFactory.init(browser); }   // per-instance browser\n\n    @Test\n    public void login() { /* runs on chrome, firefox, edge */ }\n\n    @Test\n    public void checkout() { /* also runs on all 3 */ }\n}',
    },
  ],

  '36. QA: Playwright & Modern E2E': [
    {
      question: `How does the Page Object Model in Playwright differ from the Selenium POM you know?`,
      answer: `Same idea (page = class, locators + actions together), three big upgrades:

- Locators are **getters** — re-resolved on every access, never stale
- **No initElements, no wait plumbing** — auto-waiting is built into every action
- Pages come from **fixtures** — no driver lifecycle management

~~~
get user() { return this.page.getByLabel('Username'); }   // fresh every time
async login(u, p) { await this.user.fill(u); }            // auto-waits
~~~

==Selenium POM spends half its code managing waits; Playwright POM is just locators and actions.==`,
      answerHi: `Idea wahi (page = class, locators + actions saath), teen bade upgrades:

- Locators **getters** hain — har access pe dobara resolve, kabhi stale nahi
- **Na initElements, na wait ka jhanjhat** — har action mein auto-waiting built-in
- Pages **fixtures** se aate hain — driver lifecycle sambhalna nahi padta

~~~
get user() { return this.page.getByLabel('Username'); }   // har baar fresh
async login(u, p) { await this.user.fill(u); }            // auto-wait
~~~

==Selenium POM ka aadha code wait sambhalne mein jaata hai; Playwright POM sirf locators aur actions hai.==`,
      explanation: `### The same recipe, a smarter kitchen

The recipe (POM) does not change: one class per page, locators + actions, tests speak business language. The kitchen changed: in Selenium you managed the stove (waits, staleness); in Playwright the stove regulates itself (auto-waiting), so the recipe gets shorter.

### Side by side

~~~
// Selenium POM — the ceremony
public class LoginPage {
    private final By user = By.id("username");        // locator = a FIND RECIPE
    private final WebDriverWait wait;                  // you own timing

    public void login(String u, String p) {
        wait.until(ExpectedConditions
            .visibilityOfElementLocated(user))        // wait #1
            .sendKeys(u);                             // act
    }
}

// Playwright POM — the same page, three lines
export class LoginPage {
    constructor(private page: Page) {}

    get user() { return this.page.getByLabel('Username'); }  // getter = fresh

    async login(u: string, p: string) {
        await this.user.fill(u);                     // fill() auto-waits
        await this.page.getByLabel('Password').fill(p);
        await this.page.getByRole('button', { name: 'Sign in' }).click();
    }
}
~~~

### Why getters matter so much

- ~this.page.getByLabel('Username')~ returns a **locator** — a query, not a found element
- Every action (~fill~, ~click~) re-runs the query right then
- ==Between finding and acting, React can re-render as much as it likes — the next action re-finds.== That is the end of ~StaleElementReference~ porting headaches

### The full pattern (fixtures in)

~~~
// tests/login.spec.ts
test('user can log in', async ({ page }) => {        // fixture-injected page
    const login = new LoginPage(page);               // POM wraps it
    await login.login('rahul', 'Passw0rd!');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});
~~~

| | Selenium POM | Playwright POM |
|---|---|---|
| Element handle | ~WebElement~ (snapshot) | ~Locator~ (re-querying) |
| Waits | yours (~WebDriverWait~) | built into actions |
| Driver lifecycle | ~setUp~/~tearDown~ | fixtures |
| Dynamic rows | build ~By~ on the fly | ~page.locator(...).nth(n)~ |

> TIP: Keep action methods returning the NEXT page object (~await
> login.login(...)~ returns ~DashboardPage~) — fluent navigation travels
> perfectly from Selenium POM habits.`,
      explanationHi: `### Wahi recipe, smart kitchen

Recipe (POM) nahi badalti: har page ka ek class, locators + actions, tests business ki bhasha bolein. Kitchen badli hai: Selenium mein chulha (waits, staleness) aap sambhalte the; Playwright mein chulha khud temperature rakhta hai (auto-waiting), isliye recipe chhoti ho gayi.

### Side by side

~~~
// Selenium POM — poori rasam
public class LoginPage {
    private final By user = By.id("username");        // locator = DHUNDNE ki recipe
    private final WebDriverWait wait;                  // timing aapki

    public void login(String u, String p) {
        wait.until(ExpectedConditions
            .visibilityOfElementLocated(user))        // wait #1
            .sendKeys(u);                             // action
    }
}

// Playwright POM — wahi page, teen line
export class LoginPage {
    constructor(private page: Page) {}

    get user() { return this.page.getByLabel('Username'); }  // getter = fresh

    async login(u: string, p: string) {
        await this.user.fill(u);                     // fill() auto-wait
        await this.page.getByLabel('Password').fill(p);
        await this.page.getByRole('button', { name: 'Sign in' }).click();
    }
}
~~~

### Getters itne kyun important hain

- ~this.page.getByLabel('Username')~ ek **locator** deta hai — query, mila hua element nahi
- Har action (~fill~, ~click~) us waqt query dobara chalata hai
- ==Dhundne aur karne ke beech React jitna marzi re-render kare — agli action dobara dhundhegi.== ~StaleElementReference~ ka porting sar-dard khatam

### Poora pattern (fixtures samet)

~~~
// tests/login.spec.ts
test('user can log in', async ({ page }) => {        // fixture se aaya page
    const login = new LoginPage(page);               // POM ne wrap kiya
    await login.login('rahul', 'Passw0rd!');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});
~~~

| | Selenium POM | Playwright POM |
|---|---|---|
| Element handle | ~WebElement~ (snapshot) | ~Locator~ (baar-baar query) |
| Waits | aapke (~WebDriverWait~) | actions mein built-in |
| Driver lifecycle | ~setUp~/~tearDown~ | fixtures |
| Dynamic rows | ~By~ udte hui banao | ~page.locator(...).nth(n)~ |

> TIP: Action methods agli PAGE object return karein (~await login.login(...)~
> se ~DashboardPage~ mile) — fluent navigation ki Selenium wali aadat seedhi
> shift ho jaati hai.`,
      diagram: `Selenium POM vs Playwright POM (login flow)

 Selenium:  find -> wait -> sendKeys -> (DOM re-renders) -> STALE!
                ^--------- retry manually ---------^

 Playwright: locator (a query, not a handle)
                |
             fill(u) -> auto-wait: visible? enabled? editable? -> re-query -> type
             (re-render between actions? next action re-queries. no stale.)`,
      memoryHook: `Locator is a question you keep asking, not an answer you stored.`,
      hint: `Why can a Playwright locator never go stale the way a WebElement can?`,
      tags: `playwright, pom, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: `// pages/login.page.ts — Playwright POM
import { Page, Locator, expect } from '@playwright/test';

export class LoginPage {
    private page: Page;

    constructor(page: Page) { this.page = page; }

    // getters: fresh locator on every access
    get username(): Locator { return this.page.getByLabel('Username'); }
    get password(): Locator { return this.page.getByLabel('Password'); }
    get submit():   Locator { return this.page.getByRole('button', { name: 'Sign in' }); }

    async login(user: string, pass: string): Promise<void> {
        await this.username.fill(user);      // each action auto-waits
        await this.password.fill(pass);
        await this.submit.click();
    }

    async expectLoginError(): Promise<void> {
        await expect(this.page.getByRole('alert')).toContainText('Invalid');
    }
}

// usage in test:
// const login = new LoginPage(page);
// await login.login('rahul', 'Passw0rd!');`,
    },
    {
      question: `How do you MOCK or intercept network calls in Playwright? Give the real QA use cases.`,
      answer: `~~~
await page.route('**/api/cart', async route => {
    await route.fulfill({ json: { items: [], total: 0 } });   // fake response
});
~~~

Real uses: **error states** (500 without breaking the backend), **empty states**, **slow network** (delay before fulfill), **third-party sandbox** (mock the payment gateway), **deterministic data**.

==Don't wait for a broken backend to test error handling — mock it.==`,
      answerHi: `~~~
await page.route('**/api/cart', async route => {
    await route.fulfill({ json: { items: [], total: 0 } });   // nakli response
});
~~~

Asli use: **error states** (backend toda bina 500), **empty states**, **slow network** (fulfill se pehle delay), **third-party sandbox** (payment gateway mock), **deterministic data**.

==Error handling test karne ke liye toota backend mat bulao — mock karo.==`,
      explanation: `### The stunt-double analogy

You need a crash scene. You do not crash the real hero (backend); you hire a stunt double (mock) who falls exactly where the script says. Same scene, zero risk, repeatable on demand.

### The API

~~~
// Mock a success response
await page.route('**/api/orders/123', route =>
    route.fulfill({ json: { id: 123, status: 'SHIPPED' } }));

// Mock a server error
await page.route('**/api/payments', route =>
    route.fulfill({ status: 500, body: 'boom' }));

// Slow the API down (2s) — spinner / timeout behaviour
await page.route('**/api/search', async route => {
    await page.waitForTimeout(2000);
    await route.fulfill({ json: results });
});

// Kill it entirely — offline behaviour
await page.route('**/api/**', route => route.abort());

// Just WATCH traffic, let it pass through
await page.route('**/api/**', async route => {
    console.log(route.request().url());
    await route.continue();      // or route.fallback()
});
~~~

### The QA use cases that earn the feature

| Use case | Mock | What you can now test |
|---|---|---|
| Error banner on 500 | ~fulfill({status: 500})~ | retry button, message, no crash |
| Empty cart page | ~fulfill({json: {items: []}})~ | empty-state illustration + CTA |
| Slow network | delay + fulfill | skeletons, spinners, disabled buttons |
| Payment gateway | mock provider response | success AND failure paths, no sandbox account |
| Rate-limited | ~fulfill({status: 429})~ | back-off message |
| Auth expired | ~fulfill({status: 401})~ | redirect to login |

Without mocks, half of these paths are **untestable** — you cannot make a healthy backend throw a 500 on demand.

### The gotcha worth knowing

Mocks can drift from reality — the field renamed in the real API, your mock still serves the old shape and tests stay green while production breaks.

- Point mocks at a **schema/contract** when possible
- Keep a thin set of UNMOCKED API tests as the truth layer
- ==Mocks test your FRONTEND's behaviour; they say nothing about the backend.== Use both layers.

> TIP: ~page.route~ intercepts the page's requests only. For pure API tests
> (~request~ fixture), pass ~route~ through ~context.route~ or test the API
> directly with ~request.get()~ — the hybrid pattern.`,
      explanationHi: `### Stunt-double wali analogy

Crash scene chahiye. Asli hero (backend) nahi girate; stunt double (mock) hire karte hain jo script ke hisaab se exactly wahin girega. Scene wahi, risk zero, jab marzi dobara.

### API

~~~
// Success response mock
await page.route('**/api/orders/123', route =>
    route.fulfill({ json: { id: 123, status: 'SHIPPED' } }));

// Server error mock
await page.route('**/api/payments', route =>
    route.fulfill({ status: 500, body: 'boom' }));

// API dheemi (2s) — spinner / timeout behaviour
await page.route('**/api/search', async route => {
    await page.waitForTimeout(2000);
    await route.fulfill({ json: results });
});

// Poori kat do — offline behaviour
await page.route('**/api/**', route => route.abort());

// Sirf DEKHO, aane do
await page.route('**/api/**', async route => {
    console.log(route.request().url());
    await route.continue();      // ya route.fallback()
});
~~~

### Wo QA use jinke liye feature jeet ke aate hain

| Use case | Mock | Ab kya test ho sakta hai |
|---|---|---|
| 500 pe error banner | ~fulfill({status: 500})~ | retry button, message, crash nahi |
| Khali cart page | ~fulfill({json: {items: []}})~ | empty-state ka illustration + CTA |
| Slow network | delay + fulfill | skeleton, spinner, disabled buttons |
| Payment gateway | provider response mock | success AUR failure, sandbox account nahi |
| Rate limit | ~fulfill({status: 429})~ | back-off message |
| Auth expire | ~fulfill({status: 401})~ | login pe redirect |

Mock ke bina inme se aadhe raste **untestable** hain — sehatmand backend ko dabake 500 nahi de sakte.

### Gotcha jo jaan-ne layak hai

Mock asliyat se door ho sakta hai — real API ne field rename ki, mock purana shape deta raha, tests green, production toota.

- Mock ko **schema/contract** se jodo jab ho sake
- Ek patla UNMOCKED API test ka set truth layer rakho
- ==Mock aapke FRONTEND ka behaviour test karta hai; backend ke baare mein kuch nahi kehta.== Dono layer chalao.

> TIP: ~page.route~ sirf page ke requests pakadta hai. Pure API tests (~request~
> fixture) ke liye ~context.route~ ya seedha ~request.get()~ — hybrid wala
> pattern.`,
      diagram: `page.route — the interception point

  page ──> request GET /api/payments ──┐
                                       v
                              [ page.route(...) ]  <-- your code decides:
                                |         |         |
                            fulfill   abort    continue
                                |         |         |
                        fake 500   connection   real backend
                        response    error        (watch/log too)

 UI now renders: error banner   offline     normal flow`,
      memoryHook: `route + fulfill = the answer you want; abort = network dead; continue = just watching.`,
      hint: `How do you test the cart's empty state without deleting every item in a real account?`,
      tags: `playwright, mocking, network, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: "// Mock: payment API fails — verify the UI recovers gracefully\nawait page.route('**/api/payments', async route => {\n    await route.fulfill({ status: 500, contentType: 'application/json',\n                          body: JSON.stringify({ error: 'gateway down' }) });\n});\n\nawait page.getByRole('button', { name: 'Pay' }).click();\nawait expect(page.getByRole('alert')).toContainText('Payment failed');\nawait expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();\n\n// Mock: slow search — verify skeleton shimmer, no layout jump\nawait page.route('**/api/search?q=*', async route => {\n    await page.waitForTimeout(2000);\n    await route.fulfill({ json: { results: [{ id: 1, name: 'Phone' }] } });\n});\nawait page.getByPlaceholder('Search').fill('phone');\nawait expect(page.locator('.skeleton')).toBeVisible();\n\n// Abort: total network loss — verify offline message\nawait page.route('**/api/**', route => route.abort('failed'));\nawait expect(page.getByText('You are offline')).toBeVisible();",
    },
    {
      question: `Login runs before every test and eats your suite time. How does Playwright's storageState / setup project solve it?`,
      answer: `Authenticate **once** in a setup project, save cookies + localStorage to ~auth.json~ (~storageState~), and let all other tests start from that saved state:

~~~
// playwright.config.ts
projects: [
  { name: 'setup', testMatch: /auth\\.setup\\.ts/ },
  { name: 'tests', dependencies: ['setup'],
    use: { storageState: 'auth.json' } }
]
~~~

==Log in ONCE per run instead of once per test — the suite's login cost drops to nearly zero.==`,
      answerHi: `Setup project mein **ek baar** authenticate karo, cookies + localStorage ko ~auth.json~ (~storageState~) mein save karo, aur baaki sab tests usi saved state se shuru hon:

~~~
// playwright.config.ts
projects: [
  { name: 'setup', testMatch: /auth.setup.ts/ },
  { name: 'tests', dependencies: ['setup'],
    use: { storageState: 'auth.json' } }
]
~~~

==Har run mein EK baar login, har test mein nahi — suite ka login kharcha lagbhag zero.==`,
      explanation: `### The office RFID analogy

Flash your RFID card at the main gate ONCE, get a visitor badge for the day, and every door inside opens with the badge. You do not re-register at the lobby for each meeting. ~storageState~ is the badge: prove identity once, reuse all day.

### The three moving parts

~~~
// 1. auth.setup.ts — the ONE login
import { test as setup } from '@playwright/test';

setup('authenticate', async ({ page }) => {
    await page.goto('https://qa.shop.com/login');
    await page.getByLabel('Username').fill('rahul');
    await page.getByLabel('Password').fill('Passw0rd!');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL('**/dashboard');
    await page.context().storageState({ path: 'auth.json' });  // << save
});
~~~

~~~
// 2. playwright.config.ts — wire the dependency
export default defineConfig({
    projects: [
        { name: 'setup', testMatch: /auth\\.setup\\.ts/ },
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'], storageState: 'auth.json' },
            dependencies: ['setup'],          // login finishes FIRST
        },
    ],
});
~~~

~~~
// 3. any test — starts already logged in
test('checkout flow', async ({ page }) => {
    await page.goto('/cart');       // no login step!
    ...
});
~~~

### What is inside auth.json

| Section | Contents |
|---|---|
| ~cookies~ | session cookie, its domain, expiry, flags |
| ~origins~ | localStorage entries per origin (tokens like JWT) |

NOT included: sessionStorage, in-memory state — tests still need to visit pages to rebuild app state.

### Scaling it — one file per role

~~~
auth/
  admin.json    <- setup logs in as admin
  customer.json <- setup logs in as customer
projects:
  { name: 'setup-admin',    ... }
  { name: 'admin-tests',    storageState: 'auth/admin.json',    dependencies: ['setup-admin'] }
  { name: 'customer-tests', storageState: 'auth/customer.json', dependencies: ['setup-customer'] }
~~~

### The gotchas

- Session expired mid-run? The setup re-runs each CI run — locally, delete ~auth.json~ to force it
- ~auth.json~ contains a live token — **gitignore it** and never share it in chat
- Tests that change the PASSWORD invalidate the state — keep those in a separate project without ~storageState~

> TIP: This is the same idea as Selenium's cookie-injection trick — but
> productized: one config line instead of custom serialization code. Mention the
> parallel in interviews; it shows you understand the concept, not just the tool.`,
      explanationHi: `### Office RFID wali analogy

Main gate pe RFID EK baar dikhao, din bhar ka visitor badge lo, andar har darwaza us badge se khulega. Har meeting ke liye lobby mein dobara register nahi karte. ~storageState~ wahi badge hai: identity ek baar saabit, poore din reuse.

### Teen hisse

~~~
// 1. auth.setup.ts — wo EK login
import { test as setup } from '@playwright/test';

setup('authenticate', async ({ page }) => {
    await page.goto('https://qa.shop.com/login');
    await page.getByLabel('Username').fill('rahul');
    await page.getByLabel('Password').fill('Passw0rd!');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL('**/dashboard');
    await page.context().storageState({ path: 'auth.json' });  // << save
});
~~~

~~~
// 2. playwright.config.ts — dependency jodo
export default defineConfig({
    projects: [
        { name: 'setup', testMatch: /auth\\.setup\\.ts/ },
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'], storageState: 'auth.json' },
            dependencies: ['setup'],          // login PEHLE khatam
        },
    ],
});
~~~

~~~
// 3. koi bhi test — logged-in shuru
test('checkout flow', async ({ page }) => {
    await page.goto('/cart');       // login step nahi!
    ...
});
~~~

### auth.json ke andar kya hai

| Section | Content |
|---|---|
| ~cookies~ | session cookie, uska domain, expiry, flags |
| ~origins~ | origin-wise localStorage entries (JWT jaise tokens) |

Included NAHI: sessionStorage, in-memory state — app state banane ke liye page visit karna padega.

### Scaling — har role ka ek file

~~~
auth/
  admin.json    <- setup admin ban ke login
  customer.json <- setup customer ban ke login
projects:
  { name: 'setup-admin',    ... }
  { name: 'admin-tests',    storageState: 'auth/admin.json',    dependencies: ['setup-admin'] }
  { name: 'customer-tests', storageState: 'auth/customer.json', dependencies: ['setup-customer'] }
~~~

### Gotchas

- Run ke beech session expire? CI mein setup har run dobara hota hai — locally force karne ke liye ~auth.json~ delete karo
- ~auth.json~ mein live token hai — **gitignore** karo, chat mein share kabhi nahi
- Password badalne wale tests state invalid kar dete hain — unhe alag project mein rakho, bina ~storageState~ ke

> TIP: Yahi idea hai jo Selenium ke cookie-injection trick wala tha — par
> product ban gaya: custom serialization ki jagah ek config line. Interview mein
> parallel mention karo; concept samajhte ho, sirf tool nahi, yeh dikhta hai.`,
      diagram: `Without vs with storageState

 WITHOUT (login per test):
   test1: login -> flow      | 
   test2: login -> flow      |  N logins = N x 20s
   test3: login -> flow      |  (and N chances to fail on login)

 WITH (setup project):
   setup: login -> auth.json (once, ~20s)
   test1: [auth.json] -> flow
   test2: [auth.json] -> flow     every test starts warm
   test3: [auth.json] -> flow`,
      memoryHook: `Login once in setup, save the badge, every test starts already inside.`,
      hint: `Where do the session cookie and the JWT in localStorage both live after the setup project runs?`,
      tags: `playwright, storage-state, frequently-asked`,
      difficulty: `MEDIUM`,
      codeExample: "// auth.setup.ts — runs ONCE before dependent projects\nimport { test as setup, expect } from '@playwright/test';\n\nsetup('authenticate as customer', async ({ page }) => {\n    await page.goto('/login');\n    await page.getByLabel('Username').fill('customer@qa.com');\n    await page.getByLabel('Password').fill(process.env.QA_PWD as string);\n    await page.getByRole('button', { name: 'Sign in' }).click();\n    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();\n\n    // cookies + localStorage saved for every dependent test\n    await page.context().storageState({ path: 'auth/customer.json' });\n});\n\n// playwright.config.ts\nexport default defineConfig({\n    projects: [\n        { name: 'setup', testMatch: /auth\\.setup\\.ts/ },\n        {\n            name: 'customer-tests',\n            dependencies: ['setup'],\n            use: { storageState: 'auth/customer.json' },\n        },\n    ],\n});\n\n// .gitignore: auth/*.json  (contains live session tokens!)",
    },
  ],
}
