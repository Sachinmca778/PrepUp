import type { SeedTopic } from './types'

export const springDesignPatternsTopic: SeedTopic = {
  name: 'Spring Boot Design Patterns (GoF + Real Projects)',
  description:
    'Creational (Singleton, Factory, Builder), Structural (Proxy, Adapter, Decorator), and Behavioral (Strategy, Template Method, Observer, Chain of Responsibility, Front Controller) patterns in Spring Boot with Hinglish explanations & real production code.',
  color: 'indigo',
  icon: 'layers',
  order: 103,
  category: 'Backend Development',
  questions: [
    {
      question: 'What are Design Patterns and which 3 categories are used inside Spring Boot?',
      answer: `A **Design Pattern** is a proven, reusable blueprint for solving commonly occurring software design problems.

**3 Core GoF Categories & Spring Boot Usage:**
1. **Creational (How objects are created):**
   - **Singleton:** Default scope for \`@Service\`, \`@Component\`, \`@Repository\` beans.
   - **Factory:** \`BeanFactory\`, \`ApplicationContext\`, \`@Bean\` methods.
   - **Builder:** \`ResponseEntity.ok().body(...)\`, \`WebClient.builder()\`, \`UriComponentsBuilder\`.
2. **Structural (How objects are connected):**
   - **Proxy:** Spring AOP, \`@Transactional\`, \`@Cacheable\`, \`@Async\`, \`@PreAuthorize\`.
   - **Adapter:** Spring MVC \`HandlerAdapter\`, 3rd-party SDK adapters.
   - **Decorator:** \`ContentCachingRequestWrapper\` for reading request body multiple times.
3. **Behavioral (How objects communicate):**
   - **Strategy:** Injecting \`List<Interface>\` or \`Map<String, Interface>\` to eliminate \`if-else\` ladders.
   - **Template Method:** \`JdbcTemplate\`, \`KafkaTemplate\`, \`RestTemplate\`, \`TransactionTemplate\`.
   - **Observer:** Spring Application Events (\`ApplicationEventPublisher\`, \`@EventListener\`).
   - **Chain of Responsibility:** Spring Security \`SecurityFilterChain\`, \`OncePerRequestFilter\`.
   - **Front Controller:** Spring MVC \`DispatcherServlet\`.`,
      answerHi: `**Design Pattern** ek proven, reusable architectural blueprint hota hai common software design problems solve karne ke liye — yeh copy-paste library code nahi, balki **sochne ka tareeka** hai (jaise building architect ka stairs/doors blueprint).

**3 Core Categories & Spring Boot Usage:**
1. **Creational (Objects kaise create honge):**
   - **Singleton:** Spring beans (\`@Service\`, \`@Component\`) ka default scope.
   - **Factory:** \`BeanFactory\`, \`ApplicationContext\`, \`@Bean\` factory methods.
   - **Builder:** \`ResponseEntity.ok().body(...)\`, \`WebClient.builder()\`, \`UriComponentsBuilder\`.
2. **Structural (Objects ko kaise jodein):**
   - **Proxy:** Spring AOP, \`@Transactional\`, \`@Cacheable\`, \`@Async\`.
   - **Adapter:** Spring MVC \`HandlerAdapter\`, 3rd-party Payment SDK wrappers.
   - **Decorator:** \`ContentCachingRequestWrapper\` (request body dubara read karne ke liye).
3. **Behavioral (Objects aapas me kaise baat karein):**
   - **Strategy:** \`List<Interface>\` / \`Map<String, Interface>\` inject karke bada \`if-else\` hatana.
   - **Template Method:** \`JdbcTemplate\`, \`KafkaTemplate\`, \`RestTemplate\`.
   - **Observer:** Spring Events (\`ApplicationEventPublisher\`, \`@EventListener\`).
   - **Chain of Responsibility:** \`SecurityFilterChain\`, \`OncePerRequestFilter\`.
   - **Front Controller:** \`DispatcherServlet\`.`,
      diagram: `                   DESIGN PATTERNS IN SPRING BOOT
     ┌───────────────────────────┼───────────────────────────┐
     ▼                           ▼                           ▼
CREATIONAL                  STRUCTURAL                  BEHAVIORAL
• Singleton                 • Proxy                     • Strategy
• Factory                   • Adapter                   • Template Method
• Builder                   • Decorator                 • Observer (Events)
                                                        • Chain of Responsibility`,
      memoryHook: 'Creational = Birth, Structural = Wiring/Wrapping, Behavioral = Teamwork. Interview me hamesha Spring ka real class/annotation example zaroor do!',
      hint: 'Group patterns by Creation, Structure, and Behavior, and map each to a Spring class/annotation.',
      tags: 'design-patterns,spring-boot,gof,overview,interview',
      difficulty: 'EASY',
    },
    {
      question: 'Classic Java (GoF) Singleton vs Spring Singleton — what is the difference?',
      answer: `Both ensure a single shared instance, but their **scope** and **lifecycle management** are completely different:

- **Classic GoF Singleton:**
  - Uses a \`private\` constructor and a \`public static getInstance()\` method.
  - Scope is **1 instance per JVM ClassLoader**.
  - Hard to mock or unit-test because of static global state.
- **Spring Singleton:**
  - Uses a normal \`public\` constructor; Spring's IoC Container manages the lifecycle.
  - Scope is **1 instance per \`ApplicationContext\` per bean ID/name**.
  - You can define multiple beans of the same class with different bean names (e.g., \`primaryDb\`, \`secondaryDb\`) inside the same Spring container.
  - Easy to unit-test and mock via Constructor Injection.`,
      answerHi: `Dono me zameen-aasmaan ka farq hai:

- **Classic Java (GoF) Singleton:**
  - \`private\` constructor + \`static getInstance()\` method use karta hai.
  - Scope poora **JVM ClassLoader** hota hai (sirf 1 instance poore JVM me).
  - Static coupling ki wajah se mock aur unit test karna mushkil hota hai.
- **Spring Boot Singleton:**
  - Normal \`public\` constructor hota hai; **Spring IoC Container** lifecycle manage karta hai.
  - Scope **1 instance per \`ApplicationContext\` per bean name** hota hai.
  - Aap same class ke do alag named beans (\`primaryDb\`, \`secondaryDb\`) container me rakh sakte ho.
  - Constructor injection ki wajah se unit testing aur mocking bahut easy hoti hai.`,
      codeExample: `// Classic GoF Singleton
public class ConfigManager {
    private static final ConfigManager INSTANCE = new ConfigManager();
    private ConfigManager() {}
    public static ConfigManager getInstance() { return INSTANCE; }
}

// Spring Singleton (normal class, managed by ApplicationContext)
@Service
public class PaymentService {
    public void processPayment() { /* ... */ }
}`,
      memoryHook: 'GoF = 1 per ClassLoader (static); Spring = 1 per ApplicationContext per bean name (IoC).',
      hint: 'Compare their scope (ClassLoader vs ApplicationContext) and testability.',
      tags: 'design-patterns,singleton,spring-ioc,creational',
      difficulty: 'EASY',
    },
    {
      question: 'Are Spring Singleton beans thread-safe? What is the Thread-Safety Trap in production?',
      answer: `**NO!** Spring singleton beans are **NOT thread-safe by default**.

- Spring only guarantees **one instance per container**; it does **not** synchronize access across incoming HTTP threads.
- In production, multiple Tomcat worker threads hit the same \`@Service\` singleton concurrently.
- **The Trap:** Storing mutable instance fields (e.g., \`private int orderCount = 0;\`) causes **race conditions** and corrupted data across users.
- **Best Practice (Golden Rule):** Keep Spring singleton beans **STATELESS**.
  - Instance fields should only hold immutable dependencies (\`private final OrderRepository repo;\`).
  - Keep per-request data in **method local variables** (thread-private stack), or use \`AtomicInteger\` / \`ThreadLocal\` if shared state is strictly needed.`,
      answerHi: `**NAHI!** By default, Spring singleton beans **thread-safe nahi hote**.

- Spring container sirf **1 instance create** karne ki guarantee deta hai, thread-safety ki nahi.
- Production me har HTTP request alag Tomcat worker thread par aati hai aur sabhi threads **same singleton bean** access karte hain.
- **Trap:** Agar aapne class me mutable instance variable (\`private int orderCount = 0;\`) rakh diya, to concurrent traffic me **Race Condition** aur data corruption hoga!
- **Golden Rule:** Spring singleton beans ko hamesha **STATELESS** rakho:
  - Instance fields me sirf \`private final\` dependencies rakho.
  - Request-specific data method ke **local variables** me rakho (har thread ka apna stack hota hai), ya zaroorat ho to \`AtomicInteger\` / \`ThreadLocal\` use karo.`,
      codeExample: `// ❌ BUGGY: Shared mutable state across threads
@Service
public class BadOrderService {
    private int orderCount = 0; // Race condition!
    public void createOrder() { orderCount++; }
}

// ✅ SAFE: Stateless singleton bean
@Service
public class OrderService {
    private final OrderRepository orderRepository;
    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }
    public void createOrder(OrderRequest req) {
        int localCount = 1; // Thread-safe local stack variable
        orderRepository.save(new Order(req));
    }
}`,
      memoryHook: 'Spring Singleton = Shared by all threads -> Keep beans STATELESS (only final dependencies + local vars).',
      hint: 'Think about multiple Tomcat request threads accessing the same @Service instance.',
      tags: 'design-patterns,singleton,thread-safety,concurrency,spring-boot',
      difficulty: 'MEDIUM',
    },
    {
      question: 'What are the 4 common Spring Bean Scopes and when should you use each?',
      answer: `1. **\`singleton\` (Default):** One instance per Spring \`ApplicationContext\`. Best for stateless \`@Service\`, \`@Repository\`, \`@Component\` beans.
2. **\`prototype\`:** A brand-new instance every time the bean is requested from the container (\`@Scope("prototype")\`). Best for stateful helper objects.
3. **\`request\`:** One instance per HTTP request (\`@RequestScope\`). Best for per-request context/metadata in web apps.
4. **\`session\`:** One instance per HTTP user session (\`@SessionScope\`). Best for user-session data like a shopping cart.`,
      answerHi: `1. **\`singleton\` (Default):** Container me sirf 1 instance. Sabhi stateless \`@Service\`, \`@Repository\`, \`@Component\` ke liye.
2. **\`prototype\`:** Har baar jab container se maanga jaaye, ek **naya instance** banta hai (\`@Scope("prototype")\`). Stateful objects ke liye.
3. **\`request\`:** Har HTTP request ke liye 1 fresh instance (\`@RequestScope\`). Request-specific tracking/context ke liye.
4. **\`session\`:** Har user ke HTTP session tak 1 instance (\`@SessionScope\`). Jaise e-commerce shopping cart.`,
      memoryHook: 'Singleton (App) > Session (User) > Request (API Call) > Prototype (Every getBean).',
      hint: 'Recall the lifecycle span of each bean from container-wide down to per-call.',
      tags: 'design-patterns,spring-boot,bean-scopes,singleton,prototype',
      difficulty: 'EASY',
    },
    {
      question: 'How is the Factory Pattern used in Spring Boot, and how does Map<String, Interface> DI eliminate if-else?',
      answer: `**Core Concept:** A Factory creates/provides objects so the client asks for **WHAT** it needs without knowing **HOW** to instantiate it.

**Where Spring uses Factory:**
1. **\`BeanFactory\` & \`ApplicationContext\`:** Spring's IoC container itself is a master factory (\`ctx.getBean(...)\`).
2. **\`@Bean\` methods:** Each \`@Bean\` method inside a \`@Configuration\` class is a factory method.

**Production Trick — \`Map<String, Interface>\` Auto-Injection:**
Spring automatically populates a \`Map<String, NotificationSender>\` with all beans implementing \`NotificationSender\`, using their bean names (e.g. \`"EMAIL"\`, \`"SMS"\`, \`"WHATSAPP"\`) as keys. This removes \`if-else\` chains and satisfies the Open/Closed Principle (adding \`"SLACK"\` requires only one new \`@Component("SLACK")\` class).`,
      answerHi: `**Core Concept:** Client ko sirf **KYA** chahiye yeh batana hota hai (e.g. \`"UPI"\` ya \`"EMAIL"\`), object **KAISE** banega (\`new ...\`) yeh Factory handle karti hai.

**Spring me Factory kahan hai:**
1. **\`BeanFactory\` & \`ApplicationContext\`:** Spring IoC container khud duniya ka sabse bada Factory hai.
2. **\`@Bean\` Methods:** \`@Configuration\` class me har \`@Bean\` method ek Factory Method hai.

**Spring Boot Production Magic (\`Map<String, Interface>\`):**
Spring automatically ek interface ke saare \`@Component("NAME")\` beans ko \`Map<String, Interface>\` me inject kar deta hai (bean name = map key).
- Isse \`if-else\` bilkul khatam ho jaata hai!
- Kal ko \`"SLACK"\` add karna ho to bas ek nayi class \`@Component("SLACK")\` banao — existing Factory ya Service me **1 line bhi change nahi** karni padti (100% Open/Closed Principle).`,
      codeExample: `public interface NotificationSender {
    void send(String to, String message);
}

@Component("EMAIL")
public class EmailSender implements NotificationSender { /* ... */ }

@Component("SMS")
public class SmsSender implements NotificationSender { /* ... */ }

@Component
public class NotificationFactory {
    private final Map<String, NotificationSender> senders;

    // Spring auto-populates {"EMAIL": EmailSender, "SMS": SmsSender}
    public NotificationFactory(Map<String, NotificationSender> senders) {
        this.senders = senders;
    }

    public NotificationSender getSender(String type) {
        NotificationSender sender = senders.get(type.toUpperCase());
        if (sender == null) throw new IllegalArgumentException("Unknown: " + type);
        return sender;
    }
}`,
      memoryHook: 'Spring Map<String, BeanInterface> injection = Zero if-else Factory + Open/Closed Principle!',
      hint: 'Remember BeanFactory, @Bean methods, and Spring injecting named beans into a Map.',
      tags: 'design-patterns,factory,spring-di,creational,ocp',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Why do we use the Builder Pattern in Spring Boot? When should you prefer Builder vs Java Records?',
      answer: `**Core Concept:** Build complex objects step-by-step with readable, fluent, named method calls.

**Problems Solved (Telescoping Constructor Anti-Pattern):**
- Long positional calls like \`new Order(101L, "Sachin", null, null, true, 0.0, "UPI")\` are unreadable.
- Adjacent same-type parameters (e.g., two \`String\`s) can be silently swapped without compiler errors.
- Requires many overloaded constructors for optional fields.

**Built-in Spring Builders:**
- \`ResponseEntity.ok().header("X-App", "v2").body(dto)\`
- \`WebClient.builder().baseUrl(...).defaultHeader(...).build()\`
- \`UriComponentsBuilder.fromHttpUrl(...).path(...).queryParam(...).buildAndExpand(...)\`

**Builder vs Java \`record\`:**
- Use **\`Builder\`** (or Lombok \`@Builder\`) when a class has **4+ fields** with several **optional** parameters.
- Use a **Java \`record\`** when it's a small, immutable data-carrier DTO with **2–3 required fields**.`,
      answerHi: `**Core Concept:** Complex objects ko step-by-step readable aur fluent tareeke se build karna (Subway burger banane jaisa).

**Telescoping Constructor ki 3 Problems jo Builder solve karta hai:**
1. **Unreadable:** \`new Order(101L, "Sachin", null, null, true, 0.0)\` me samajh nahi aata kaun sa \`null\` ya \`true\` kis field ka hai.
2. **Swap Bug:** Do \`String\` parameters (\`email\`, \`address\`) swap ho jayein to compiler error nahi deta, seedha production bug aata hai.
3. **Too Many Constructors:** Har optional combination ke liye alag constructor likhna padta hai.

**Spring Boot me Built-in Builders:**
- \`ResponseEntity.ok().header(...).body(dto)\`
- \`WebClient.builder().baseUrl(...).build()\`
- \`UriComponentsBuilder.fromHttpUrl(...).path(...).queryParam(...).toUri()\`

**Builder vs Java \`record\`:**
- **4+ fields** aur **optional parameters** hon → **\`@Builder\`**.
- Chhota immutable DTO (**2–3 fields**) ho → simple **Java \`record\`** use karein.`,
      codeExample: `Order order = Order.builder()
    .id(101L)
    .customer("Sachin")
    .paymentMode("UPI")
    .express(true)
    .build();

// Spring built-in builder:
return ResponseEntity.ok()
    .header("X-App-Version", "v2.5")
    .body(dto);`,
      memoryHook: 'Telescoping constructor killer = Builder. 4+ optional fields -> Builder; 2-3 fixed fields -> Java record.',
      hint: 'Think of ResponseEntity, WebClient.builder(), UriComponentsBuilder, and Lombok @Builder.',
      tags: 'design-patterns,builder,lombok,java-records,spring-boot',
      difficulty: 'EASY',
    },
    {
      question: 'How does the Proxy Pattern power Spring AOP, @Transactional, @Cacheable, and @Async?',
      answer: `**Core Concept:** A Proxy is a wrapper object around the real target bean that intercepts calls to execute logic **BEFORE** and **AFTER** the real method runs.

When you inject a \`@Service\`, Spring injects a **Proxy** instead of the raw instance:
- **\`@Transactional\`:** Starts DB transaction before method, commits on success, rolls back on runtime exception.
- **\`@Cacheable\`:** Checks cache before calling the method; returns cached value directly on hit, or stores return value on miss.
- **\`@Async\`:** Submits the method call to a background \`TaskExecutor\` thread pool.
- **\`@PreAuthorize\`:** Checks roles/permissions in \`SecurityContext\` before entering the method.
- **Spring Data JPA:** Generates dynamic proxies at runtime for repository interfaces (\`JpaRepository\`).`,
      answerHi: `**Core Concept:** Proxy ek **VIP Bodyguard / Wrapper object** hota hai jo real target bean ko wrap karta hai aur method call ke **BEFORE** aur **AFTER** extra kaam karta hai.

Jab aap kisi \`@Service\` ko inject karte ho, Spring aapko real object nahi balki **Proxy Object** deta hai:
- **\`@Transactional\`:** Method se pehle \`BEGIN TX\`, success par \`COMMIT\`, error par \`ROLLBACK\`.
- **\`@Cacheable\`:** Pehle Redis/Cache check karta hai; hit mila to real method chalaye bina return kar deta hai.
- **\`@Async\`:** Method ko background \`TaskExecutor\` thread pool me run karta hai.
- **\`@PreAuthorize\`:** Entry se pehle \`SecurityContext\` me roles verify karta hai.
- **Spring Data JPA:** Aap sirf \`interface UserRepo extends JpaRepository\` likhte ho, Spring runtime par proxy se SQL implementation bana deta hai!`,
      diagram: `Controller ──> [ SPRING PROXY ] ──> [ Real OrderService ]
                 1. BEFORE: Begin TX / Check Cache / Auth
                 2. CALL:   Real business logic
                 3. AFTER:  Commit TX / Save Cache / Rollback on error`,
      memoryHook: 'Spring Proxy = Bodyguard around your @Service. Powers @Transactional, @Cacheable, @Async, @PreAuthorize, AOP.',
      hint: 'Explain BEFORE -> CALL TARGET -> AFTER interception inside the Spring proxy wrapper.',
      tags: 'design-patterns,proxy,spring-aop,transactional,cacheable,structural',
      difficulty: 'MEDIUM',
    },
    {
      question: 'JDK Dynamic Proxy vs CGLIB Proxy in Spring Boot — how do they differ?',
      answer: `Spring creates proxies using two mechanisms:

1. **JDK Dynamic Proxy:**
   - Built into Java (\`java.lang.reflect.Proxy\`).
   - **Requires** the target class to implement at least one **Interface**.
   - Proxies only interface methods.
2. **CGLIB Proxy:**
   - Uses bytecode generation to **subclass** the target class directly at runtime.
   - Works on concrete classes **without needing an interface**.
   - **Default in Spring Boot 2+ & 3.x** (\`spring.aop.proxy-target-class=true\`).
   - *Limitation:* Cannot proxy \`final\` classes or \`final\` methods because CGLIB relies on subclassing.`,
      answerHi: `Spring 2 tareekon se proxy banata hai:

1. **JDK Dynamic Proxy:**
   - Java reflection me built-in hota hai.
   - Target class ka **Interface implement karna zaroori** hota hai.
   - Sirf interface methods ko proxy kar sakta hai.
2. **CGLIB Proxy:**
   - Runtime par bytecode generation se target class ki **subclass** banata hai.
   - Bina interface wali concrete classes par bhi kaam karta hai.
   - **Spring Boot 2+ & 3.x ka default** hai (\`spring.aop.proxy-target-class=true\`).
   - *Note:* \`final\` class ya \`final\` method ko proxy nahi kar sakta kyunki subclass override nahi kar sakti.`,
      memoryHook: 'JDK Proxy = Needs Interface; CGLIB = Subclasses concrete class (Spring Boot default, watch out for final!).',
      hint: 'Compare interface requirement, subclassing, and Spring Boot default.',
      tags: 'design-patterns,proxy,cglib,jdk-dynamic-proxy,spring-aop',
      difficulty: 'MEDIUM',
    },
    {
      question: 'What is the Self-Invocation Trap (this.method()) in Spring Proxy/AOP and how do you fix it?',
      answer: `**The Trap:** When a method inside a Spring bean calls another annotated method (like \`@Transactional\`, \`@Cacheable\`, \`@Async\`) on the **same class** using \`this.saveToDatabase()\`:
- External callers go through the **Spring Proxy**.
- \`this\` points to the **raw target object**, bypassing the Proxy completely!
- Result: **\`@Transactional\` / \`@Async\` / \`@Cacheable\` silently fails** (no rollback on exception!).

**How to Fix:**
1. **Refactor (Best Practice):** Move \`saveToDatabase()\` into a separate \`@Service\` bean and inject it.
2. **Self-Injection (Spring 4.3+):** Inject the bean's own proxy (\`private final OrderService self;\` or \`@Autowired\`) and call \`self.saveToDatabase()\`.`,
      answerHi: `**Production Trap:** Jab same class ke ek method ke andar se aap doosre annotated method (\`@Transactional\`, \`@Cacheable\`, \`@Async\`) ko **\`this.saveToDatabase()\`** karke call karte ho:
- Bahar se (Controller se) call **Proxy** ke through aati hai.
- Lekin \`this\` ka matlab hota hai **Direct Real Object**, Proxy nahi!
- Is wajah se Proxy bypass ho jaati hai aur \`@Transactional\` kaam hi nahi karta (error par rollback nahi hoga)!

**Fix Karne ke 2 Tareeke:**
1. **Refactor (Best Way):** \`saveToDatabase()\` ko alag \`@Service\` class me move karke inject karo.
2. **Self-Injection:** Same class me apna khud ka Proxy inject karo (\`@Autowired private OrderService self;\`) aur \`self.saveToDatabase()\` call karo.`,
      codeExample: `@Service
public class OrderService {
    @Autowired
    private OrderService self; // Injects the Spring Proxy!

    public void createOrder() {
        // ❌ this.saveToDatabase(); // Bypasses proxy -> @Transactional FAILS!
        self.saveToDatabase();       // ✅ Goes through proxy -> @Transactional WORKS!
    }

    @Transactional
    public void saveToDatabase() { /* ... */ }
}`,
      memoryHook: 'this.method() = Raw Object (Proxy bypassed!); otherBean.method() or self.method() = Goes through Proxy!',
      hint: 'Remember that `this` is the target object, not the Spring proxy wrapper.',
      tags: 'design-patterns,proxy,self-invocation,transactional,spring-boot,trap',
      difficulty: 'HARD',
    },
    {
      question: 'Explain Adapter vs Decorator vs Proxy in Spring Boot with real examples.',
      answer: `All three wrap an object, but their **intent** and **interface behavior** differ:

1. **Adapter (Changes the Interface):**
   - Connects two incompatible interfaces (like a 3-pin to 2-pin travel plug).
   - *Spring Example:* Spring MVC \`HandlerAdapter\` (lets \`DispatcherServlet\` invoke different controller types), or \`RazorpayAdapter implements PaymentGateway\` wrapping Razorpay's SDK.
2. **Decorator (Same Interface, Adds Features):**
   - Wraps an object dynamically to stack new behavior without altering the original class.
   - *Spring/Java Example:* \`ContentCachingRequestWrapper\` (decorates \`HttpServletRequest\` so body can be read multiple times for logging), and Java I/O (\`BufferedReader(new InputStreamReader(new FileInputStream(...)))\`).
3. **Proxy (Same Interface, Controls Access / Orchestration):**
   - Stands in for the real object to manage cross-cutting concerns (transactions, caching, security).
   - *Spring Example:* \`@Transactional\`, \`@Cacheable\`, Spring AOP.`,
      answerHi: `Teeno wrapper patterns hain, lekin intent aur interface me clear difference hai:

1. **Adapter (Interface Badal Deta Hai):**
   - Do incompatible systems ko jodne ke liye translator banta hai (Indian 3-pin plug → European 2-pin adapter).
   - *Example:* \`RazorpayAdapter\` (external SDK ko hamare \`PaymentGateway\` interface me convert karta hai), Spring MVC \`HandlerAdapter\`.
2. **Decorator (Same Interface, Naye Features Add Karta Hai):**
   - Original class ko modify kiye bina dynamically features wrap karta hai (Plain coffee + Milk + Sugar).
   - *Example:* \`ContentCachingRequestWrapper\` (taaki \`HttpServletRequest\` body logging filter aur controller dono jagah read ho sake), Java I/O streams.
3. **Proxy (Same Interface, Access Control & Cross-Cutting):**
   - Real object ke aage guard bankar transaction, cache, ya security control karta hai.
   - *Example:* \`@Transactional\`, \`@Cacheable\`, Spring AOP.`,
      codeExample: `// Decorator in Spring Boot Filter:
ContentCachingRequestWrapper wrapped = new ContentCachingRequestWrapper(request);
filterChain.doFilter(wrapped, response);
String body = new String(wrapped.getContentAsByteArray()); // Safe to read again!`,
      memoryHook: 'Adapter = Changes INTERFACE; Decorator = Same interface + ADDS FEATURES; Proxy = Same interface + CONTROLS ACCESS.',
      hint: 'Compare whether the interface changes and whether the goal is translation, feature stacking, or access control.',
      tags: 'design-patterns,adapter,decorator,proxy,structural,comparison',
      difficulty: 'MEDIUM',
    },
    {
      question: 'How do you eliminate a large if-else/switch block using the Strategy Pattern in Spring Boot?',
      answer: `**Core Concept:** Define a family of interchangeable algorithms behind a common interface, put each in its own class, and select one at runtime.

**Why \`if-else\` ladders are bad:**
- Violates **Open/Closed Principle (OCP)** — every new mode forces editing tested code.
- Causes merge conflicts and makes isolated unit testing hard.

**Spring Boot Solution (\`List<Strategy>\` Injection):**
1. Define \`PaymentStrategy\` interface with \`getMode()\` and \`pay(Order)\`.
2. Annotate each implementation (\`UpiPaymentStrategy\`, \`CardPaymentStrategy\`) with \`@Component\`.
3. In \`PaymentService\`, inject \`List<PaymentStrategy>\` via constructor and build a \`Map<String, PaymentStrategy>\`.
4. At runtime, call \`strategyMap.get(mode).pay(order)\` — zero \`if-else\`!`,
      answerHi: `**Core Concept:** Har algorithm ko apni alag class me rakho (common interface implement karke) aur runtime par dynamically choose karo.

**Bade \`if-else\` ki Problems:**
- **Open/Closed Principle (OCP)** break hota hai — har naye payment mode ke liye purani tested class edit karni padti hai.
- Merge conflicts aur unit testing mushkil hoti hai.

**Spring Boot Clean Solution:**
1. Ek interface \`PaymentStrategy\` banao (\`getMode()\`, \`pay()\`).
2. Har mode (\`UPI\`, \`CARD\`, \`NETBANKING\`) ko alag \`@Component\` class banao.
3. \`PaymentService\` constructor me Spring se \`List<PaymentStrategy>\` inject karwao aur \`Map\` bana lo.
4. Runtime par \`strategyMap.get(mode).pay(order)\` — zero \`if-else\`! Kal \`APPLE_PAY\` add karna ho to bas 1 nayi class banao.`,
      codeExample: `public interface PaymentStrategy {
    String getMode();
    PaymentResult pay(Order order);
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
      memoryHook: 'Kill if-else monster with Strategy + Spring List<Strategy> auto-discovery into a Map!',
      hint: 'Spring automatically injects all beans of an interface into a List or Map.',
      tags: 'design-patterns,strategy,behavioral,spring-di,ocp',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Explain Template Method Pattern in Spring (*Template classes) and how it differs from Strategy Pattern.',
      answer: `**Core Concept (Template Method):** An abstract parent class defines the **fixed skeleton** (\`final\` method) of an algorithm, while subclasses override only the varying steps.

**Where Spring uses it:** All \`*Template\` classes — \`JdbcTemplate\`, \`KafkaTemplate\`, \`RestTemplate\`, \`TransactionTemplate\`.
- For example, \`JdbcTemplate\` handles connection open, statement prep, exception translation, and closing; you only supply the SQL + \`RowMapper\`.

**Template Method vs Strategy:**
- **Template Method:** Uses **Inheritance**; parent locks the step sequence (\`final export()\`), child changes only specific sub-steps.
- **Strategy:** Uses **Composition**; swaps the entire algorithm at runtime without inheritance.`,
      answerHi: `**Core Concept:** Parent abstract class algorithm ka **Fixed Skeleton** (\`final\` method) define karti hai; child classes sirf wahi specific steps override karti hain jo badalte hain (jaise Chai vs Coffee: paani boil aur cup me dalna fixed, bas chai patti vs coffee powder badalta hai).

**Spring me \`*Template\` Classes:** \`JdbcTemplate\`, \`KafkaTemplate\`, \`RestTemplate\`, \`TransactionTemplate\`.
- \`JdbcTemplate\` 90% boilerplate (connection open, statement, SQLException handle, connection close) khud karta hai; aap sirf SQL aur \`RowMapper\` dete ho.

**Template Method vs Strategy:**
- **Template Method:** **Inheritance** use karta hai; execution sequence fixed rehta hai, sirf kuch steps override hote hain.
- **Strategy:** **Composition** use karta hai; poora algorithm runtime par swap ho jaata hai.`,
      codeExample: `public abstract class ReportExporter {
    public final void export(List<Order> data) { // Fixed skeleton
        validate(data);
        String formatted = format(data); // Varies per subclass
        saveToS3(formatted);
    }
    protected abstract String format(List<Order> data);
}`,
      memoryHook: 'Template Method = Inheritance + Fixed Skeleton (*Template classes). Strategy = Composition + Swap whole algorithm.',
      hint: 'Think of JdbcTemplate handling boilerplate while you supply RowMapper.',
      tags: 'design-patterns,template-method,jdbctemplate,strategy,behavioral',
      difficulty: 'MEDIUM',
    },
    {
      question: 'How does Observer Pattern work in Spring Boot (Spring Events), and when should you use @TransactionalEventListener?',
      answer: `**Core Concept:** When one object publishes an event, all registered listeners are notified automatically without tight coupling.

**Spring Implementation:**
- **Event:** An immutable Java \`record\` (e.g., \`OrderPlacedEvent(orderId, email, amount)\`).
- **Publisher:** \`ApplicationEventPublisher.publishEvent(event)\`.
- **Subscribers:** Methods annotated with \`@EventListener\`.

**3 Production Listener Flavors:**
1. **\`@EventListener\`:** Runs synchronously on the same thread.
2. **\`@Async + @EventListener\`:** Runs on a background thread (great for Email/SMS/PDF so HTTP API returns fast).
3. **\`@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\`:** Crucial for notifications/emails — runs **only after DB transaction commits**, preventing fake emails if the order rolls back!

**Spring Events vs Kafka:** Spring Events = in-process (single JVM); Kafka = distributed across microservices.`,
      answerHi: `**Core Concept:** Jab ek service event publish karti hai, saare subscribed listeners automatically notify ho jaate hain — bina tight coupling ke (YouTube channel subscribe jaisa).

**Spring Implementation:**
- **Publisher:** \`ApplicationEventPublisher.publishEvent(new OrderPlacedEvent(...))\`.
- **Listeners:** \`@EventListener\` methods (Email, SMS, Loyalty alag-alag classes me).

**3 Listener Modes:**
1. **\`@EventListener\`:** Same thread par synchronously chalta hai.
2. **\`@Async + @EventListener\`:** Background thread par chalta hai (API fast return hoti hai).
3. **\`@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\`:** **Production best practice!** Email/SMS tabhi jayega jab DB transaction successfully commit ho chuka ho (rollback par fake email nahi jayega).

**Spring Events vs Kafka:** Spring Events ek hi JVM ke andar (in-process); Kafka alag-alag microservices ke beech (distributed).`,
      codeExample: `@Async
@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
public void handleOrderCommitted(OrderPlacedEvent event) {
    emailService.sendInvoice(event.customerEmail(), event.orderId());
}`,
      memoryHook: 'OrderService -> ApplicationEventPublisher -> @Async @TransactionalEventListener(AFTER_COMMIT). Spring Events = 1 JVM; Kafka = Multi-service.',
      hint: 'Focus on decoupling OrderService and preventing emails on DB rollback.',
      tags: 'design-patterns,observer,spring-events,async,transactional-event-listener',
      difficulty: 'MEDIUM',
    },
    {
      question: 'How do Chain of Responsibility and Front Controller work in Spring Boot (SecurityFilterChain & DispatcherServlet)?',
      answer: `**1. Chain of Responsibility:**
A request flows sequentially through a chain of handlers. Each handler performs its check and either calls \`filterChain.doFilter(req, res)\` to pass to the next handler, or **stops the chain** (e.g., returning 401/403).
- **Spring Security:** \`SecurityFilterChain\` (\`CorsFilter\` → \`JwtAuthFilter\` → \`LoggingFilter\` → \`AuthorizationFilter\`).
- **Custom Filter:** Extend \`OncePerRequestFilter\` to ensure execution once per request.
- **Controller Interceptors:** \`HandlerInterceptor\` (\`preHandle\`, \`postHandle\`, \`afterCompletion\`).

**2. Front Controller:**
A single centralized entry-point controller receives **all** incoming requests and routes them to the right handler.
- **Spring MVC:** \`DispatcherServlet\` acts as the Front Controller for the entire app, routing requests to \`@RestController\` methods.`,
      answerHi: `**1. Chain of Responsibility:**
HTTP request ek sequential chain of handlers se guzarti hai (Airport Security Check ki tarah). Har filter apna kaam karke ya to \`filterChain.doFilter(req, res)\` se aage bhejta hai, ya wahin **STOP** kar deta hai (401/403).
- **Spring Security:** \`SecurityFilterChain\` (\`CorsFilter\` → \`JwtAuthFilter\` → \`AuthorizationFilter\`).
- **Custom Filter:** \`OncePerRequestFilter\` extend karke banate hain.
- **\`HandlerInterceptor\`:** Controller level par \`preHandle()\`, \`postHandle()\`, \`afterCompletion()\`.

**2. Front Controller:**
Poore application ki saari requests ek **single central entry point** par aati hain jo unhe sahi controller tak route karta hai.
- **Spring MVC:** **\`DispatcherServlet\`** poore app ka Front Controller hai!`,
      diagram: `HTTP Request ─> [CorsFilter] ─> [JwtAuthFilter] ─> [AuthzFilter] ─> [DispatcherServlet (Front Controller)] ─> [Controller]`,
      memoryHook: 'SecurityFilterChain (OncePerRequestFilter) = Chain of Responsibility; DispatcherServlet = Front Controller.',
      hint: 'Trace an HTTP request from Servlet Filters to DispatcherServlet to @RestController.',
      tags: 'design-patterns,chain-of-responsibility,front-controller,spring-security,dispatcherservlet',
      difficulty: 'MEDIUM',
    },
  ],
}
