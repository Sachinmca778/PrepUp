import type { SeedTopic } from './types'

export const s3: SeedTopic[] = [
  {
    name: '3. Spring Boot 3 Fundamentals',
    description: 'Auto-configuration, starters, properties, profiles, embedded servers, Actuator and what changed in Boot 3 (Java 17, jakarta).',
    color: 'emerald',
    icon: 'layers',
    order: 3,
    questions: [
      {
        question: `What problems does Spring Boot solve compared to plain Spring?`,
        answer: `Plain Spring means lots of manual setup. Boot removes that pain:

- **Starters** — one dependency brings the whole stack, versions pre-matched
- **Auto-configuration** — sensible default beans, created only when needed
- **Embedded server** — Tomcat lives inside your jar; run with ~java -jar~
- **Production features** — Actuator health, metrics, externalized config

==Boot is not a new framework — it is Spring with the setup done for you.==`,
        answerHi: `Plain Spring matlab dher saara manual setup. Boot woh dard hata deta hai:

- **Starters** — ek dependency, poora stack, versions matched
- **Auto-configuration** — default beans khud ban jaate hain
- **Embedded server** — Tomcat jar ke andar, ~java -jar~ se chalao
- **Production features** — Actuator, metrics, external config

==Boot naya framework nahi — Spring minus setup ka dard hai.==`,
        explanation: `### Think of it like a furnished flat

Plain Spring is like renting an **empty flat**. You buy the bed, fridge, curtains and mixer yourself. You also check that the mixer plug fits the socket (dependency versions!).

**Spring Boot** is the *fully furnished* flat. You move in with one bag and start living on day one.

### What it actually is

- ==Boot sits ON TOP of Spring== — not a replacement. Everything you know about Spring still applies.
- **Starters** — curated bundles of libraries with versions guaranteed to fit together
- **Auto-configuration** — Boot looks at your classpath and creates sensible default beans
- **Embedded server** — Tomcat ships inside the jar, so ~java -jar~ runs your app. No server install.
- **Opinionated defaults** — Boot picks a default for everything, and you can override any of it

### Side by side

| Pain with plain Spring | How Boot fixes it |
|---|---|
| Hunt for compatible versions | starters + parent BOM manage them |
| Write XML/Java config for everything | auto-configuration gives defaults |
| Build WAR, install Tomcat, deploy | embedded server, plain ~java -jar~ |
| Health checks and metrics by hand | Actuator endpoints out of the box |

### Where it matters

- A running REST API goes from **a week of setup to about 5 minutes**
- New joiners start coding without reading a 20-page setup doc
- The motto to quote: ==convention over configuration==

> TIP: In interviews, call Boot "opinionated Spring" — same framework, sensible defaults. Calling it a different framework is a red flag.`,
        explanationHi: `### Furnished flat ki tarah socho

Plain Spring matlab **khaali flat** rent pe lena. Bed, fridge, parda, mixer — sab khud khareedna padega. Yeh bhi check karna padega ki mixer ka plug socket mein fit hoga ya nahi (dependency versions!).

**Spring Boot** = *fully furnished* flat. Ek bag liya, pehle din se rehna shuru.

### Asal mein yeh kya hai

- ==Boot Spring ke UPAR baithta hai== — replacement nahi. Spring ki har cheez ab bhi chalti hai.
- **Starters** — libraries ke ready bundles, versions guarantee ke saath matched
- **Auto-configuration** — classpath dekh kar sensible default beans bana deta hai
- **Embedded server** — Tomcat jar ke andar aata hai, ~java -jar~ se app chal jata hai
- **Opinionated defaults** — har cheez ka default chunta hai, aur har default override kar sakte ho

### Side by side

| Plain Spring ka dard | Boot ka ilaaj |
|---|---|
| Compatible versions ka shikaar | starters + parent BOM sambhaal lete hain |
| Har cheez ka config likhna | auto-configuration defaults deta hai |
| WAR banao, Tomcat install karo | embedded server, seedha ~java -jar~ |
| Health checks haath se likhna | Actuator endpoints ready |

### Yahan matter karta hai

- Chalta hua REST API: **ek hafte ka setup → lagbhag 5 minute**
- Naye joiner ko 20-page setup doc nahi padhna padta
- Interview ka motto: ==convention over configuration==

> TIP: Interview mein Boot ko "opinionated Spring" bolo — wahi framework, sensible defaults. "Alag framework" bolna red flag hai.`,
        diagram: `      PLAIN SPRING               SPRING BOOT
      ────────────               ───────────
   you write XML config   ->   auto-configuration
   you hunt versions      ->   starters (BOM)
   you install Tomcat     ->   embedded Tomcat
   you build health tools ->   Actuator

   ┌────────────────────────────────┐
   │  SPRING  (the framework)       │
   │  ┌──────────────────────────┐  │
   │  │  SPRING BOOT             │  │
   │  │  starters + auto-config  │  │
   │  │  + embedded server       │  │
   │  └──────────────────────────┘  │
   └────────────────────────────────┘`,
        memoryHook: `Boot = Spring minus setup: starters, auto-config, embedded server, actuator.`,
        hint: `How many XML files did a plain Spring MVC app need before Boot?`,
        tags: 'spring-boot, frequently-asked',
        difficulty: 'EASY',
      },
      {
        question: `What exactly does @SpringBootApplication do?`,
        answer: `One annotation that switches on **three** things:

- ~@SpringBootConfiguration~ — marks this class as a config class
- ~@EnableAutoConfiguration~ — turn on auto-config based on the classpath
- ~@ComponentScan~ — scan this package and everything below it

==Put it on your main class, at the ROOT package — scanning only looks below it.==`,
        answerHi: `Ek annotation jo **teen** cheezein on kar deta hai:

- ~@SpringBootConfiguration~ — class ko config class mark karta hai
- ~@EnableAutoConfiguration~ — classpath se auto-config chalu karta hai
- ~@ComponentScan~ — is package aur uske neeche sab scan karta hai

==Main class ROOT package pe rakho — scan sirf neeche dekhta hai.==`,
        explanation: `### Think of it like a master switch

One switch at the entrance turns on the lights, the AC and the music — three things, one flick. ~@SpringBootApplication~ is that switch: **three annotations stacked into one**.

### What is inside

- ~@SpringBootConfiguration~ — a fancy ~@Configuration~; it says "this class may declare beans"
- ~@EnableAutoConfiguration~ — reads your classpath and switches on the right defaults (MVC, DataSource, security...)
- ~@ComponentScan~ — finds your ~@Component~, ~@Service~, ~@Repository~, ~@Controller~ classes

### The package rule (exam trap)

==Scanning starts at the main class package and only goes DOWN.== Beans placed above or beside it are simply never found.

~~~
com.app            <- App.java lives here (ROOT)
  service          <- scanned
    UserService    <- scanned
com.other          <- NOT scanned (beside root)
~~~

Fix for stray packages: move the main class up, or add ~@ComponentScan("com.other")~.

### Where it matters

- Mystery "bean not found" errors at startup usually trace back to this rule
- Keeping the main class at ~com.company.project~ root avoids the whole problem

> WARNING: The classic bug — everything works locally, but a module in a sibling package is silently never scanned. No error, just a missing bean at startup.`,
        explanationHi: `### Master switch ki tarah socho

Ghar ke entrance pe ek switch — ek jhatke mein lights, AC, music teeno on. ~@SpringBootApplication~ wahi switch hai: **teen annotations ka combo**.

### Andar kya hai

- ~@SpringBootConfiguration~ — fancy ~@Configuration~; bolta hai "is class mein beans declare ho sakte hain"
- ~@EnableAutoConfiguration~ — classpath padh kar sahi defaults on karta hai (MVC, DataSource, security...)
- ~@ComponentScan~ — tumhare ~@Component~, ~@Service~, ~@Repository~, ~@Controller~ classes dhoondhta hai

### Package wala rule (exam ka trap)

==Scan main class ke package se shuru hokar sirf NEECHE jaata hai.== Root ke upar ya bagal mein rakha bean kabhi nahi milta.

~~~
com.app            <- App.java yahan (ROOT)
  service          <- scanned
    UserService    <- scanned
com.other          <- NOT scanned (root ke bagal mein)
~~~

Fix: main class upar le jao, ya ~@ComponentScan("com.other")~ likho.

### Yahan matter karta hai

- Startup pe "bean not found" wale mystery errors aksar isi rule se aate hain
- Main class ~com.company.project~ root pe rakho — problem khatam

> WARNING: Classic bug — sab locally chal raha hai, par sibling package wala module chupke kabhi scan hi nahi hota. Error nahi, bas bean missing.`,
        diagram: `     @SpringBootApplication
              |
    +---------+---------+
    v         v         v
@SpringBoot  @Enable   @Component
Configur-   AutoConfig Scan
ation
"I am a     "read the  "find beans
 config"    classpath" below me"

 PACKAGE RULE:
 com.app            <- App.java (ROOT)
 ├── controller     <- scanned
 ├── service        <- scanned
 com.util           <- NOT scanned (beside root!)`,
        memoryHook: `Three-in-one: Config + EnableAutoConfig + ComponentScan. Main class sits at the root — scanning only looks DOWN.`,
        hint: `Which of the three bundled annotations decides what the classpath scan finds?`,
        tags: 'spring-boot, frequently-asked',
        difficulty: 'EASY',
        codeExample: '@SpringBootApplication\npublic class App {\n  public static void main(String[] args) {\n    SpringApplication.run(App.class, args);\n  }\n}',
      },
      {
        question: `How does Spring Boot auto-configuration work internally?`,
        answer: `Boot checks your classpath, then configures only what makes sense:

- ~@EnableAutoConfiguration~ loads candidates from ~META-INF/spring/...AutoConfiguration.imports~ (Boot 2 used ~spring.factories~)
- Every candidate is gated by ~@Conditional~ checks: ~@ConditionalOnClass~, ~@ConditionalOnMissingBean~, ~@ConditionalOnProperty~...
- All conditions pass → beans created; any fails → config silently skipped

==Your classpath decides what gets configured; your own beans always win.==`,
        answerHi: `Boot classpath check karta hai, phir sirf jaisa sense karta hai wahi configure karta hai:

- ~@EnableAutoConfiguration~ candidates ~META-INF/spring/...AutoConfiguration.imports~ se laata hai (Boot 2 mein ~spring.factories~ tha)
- Har candidate pe ~@Conditional~ checks: ~@ConditionalOnClass~, ~@ConditionalOnMissingBean~, ~@ConditionalOnProperty~...
- Sab pass → beans bane; ek bhi fail → config chupke skip

==Classpath decide karta hai kya configure hoga; tumhara bean hamesha jeetega.==`,
        explanation: `### Think of it like a school-bag check

Imagine a helper who peeks into your school bag (the **classpath**) and fills in whatever is missing. Sees the physics book? In goes the practical notebook. No physics book? Skipped. That is auto-configuration: ==it looks at what you already have, then configures the rest.==

### How it flows

~~~
@EnableAutoConfiguration
   |
   v
AutoConfigurationImportSelector
   |  reads
   v
META-INF/spring/
org.springframework.boot.autoconfigure.
AutoConfiguration.imports     (Boot 3)
   |  list of candidate configs
   v
each candidate checked
with @Conditional rules
   |              |
   v              v
 pass -> beans   fail -> skip silently
~~~

### The condition gates

| Annotation | Bean is created only if... |
|---|---|
| ~@ConditionalOnClass~ | that class is on the classpath |
| ~@ConditionalOnMissingBean~ | you did NOT define your own bean |
| ~@ConditionalOnProperty~ | a property is set to that value |
| ~@ConditionalOnWebApplication~ | the app is a web app |

### The classic example

~DataSourceAutoConfiguration~ creates a Hikari ~DataSource~ **only when** a JDBC driver is on the classpath **and** you have not declared your own ~DataSource~. ==Your classpath decides; your own beans always win.==

### Where it matters

- This is exactly why Boot's defaults quietly disappear when you define your own beans
- Confused about "why is this bean here?" — run with ~--debug~ and read the **ConditionEvaluationReport**

> INTERVIEW: Boot 3 renamed the registration file from ~spring.factories~ to ~AutoConfiguration.imports~ — a favourite version-check question.`,
        explanationHi: `### School bag check ki tarah socho

Ek helper socho jo tumhare school bag (**classpath**) mein jhaank kar missing cheezein bhar deta hai. Physics book dikha? Practical notebook bhi rakh dega. Physics nahi? Skip. Wahi auto-configuration hai: ==jo tumhare paas already hai woh dekh kar baaki configure karta hai.==

### Flow kaise chalta hai

~~~
@EnableAutoConfiguration
   |
   v
AutoConfigurationImportSelector
   |  padhta hai
   v
META-INF/spring/
org.springframework.boot.autoconfigure.
AutoConfiguration.imports   (Boot 3)
   |  candidates ki list
   v
har candidate
@Conditional rules se check
   |              |
   v              v
 pass -> beans   fail -> chupke skip
~~~

### Condition gates

| Annotation | Bean banega sirf jab... |
|---|---|
| ~@ConditionalOnClass~ | woh class classpath pe ho |
| ~@ConditionalOnMissingBean~ | tumne apna bean NA banaya ho |
| ~@ConditionalOnProperty~ | koi property set ho |
| ~@ConditionalOnWebApplication~ | app web app ho |

### Classic example

~DataSourceAutoConfiguration~ Hikari ~DataSource~ **tabhi banata hai** jab JDBC driver classpath pe ho **aur** tumne apna ~DataSource~ declare na kiya ho. ==Classpath decide karta hai; tumhara apna bean hamesha jeeteta hai.==

### Yahan matter karta hai

- Isi wajah se tum apna bean banate hi Boot ke defaults chupke gayab ho jaate hain
- "Yeh bean yahan se aaya?" — ~--debug~ ke saath chalao aur **ConditionEvaluationReport** padho

> INTERVIEW: Boot 3 ne registration file ka naam ~spring.factories~ se ~AutoConfiguration.imports~ kar diya — favourite version-check question.`,
        diagram: ` your classpath (chosen dependencies)
        |
        v
 AutoConfigurationImportSelector
        |  reads candidate list from
        v
 META-INF/spring/
 org.springframework.boot.
 autoconfigure.AutoConfiguration.
 imports        (Boot 3 file)
        |
        v   each candidate runs
            its @Conditional checks
        |                  |
    all checks pass     one fails
        |                  |
        v                  v
  beans created     skipped silently`,
        memoryHook: `Classpath decides. @ConditionalOnClass = gate, @ConditionalOnMissingBean = your bean always wins.`,
        hint: `Which file (in Boot 3) lists all auto-configuration candidates?`,
        tags: 'spring-boot, frequently-asked, advanced',
        difficulty: 'HARD',
        codeExample: '@AutoConfiguration\n@ConditionalOnClass(DataSource.class)\n@ConditionalOnMissingBean(DataSource.class)\npublic class DataSourceAutoConfiguration { ... }\n// debug: java -jar app.jar --debug',
      },
      {
        question: `What are starters? Why does spring-boot-starter-web pull in an entire stack?`,
        answer: `A **starter** is one dependency that transitively pulls a whole, version-matched stack:

- ~spring-boot-starter-web~ → Spring MVC + Jackson + embedded Tomcat
- ~spring-boot-starter-data-jpa~ → JPA API + Hibernate + Spring Data + JDBC
- Versions come from the parent BOM (~spring-boot-dependencies~)

==One line in the pom, a consistent stack, zero version hunting.==`,
        answerHi: `**Starter** ek dependency hai jo poora version-matched stack khinch laati hai:

- ~spring-boot-starter-web~ → Spring MVC + Jackson + embedded Tomcat
- ~spring-boot-starter-data-jpa~ → JPA API + Hibernate + Spring Data + JDBC
- Versions parent BOM (~spring-boot-dependencies~) se aate hain

==Pom mein ek line, consistent stack, zero version hunting.==`,
        explanation: `### Think of it like a thali

Order a thali and sabzi, dal, rice and roti arrive together — portions matched by the cook. Order item by item and you can end up with two heavy curries and no rice. Starters are **thali combos of dependencies**: ==one order, everything fits.==

### What starter-web actually pulls in

~~~
spring-boot-starter-web
  +-- spring-webmvc              (REST support)
  +-- spring-boot-starter-tomcat (embedded server)
  +-- jackson-databind           (JSON <-> Java)
  +-- spring-boot-starter        (core + logging)
~~~

### Side by side

| Starter | Brings |
|---|---|
| ~starter-web~ | Spring MVC, Jackson, embedded Tomcat |
| ~starter-data-jpa~ | Hibernate, Spring Data, JDBC |
| ~starter-security~ | Spring Security setup |
| ~starter-test~ | JUnit 5, Mockito, MockMvc |
| ~starter-actuator~ | production endpoints |

### Where the versions come from

You never write version numbers. The parent POM (~spring-boot-dependencies~) pins every library to a **tested combination**.

### Where it matters

- No more "library A needs B 2.1 but C needs 2.4" hell
- Swapping pieces is easy — exclude Tomcat, add Jetty (codeExample below)
- Companies build their own internal starters the same way

> TIP: Be ready to name 3-4 starters from memory — "web, data-jpa, security, actuator" is the safe list.`,
        explanationHi: `### Thali ki tarah socho

Thali order karo — sabzi, dal, chawal, roti sab saath aate hain, cook ne portions bhi match kar rakhe hain. Alag-alag order karoge to kabhi do bhaari sabzi aa jaayegi aur chawal reh jaayega. Starters **dependencies ki thali** hain: ==ek order, sab fit.==

### Starter-web andar kya laata hai

~~~
spring-boot-starter-web
  +-- spring-webmvc              (REST support)
  +-- spring-boot-starter-tomcat (embedded server)
  +-- jackson-databind           (JSON <-> Java)
  +-- spring-boot-starter        (core + logging)
~~~

### Side by side

| Starter | Kya laata hai |
|---|---|
| ~starter-web~ | Spring MVC, Jackson, embedded Tomcat |
| ~starter-data-jpa~ | Hibernate, Spring Data, JDBC |
| ~starter-security~ | Spring Security ka setup |
| ~starter-test~ | JUnit 5, Mockito, MockMvc |
| ~starter-actuator~ | production endpoints |

### Versions kahan se aate hain

Tum version numbers kabhi nahi likhte. Parent POM (~spring-boot-dependencies~) har library ko **tested combination** pe pin karta hai.

### Yahan matter karta hai

- "Library A ko B 2.1 chahiye par C ko 2.4" wala hell khatam
- Pieces badalna easy — Tomcat exclude karo, Jetty daalo (neeche codeExample)
- Companies apne internal starters bhi aise hi banati hain

> TIP: 3-4 starters naam se yaad rakho — "web, data-jpa, security, actuator" safe list hai.`,
        diagram: `       ONE LINE IN YOUR POM
              |
              v
   spring-boot-starter-web  (the thali)
              |
   +----------+----------+----------+
   |          |          |          |
   v          v          v          v
 spring    embedded   jackson    spring-boot
 webmvc    tomcat     (JSON)     starter (core)
   |          |          |
   +-- versions all matched by the parent BOM --+`,
        memoryHook: `Starter = combo meal. One order, full stack, versions pre-matched.`,
        hint: `Where do the versions of transitively included libraries come from?`,
        tags: 'spring-boot',
        difficulty: 'EASY',
        codeExample: '<dependency>\n  <groupId>org.springframework.boot</groupId>\n  <artifactId>spring-boot-starter-web</artifactId>\n  <exclusions>\n    <exclusion>\n      <groupId>org.springframework.boot</groupId>\n      <artifactId>spring-boot-starter-tomcat</artifactId>\n    </exclusion>\n  </exclusions>\n</dependency>',
      },
      {
        question: `How do you override or disable a specific auto-configuration?`,
        answer: `Three ways, in order of preference:

- **Define your own bean** — ~@ConditionalOnMissingBean~ makes auto-config back off (cleanest)
- **Exclude the config class** — ~@SpringBootApplication(exclude = X.class)~ or ~spring.autoconfigure.exclude~
- **Change its inputs** — most beans bind to properties (~spring.datasource.*~), so set properties

==Your bean wins; exclude is the last resort.==`,
        answerHi: `Teen tareeke, preference ke order mein:

- **Apna bean banao** — ~@ConditionalOnMissingBean~ auto-config ko back off karta hai (cleanest)
- **Config class exclude karo** — ~@SpringBootApplication(exclude = X.class)~ ya ~spring.autoconfigure.exclude~
- **Uske inputs badlo** — zyada tar beans properties se bind hote hain (~spring.datasource.*~)

==Tumhara bean jeeta; exclude aakhri option hai.==`,
        explanation: `### Think of it like a hotel room

The room comes with defaults: AC at 24, a minibar, hotel pillows. Three ways to change things:

- Bring your **own pillow** — the hotel keeps theirs packed away (your bean wins)
- Turn the **AC dial** — same AC, new setting (change properties)
- Ask reception to **remove the minibar** — gone entirely (exclude the auto-config)

### The three ways, technically

1. **Define your own bean** — every auto-config class is guarded by ~@ConditionalOnMissingBean~. The moment your bean appears, Boot quietly steps aside.
2. **Exclude the config class** — ~@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)~ or the property ~spring.autoconfigure.exclude=com.x.Y~
3. **Change its inputs** — most auto-config beans read ~spring.datasource.*~, ~spring.kafka.*~ and friends. New values in, new beans out.

### Which one to reach for

| Situation | Reach for |
|---|---|
| Different values (pool size, URL) | properties |
| A different implementation | your own bean |
| Unwanted side effects | exclude the class |

==In 95% of cases, a property change or your own bean is the answer.==

### Where it matters

- Typical exclude case: a pure integration module with no database, where ~DataSource~ auto-config would fail
- Saying "I exclude only as a last resort" signals real project experience

> TIP: When asked "how do you disable an auto-configuration?", lead with "define your own bean — it backs off automatically", then mention exclude.`,
        explanationHi: `### Hotel room ki tarah socho

Room mein defaults aate hain: AC 24 pe, minibar, hotel ke takiye. Badalne ke teen tareeke:

- Apna **takiya** le aao — hotel apna wapas rakh leta hai (tumhara bean jeeta)
- **AC ka dial** ghumao — same AC, nayi setting (properties badlo)
- Reception se **minibar hatwao** — poora gaya (auto-config exclude)

### Teen tareeke, technically

1. **Apna bean define karo** — har auto-config class pe ~@ConditionalOnMissingBean~ ka guard hai. Tumhara bean dikhte hi Boot chupke hat jaata hai.
2. **Config class exclude karo** — ~@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)~ ya property ~spring.autoconfigure.exclude=com.x.Y~
3. **Inputs badlo** — zyada tar auto-config beans ~spring.datasource.*~, ~spring.kafka.*~ padhte hain. Nayi value andar, naye beans bahar.

### Kaunsa kab use karein

| Situation | Use karo |
|---|---|
| Alag values (pool size, URL) | properties |
| Alag implementation | apna bean |
| Unwanted side effects | exclude |

==95% cases mein property change ya apna bean hi jawab hai.==

### Yahan matter karta hai

- Typical exclude case: pure integration module jahan DB nahi hai aur ~DataSource~ auto-config fail ho jaata
- "Exclude sirf last resort" bolna real project experience dikhata hai

> TIP: "Auto-config disable kaise karte hain?" — pehle bolo "apna bean define karo, woh khud back off ho jaata hai", phir exclude ka zikr karo.`,
        diagram: ` Want to change an auto-config?
        |
        v
 just different VALUES?    -> set properties
 (pool size, url)            spring.datasource.*
        |
        v
 want a different BEAN?    -> define your own bean
 (your own DataSource)       auto-config backs off
        |
        v
 don't want it AT ALL?     -> exclude the class
 (no DB in this module)      last resort!`,
        memoryHook: `Your bean wins. Exclude = last resort. Properties = the normal override path.`,
        hint: `Which @Conditional makes user-defined beans beat auto-configured ones?`,
        tags: 'spring-boot',
        difficulty: 'MEDIUM',
      },
      {
        question: `What are the baseline changes in Spring Boot 3 vs Boot 2? (Java 17, jakarta, Spring Framework 6)`,
        answer: `Boot 3 = **Java 17 minimum** + **Spring Framework 6** + Jakarta:

- ~javax.*~ → ~jakarta.*~ everywhere (servlet, JPA, validation imports all move)
- ~WebSecurityConfigurerAdapter~ removed — use ~SecurityFilterChain~ beans
- Micrometer Tracing replaces Sleuth; ~@MockBean~ → ~@MockitoBean~ (3.4)
- First-class native images (AOT); virtual threads from 3.2 on Java 21

==The jakarta rename is the one change that breaks most Boot 2 code.==`,
        answerHi: `Boot 3 = **Java 17 minimum** + **Spring Framework 6** + Jakarta:

- ~javax.*~ → ~jakarta.*~ har jagah (servlet, JPA, validation ke imports move)
- ~WebSecurityConfigurerAdapter~ hata diya — ~SecurityFilterChain~ beans use karo
- Sleuth ki jagah Micrometer Tracing; ~@MockBean~ → ~@MockitoBean~ (3.4)
- Native images (AOT) first-class; 3.2 + Java 21 pe virtual threads

==Jakarta rename wahi change hai jo sabse zyada Boot 2 code toodta hai.==`,
        explanation: `### Think of it like a city changing pin codes

Your letters still get delivered — but only if the address carries the NEW pin code. Every old ~javax.*~ import is a letter with the old code: ==the app will not compile until every import is updated.==

### What changed

| Area | Boot 2 | Boot 3 |
|---|---|---|
| Java baseline | 8+ | **17+ (LTS)** |
| Framework | Spring 5 | Spring 6 |
| EE packages | ~javax.*~ | ~jakarta.*~ |
| Security config | adapter class | ~SecurityFilterChain~ bean |
| Tracing | Sleuth | Micrometer Tracing |
| Test mocking | ~@MockBean~ | ~@MockitoBean~ (3.4+) |

### The rename, up close

~~~
// Boot 2                        // Boot 3
import javax.persistence.*;  ->  import jakarta.persistence.*;
import javax.servlet.*;      ->  import jakarta.servlet.*;
import javax.validation.*;   ->  import jakarta.validation.*;
~~~

Same classes, new home. Why the move? Java EE became **Jakarta EE 9+** at the Eclipse Foundation, and the namespace had to change with it.

### Where it matters

- Migration pain: all ~javax~ imports, security config rewrite, property renames (~spring.redis~ → ~spring.data.redis~)
- Tools like **OpenRewrite** and **spring-boot-migrator** automate most of it
- New perks worth naming: AOT/native images, virtual threads (3.2 + Java 21)

> INTERVIEW: "Which single change breaks most Boot 2 apps?" — the jakarta rename. Have that one-liner ready.`,
        explanationHi: `### Pin code change ki tarah socho

Sheher ka pin code badal gaya. Letters ab bhi pahunchenge — lekin sirf naya pin code likhne par. Har purana ~javax.*~ import purane pin code wala letter hai: ==har import update hone tak app compile nahi hoga.==

### Kya badla

| Area | Boot 2 | Boot 3 |
|---|---|---|
| Java baseline | 8+ | **17+ (LTS)** |
| Framework | Spring 5 | Spring 6 |
| EE packages | ~javax.*~ | ~jakarta.*~ |
| Security config | adapter class | ~SecurityFilterChain~ bean |
| Tracing | Sleuth | Micrometer Tracing |
| Test mocking | ~@MockBean~ | ~@MockitoBean~ (3.4+) |

### Rename, kareeb se dekho

~~~
// Boot 2                        // Boot 3
import javax.persistence.*;  ->  import jakarta.persistence.*;
import javax.servlet.*;      ->  import jakarta.servlet.*;
import javax.validation.*;   ->  import jakarta.validation.*;
~~~

Classes wahi hain, ghar naya hai. Kyun? Java EE **Eclipse Foundation** pe **Jakarta EE 9+** ban gaya, aur namespace change karna pada.

### Yahan matter karta hai

- Migration pain: saare ~javax~ imports, security config rewrite, property renames (~spring.redis~ se ~spring.data.redis~)
- **OpenRewrite** aur **spring-boot-migrator** zyada tar kaam automate kar dete hain
- Naye perks: AOT/native images, virtual threads (3.2 + Java 21)

> INTERVIEW: "Kaunsa ek change sabse zyada Boot 2 apps toodta hai?" — jakarta rename. Yeh one-liner ready rakho.`,
        diagram: `        Boot 2                  Boot 3
      ─────────               ─────────
   Java 8+        -->     Java 17+ (LTS)
   Spring 5       -->     Spring 6
   javax.*        -->     jakarta.*
   Sleuth         -->     Micrometer Tracing
   @MockBean      -->     @MockitoBean (3.4+)

   the one rename that breaks code:
   javax.persistence.*  -->  jakarta.persistence.*`,
        memoryHook: `Boot 3 = Java 17 + jakarta.* + Framework 6. javax is dead, SecurityFilterChain is king.`,
        hint: `Which single package-name change breaks most Boot 2 code?`,
        tags: 'spring-boot, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: `How does Spring Boot externalized configuration work — property sources and precedence?`,
        answer: `Boot merges many property sources — strict precedence, **higher wins**:

1. Command-line args (~--server.port=9090~)
2. ~SPRING_APPLICATION_JSON~ / OS env vars
3. Profile files, then base files (outside the jar beats inside)
4. ~@PropertySource~ and defaults last

==Build once, configure outside — the same jar runs anywhere.==`,
        answerHi: `Boot kai property sources merge karta hai — strict precedence, **upar wala jeet-ta hai**:

1. Command-line args (~--server.port=9090~)
2. ~SPRING_APPLICATION_JSON~ / OS env vars
3. Profile files, phir base files (jar ke bahar wala andar wale ko beat karta hai)
4. ~@PropertySource~ aur defaults sabse aakhir mein

==Ek baar build karo, bahar se configure karo — wahi jar kahin bhi chalegi.==`,
        explanation: `### Think of it like a family group chat

Everyone gives instructions, but they do not carry equal weight. A direct phone call (command line) beats the pinned notice (env var), which beats the old diary entry (file inside the jar). When two sources set the same key, ==the louder, higher-priority source wins.==

### The ladder (top = loudest)

~~~
1. command-line args          --server.port=9090
2. SPRING_APPLICATION_JSON
3. OS environment vars        SERVER_PORT=9090
4. profile file OUTSIDE jar   ./application-prod.yml
5. profile file INSIDE jar
6. app file OUTSIDE jar       ./application.yml
7. app file INSIDE jar
8. @PropertySource / defaults
~~~

### Why this design is brilliant

- **Build once** — the same jar runs in dev (file), test (env vars), prod (command line)
- Your code reads values via ~@ConfigurationProperties~ or ~Environment~ — it never cares where they came from
- Secrets stay OUT of the jar (env vars, vault, config server)

### Where it matters

- "Wrong port in prod though it worked on my machine" is almost always a precedence mix-up
- In Docker/Kubernetes, env vars and command-line args are how ops teams tune your app without rebuilding

> WARNING: Never put passwords in ~application.properties~ inside the jar. Anyone holding the jar can unzip it and read them.`,
        explanationHi: `### Family group chat ki tarah socho

Sab instructions dete hain, par sabki baat ka weight same nahi. Direct phone call (command line) pinned notice (env var) se bhaari hai, aur pinned notice purani diary (jar ke andar ki file) se. Jab do sources same key set karein, ==jo zyada zor se bolta hai (higher priority) woh jeet-ta hai.==

### Ladder (upar = sabse zor)

~~~
1. command-line args          --server.port=9090
2. SPRING_APPLICATION_JSON
3. OS environment vars        SERVER_PORT=9090
4. profile file OUTSIDE jar   ./application-prod.yml
5. profile file INSIDE jar
6. app file OUTSIDE jar       ./application.yml
7. app file INSIDE jar
8. @PropertySource / defaults
~~~

### Yeh design brilliant kyun hai

- **Ek baar build** — wahi jar dev (file), test (env vars), prod (command line) mein chalti hai
- Code values ko ~@ConfigurationProperties~ ya ~Environment~ se padhta hai — source se matlab nahi
- Secrets jar ke BAHAR rehte hain (env vars, vault, config server)

### Yahan matter karta hai

- "Meri machine pe sahi port, prod pe galat" — aksar precedence ka confusion hai
- Docker/Kubernetes mein ops team env vars aur args se app tune karta hai, rebuild kiye bina

> WARNING: ~application.properties~ (jar ke andar) mein passwords kabhi mat rakho. Jar mila to unzip karke sab padh lenge.`,
        diagram: `        LOUDEST (wins clashes)
        +--------------------------+
        | 1. command-line args     |
        +--------------------------+
        | 2. SPRING_APPLICATION_   |
        |    JSON                  |
        +--------------------------+
        | 3. OS env vars           |
        +--------------------------+
        | 4. profile file, OUTSIDE |
        | 5. profile file, INSIDE  |
        +--------------------------+
        | 6. app file, OUTSIDE jar |
        | 7. app file, INSIDE jar  |
        +--------------------------+
        | 8. @PropertySource       |
        |    + defaults            |
        +--------------------------+
        QUIETEST (loses clashes)

   same key twice?  -> higher box wins`,
        memoryHook: `Command line shouts loudest. Env vars beat files. Inner jar is the last resort.`,
        hint: `Who wins: application.properties inside the jar or an environment variable?`,
        tags: 'spring-boot, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: `@Value vs @ConfigurationProperties — which and why? Show type-safe binding with validation.`,
        answer: `Pick by the size of the job:

- ~@Value~ — injects ONE value from ONE key; supports SpEL; no validation, no grouping
- ~@ConfigurationProperties~ — binds a whole prefix (~app.mail~) to a record: relaxed binding, nested objects, Lists/Maps, ~Duration~, ~@Validated~ checks, IDE autocomplete

==One straw vs the whole pipe. For real config, always the pipe.==`,
        answerHi: `Kaam ke size se choose karo:

- ~@Value~ — EK key se EK value; SpEL chalta hai; validation/grouping nahi
- ~@ConfigurationProperties~ — poora prefix (~app.mail~) ek record se bind: relaxed binding, nested objects, Lists/Maps, ~Duration~, ~@Validated~ checks, IDE autocomplete

==Ek straw vs poori pipe. Real config ke liye hamesha pipe.==`,
        explanation: `### Think of it like drinking water

~@Value~ is a **straw** — one sip (one property) at a time. ~@ConfigurationProperties~ is **house plumbing** — one connection fills every tap (every field), with a filter (validation) attached.

### Side by side

| | ~@Value~ | ~@ConfigurationProperties~ |
|---|---|---|
| Binds | one key at a time | a whole prefix into one class |
| Relaxed binding | exact key only | ~host-name~ becomes ~hostName~ |
| Nested objects, Lists, Maps | painful | natural |
| Validation | DIY | ~@Validated~ + ~@NotBlank~... |
| IDE autocomplete | no | yes, with the processor |

### Relaxed binding, the magic bit

~~~
app:
  mail:
    host-name: smtp.x.io   -> field hostName
    port: 587              -> field port

kebab-case in the file  ->  camelCase in Java
~~~

==Kebab-case in your yml silently becomes camelCase in your record — no extra config.==

### Where it matters

- Records work with constructor binding since Boot 2.6 — the standard Boot 3 pattern (see codeExample)
- Validation fails fast at startup, not at 2 a.m. in production
- Add ~spring-boot-configuration-processor~ and the IDE autocompletes your own keys

> TIP: Interview line: "Beyond a single value, I default to @ConfigurationProperties — type-safe, validated and testable."`,
        explanationHi: `### Paani peene ki tarah socho

~@Value~ ek **straw** hai — ek sip (ek property) ek baar mein. ~@ConfigurationProperties~ **ghar ki plumbing** hai — ek connection se har tap (har field) tak paani, saath mein filter (validation) bhi.

### Side by side

| | ~@Value~ | ~@ConfigurationProperties~ |
|---|---|---|
| Bind karta hai | ek key ek baar | poora prefix ek class mein |
| Relaxed binding | exact key chahiye | ~host-name~ se ~hostName~ |
| Nested objects, Lists, Maps | painful | natural |
| Validation | khud karo | ~@Validated~ + ~@NotBlank~... |
| IDE autocomplete | nahi | haan, processor ke saath |

### Relaxed binding ka jaadu

~~~
app:
  mail:
    host-name: smtp.x.io   -> field hostName
    port: 587              -> field port

file mein kebab-case  ->  Java mein camelCase
~~~

==Yml mein kebab-case chupke Java record ke camelCase mein badal jaata hai — koi extra config nahi.==

### Yahan matter karta hai

- Records Boot 2.6 se constructor binding ke saath chalte hain — Boot 3 ka standard pattern (codeExample dekho)
- Validation startup pe hi fail hoti hai, raat 2 baje production mein nahi
- ~spring-boot-configuration-processor~ add karo — IDE tumhare keys autocomplete karega

> TIP: Interview line: "Ek value ke baad main default ~@ConfigurationProperties~ pe jaata hoon — type-safe, validated, testable."`,
        diagram: `        application.yml
        app.mail.host
        app.mail.port
        app.mail.from
              |
     +--------+--------+
     |                 |
     v                 v
  @Value            @ConfigurationProperties
  (the straw)       (the pipe)
  one key ->        whole prefix "app.mail"
  one field,        binds ALL fields at once
  repeat per        + validation
  field...          + autocomplete`,
        memoryHook: `@Value = one straw. @ConfigurationProperties = the whole pipe with type-safety and validation.`,
        hint: `How does app.smtp-port become smtpPort automatically?`,
        tags: 'spring-boot, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample: '@ConfigurationProperties(prefix = "app.mail")\n@Validated\npublic record MailProps(\n  @NotBlank String host,\n  @Min(1) int port,\n  @Email String from) {}\n// application.yml:\n// app:\n//   mail:\n//     host: smtp.gmail.com\n//     port: 587\n//     from: noreply@x.io',
      },
      {
        question: `How do profiles work — @Profile, application-{profile}.yml, activation order?`,
        answer: `Profiles = same app, different settings per environment:

- ~application-dev.yml~ / ~application-prod.yml~ override the base ~application.yml~ when active
- Activate via ~spring.profiles.active=prod~ or the env var ~SPRING_PROFILES_ACTIVE~
- ~@Profile("dev")~ gates whole beans by environment
- Profile groups (~spring.profiles.group.prod=db,cache~) turn on several at once

==Base file = common truth. Profile file = only the diffs.==`,
        answerHi: `Profiles = wahi app, har environment mein alag settings:

- ~application-dev.yml~ / ~application-prod.yml~ active hone pe base ~application.yml~ ko override karte hain
- Activate: ~spring.profiles.active=prod~ ya env var ~SPRING_PROFILES_ACTIVE~
- ~@Profile("dev")~ poore beans ko env ke hisaab se on/off karta hai
- Profile groups (~spring.profiles.group.prod=db,cache~) ek saath kai profiles chalu karte hain

==Base file = common baatein. Profile file = sirf differences.==`,
        explanation: `### Think of it like phone sound modes

One phone, three modes: General, Silent, Meeting. The hardware (your app) is the same — behaviour changes per mode (environment). Nobody buys a new phone for the cinema.

### What it actually is

- Base file ~application.yml~ holds settings shared by every environment
- ~application-dev.yml~, ~application-prod.yml~ hold only the **differences**
- The active profile decides which override file loads
- ~@Profile("dev")~ on a ~@Bean~ switches whole beans on/off per environment

### How it flows

~~~
startup
  |
  v
read application.yml        (base, always)
  |
  v
which profile is active?    SPRING_PROFILES_ACTIVE=prod
  |
  v
load application-prod.yml   (matching keys override)
  |
  v
same jar, prod behaviour
~~~

### Which tool for which need

| Need | Tool |
|---|---|
| Different port/logging per env | profile yml files |
| Different wiring (H2 vs Postgres) | ~@Profile~ on beans |
| Activate without touching the jar | env var ~SPRING_PROFILES_ACTIVE~ |
| Several profiles together | profile groups |

==One jar, every environment — no rebuild, no repackaging.==

### Where it matters

- Anti-pattern to avoid: ~@Profile~ checks scattered through business code. Prefer different property values; use ~@Profile~ only for genuinely different wiring.

> WARNING: Since Boot 2.4, profile-specific files ALWAYS beat the base file — even keys where you hoped the base would win. Do not fight it; keep base keys minimal.`,
        explanationHi: `### Phone ke sound modes ki tarah socho

Ek phone, teen modes: General, Silent, Meeting. Hardware (tumhara app) same — behaviour mode ke hisaab se badalta hai. Cinema ke liye naya phone nahi kharidte na?

### Asal mein yeh kya hai

- Base file ~application.yml~ mein woh settings jo har environment mein same hain
- ~application-dev.yml~, ~application-prod.yml~ sirf **differences** rakhte hain
- Active profile decide karta hai kaunsa override file load hoga
- ~@Profile("dev")~ kisi ~@Bean~ pe lagao — poora bean env ke hisaab se on/off

### Flow kaise chalta hai

~~~
startup
  |
  v
application.yml padho      (base, hamesha)
  |
  v
kaunsa profile active?     SPRING_PROFILES_ACTIVE=prod
  |
  v
application-prod.yml load  (matching keys override)
  |
  v
wahi jar, prod wala behaviour
~~~

### Kaunsa tool kab

| Zaroorat | Tool |
|---|---|
| Har env ka alag port/logging | profile yml files |
| Alag wiring (H2 vs Postgres) | beans pe ~@Profile~ |
| Jar chhue bina activate | env var ~SPRING_PROFILES_ACTIVE~ |
| Kai profiles ek saath | profile groups |

==Ek jar, har environment — rebuild nahi, repackaging nahi.==

### Yahan matter karta hai

- Anti-pattern: business code mein har jagah ~@Profile~ checks. Property values alag rakho; ~@Profile~ sirf sach mein alag wiring ke liye.

> WARNING: Boot 2.4 se profile files base file ko HAMESHA beat karti hain — un keys pe bhi jahan aap base ko jeetne ki ummeed rakhte ho. Ladna mat; base minimal rakho.`,
        diagram: `        application.yml   <- base: common truth
        server.port: 8080
              |
     +--------+--------+
     |                 |
  profile=dev       profile=prod
     |                 |
 application-dev.yml  application-prod.yml
 port 8081, DEBUG     port 8080, WARN
     |                 |
     v                 v
   dev app           prod app
     (SAME jar, no rebuild)

  @Profile("dev")  -> bean ON in dev only
  @Profile("!dev") -> bean ON everywhere else`,
        memoryHook: `Base file = common. Profile file = override. Env var SPRING_PROFILES_ACTIVE = switch in prod.`,
        hint: `Which env variable activates a profile without touching the jar?`,
        tags: 'spring-boot',
        difficulty: 'EASY',
        codeExample: 'application.yml:      server.port: 8080\napplication-dev.yml:   server.port: 8081, logging.level: DEBUG\napplication-prod.yml:  server.port: 8080, logging.level: WARN\n\n@Bean\n@Profile("dev") DataSource h2() { ... }\n@Bean\n@Profile("!dev") DataSource pg() { ... }',
      },
      {
        question: `How does Spring Boot serve an application without installing Tomcat? How do you swap the embedded server?`,
        answer: `The server ships as a library INSIDE your jar:

- ~spring-boot-starter-web~ brings embedded **Tomcat**; Boot starts it inside your ~java -jar~ process
- Swap: exclude ~starter-tomcat~, add ~starter-jetty~ or ~starter-undertow~
- Tune via properties: ~server.port~, ~server.tomcat.threads.max~, compression
- Reactive stack (~starter-webflux~) runs **Netty** by default

==No WAR, no shared server — your app IS the server.==`,
        answerHi: `Server tumhare jar ke ANDAR library ki tarah aata hai:

- ~spring-boot-starter-web~ embedded **Tomcat** laata hai; Boot use ~java -jar~ process ke andar start karta hai
- Swap: ~starter-tomcat~ exclude karo, ~starter-jetty~ ya ~starter-undertow~ daalo
- Properties se tune: ~server.port~, ~server.tomcat.threads.max~, compression
- Reactive stack (~starter-webflux~) default mein **Netty** chalata hai

==War nahi, shared server nahi — tumhara app hi server hai.==`,
        explanation: `### Think of it like a food truck

A restaurant (old way): the kitchen is fixed; you drive your food (WAR) there and hand it over. A food truck (Boot): ==the kitchen travels with you.== Park anywhere, start cooking — ~java -jar~ and you are live.

### What actually happens

- Tomcat ships as ordinary **jars inside your fat jar**
- At startup Boot creates the servlet container programmatically (~TomcatServletWebServerFactory~)
- Your app and the server share ONE JVM process

### Restaurant vs food truck

| | WAR on external server | Boot embedded jar |
|---|---|---|
| Deploy | copy WAR, restart server | ~java -jar app.jar~ |
| Server version | shared, ops-controlled | pinned per app |
| Startup | minutes | seconds |
| Scaling | server config | just run more jars |

### Swapping Tomcat for Jetty

Exclude ~spring-boot-starter-tomcat~, add ~spring-boot-starter-jetty~ — that is the entire trick (the codeExample below shows the exclusion).

### Where it matters

- Docker loves this: one jar = one image = one process
- ~EXPOSE~ in Docker is only documentation; ~-p 8080:8080~ is the real mapping to ~server.port~
- Default ~server.tomcat.threads.max=200~ — tune it together with your Hikari pool

> INTERVIEW: "Can I still deploy a WAR?" Yes — extend ~SpringBootServletInitializer~ and switch packaging. But it is rare now; embedded is the default mindset.`,
        explanationHi: `### Food truck ki tarah socho

Restaurant (purana tareeka): kitchen fixed hai; tum apna khana (WAR) lekar wahan jaate ho. Food truck (Boot): ==kitchen saath chalta hai.== Kahin bhi rokho, cooking shuru — ~java -jar~ aur app live.

### Asal mein kya hota hai

- Tomcat tumhare fat jar ke andar **normal jars** ki tarah aata hai
- Startup pe Boot servlet container programmatically banata hai (~TomcatServletWebServerFactory~)
- App aur server **ek hi JVM process** mein chalte hain

### Restaurant vs food truck

| | WAR (external server) | Boot ka jar |
|---|---|---|
| Deploy | WAR copy, server restart | ~java -jar app.jar~ |
| Server version | shared, ops ka control | har app apna pinned |
| Startup | minutes | seconds |
| Scaling | server config | bas aur jars chalao |

### Tomcat ko Jetty se badlo

~spring-boot-starter-tomcat~ exclude karo, ~spring-boot-starter-jetty~ add karo — poora trick bas itna hai (codeExample mein exclusion dikhta hai).

### Yahan matter karta hai

- Docker isse pyaar karta hai: ek jar = ek image = ek process
- Docker ka ~EXPOSE~ sirf documentation hai; asli mapping ~-p 8080:8080~ hai, jo ~server.port~ se judta hai
- Default ~server.tomcat.threads.max=200~ — ise Hikari pool ke saath soch ke tune karo

> INTERVIEW: "WAR deploy kar sakte hain?" Haan — ~SpringBootServletInitializer~ extend karo aur packaging badlo. Par ab rare hai; embedded hi default mindset hai.`,
        diagram: `  OLD WAY: WAR                  BOOT WAY: FAT JAR
  ─────────────                 ────────────────
  build app.war                 java -jar app.jar
       |                              |
       v                              v
  ops installs Tomcat           Tomcat INSIDE the jar
       |                              |
       v                              v
  copy WAR, restart             one JVM process:
  the server                    app + server together
       |                              |
       v                              v
  deploy in minutes             starts in seconds`,
        memoryHook: `Server inside the jar. java -jar = your app IS the server.`,
        hint: `Which starter brings Tomcat, and how do you replace it?`,
        tags: 'spring-boot, deployment',
        difficulty: 'MEDIUM',
      },
      {
        question: `What is Spring Boot Actuator? Which endpoints matter and how do you secure them?`,
        answer: `Actuator = a production dashboard for your running app:

- ~health~ — DB/disk/Kafka probes; k8s liveness and readiness
- ~metrics~ / ~prometheus~ — JVM, HTTP, Hikari pool numbers
- ~loggers~ — change log levels at runtime, no restart
- ~env~, ~beans~, ~threaddump~, ~heapdump~ — deep debugging

==Only health and info are web-exposed by default. Keep the rest on a separate port, behind roles.==`,
        answerHi: `Actuator = chalte hue app ka production dashboard:

- ~health~ — DB/disk/Kafka probes; k8s liveness aur readiness
- ~metrics~ / ~prometheus~ — JVM, HTTP, Hikari pool ke numbers
- ~loggers~ — log levels runtime pe badlo, restart nahi
- ~env~, ~beans~, ~threaddump~, ~heapdump~ — deep debugging

==Default mein sirf health aur info web pe khule hain. Baaki alag port pe, roles ke peeche rakho.==`,
        explanation: `### Think of it like a car dashboard

You do not open the bonnet to check speed. The dashboard shows fuel, temperature and engine warnings. **Actuator is your app's dashboard** — endpoints that report health, metrics and internals while the app runs.

### The endpoints that matter

| Endpoint | What it gives |
|---|---|
| ~/actuator/health~ | UP/DOWN + per-component detail (DB, disk, Kafka) |
| ~/actuator/info~ | build and git info |
| ~/actuator/metrics~ | JVM, HTTP percentiles, Hikari pool |
| ~/actuator/prometheus~ | scrape-ready format for monitoring |
| ~/actuator/loggers~ | view AND change log levels live |
| ~/actuator/threaddump~ | what every thread is doing |

### The safety model (say this part slowly)

- Default web exposure: **only health and info**
- Open more with ~management.endpoints.web.exposure.include~ — carefully
- Best practice: separate port (~management.server.port=9090~) plus a role guard (~hasRole("ACTUATOR")~)

==Health for k8s, metrics for Prometheus, loggers for live debugging.==

### Where it matters

- Kubernetes liveness/readiness: ~management.endpoint.health.probes.enabled=true~
- Prometheus + Grafana dashboards come almost free via ~/actuator/prometheus~

> WARNING: Never expose ~env~ or ~heapdump~ publicly — they leak secrets and customer data. This is the line interviewers want to hear.`,
        explanationHi: `### Car dashboard ki tarah socho

Speed check karne ke liye bonnet nahi kholte. Dashboard fuel, temperature, engine warnings dikhata hai. **Actuator tumhare app ka dashboard hai** — app chalte-chalte health, metrics aur internals batane wale endpoints.

### Kaunse endpoints matter karte hain

| Endpoint | Kya milta hai |
|---|---|
| ~/actuator/health~ | UP/DOWN + component detail (DB, disk, Kafka) |
| ~/actuator/info~ | build aur git info |
| ~/actuator/metrics~ | JVM, HTTP percentiles, Hikari pool |
| ~/actuator/prometheus~ | monitoring ke liye scrape format |
| ~/actuator/loggers~ | log levels dekho AUR badlo — live |
| ~/actuator/threaddump~ | har thread kya kar raha hai |

### Safety model (yeh part dheere bolo)

- Default web exposure: sirf **health aur info**
- Aur kholna ho to ~management.endpoints.web.exposure.include~ — savdhani se
- Best practice: alag port (~management.server.port=9090~) + role guard (~hasRole("ACTUATOR")~)

==k8s ke liye health, Prometheus ke liye metrics, live debugging ke liye loggers.==

### Yahan matter karta hai

- Kubernetes liveness/readiness: ~management.endpoint.health.probes.enabled=true~
- Prometheus + Grafana dashboards ~/actuator/prometheus~ se almost free mil jaate hain

> WARNING: ~env~ ya ~heapdump~ kabhi public mat karo — secrets aur customer data leak hote hain. Yeh line interviewer sunna chahta hai.`,
        diagram: `┌──────── your Spring Boot app ────────┐
│ controllers  services  repositories  │
│                                      │
│  ┌────────── ACTUATOR ──────────┐    │
│  │ /health   /metrics  /loggers │    │
│  │ /env      /beans   /threaddump│   │
│  └──────────────────────────────┘    │
└─────────────┬─────────────┬──────────┘
              |             |
         port 8080     port 9090
         app traffic   ops traffic (mgmt)

 k8s probe   --> :9090/actuator/health
 Prometheus  --> :9090/actuator/prometheus`,
        memoryHook: `Health for k8s, metrics for Prometheus, loggers for live debugging, heapdump for emergencies.`,
        hint: `Which endpoint lets you flip a logger level without a restart?`,
        tags: 'spring-boot, actuator, observability',
        difficulty: 'MEDIUM',
        codeExample: 'management:\n  endpoints:\n    web:\n      exposure:\n        include: health,info,metrics,prometheus\n  server:\n    port: 9090   # separate ops port',
      },
      {
        question: `What is AOT / GraalVM native image in Spring Boot 3, and when is it worth it?`,
        answer: `**AOT** = Spring analyses the app at BUILD time and pre-generates the wiring. **GraalVM native-image** compiles that into a native executable.

- Wins: startup about 50 ms (vs seconds), tiny memory, no JIT warmup — great for serverless
- Costs: builds take minutes, peak throughput can trail the JIT, reflection needs hints, some libraries break

==Serverless/CLI/edge → native. Long-running heavy service → JVM usually still wins.==`,
        answerHi: `**AOT** = Spring app ko BUILD time pe analyse karke wiring pehle se generate karta hai. **GraalVM native-image** use native executable mein compile karta hai.

- Faayde: startup about 50 ms (seconds ki jagah), kam memory, JIT warmup nahi — serverless ke liye best
- Nuksan: build minutes leta hai, peak throughput JIT se kam ho sakta hai, reflection ko hints chahiye, kuch libraries toot jaati hain

==Serverless/CLI/edge → native. Long-running heavy service → JVM aksar ab bhi jeet-ta hai.==`,
        explanation: `### Think of it like 2-minute noodles vs a home chef

The JVM is a **home chef**: starts a little slow, but keeps learning your dish and gets faster over time (JIT warmup). A native image is **2-minute noodles**: ==ready fast every time, but the recipe was frozen at build time== — and there is no chef left to adapt.

### How it works

~~~
BUILD TIME                     RUN TIME
your app                       ./myapp (native exe)
  |                                 ^
  v                                 |
Spring AOT processing              |
- bean wiring generated            |
- reflection hints recorded        |
- proxies pre-created              |
  |                                |
  v                                |
GraalVM native-image ──────────────+
(compiles to machine code)

result: ~50 ms startup, tiny memory,
no JIT warmup
~~~

### JVM vs native, side by side

| | JVM jar | Native image |
|---|---|---|
| Startup | seconds | about 50 ms |
| Memory | larger | tiny |
| Peak throughput | usually higher | can be lower |
| Reflection | free | needs hints |
| Build time | fast | minutes |

### Where it matters

- **Serverless / FaaS / scale-to-zero**: cold start is king → native shines
- **CLI tools**: instant launch feels professional
- Long-running services: the JIT catches up and usually wins on throughput

> INTERVIEW: "Why does reflection need hints?" — at build time GraalVM must KNOW every class that will be touched dynamically; unlisted classes simply do not exist in the binary.`,
        explanationHi: `### Maggi vs ghar ke chef ki tarah socho

JVM ek **ghar ka chef** hai: thoda dheere start hota hai, par tumhari dish seekhte-seekhte tez hota jaata hai (JIT warmup). Native image **Maggi** hai: ==har baar 2 minute mein ready, par recipe build time pe fix ho gayi== — aur adapt karne wala chef bhi nahi bacha.

### Kaam kaise karta hai

~~~
BUILD TIME                     RUN TIME
tumhara app                    ./myapp (native exe)
  |                                 ^
  v                                 |
Spring AOT processing              |
- bean wiring generate             |
- reflection hints record           |
- proxies pehle se bane             |
  |                                |
  v                                |
GraalVM native-image ──────────────+
(machine code mein compile)

result: ~50 ms startup, kam memory,
JIT warmup zero
~~~

### JVM vs native, side by side

| | JVM jar | Native image |
|---|---|---|
| Startup | seconds | about 50 ms |
| Memory | zyada | bahut kam |
| Peak throughput | aksar zyada | kam ho sakta hai |
| Reflection | free | hints chahiye |
| Build time | fast | minutes |

### Yahan matter karta hai

- **Serverless / FaaS / scale-to-zero**: cold start raja hai → native jeet-ta hai
- **CLI tools**: instant launch professional lagta hai
- Long-running services: JIT catch-up karke throughput mein aksar jeet jaata hai

> INTERVIEW: "Reflection ko hints kyun chahiye?" — build time pe GraalVM ko HAR us class ka pata hona chahiye jo dynamically use hoga; list mein na ho to binary mein woh class hai hi nahi.`,
        diagram: `        BUILD TIME              RUN TIME
  your app + @Bean methods
        |
        v
  Spring AOT engine
  - generates wiring code
  - records reflection hints
  - pre-creates proxies
        |
        v
  GraalVM native-image
  (compiles to machine code)
        |
        +---------------->  ./myapp
                             - starts ~50 ms
                             - tiny memory
                             - no JIT warmup

  serverless?  -> native
  long-running? -> JVM usually wins`,
        memoryHook: `Native = start in a blink, run smaller — pay with build time and hints.`,
        hint: `Why does a native image start instantly but need reflection metadata?`,
        tags: 'spring-boot, advanced, deployment',
        difficulty: 'HARD',
      },
      {
        question: `What does Spring Boot DevTools do, and is it for production?`,
        answer: `A development-only speed kit:

- **Auto-restart** — classpath change triggers a 1-2s context restart (not a full JVM boot)
- LiveReload browser trigger, template caching off, H2 console on
- ==Auto-disabled inside a packaged fat jar — java -jar never runs it, so it cannot reach production.==`,
        answerHi: `Sirf development ke liye speed kit:

- **Auto-restart** — classpath change pe 1-2 second ka context restart (full JVM boot nahi)
- LiveReload browser trigger, template caching off, H2 console on
- ==Packaged fat jar ke andar khud band ho jaata hai — java -jar ise chalata hi nahi, to production tak pahunch hi nahi sakta.==`,
        explanation: `### Think of it like a junior sitting beside you

Every time you save a file, a quick junior resets your desk — fresh app in 1-2 seconds. Without him, you walk to the far building (full JVM restart) every single time.

### What it does

- **Automatic restart** — watches the classpath; a recompile triggers a fast context restart (two classloaders: only your classes reload)
- **LiveReload** — pings your browser to refresh on change
- Disables **template caching** so HTML edits show up instantly
- Enables the **H2 console** for quick DB peeks

### Restart vs hot swap

| | JVM hotswap | DevTools restart |
|---|---|---|
| Speed | instant | 1-2 seconds |
| Add methods/fields | usually no | yes |
| Re-runs bean wiring | no | yes |

### Is it for production?

No — and it removes itself. ==Inside a repackaged fat jar, DevTools is automatically disabled.== ~java -jar~ never runs it.

> TIP: Interview one-liner: "DevTools is a dev-classpath-only module — packaging the jar switches it off, so it cannot leak to production."`,
        explanationHi: `### Paas baitha junior ki tarah socho

Tum file save karte ho, ek quick junior turant desk reset kar deta hai — 1-2 second mein fresh app. Uske bina tum har baar door ke building tak jaoge (full JVM restart).

### Kya karta hai

- **Automatic restart** — classpath watch karta hai; recompile pe fast context restart (do classloaders: sirf tumhari classes reload hoti hain)
- **LiveReload** — change pe browser ko refresh signal bhejta hai
- **Template caching off** — HTML edits turant dikhte hain
- **H2 console on** — quick DB peek

### Restart vs hot swap

| | JVM hotswap | DevTools restart |
|---|---|---|
| Speed | instant | 1-2 seconds |
| Naye methods/fields | aksar nahi | haan |
| Bean wiring dobara | nahi | haan |

### Production ke liye hai?

Nahi — aur woh khud ko hata leta hai. ==Repackaged fat jar ke andar DevTools automatically disabled ho jaata hai.== ~java -jar~ ise chalata hi nahi.

> TIP: Interview one-liner: "DevTools sirf dev classpath pe hota hai — jar banate hi khud band, production mein leak ho hi nahi sakta."`,
        diagram: ` you save Controller.java
        |
        v
 IDE rebuilds the .class file ──> classpath change!
        |
        v
 DevTools sees the change
        |
        v
 fast restart: reload YOUR
 classes only (base libs stay)
        |
        v
 app back up in 1-2 seconds

 without DevTools:
 full JVM restart, 20-30 seconds`,
        memoryHook: `Dev = fast restart + reload. Jar = DevTools asleep.`,
        hint: `What happens to DevTools when the app is packaged as a fat jar?`,
        tags: 'spring-boot, developer-experience',
        difficulty: 'EASY',
      },
      {
        question: `What are the ways to initialize data in a Spring Boot app, and when do you use a migration tool?`,
        answer: `Four options — only one is production-grade:

- ~schema.sql~ / ~data.sql~ — auto-run at startup; fine for demos and tests
- ~ddl-auto=update/create~ — never for prod (~create~ drops data, schema drifts)
- ~CommandLineRunner~ — programmatic seeding through repositories
- **Flyway / Liquibase** — versioned, ordered, tracked migrations: the standard

==Production rule: Flyway owns the schema, ddl-auto=validate just checks it.==`,
        answerHi: `Chaar options — sirf ek production-grade hai:

- ~schema.sql~ / ~data.sql~ — startup pe auto-run; demos aur tests ke liye theek
- ~ddl-auto=update/create~ — prod ke liye kabhi nahi (~create~ data uda deta hai, schema drift)
- ~CommandLineRunner~ — repositories ke through programmatic seeding
- **Flyway / Liquibase** — versioned, ordered, tracked migrations: standard

==Production ka rule: schema Flyway ka, ddl-auto sirf validate kare.==`,
        explanation: `### Think of it like a whiteboard vs a diary

~schema.sql~ is a **whiteboard**: anyone can wipe it and rewrite; there is no record of what happened. **Flyway** is a **numbered diary**: every change is dated, ordered and ticked off — ==anyone can see how the database got here.==

### The options, honestly rated

| Option | Good for | Danger |
|---|---|---|
| ~schema.sql / data.sql~ | demos, tests | no versioning, no history |
| ~ddl-auto=update/create~ | local playground | ~create~ drops data; schema drifts |
| ~CommandLineRunner~ seeds | reference data | you write the code |
| **Flyway / Liquibase** | production | (none — that is the point) |

### How Flyway works

~~~
src/main/resources/db/migration/
  V1__create_orders.sql        <- runs first
  V2__add_status_index.sql     <- runs second

flyway_schema_history table:
  version | description      | success
  1       | create orders    | true
  2       | add status index | true
~~~

Every environment compares this table with the folder and applies only what is missing. ==Same scripts, same order, every environment — that is the whole trick.==

### Where it matters

- Real teams review migration SQL like code (pull requests!)
- Multi-service companies rely on this to evolve schemas safely
- Hibernate's ~ddl-auto~ stays on ~validate~ — it checks, Flyway acts

> INTERVIEW: "Why not ddl-auto in prod?" — it applies silent, unreviewed changes, and ~create~ wipes data on every start. Say it with a smile.`,
        explanationHi: `### Whiteboard vs diary ki tarah socho

~schema.sql~ ek **whiteboard** hai: koi bhi mita ke naya likh sakta hai; kya hua uska koi record nahi. **Flyway** ek **numbered diary** hai: har change dated, ordered, tick-off — ==koi bhi dekh sakta hai database yahan tak kaise aaya.==

### Options, sach-sach

| Option | Kiske liye | Danger |
|---|---|---|
| ~schema.sql / data.sql~ | demos, tests | versioning nahi, history nahi |
| ~ddl-auto=update/create~ | local khel | ~create~ data uda deta hai; schema drift |
| ~CommandLineRunner~ seeds | reference data | code tumhe likhna hai |
| **Flyway / Liquibase** | production | (koi nahi — yahi to point hai) |

### Flyway kaise kaam karta hai

~~~
src/main/resources/db/migration/
  V1__create_orders.sql        <- pehle chalega
  V2__add_status_index.sql     <- doosra chalega

flyway_schema_history table:
  version | description      | success
  1       | create orders    | true
  2       | add status index | true
~~~

Har environment folder vs table compare karke sirf missing scripts chalata hai. ==Same scripts, same order, har environment — poora trick bas yahi hai.==

### Yahan matter karta hai

- Real teams migration SQL ko code ki tarah review karti hain (pull requests!)
- Multi-service companies schemas aise hi safely evolve karti hain
- Hibernate ka ~ddl-auto~ ~validate~ pe rehta hai — woh check karta hai, Flyway kaam karta hai

> INTERVIEW: "Prod mein ddl-auto kyun nahi?" — bina review ke chupke changes laagu karta hai, aur ~create~ har start pe data uda deta hai. Muskaan ke saath bolo.`,
        diagram: ` db/migration/            flyway_schema_history
 V1__create_orders.sql    | 1 | create_orders    | OK |
 V2__add_status_index.sql | 2 | add_status_index | OK |
 V3__add_users.sql        (no V3 row -> run it NOW!)

 startup: compare folder vs table,
 apply only NEW scripts, in order.
 every environment stays in sync.`,
        memoryHook: `Demo → data.sql. Test → ddl-auto=create. Production → Flyway migrations, ddl-auto=validate.`,
        hint: `Which tool tracks applied SQL scripts in a table so every env stays in sync?`,
        tags: 'spring-boot, database',
        difficulty: 'MEDIUM',
        codeExample: 'src/main/resources/db/migration/\n  V1__create_orders.sql\n  V2__add_status_index.sql\n# application.yml\nspring:\n  jpa:\n    hibernate:\n      ddl-auto: validate\n  flyway:\n    enabled: true',
      },
      {
        question: `How does @Scheduled work and how do you make scheduled jobs production-safe?`,
        answer: `~@Scheduled~ + ~@EnableScheduling~ run bean methods on a timer. Two production traps:

- **Default is ONE thread** — one slow job delays all the others; configure a ~ThreadPoolTaskScheduler~
- **N pods = N duplicate runs** — add **ShedLock**, Quartz clustering, or a dedicated scheduler instance

Prefer ~fixedDelay~ over ~fixedRate~ when runs can overlap, and always log failures inside the job.`,
        answerHi: `~@Scheduled~ + ~@EnableScheduling~ bean methods ko timer pe chalate hain. Do production traps:

- **Default mein EK thread** — ek slow job baaki sab ko delay karegi; ~ThreadPoolTaskScheduler~ configure karo
- **N pods = N duplicate runs** — **ShedLock**, Quartz clustering ya dedicated scheduler instance lagao

Overlap ho sakte hain to ~fixedRate~ ki jagah ~fixedDelay~ lo, aur job ke andar failures hamesha log karo.`,
        explanation: `### Think of it like an alarm clock in a colony

Your app is a house with **one alarm clock** (the default single scheduler thread). If your flatmate is in the bathroom (a slow job), the next alarm just waits. Now clone the house 5 times (5 pods): ==the SAME alarm rings 5 times — 5 duplicate job runs.==

### What it actually is

- ~@EnableScheduling~ on a config class + ~@Scheduled~ on a bean method
- ~fixedRate~ = start every N ms; ~fixedDelay~ = N ms AFTER the previous run ends; ~cron~ = 6 fields (second minute hour day month weekday)
- Default executor: a **single-threaded** scheduler

### The queue problem

~~~
one scheduler thread:

job A (slow, 40s)  [=========]
job B (every 10s)  ..........[=========]  <- late!
job C (every 30s)  ....................[==]

B and C are late because A
hogs the only thread
~~~

### Making it production-safe

| Problem | Fix |
|---|---|
| One slow job blocks others | ~ThreadPoolTaskScheduler~ with more threads |
| Multiple pods run the job N times | **ShedLock** / Quartz clustered |
| Runs overlap | ~fixedDelay~ instead of ~fixedRate~ |
| Failures vanish | try/catch + log inside the job |

> WARNING: ~@Scheduled~ methods must take NO parameters, and a swallowed exception hides problems — in some setups it stops future runs. Always try/catch and log inside the job.`,
        explanationHi: `### Colony ke alarm ki tarah socho

Tumhara app ek ghar hai jisme **ek alarm clock** hai (default single scheduler thread). Agar flatmate bathroom mein hai (slow job), agla alarm wait karega. Ab ghar ko 5 baar clone karo (5 pods): ==SAME alarm 5 baar bajege — 5 duplicate job runs.==

### Asal mein yeh kya hai

- Config class pe ~@EnableScheduling~ + bean method pe ~@Scheduled~
- ~fixedRate~ = har N ms pe start; ~fixedDelay~ = pichla run khatam hone ke N ms baad; ~cron~ = 6 fields (second minute hour day month weekday)
- Default executor: **single-threaded** scheduler

### Queue problem

~~~
ek scheduler thread:

job A (slow, 40s)  [=========]
job B (every 10s)  ..........[=========]  <- late!
job C (every 30s)  ....................[==]

B aur C late hain kyunki A
akela thread gher ke baitha hai
~~~

### Production-safe kaise banayein

| Problem | Fix |
|---|---|
| Ek slow job baaki sab rok de | ~ThreadPoolTaskScheduler~, zyada threads |
| Kai pods same job N baar chalayein | **ShedLock** / Quartz clustered |
| Runs overlap hon | ~fixedRate~ ki jagah ~fixedDelay~ |
| Failures chhup jaayein | job ke andar try/catch + log |

> WARNING: ~@Scheduled~ methods ke parameters nahi hote, aur bina log ki hui exception problems chhupa deti hai — kuch setups mein future runs bhi ruk jaate hain. Job ke andar hamesha try/catch + log rakho.`,
        diagram: ` 3 PODS, SAME CRON - no lock
 pod1 @Scheduled(cron) --> FIRES
 pod2 @Scheduled(cron) --> FIRES   = 3 duplicate
 pod3 @Scheduled(cron) --> FIRES     runs!

 3 PODS, SAME CRON - with ShedLock
 pod1 locks "cleanup" row --> RUNS the job
 pod2 sees lock taken    --> SKIPS
 pod3 sees lock taken    --> SKIPS`,
        memoryHook: `One thread by default. Many pods = many fires → ShedLock.`,
        hint: `What happens when two pods both run @Scheduled jobs?`,
        tags: 'spring-boot, scheduling, production',
        difficulty: 'HARD',
        codeExample: '@Component\npublic class CleanupJob {\n  @Scheduled(fixedDelay = 3600_000, initialDelay = 30_000)\n  @SchedulerLock(name = "cleanup", lockAtMostFor = "PT10M") // ShedLock\n  public void clean() { ... }\n}',
      },
      {
        question: `What are the phases of the Spring application lifecycle in Boot — from main() to shutdown?`,
        answer: `Boot startup, in order:

1. ~SpringApplication.run~ — creates the context + a shutdown hook
2. Prepares the **Environment** (property sources, active profiles)
3. Context refresh — beans + auto-config + ~@Autowired~ wiring
4. **Embedded server starts**
5. Runners run (~CommandLineRunner~ / ~ApplicationRunner~), then requests are served
6. SIGTERM → ~@PreDestroy~; ~server.shutdown=graceful~ lets in-flight requests finish first

==Env → beans → server → runners → serve → graceful stop.==`,
        answerHi: `Boot startup, order mein:

1. ~SpringApplication.run~ — context banta hai + shutdown hook register
2. **Environment** prepare (property sources, active profiles)
3. Context refresh — beans + auto-config + ~@Autowired~ wiring
4. **Embedded server start**
5. Runners chalte hain (~CommandLineRunner~ / ~ApplicationRunner~), phir requests serve
6. SIGTERM → ~@PreDestroy~; ~server.shutdown=graceful~ in-flight requests khatam hone deta hai

==Env → beans → server → runners → serve → graceful stop.==`,
        explanation: `### Think of it like a restaurant day

Open the shop (create context) → check today's menu and prices (Environment, profiles) → staff arrive and take positions (beans + wiring) → lights and the "OPEN" sign go on (embedded server) → the specials board goes up (runners) → customers are served all day (requests) → closing: stop new customers, ==let seated guests finish their meals== (graceful shutdown).

### The sequence

~~~
main()
  |
  v
SpringApplication.run()
  |- creates ApplicationContext
  |- registers shutdown hook
  v
prepare Environment
  (property sources + active profiles)
  v
refresh context
  (beans created, auto-config runs,
   @Autowired / @Transactional applied)
  v
start embedded server (Tomcat up)
  v
CommandLineRunner / ApplicationRunner
  v
RUNNING: serving requests
  v
SIGTERM (k8s rollout)
  v
graceful shutdown: stop new requests,
finish in-flight ones, @PreDestroy beans
~~~

### Why runners come LAST

By the time ~CommandLineRunner~ executes, everything is wired — beans, datasource, server. ==That makes runners the perfect place for seed data or cache warm-up== — not a ~@PostConstruct~ doing heavy work, which blocks startup.

### Where it matters

- ~server.shutdown=graceful~ + ~spring.lifecycle.timeout-per-shutdown-phase=30s~ = zero-downtime k8s rollouts
- During shutdown the readiness probe reports DOWN, so the load balancer stops routing — then the app drains quietly

> INTERVIEW: "Where would you run startup logic?" — in an ~ApplicationRunner~; doing heavy work in ~@PostConstruct~ blocks the whole startup.`,
        explanationHi: `### Restaurant ke din ki tarah socho

Dukaan kholi (context bana) → aaj ka menu aur rates check kiye (Environment, profiles) → staff aake apni jagah (beans + wiring) → lights aur "OPEN" board on (embedded server) → specials board lagaya (runners) → din bhar customers serve (requests) → band hone ka time: naye customers rok, ==baithte hue guests apna khana khatam kar lein== (graceful shutdown).

### Sequence

~~~
main()
  |
  v
SpringApplication.run()
  |- ApplicationContext bana
  |- shutdown hook register
  v
Environment prepare
  (property sources + active profiles)
  v
context refresh
  (beans bane, auto-config chala,
   @Autowired / @Transactional lage)
  v
embedded server start (Tomcat up)
  v
CommandLineRunner / ApplicationRunner
  v
RUNNING: requests serve ho rahe
  v
SIGTERM (k8s rollout)
  v
graceful shutdown: naye requests rok,
in-flight khatam karo, @PreDestroy beans
~~~

### Runners aakhir mein kyun

~CommandLineRunner~ chalne tak sab kuch wired ho chuka hai — beans, datasource, server. ==Isliye runners seed data ya cache warm-up ke liye perfect hain== — bhaari kaam ~@PostConstruct~ mein mat karo, startup block ho jaata hai.

### Yahan matter karta hai

- ~server.shutdown=graceful~ + ~spring.lifecycle.timeout-per-shutdown-phase=30s~ = zero-downtime k8s rollouts
- Shutdown ke time readiness probe DOWN ho jaata hai, load balancer routing rok deta hai — phir app chupke drain hota hai

> INTERVIEW: "Startup logic kahan chalaoge?" — ~ApplicationRunner~ mein; ~@PostConstruct~ mein bhaari kaam karoge to poora startup ruk jaata hai.`,
        diagram: ` main() ── SpringApplication.run()
   |
   v
 [1] Environment ready  (props + profiles)
   |
   v
 [2] Context refresh    (beans + auto-config
   |                     + wiring)
   v
 [3] Embedded server starts (port opens)
   |
   v
 [4] Runners execute    (seed data, warm-up)
   |
   v
 [5] RUNNING ── serving requests
   |
   v  (SIGTERM)
 [6] Graceful stop: no new requests,
     in-flight finish, @PreDestroy, close`,
        memoryHook: `Env → beans → server → runners → serve → graceful stop.`,
        hint: `Which setting makes in-flight requests finish before the app stops?`,
        tags: 'spring-boot, lifecycle, production',
        difficulty: 'MEDIUM',
      },
    ],
  },
]
