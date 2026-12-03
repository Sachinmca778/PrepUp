import type { SeedTopic } from './types'

export const springDesignPatternsTopic: SeedTopic = {
  name: 'Spring Boot Design Patterns (GoF + Real Projects)',
  description:
    'Complete Spring Boot Design Patterns guide: Introduction, Creational (Singleton, Factory, Builder), Structural (Proxy, Adapter, Decorator), Behavioral (Strategy, Template Method, Observer, Chain of Responsibility, Front Controller), and Master Interview Cheat Sheet.',
  color: 'indigo',
  icon: 'layers',
  order: 103,
  category: 'Backend Development',
  questions: [
    {
      question: 'What are Design Patterns, their 3 GoF categories, and why should backend engineers learn them?',
      answer: `**Definition:** A Design Pattern is a proven, reusable solution to a commonly occurring software design problem — it is an architectural way of thinking, not copy-paste library code.

**Building Blueprint Analogy:** Just like an architect reuses proven blueprints for stairs and doors instead of reinventing them for every house, software developers reuse design patterns for object creation, class wiring, and inter-object communication.

**The 3 Core Categories & Spring Mapping:**
1. **Creational (HOW objects are created):**
   - \`Singleton\` → Spring beans (\`@Service\`, \`@Component\`, \`@Repository\`)
   - \`Factory\` → \`BeanFactory\`, \`ApplicationContext\`, \`@Bean\` methods
   - \`Builder\` → \`ResponseEntity.ok().body(...)\`, \`WebClient.builder()\`, \`UriComponentsBuilder\`
2. **Structural (HOW objects are connected):**
   - \`Proxy\` → Spring AOP, \`@Transactional\`, \`@Cacheable\`, \`@Async\`, \`@PreAuthorize\`
   - \`Adapter\` → Spring MVC \`HandlerAdapter\`, 3rd-party SDK wrappers
   - \`Decorator\` → \`ContentCachingRequestWrapper\`, Java I/O streams
3. **Behavioral (HOW objects communicate):**
   - \`Strategy\` → Injecting \`List<Interface>\` / \`Map<String, Interface>\`
   - \`Template Method\` → \`JdbcTemplate\`, \`KafkaTemplate\`, \`RestTemplate\`
   - \`Observer\` → Spring Application Events (\`ApplicationEventPublisher\`, \`@EventListener\`)
   - \`Chain of Responsibility\` → \`SecurityFilterChain\`, \`OncePerRequestFilter\`
   - \`Front Controller\` → \`DispatcherServlet\`

**Why Learn Them:**
1. Clean, flexible & easily testable code (loose coupling, easy mocking).
2. Common vocabulary in senior code reviews (*"Replace this if-else with Strategy"*).
3. Essential for LLD & backend interviews (always mention *where Spring uses the pattern*!).`,
      answerHi: `**Definition:** **A Design Pattern = A proven, reusable solution to a commonly occurring software design problem.** Yeh koi direct copy-paste code nahi hota, balki **"ek sochne ka tareeka (architectural thinking)"** aur blueprint hota hai.

**Real-World Analogy (Building Blueprint):** Jab architect ghar design karta hai, to har ghar ke liye seedhiyan ya doors reinvent nahi karta — proven blueprints use karta hai. Waise hi developers objects create karne, classes jodne, aur communication ke liye design patterns use karte hain.

**3 Core Categories & Spring Usage:**
1. **Creational (Objects kaise create honge):**
   - \`Singleton\` → \`@Service\`, \`@Component\` default scope
   - \`Factory\` → \`BeanFactory\`, \`ApplicationContext\`, \`@Bean\` methods
   - \`Builder\` → \`ResponseEntity.ok().body(...)\`, \`WebClient.builder()\`
2. **Structural (Objects ko kaise jodein):**
   - \`Proxy\` → Spring AOP, \`@Transactional\`, \`@Cacheable\`, \`@Async\`
   - \`Adapter\` → \`HandlerAdapter\`, 3rd-party Payment SDK adapters
   - \`Decorator\` → \`ContentCachingRequestWrapper\`
3. **Behavioral (Objects aapas me kaise baat karein):**
   - \`Strategy\` → \`List<Interface>\` / \`Map<String, Interface>\` injection
   - \`Template Method\` → \`JdbcTemplate\`, \`KafkaTemplate\`, \`RestTemplate\`
   - \`Observer\` → Spring Events (\`@EventListener\`)
   - \`Chain of Responsibility\` → \`SecurityFilterChain\`

**Fayde:** Clean & testable code, senior code reviews me common vocabulary, aur LLD interviews me strong edge (hamesha batayein ki **Spring is pattern ko KAHAN use karta hai**).`,
      diagram: `                   DESIGN PATTERNS IN SPRING BOOT
     ┌───────────────────────────┼───────────────────────────┐
     ▼                           ▼                           ▼
CREATIONAL                  STRUCTURAL                  BEHAVIORAL
• Singleton                 • Proxy                     • Strategy
• Factory                   • Adapter                   • Template Method
• Builder                   • Decorator                 • Observer (Events)
                                                        • Chain of Responsibility`,
      memoryHook: 'Creational = Object Birth, Structural = Wiring/Wrapping, Behavioral = Communication. Always tie every pattern to a real Spring Boot class/annotation!',
      hint: 'Cover the blueprint analogy, 3 categories, and Spring Boot mappings.',
      tags: 'design-patterns,spring-boot,gof,introduction,overview',
      difficulty: 'EASY',
    },
    {
      question: 'Classic Java (GoF) Singleton vs Spring Singleton — explain both with code and key differences.',
      answer: `**Core Concept:** Only ONE instance exists and everyone shares it (useful for Config Managers, DB Connection Pools, Thread Pools).

**Key Differences:**
| Feature | Classic GoF Singleton | Spring Singleton |
| :--- | :--- | :--- |
| **Constructor** | \`private\` constructor | Normal \`public\` constructor |
| **Access** | \`static getInstance()\` | Spring IoC Container (\`@Autowired\` / constructor DI) |
| **Scope** | **One per JVM ClassLoader** | **One per \`ApplicationContext\` per bean name/ID** |
| **Testability** | Hard to mock (global static state) | Easy to unit-test & mock |

In Spring, you can even register two named beans of the same class (e.g., \`primaryDb\`, \`secondaryDb\`) inside the same container — impossible in a strict GoF Singleton.`,
      answerHi: `**Core Concept:** Class ka sirf **EK instance** exist karta hai aur sabhi usse share karte hain (bilkul Suraj ki tarah — ek hi hai aur sab uski dhoop share karte hain). Config Manager, DB Connection Pools, Thread Pools ke liye use hota hai.

**Classic GoF Singleton vs Spring Singleton:**
- **Classic GoF Singleton:** \`private\` constructor + \`static getInstance()\` method. Scope poora **JVM ClassLoader** hota hai, isliye unit test/mock karna mushkil hota hai.
- **Spring Singleton:** Normal \`public\` constructor hota hai; **Spring IoC Container** lifecycle manage karta hai. Scope **1 instance per \`ApplicationContext\` per bean ID** hota hai. Aap same class ke do alag named beans (\`primaryDb\`, \`secondaryDb\`) container me define kar sakte ho!`,
      codeExample: `// A. Classic Java Singleton (GoF)
public class ConfigManager {
    private static final ConfigManager INSTANCE = new ConfigManager();
    private ConfigManager() {} // No one can call new ConfigManager()
    public static ConfigManager getInstance() { return INSTANCE; }
}

// B. Spring Singleton (One instance per ApplicationContext)
@Service
public class PaymentService {
    public void processPayment() {
        // Spring injects the same cached singleton instance everywhere
    }
}`,
      diagram: `[ CLASSIC GoF SINGLETON ]                     [ SPRING BOOT SINGLETON ]
- Private Constructor                         - Normal Public Constructor
- Static getInstance() method                 - Spring IoC Container manages lifecycle
- Scoped to JVM ClassLoader                   - Scoped to ApplicationContext per bean ID`,
      memoryHook: 'GoF = 1 per ClassLoader (static); Spring = 1 per ApplicationContext per bean name.',
      hint: 'Compare ClassLoader scope vs ApplicationContext scope and testability.',
      tags: 'design-patterns,singleton,gof,spring-ioc,creational',
      difficulty: 'EASY',
    },
    {
      question: 'Are Spring Singleton beans thread-safe? Explain the Production Thread-Safety Trap & Bean Scopes.',
      answer: `**Answer: NO!** Spring singleton beans are **NOT thread-safe by default**.
Spring guarantees only one instance per container — not thread-safety. Incoming HTTP requests run on separate Tomcat worker threads and all hit the **same singleton bean** concurrently.

**The Buggy Code (Mutable Instance Field):**
Storing \`private int orderCount = 0;\` on a \`@Service\` causes a **race condition** under concurrent traffic.

**The Best Practice (Keep Beans STATELESS):**
- Keep only immutable dependencies (\`private final OrderRepository orderRepository;\`) as instance fields.
- Keep request data in **method local variables** (thread-private stack), or use \`AtomicInteger\` / \`ThreadLocal\` if shared state is strictly required.

**Spring Bean Scopes Comparison:**
- **\`singleton\` (Default):** One per container (\`@Service\`, \`@Repository\`, \`@Component\`).
- **\`prototype\`:** New instance every time requested (\`@Scope("prototype")\`) for stateful objects.
- **\`request\`:** One per HTTP request.
- **\`session\`:** One per HTTP session (e.g., shopping cart).`,
      answerHi: `**Direct Answer: NAHI!** Spring singleton beans **thread-safe nahi hote**.
Spring sirf 1 instance banane ki guarantee deta hai, thread-safety ki nahi. Multiple HTTP requests alag-alag Tomcat worker threads par aati hain aur sabhi **same singleton bean** access karte hain!

**Buggy Code:** Agar \`@Service\` me \`private int orderCount = 0;\` rakha to concurrent traffic me **Race Condition** aayegi.
**Golden Rule (Keep Beans STATELESS):**
- Instance fields me sirf \`private final\` dependencies rakho.
- Data ko method ke **local variables** me rakho (har thread ka apna private stack hota hai), ya \`AtomicInteger\` / \`ThreadLocal\` use karo.

**Spring Bean Scopes:**
| Scope | Instances | Use Case |
| :--- | :--- | :--- |
| \`singleton\` (Default) | 1 per container | Stateless \`@Service\`, \`@Repository\` |
| \`prototype\` | Har request par naya | Stateful helper objects |
| \`request\` | 1 per HTTP request | Request-specific web data |
| \`session\` | 1 per HTTP session | User shopping cart |`,
      codeExample: `// ❌ BUGGY: Shared mutable state across all users!
@Service
public class BadOrderService {
    private int orderCount = 0;
    public void createOrder() {
        orderCount++; // Race condition under concurrent traffic!
    }
}

// ✅ BEST PRACTICE: Stateless singleton bean
@Service
public class OrderService {
    private final OrderRepository orderRepository;

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public void createOrder(OrderRequest request) {
        int orderCount = 1; // Local variable lives on thread's private stack
        orderRepository.save(new Order(request));
    }
}`,
      diagram: `Request 1 (Thread 1) ──┐
Request 2 (Thread 2) ──┼──> [ @Service OrderService ] ──> [ private int count; ] ⚡ RACE CONDITION!
Request 3 (Thread 3) ──┘`,
      memoryHook: 'Spring Singleton = Shared across all Tomcat threads -> Keep beans STATELESS!',
      hint: 'Explain why mutable instance fields fail under concurrent HTTP threads and list the 4 bean scopes.',
      tags: 'design-patterns,singleton,thread-safety,bean-scopes,spring-boot',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Explain the Factory Pattern in Spring Boot (BeanFactory, @Bean) and the Map<String, Service> DI Trick.',
      answer: `**Core Concept:** A Factory creates objects for you — you ask for **WHAT** you need (e.g., \`"UPI"\` or \`"EMAIL"\`), not **HOW** to build it.

**Where Spring uses Factory:**
1. **\`BeanFactory\` & \`ApplicationContext\`:** Spring's IoC container is a master factory (\`ctx.getBean(PaymentService.class)\`).
2. **\`@Bean\` Methods:** Every \`@Bean\` method in a \`@Configuration\` class is a factory method.

**Real Project Architecture — Notification Factory (Bad vs Good):**
- **Bad Way:** Large \`if ("EMAIL") new EmailSender() else if ("SMS") new SmsSender()\` violates the **Open/Closed Principle (OCP)** and creates tight coupling.
- **Spring Production Way:** Spring automatically injects all beans implementing \`NotificationSender\` into \`Map<String, NotificationSender>\` using each bean's name (\`@Component("EMAIL")\`, \`@Component("SMS")\`, \`@Component("WHATSAPP")\`) as the map key. Adding \`SLACK\` later requires **zero changes** to \`NotificationFactory\` or \`OrderService\`!`,
      answerHi: `**Core Concept:** Client ko object banane ka logic (\`new EmailSender()\`) nahi dekhna padta. Client sirf requirement batata hai (\`"EMAIL"\`, \`"SMS"\`) aur Factory configured object de deti hai.

**Spring me Factory:**
1. \`BeanFactory\` & \`ApplicationContext\` (Spring ka IoC container khud sabse bada Factory hai).
2. \`@Configuration\` class ke andar har \`@Bean\` method ek Factory Method hai.

**Real Project — Notification Factory:**
- **Bad Way:** \`if ("EMAIL") new EmailSender() else if ("SMS") ...\` (Tight coupling + Open/Closed Principle break).
- **Spring DI Magic:** Spring automatically ek interface ke saare \`@Component("EMAIL")\`, \`@Component("SMS")\`, \`@Component("WHATSAPP")\` beans ko \`Map<String, NotificationSender>\` me inject kar deta hai (bean name = map key).
- Kal ko \`"SLACK"\` add karna ho to bas ek nayi class \`@Component("SLACK")\` banao — Factory ya \`OrderService\` me **1 line bhi change nahi** karni padegi!`,
      codeExample: `public interface NotificationSender {
    void send(String to, String message);
}

@Component("EMAIL")
public class EmailSender implements NotificationSender {
    public void send(String to, String msg) { System.out.println("Email: " + msg); }
}

@Component("SMS")
public class SmsSender implements NotificationSender {
    public void send(String to, String msg) { System.out.println("SMS: " + msg); }
}

@Component
public class NotificationFactory {
    // Spring auto-populates {"EMAIL" -> EmailSender, "SMS" -> SmsSender}
    private final Map<String, NotificationSender> senders;

    public NotificationFactory(Map<String, NotificationSender> senders) {
        this.senders = senders;
    }

    public NotificationSender getSender(String type) {
        NotificationSender sender = senders.get(type.toUpperCase());
        if (sender == null) throw new IllegalArgumentException("Unknown type: " + type);
        return sender;
    }
}`,
      diagram: `                  ┌────────────────────────┐
Client ──────────>│        FACTORY         │──────────> [ Specific Object Instance ]
(Says: "UPI")     │ (Hides creation logic) │            (e.g., UpiPayment)
                  └────────────────────────┘`,
      memoryHook: 'Ask WHAT you need, not HOW to build it. Spring Map<String, Interface> DI = Zero if-else Factory!',
      hint: 'Mention BeanFactory, @Bean methods, and Spring auto-populating Map<String, Interface>.',
      tags: 'design-patterns,factory,spring-di,creational,ocp',
      difficulty: 'MEDIUM',
    },
    {
      question: 'What is the Telescoping Constructor Anti-Pattern, and how does Builder Pattern solve it in Spring Boot?',
      answer: `**Core Concept:** Build complex objects step by step with highly readable, fluent code (like customizing a Subway burger).

**The Problem (Telescoping Constructor Anti-Pattern):**
\`Order order = new Order(101L, "Sachin", null, null, true, 0.0, "UPI", null, true);\`
1. **Unreadable Code:** Impossible to tell what \`null, null, true\` represent.
2. **Parameter Swap Bug:** Swapping two adjacent \`String\` params (\`email\`, \`address\`) compiles cleanly and causes silent production bugs.
3. **Too Many Overloads:** Writing constructors for every optional combination.

**Solution (Lombok \`@Builder\`):**
Provides named fluent arguments (\`.customer("Sachin").express(true).build()\`), skips optional fields naturally, and keeps fields \`private final\` (immutable).

**Built-in Spring Builders:**
- \`ResponseEntity.ok().header("X-App-Version", "v2.5").body(dto)\`
- \`WebClient.builder().baseUrl("...").defaultHeader(...).build()\`
- \`UriComponentsBuilder.fromHttpUrl("...").path("/orders/{id}").queryParam("status", "ACTIVE").buildAndExpand(101).toUri()\`

**Builder vs Java \`record\`:** Use **Builder** for 4+ fields with optional parameters; use **Java \`record\`** for simple 2–3 field immutable DTOs.`,
      answerHi: `**Core Concept:** Complex object ko step-by-step readable aur fluent code se build karna (Subway burger ki tarah — bread, sauces, veggies step-by-step choose karna).

**Telescoping Constructor ki 3 Problems:**
\`new Order(101L, "Sachin", null, null, true, 0.0, "UPI", null, true);\`
1. **Unreadable:** \`null, null, true\` me kaun discount aur kaun express delivery hai samajh hi nahi aata.
2. **Swap Bug:** Agar 2 \`String\` params (\`email\`, \`address\`) swap ho jayein to compiler error nahi deta, seedha production bug aata hai.
3. **Multiple Overloads:** Har optional combination ke liye alag constructor banana padta hai.

**Modern Solution:** Lombok \`@Builder\` se named arguments (\`.customer("Sachin").express(true).build()\`), optional fields skip karne ki aasani, aur \`private final\` immutability milti hai.

**Spring me Built-in Builders:** \`ResponseEntity.ok().header(...).body(dto)\`, \`WebClient.builder()...\`, \`UriComponentsBuilder.fromHttpUrl(...)...\`.
**Builder vs Java \`record\`:** **4+ fields & optional fields** → \`@Builder\`; simple **2–3 field immutable DTO** → Java \`record\`.`,
      codeExample: `@Getter
@Builder
public class Order {
    private final Long id;
    private final String customer;
    private final String paymentMode;
    private final boolean express;
    private final Double discount;
}

// Clean fluent usage:
Order order = Order.builder()
    .id(101L)
    .customer("Sachin")
    .paymentMode("UPI")
    .express(true)
    .build();

// Spring built-in builders:
WebClient webClient = WebClient.builder()
    .baseUrl("https://api.payments.com")
    .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
    .build();

URI uri = UriComponentsBuilder.fromHttpUrl("https://example.com/api")
    .path("/orders/{id}")
    .queryParam("status", "ACTIVE")
    .buildAndExpand(101)
    .toUri();`,
      memoryHook: '4+ optional fields -> @Builder; 2-3 fixed fields -> Java record. Spring uses it in ResponseEntity, WebClient, UriComponentsBuilder.',
      hint: 'List the 3 telescoping constructor flaws and 3 built-in Spring builders.',
      tags: 'design-patterns,builder,lombok,webclient,responseentity,records',
      difficulty: 'EASY',
    },
    {
      question: 'How does the Proxy Pattern work internally in Spring Boot (@Transactional, @Cacheable, @Async, @PreAuthorize, JPA)?',
      answer: `**Core Concept:** A Proxy is a stand-in wrapper object (like a VIP Bodyguard) that wraps the real target object and executes extra work **BEFORE** and **AFTER** the real method call.

When you inject a \`@Service\`, Spring gives you a **Proxy Object** instead of the raw bean:
1. **BEFORE:** Start DB transaction, check Redis cache, verify JWT/roles.
2. **CALL:** Execute the real target method.
3. **AFTER:** Commit DB transaction (or rollback on exception), save to cache, log execution time.

**Where Spring Uses Proxy Everyday:**
| Annotation / Feature | What the Proxy Injects |
| :--- | :--- |
| **\`@Transactional\`** | Begins TX before method; commits on success, rolls back on exception. |
| **\`@Cacheable\`** | Checks cache first; returns cached value on hit without calling real method. |
| **\`@Async\`** | Submits method call to background \`TaskExecutor\` thread pool. |
| **\`@PreAuthorize\`** | Checks \`SecurityContext\` permissions before method entry. |
| **Custom \`@Aspect\` (AOP)** | Logging, metrics, performance profiling, auditing. |
| **Spring Data JPA Repos** | Generates dynamic proxy implementations at runtime for \`JpaRepository\` interfaces. |`,
      answerHi: `**Core Concept:** Proxy ek **VIP Bodyguard / Wrapper Object** hai jo real target object ko wrap karke method call ke **BEFORE** aur **AFTER** extra kaam karta hai.

Jab aap kisi \`@Service\` ko inject karte ho, Spring aapko real object nahi balki **Proxy Object** deta hai:
- **\`@Transactional\`:** Method start hone se pehle \`BEGIN TX\`; success par \`COMMIT\`, exception par \`ROLLBACK\`.
- **\`@Cacheable\`:** Pehle cache check karta hai; hit mila to real method ko call kiye bina direct return karta hai.
- **\`@Async\`:** Method call ko background \`TaskExecutor\` thread pool me submit karta hai.
- **\`@PreAuthorize\`:** Entry se pehle \`SecurityContext\` me permissions check karta hai.
- **Custom \`@Aspect\` (AOP):** Logging, metrics, auditing.
- **Spring Data JPA Repositories:** Aap sirf \`interface UserRepo extends JpaRepository\` likhte ho, Spring runtime par dynamic proxy se saare SQL methods generate kar deta hai!`,
      diagram: `                  ┌──────────────────────────────────────────────┐
                  │                 SPRING PROXY                 │
                  │  1. BEFORE: BEGIN TX / Check Redis / Auth    │
Controller ──────>│  2. CALL:   Execute real business logic      │──────> [ Real OrderService ]
                  │  3. AFTER:  COMMIT TX / Save Cache / Rollback│
                  └──────────────────────────────────────────────┘`,
      memoryHook: 'Spring Proxy = VIP Bodyguard around every @Service. Powers @Transactional, @Cacheable, @Async, @PreAuthorize, AOP, JPA.',
      hint: 'Walk through the BEFORE -> CALL -> AFTER interception lifecycle and list 5+ Spring annotations.',
      tags: 'design-patterns,proxy,spring-aop,transactional,cacheable,jpa',
      difficulty: 'MEDIUM',
    },
    {
      question: 'JDK Dynamic Proxy vs CGLIB Proxy — how does Spring decide which one to use?',
      answer: `Spring generates proxies in two ways:

1. **JDK Dynamic Proxy:**
   - Built into Java Reflection (\`java.lang.reflect.Proxy\`).
   - Target class **MUST implement an Interface**.
   - Proxies only methods declared in the interface.
2. **CGLIB Proxy:**
   - Bytecode generation library that **subclasses the target class directly** at runtime.
   - Works on **concrete classes without any interface**.
   - **Default in Spring Boot 2+ & 3.x** because \`spring.aop.proxy-target-class=true\` is enabled by default.
   - *Limitation:* \`final\` classes and \`final\` methods cannot be proxied by CGLIB since subclasses cannot override them.`,
      answerHi: `Spring 2 tareekon se proxies banata hai:

1. **JDK Dynamic Proxy:**
   - Java Reflection me built-in hota hai.
   - Target class ka **Interface implement karna zaroori** hai.
   - Sirf interface ke methods par kaam karta hai.
2. **CGLIB Proxy:**
   - Bytecode generation se target class ki **subclass** banata hai.
   - Bina interface wali concrete classes par bhi kaam karta hai.
   - **Spring Boot 2+ & 3.x ka default** hai kyunki \`spring.aop.proxy-target-class=true\` by default set hota hai.
   - *Limitation:* \`final\` class ya \`final\` method ko proxy nahi kar sakta.`,
      diagram: `[ JDK Dynamic Proxy ]                        [ CGLIB Proxy ]
- Java Reflection built-in                   - Bytecode generation library
- Target MUST implement an Interface         - Subclasses target class directly
- Works only on Interface methods            - Works without interface (Spring Boot default)`,
      memoryHook: 'JDK = Interface required; CGLIB = Subclassing (Spring Boot default via proxy-target-class=true).',
      hint: 'Contrast interface requirement, subclassing, and Spring Boot default config.',
      tags: 'design-patterns,proxy,jdk-dynamic-proxy,cglib,spring-aop',
      difficulty: 'MEDIUM',
    },
    {
      question: 'What is the Self-Invocation Trap (this.method()) in Spring AOP / @Transactional, and how do you fix it?',
      answer: `**The Deadly Production Trap:** This is one of the most common Spring Boot bugs and a favorite interview trick question.

When an internal method inside a \`@Service\` calls another annotated method (\`@Transactional\`, \`@Cacheable\`, \`@Async\`) on the **same class** using \`this.saveToDatabase()\`:
- External callers (like a Controller) go through the **Spring Proxy**.
- Inside \`createOrder()\`, \`this\` refers to the **Direct Real Object**, NOT the Proxy!
- Result: The **Proxy is completely bypassed** — \`@Transactional\` interceptor never runs, so **no rollback happens on error**!

**2 Ways to Fix Self-Invocation:**
1. **Refactor (Best Way):** Move \`saveToDatabase()\` into a separate service class and inject that bean.
2. **Self-Injection (Spring 4.3+):** Inject the bean's own proxy (\`@Autowired private OrderService self;\`) and call \`self.saveToDatabase()\`.`,
      answerHi: `**Production Bug (90% devs trap):** Jab same \`@Service\` ke ek method ke andar se aap doosre annotated method (\`@Transactional\`, \`@Cacheable\`, \`@Async\`) ko **\`this.saveToDatabase()\`** call karte ho:
- Bahar se (Controller se) call **Proxy** ke paas aati hai.
- Lekin \`this\` ka matlab hai **Direct Real Object**, Proxy nahi!
- Is wajah se Proxy bypass ho jaati hai aur Spring ka transaction interceptor execute hi nahi hota — agar error aayi to **koi rollback nahi hoga**!

**Fix Karne ke 2 Tareeke:**
1. **Refactor (Best Way):** \`saveToDatabase()\` ko alag service class me move karke inject karo.
2. **Self-Injection:** Same class me apna Proxy inject karo (\`@Autowired private OrderService self;\`) aur \`self.saveToDatabase()\` call karo.`,
      codeExample: `// ❌ BUGGY: @Transactional WILL NOT WORK!
@Service
public class BadOrderService {
    public void createOrder() {
        this.saveToDatabase(); // Bypasses Spring Proxy!
    }
    @Transactional
    public void saveToDatabase() { /* no rollback on error! */ }
}

// ✅ FIX: Self-Injection (or move to a separate service)
@Service
public class OrderService {
    @Autowired
    private OrderService self; // Injects the Proxy!

    public void createOrder() {
        self.saveToDatabase(); // Goes through Proxy -> @Transactional works!
    }

    @Transactional
    public void saveToDatabase() { /* ... */ }
}`,
      memoryHook: 'this.method() = Raw object (Proxy bypassed, NO rollback!); self.method() or otherService.method() = Proxy works!',
      hint: 'Explain why `this` bypasses the Spring proxy and give both Refactor and Self-Injection fixes.',
      tags: 'design-patterns,proxy,self-invocation,transactional,bug,interview',
      difficulty: 'HARD',
    },
    {
      question: 'Explain the Adapter Pattern with a 3rd-Party Payment Gateway example & Spring MVC HandlerAdapter.',
      answer: `**Core Concept:** Converts one interface into another interface that the client expects (like a 3-pin Indian plug to 2-pin European travel adapter).

**Real Project Example (Razorpay Integration):**
Your core business logic expects a standard \`PaymentGateway\` interface (\`charge(Order)\`), whereas Razorpay's SDK exposes \`razorClient.createPayment(long amountInPaise, String currency)\`.
A \`RazorpayAdapter implements PaymentGateway\` translates:
1. Input: Rupees → Paise
2. API call: \`razorClient.createPayment(paise, "INR")\`
3. Output: \`RazorResponse\` → your app's \`PaymentResult\`
**Benefit:** Switching from Razorpay to Stripe or PayTM later requires **zero changes** in core business logic — just swap in \`StripeAdapter\`.

**In Spring MVC:** \`DispatcherServlet\` uses **\`HandlerAdapter\`** to execute different controller types (\`@Controller\`, \`HttpRequestHandler\`, etc.) uniformly.`,
      answerHi: `**Core Concept:** Ek interface ko doosre interface me convert karna jo client expect karta hai (Indian 3-pin plug ko European 2-pin socket me lagane ke liye Travel Adapter ki tarah).

**Real Project Example (3rd-Party Payment Gateway):**
Hamare core system me standard \`PaymentGateway.charge(Order)\` interface hai, jabki Razorpay SDK ka method \`razorClient.createPayment(paise, "INR")\` hai. \`RazorpayAdapter\`:
1. Input adapt karta hai (Rupees → Paise)
2. Razorpay SDK call karta hai
3. Output ko hamare \`PaymentResult\` me convert karta hai.
**Fayda:** Kal Razorpay se **Stripe** ya **PayTM** par switch karna ho to core business logic me **zero changes** honge!

**In Spring MVC:** \`DispatcherServlet\` alag-alag web controllers ko run karne ke liye **\`HandlerAdapter\`** use karta hai.`,
      codeExample: `public interface PaymentGateway {
    PaymentResult charge(Order order);
}

@Component
public class RazorpayAdapter implements PaymentGateway {
    private final RazorClient razorClient;
    public RazorpayAdapter(RazorClient razorClient) { this.razorClient = razorClient; }

    @Override
    public PaymentResult charge(Order order) {
        long paise = (long) (order.getAmount() * 100);
        RazorResponse res = razorClient.createPayment(paise, "INR");
        return new PaymentResult(res.getId(), res.isSuccess());
    }
}`,
      memoryHook: 'Adapter = Translator between incompatible interfaces (RazorpayAdapter, Spring MVC HandlerAdapter).',
      hint: 'Show input/output adaptation and mention Spring MVC HandlerAdapter.',
      tags: 'design-patterns,adapter,structural,handleradapter,payment-gateway',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Explain the Decorator Pattern (Java I/O & ContentCachingRequestWrapper) and compare Adapter vs Decorator vs Proxy.',
      answer: `**Decorator Core Concept:** Wraps an object dynamically to **ADD new behavior/features** without modifying its original class (like Black Coffee + Milk + Sugar + Whipped Cream).
- **Classic Java I/O:** \`new BufferedReader(new InputStreamReader(new FileInputStream("data.txt")))\`
- **Spring Boot Production Example (\`ContentCachingRequestWrapper\`):**
  - *Problem:* \`HttpServletRequest.getInputStream()\` can only be read **once**. If a Logging Filter reads the body, the Controller receives an empty payload!
  - *Decorator Solution:* Wrap \`request\` in \`new ContentCachingRequestWrapper(request)\` inside a \`OncePerRequestFilter\` so both the Controller and the logger can safely read the request body.

**Master Comparison — Adapter vs Decorator vs Proxy:**
| Pattern | Primary Purpose | Interface Status | Spring Example |
| :--- | :--- | :--- | :--- |
| **Adapter** | Connect incompatible interfaces | **Changes** the interface | \`HandlerAdapter\`, SDK adapters |
| **Decorator** | Dynamically **add features** | **Same** interface, enhanced behavior | \`ContentCachingRequestWrapper\`, Java I/O |
| **Proxy** | **Access control & orchestration** | **Same** interface, controls access | \`@Transactional\`, \`@Cacheable\`, AOP |`,
      answerHi: `**Decorator Core Concept:** Original class ko modify kiye bina object ko dynamically wrap karke **naye features add karna** (Plain Black Coffee + Milk + Sugar).
- **Java I/O Example:** \`BufferedReader(new InputStreamReader(new FileInputStream("data.txt")))\`.
- **Spring Boot Production Example (\`ContentCachingRequestWrapper\`):**
  - *Problem:* Standard \`HttpServletRequest.getInputStream()\` sirf **ek hi baar** read ho sakta hai. Logging filter me read kar liya to Controller ko empty body milegi!
  - *Solution:* Filter me \`new ContentCachingRequestWrapper(request)\` se decorate karo, taaki body multiple times safely read aur log ho sake.

**3-Line Interview Summary (Adapter vs Decorator vs Proxy):**
- **Adapter** changes the **INTERFACE**.
- **Decorator** keeps the same interface and **ADDS FEATURES**.
- **Proxy** keeps the same interface and **CONTROLS ACCESS**.`,
      codeExample: `@Component
public class RequestLoggingFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        ContentCachingRequestWrapper wrapped = new ContentCachingRequestWrapper(req);
        chain.doFilter(wrapped, res);
        String body = new String(wrapped.getContentAsByteArray());
        log.info("Request Body: {}", body);
    }
}`,
      memoryHook: 'Adapter changes INTERFACE; Decorator keeps interface & ADDS FEATURES; Proxy keeps interface & CONTROLS ACCESS.',
      hint: 'Include ContentCachingRequestWrapper and the 3-way comparison.',
      tags: 'design-patterns,decorator,adapter,proxy,contentcachingrequestwrapper,comparison',
      difficulty: 'MEDIUM',
    },
    {
      question: 'How does Strategy Pattern kill the "if-else monster" in Spring Boot using List/Map injection?',
      answer: `**Core Concept:** Define a family of interchangeable algorithms, put each in its own dedicated class, and choose one dynamically at runtime (like choosing Car, Bike, or Metro for the same destination).

**Why huge \`if-else\` / \`switch\` ladders are dangerous:**
1. **Violates Open/Closed Principle (OCP):** Adding a new mode forces modifying existing tested code (regression risk).
2. **Merge Conflicts:** Multiple devs edit the same method.
3. **Hard to Unit Test:** Must mock all branches together.

**Spring Boot Solution:**
1. Define \`PaymentStrategy\` interface (\`getMode()\`, \`pay(Order)\`).
2. Create isolated \`@Component\` classes (\`UpiPaymentStrategy\`, \`CardPaymentStrategy\`, \`NetBankingStrategy\`).
3. Inject \`List<PaymentStrategy>\` in \`PaymentService\` constructor and convert to \`Map<String, PaymentStrategy>\`.
4. Call \`strategyMap.get(mode).pay(order)\` — adding \`APPLE_PAY\` later means adding **just 1 new class** with zero edits to existing code! *(Java \`Comparator\` in \`list.sort()\` is also Strategy Pattern).*`,
      answerHi: `**Core Concept:** Har interchangeable algorithm ko apni alag class me rakho aur runtime par dynamically choose karo (destination same hai, par zaroorat ke hisaab se Car, Bike ya Metro choose karna).

**Bade \`if-else\` ki 3 Problems:**
1. **OCP Violation:** Har naye payment mode ke liye purani working class edit karni padti hai (regression risk).
2. **Merge Conflicts:** Sabhi devs ek hi method me code likhte hain.
3. **Hard to Unit Test.**

**Spring Boot Clean Solution:**
1. \`PaymentStrategy\` interface banao (\`getMode()\`, \`pay(Order)\`).
2. Har mode (\`UPI\`, \`CARD\`, \`NETBANKING\`) ki alag \`@Component\` class banao.
3. \`PaymentService\` me Spring se \`List<PaymentStrategy>\` inject karwao aur \`Map\` bana lo.
4. Runtime par \`strategyMap.get(mode).pay(order)\` call karo — zero \`if-else\`! Kal \`APPLE_PAY\` add karna ho to bas 1 nayi class banao.`,
      codeExample: `public interface PaymentStrategy {
    String getMode();
    PaymentResult pay(Order order);
}

@Component
public class UpiPaymentStrategy implements PaymentStrategy {
    public String getMode() { return "UPI"; }
    public PaymentResult pay(Order order) { return new PaymentResult("SUCCESS"); }
}

@Service
public class PaymentService {
    private final Map<String, PaymentStrategy> strategyMap;

    public PaymentService(List<PaymentStrategy> strategies) {
        this.strategyMap = strategies.stream()
            .collect(Collectors.toMap(PaymentStrategy::getMode, Function.identity()));
    }

    public PaymentResult processPayment(String mode, Order order) {
        PaymentStrategy s = strategyMap.get(mode.toUpperCase());
        if (s == null) throw new IllegalArgumentException("Unsupported: " + mode);
        return s.pay(order);
    }
}`,
      memoryHook: 'Kill if-else with Strategy + Spring List<Interface> auto-injection! Java Comparator is also Strategy.',
      hint: 'Explain why if-else violates OCP and show List<Strategy> -> Map lookup.',
      tags: 'design-patterns,strategy,behavioral,spring-di,ocp,if-else',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Explain Template Method Pattern (JdbcTemplate & ReportExporter) and compare Template Method vs Strategy.',
      answer: `**Core Concept:** Parent abstract class defines the **FIXED SKELETON** (\`final\` method) of an algorithm; subclasses override only the specific steps that vary (like Chai vs Coffee: boil water & pour are fixed; tea leaves vs coffee powder vary).

**Spring \`*Template\` Classes:** \`JdbcTemplate\`, \`KafkaTemplate\`, \`RestTemplate\`, \`TransactionTemplate\`.
- Traditional JDBC needed 15 lines of boilerplate (open connection, prepare statement, execute, catch \`SQLException\`, iterate \`ResultSet\`, close in \`finally\`).
- \`JdbcTemplate\` handles 90% of that fixed skeleton; you only supply the SQL + \`RowMapper\`.
- In custom pipelines (e.g., \`ReportExporter\`), mark \`public final void export(data)\` so subclasses (\`CsvReportExporter\`, \`PdfReportExporter\`) can only override \`format(data)\`, never alter the step order.

**Template Method vs Strategy:**
| Point | Template Method | Strategy |
| :--- | :--- | :--- |
| **Mechanism** | **Inheritance** (abstract class) | **Composition** (interface DI) |
| **Control** | Parent locks sequence (\`final\`) | Context delegates whole algorithm |
| **Granularity** | Only **specific steps** vary | **Entire algorithm** swaps at runtime |`,
      answerHi: `**Core Concept:** Parent class algorithm ka **Fixed Skeleton** (\`final\` method) define karti hai; child classes sirf wahi specific steps override karti hain jo badalte hain (Chai vs Coffee: paani boil karna aur cup me pour karna fixed hai, bas chai patti vs coffee powder badalta hai).

**Spring me \`*Template\` Classes:** \`JdbcTemplate\`, \`KafkaTemplate\`, \`RestTemplate\`, \`TransactionTemplate\`.
- \`JdbcTemplate\` 90% boilerplate (connection open, statement, \`DataAccessException\` translation, connection close) khud handle karta hai — aap sirf SQL aur \`RowMapper\` likhte ho.

**Template Method vs Strategy:**
- **Template Method:** **Inheritance** use karta hai; parent \`final\` method se execution sequence lock rakhta hai, child sirf kuch steps (\`format()\`) override karti hai.
- **Strategy:** **Composition** use karta hai; runtime par poora ka poora algorithm swap ho jaata hai.`,
      codeExample: `public abstract class ReportExporter {
    // final skeleton: subclasses cannot change the step order!
    public final void export(List<Order> data) {
        validate(data);
        String formatted = format(data); // Only varying step
        saveToS3(formatted);
        sendNotification();
    }
    protected abstract String format(List<Order> data);
}

// JdbcTemplate usage:
List<User> users = jdbcTemplate.query(
    "SELECT id, name FROM users",
    (rs, rowNum) -> new User(rs.getLong("id"), rs.getString("name"))
);`,
      diagram: `+--------------------------------------------------------------------+
|                       JDBCTEMPLATE (SKELETON)                      |
|  [ Open Connection ] ──> [ Prepare Statement ] ──> [ Execute SQL ] |
|  [ Close & Handle Errors ] <──── [ Fetch Row ] <───────────────────┘
+--------------------------------------------------------------------+
                                 │ (Only step YOU write: RowMapper)
                                 ▼
                     (rs, rowNum) -> new User(...)`,
      memoryHook: 'Template Method = Inheritance + final skeleton (*Template classes). Strategy = Composition + swap whole algorithm.',
      hint: 'Show how JdbcTemplate eliminates boilerplate and compare Inheritance vs Composition.',
      tags: 'design-patterns,template-method,jdbctemplate,strategy,behavioral',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Explain Observer Pattern (Spring Events: @EventListener, @Async, @TransactionalEventListener) & Spring Events vs Kafka.',
      answer: `**Core Concept:** When one object publishes an event, all registered subscribers/listeners are notified automatically (like YouTube channel subscriptions).

**Anti-Pattern (Tightly Coupled Monolith):** Calling \`emailService\`, \`smsService\`, \`loyaltyService\`, \`inventoryService\`, and \`analyticsService\` directly inside \`OrderService.placeOrder()\` causes slow API responses (2–3s), high coupling, and failure propagation (if Loyalty fails, the valid order rolls back!).

**Spring Solution:**
1. **Event Record:** \`public record OrderPlacedEvent(Long orderId, String email, double amount) {}\`
2. **Publisher:** \`eventPublisher.publishEvent(new OrderPlacedEvent(...))\` via \`ApplicationEventPublisher\`.
3. **3 Listener Flavors:**
   - **\`@EventListener\`:** Synchronous on the same thread (fails with the transaction if needed).
   - **\`@Async + @EventListener\`:** Background thread (fast HTTP API return for heavy Email/PDF work).
   - **\`@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\`:** Crucial for emails/notifications — executes **only after DB commit succeeds** (no fake emails on rollback!).

**Spring Events vs Apache Kafka:** Spring Events = Observer **in-process (single JVM)**; Kafka = Observer **distributed across microservices** over network brokers.`,
      answerHi: `**Core Concept:** Jab ek object state change/event publish karta hai, saare registered subscribers automatically notify ho jaate hain (YouTube subscribe + bell icon jaisa).

**Anti-Pattern:** \`OrderService.placeOrder()\` ke andar direct Email, SMS, Loyalty, Inventory, Analytics call karne se API 2–3s slow ho jaati hai, tight coupling hoti hai, aur agar Loyalty fail hui to poora order rollback ho jaata hai!

**Spring Application Events Solution:**
- **Publisher:** \`ApplicationEventPublisher.publishEvent(new OrderPlacedEvent(...))\`
- **3 Listener Modes:**
  1. \`@EventListener\` → Same thread (Synchronous).
  2. \`@Async + @EventListener\` → Background thread (API instantly return hoti hai).
  3. \`@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\` → **Production Must-Have!** Email tabhi jayega jab DB me order commit ho chuka ho (rollback par fake email nahi jayega).

**Spring Events vs Apache Kafka:** Dono Observer/Pub-Sub hain — Spring Events **single JVM (in-process)** ke liye, Kafka **distributed microservices** ke liye.`,
      codeExample: `public record OrderPlacedEvent(Long orderId, String customerEmail, double amount) {}

@Service
public class OrderService {
    private final OrderRepository repo;
    private final ApplicationEventPublisher publisher;

    @Transactional
    public void placeOrder(Order order) {
        Order saved = repo.save(order);
        publisher.publishEvent(new OrderPlacedEvent(saved.getId(), saved.getEmail(), saved.getAmount()));
    }
}

@Component
public class AsyncNotificationListener {
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleOrderCommitted(OrderPlacedEvent event) {
        emailService.sendInvoice(event.customerEmail(), event.orderId());
    }
}`,
      diagram: `                  ┌───────────────────────────────┐
                  │       OrderPlacedEvent        │
                  └───────────────┬───────────────┘
    ┌─────────────────────────────┼─────────────────────────────┐
    ▼                             ▼                             ▼
[ EmailListener ]          [ SmsListener ]              [ LoyaltyListener ]`,
      memoryHook: 'Always combine @Async + @TransactionalEventListener(AFTER_COMMIT) for emails! Spring Events = 1 JVM; Kafka = Multi-service.',
      hint: 'Cover the monolith coupling problem, the 3 listener flavors, and Spring Events vs Kafka.',
      tags: 'design-patterns,observer,spring-events,async,transactional-event-listener,kafka',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Explain Chain of Responsibility (SecurityFilterChain, OncePerRequestFilter, HandlerInterceptor) & Front Controller (DispatcherServlet).',
      answer: `**1. Chain of Responsibility:**
A request passes sequentially through a chain of handlers (like Airport Security Check: Entry → ID → Baggage Scan → Gate). Each handler does its job and either calls \`filterChain.doFilter(req, res)\` or **stops the chain immediately** (e.g. HTTP 401/403).
- **Spring Security:** \`SecurityFilterChain\` (\`CorsFilter\` → \`JwtAuthFilter\` → \`LoggingFilter\` → \`AuthorizationFilter\` → \`DispatcherServlet\`).
- **Custom Filter:** Extend \`OncePerRequestFilter\` to inspect headers (e.g. block bad \`X-API-KEY\` with 403 and \`return\`), call \`chain.doFilter()\`, and measure latency after.
- **\`HandlerInterceptor\`:** Controller-level chain with \`preHandle()\`, \`postHandle()\`, \`afterCompletion()\`.

**2. Front Controller:**
A single centralized entry-point controller receives **all** incoming requests and routes them to individual handlers (replacing messy per-URL servlets).
- **Spring MVC:** **\`DispatcherServlet\`** is the Front Controller routing requests to \`UserController\`, \`OrderController\`, \`ProductController\`, etc.`,
      answerHi: `**1. Chain of Responsibility:**
Request ek sequential chain of handlers se guzarti hai (Airport Security Check: Ticket → ID → Baggage Scan; illegal item mila to wahin STOP!). Har filter ya to \`filterChain.doFilter(req, res)\` se aage bhejta hai ya wahin **401/403 return karke chain rok deta hai**.
- **Spring Security:** \`SecurityFilterChain\` (\`CorsFilter\` → \`JwtAuthFilter\` → \`LoggingFilter\` → \`AuthorizationFilter\`).
- **Custom Filter:** \`OncePerRequestFilter\` extend karke pre-processing (e.g. \`X-API-KEY\` check) aur post-processing (latency logging) karte hain.
- **\`HandlerInterceptor\`:** Controller level par \`preHandle()\`, \`postHandle()\`, \`afterCompletion()\`.

**2. Front Controller:**
Poori app ki saari HTTP requests ek **single central entry point** par aati hain jo unhe sahi controller tak route karta hai (purane Servlets me har URL ke liye alag servlet likhna padta tha).
- **Spring MVC:** **\`DispatcherServlet\`** hi app ka Front Controller hai!`,
      codeExample: `@Component
public class RequestPerformanceFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        long start = System.currentTimeMillis();
        if ("BLOCKED".equals(req.getHeader("X-API-KEY"))) {
            res.setStatus(HttpServletResponse.SC_FORBIDDEN);
            return; // Stops chain immediately!
        }
        chain.doFilter(req, res); // Pass to next filter
        log.info("URI: {} | Status: {} | {} ms", req.getRequestURI(), res.getStatus(), System.currentTimeMillis() - start);
    }
}`,
      diagram: `HTTP Request ─> [CorsFilter] ─> [JwtAuthFilter] ─> [LoggingFilter] ─> [AuthorizationFilter]
                                                                              │
                                                                              ▼
                                                             [ DispatcherServlet (Front Controller) ]
                                                                     ┌────────┴────────┐
                                                                     ▼                 ▼
                                                            [UserController]   [OrderController]`,
      memoryHook: 'SecurityFilterChain / OncePerRequestFilter = Chain of Responsibility; DispatcherServlet = Front Controller.',
      hint: 'Include OncePerRequestFilter code, HandlerInterceptor hooks, and DispatcherServlet.',
      tags: 'design-patterns,chain-of-responsibility,front-controller,securityfilterchain,dispatcherservlet',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Master Cheat Sheet: Map all 11 Design Patterns to where Spring Boot uses them in real projects.',
      answer: `| Pattern | Category | Where Spring Uses It in Real Projects |
| :--- | :--- | :--- |
| **Singleton** | Creational | Default scope for all Spring beans (\`@Service\`, \`@Component\`, \`@Repository\`). |
| **Factory** | Creational | \`BeanFactory\`, \`ApplicationContext\`, \`@Bean\` factory methods. |
| **Builder** | Creational | \`ResponseEntity.ok().body()\`, \`WebClient.builder()\`, \`UriComponentsBuilder\`. |
| **Proxy** | Structural | \`@Transactional\`, \`@Cacheable\`, \`@Async\`, \`@PreAuthorize\`, Spring AOP. |
| **Adapter** | Structural | Spring MVC \`HandlerAdapter\`, 3rd-party Payment Gateway integrations. |
| **Decorator** | Structural | \`ContentCachingRequestWrapper\` for repeated request body reading. |
| **Strategy** | Behavioral | Injecting \`List<Interface>\` or \`Map<String, Interface>\` to eliminate \`if-else\` ladders. |
| **Template Method** | Behavioral | \`JdbcTemplate\`, \`KafkaTemplate\`, \`RestTemplate\`, \`TransactionTemplate\`. |
| **Observer** | Behavioral | Spring Application Events (\`ApplicationEventPublisher\`, \`@EventListener\`). |
| **Chain of Responsibility** | Behavioral | Spring Security \`SecurityFilterChain\`, \`OncePerRequestFilter\`, \`HandlerInterceptor\`. |
| **Front Controller** | Architectural | Spring MVC's core \`DispatcherServlet\`. |`,
      answerHi: `**Master Pattern → Spring Boot Real Project Mapping:**
- **Singleton (Creational):** \`@Service\`, \`@Component\`, \`@Repository\` ka default scope.
- **Factory (Creational):** \`BeanFactory\`, \`ApplicationContext\`, \`@Bean\` methods.
- **Builder (Creational):** \`ResponseEntity.ok().body()\`, \`WebClient.builder()\`, \`UriComponentsBuilder\`.
- **Proxy (Structural):** \`@Transactional\`, \`@Cacheable\`, \`@Async\`, \`@PreAuthorize\`, Spring AOP.
- **Adapter (Structural):** Spring MVC \`HandlerAdapter\`, Razorpay/Stripe SDK adapters.
- **Decorator (Structural):** \`ContentCachingRequestWrapper\` (body dubara read karne ke liye).
- **Strategy (Behavioral):** \`List<Interface>\` / \`Map<String, Interface>\` DI se \`if-else\` hatana.
- **Template Method (Behavioral):** \`JdbcTemplate\`, \`KafkaTemplate\`, \`RestTemplate\`, \`TransactionTemplate\`.
- **Observer (Behavioral):** \`ApplicationEventPublisher\`, \`@EventListener\`, \`@TransactionalEventListener\`.
- **Chain of Responsibility (Behavioral):** \`SecurityFilterChain\`, \`OncePerRequestFilter\`, \`HandlerInterceptor\`.
- **Front Controller (Architectural):** Spring MVC \`DispatcherServlet\`.`,
      memoryHook: 'Revise this 11-row mapping right before any Java/Spring Boot interview!',
      hint: 'Recall 3 Creational, 3 Structural, 4 Behavioral, and 1 Architectural pattern in Spring.',
      tags: 'design-patterns,cheatsheet,spring-boot,interview,summary',
      difficulty: 'EASY',
    },
  ],
}
