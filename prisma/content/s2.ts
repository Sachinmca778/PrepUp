import type { SeedTopic } from './types'

export const s2: SeedTopic[] = [
  {
    name: '2. Spring Core & Dependency Injection',
    description: 'IoC container, bean lifecycle, scopes, injection styles, AOP and proxies — the foundation Boot builds on.',
    color: 'violet',
    icon: 'brain',
    order: 2,
    questions: [
      {
        question: `What is Inversion of Control (IoC) and Dependency Injection (DI)? Why does Spring use it?`,
        answer: `**IoC** = the container creates and wires your objects (no ~new~ in your code); **DI** = how deps arrive: constructor, setter, field.

- Loose coupling — depend on **interfaces**, swap freely
- Easy tests — inject a **mock**, no Spring needed
- Central wiring + lifecycle management

==You announce needs; the container delivers.==`,
        answerHi: `**IoC** = container aapke objects banata aur jodta hai (code mein ~new~ nahi); **DI** = deps kaise aate hain: constructor, setter, field.

- Loose coupling — **interface** pe depend karo, freely swap karo
- Test easy — **mock** inject karo, Spring ki zaroorat nahi
- Wiring + lifecycle ek hi jagah sambhala

==Aap zaroorat batao; container deliver karta hai.==`,
        explanation: `### Think of a tiffin service

Cooking for yourself means buying groceries, chopping vegetables and washing dishes — every single day. A **tiffin service** flips this: you say what you need, and food lands at your door.

Spring does the same for your classes. Your class says "I need a ~PaymentService~" — the container delivers one. You never write ~new~ in business code. ==The container cooks; you just place orders.==

### What it actually is

- **IoC (Inversion of Control)** — creating and wiring objects is now the *framework's* job, not yours. The control got inverted: from your code to the container.
- **DI (Dependency Injection)** — the technique IoC uses. Dependencies arrive from outside, through constructors, setters or fields.
- **IoC container** (the ~ApplicationContext~) — Spring's engine. It scans your classes, creates **beans** (objects Spring manages for you) and wires them together.

### Tight coupling vs DI, side by side

| | Without DI | With DI |
|---|---|---|
| Who creates deps? | your class (~new~) | the container |
| OrderService is... | welded to one implementation | free to take any ~PaymentService~ |
| Unit testing | drags in real payment code | inject a Mockito mock, done |
| Swap implementation | edit + recompile the class | change one bean definition |

### Where it matters

- **Testing**: pass a mock to the constructor — no Spring needed in the test at all
- **Swapping**: ~StripePay~ today, ~RazorpayPay~ tomorrow — business code untouched
- **Lifecycle**: creation, wiring and destruction all managed in one place

> INTERVIEW: "Why IoC?" — tell the testing story. Without DI, testing ~OrderService~ needs a real payment gateway. With DI, you inject a mock. That single example carries the whole answer.`,
        explanationHi: `### Tiffin service ki tarah socho

Khud pakana matlab roz grocery lena, sabzi kaatna, bartan dhona. **Tiffin service** ne game palat diya: aap sirf batate ho kya chahiye, khaana door pe aa jaata hai.

Spring aapki classes ke saath yahi karta hai. Aapki class bolti hai "mujhe ~PaymentService~ chahiye" — container pahuncha deta hai. Aap business code mein ~new~ kabhi nahi likhte. ==Pakana container ka kaam hai; aap sirf order dete hain.==

### Asal mein yeh kya hai

- **IoC (Inversion of Control)** — objects banana aur jodna ab *framework* ka kaam hai, aapka nahi. Control ulta ho gaya: aapke code se container ke paas.
- **DI (Dependency Injection)** — IoC ka tarika. Dependencies bahar se aati hain — constructor, setter ya field ke through.
- **IoC container** (~ApplicationContext~) — Spring ka engine. Aapki classes scan karta hai, **beans** (Spring-managed objects) banata hai aur sab jodta hai.

### Tight coupling vs DI, side by side

| | DI ke bina | DI ke saath |
|---|---|---|
| Deps kaun banata hai? | aapki class (~new~) | container |
| OrderService kaisa hai? | ek implementation se chipka hua | koi bhi ~PaymentService~ le sakta hai |
| Unit testing | real payment code ghus aata hai | Mockito mock inject karo, done |
| Impl swap karna | class edit + recompile | ek bean definition badlo |

### Yeh kahan matter karta hai

- **Testing**: constructor mein mock pass karo — test mein Spring ki zaroorat hi nahi
- **Swapping**: aaj ~StripePay~, kal ~RazorpayPay~ — business code untouched
- **Lifecycle**: create, wire, destroy — sab ek jagah sambhala

> INTERVIEW: "IoC kyun?" — testing wali kahani sunao. DI ke bina ~OrderService~ test ke liye real payment gateway chahiye. DI ke saath mock inject kar do. Yehi ek example poora answer le jaata hai.`,
        diagram: `      Spring IoC Container
 ┌────────────────────────────┐
 │  PaymentService  Notifier  │
 │       │    inject   │      │
 │       ▼             ▼      │
 │  ┌──────────────────────┐  │
 │  │     OrderService     │  │
 │  │  (no new() inside!)  │  │
 │  └──────────────────────┘  │
 └────────────────────────────┘`,
        memoryHook: `You never cook alone — the container hands you the ingredients. new() is banned in business code.`,
        hint: `Who calls new() — your service or the container?`,
        tags: 'spring-core, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          '// Tight coupling\npublic class OrderService {\n  private PaymentService pay = new PaymentService(); // locked in\n}\n// DI\n@Service\npublic class OrderService {\n  private final PaymentService pay; // interface\n  public OrderService(PaymentService pay) { this.pay = pay; }\n}',
      },
      {
        question: `Constructor vs setter vs field injection — which should you use and why?`,
        answer: `Use **constructor injection** — the default and team favourite.

- Deps can be **final**; object can never be half-built
- Missing dependency = **fails at startup**, not in production
- Tests are trivial: just call the constructor with mocks
- ~@Autowired~ implicit for a single constructor (Spring 4.3+)

Setter = optional/reconfigurable deps only. ==Field injection: avoid.==`,
        answerHi: `**Constructor injection** use karo — default aur team favourite.

- Deps **final** ho sakti hain; object aadha-bana kabhi nahi
- Dependency missing = **startup pe fail**, prod mein nahi
- Test trivial: constructor mein mocks pass karo
- Single constructor pe ~@Autowired~ implicit (Spring 4.3+)

Setter = sirf optional/reconfigurable deps. ==Field injection: avoid.==`,
        explanation: `### Think of moving into a flat

**Constructor injection** is like getting the keys only after water, electricity and gas are all connected. You can never move into a half-ready flat.

**Setter injection** is furniture arriving later — fine for optional things. **Field injection** is a stranger sneaking in at night and placing furniture inside your locked house. Convenient... but how did it happen? And how do you redo it for guests (your tests)?

### The three styles, side by side

| | Constructor | Setter | Field |
|---|---|---|---|
| ~final~ fields? | yes | no | no |
| Half-built object possible? | never | yes | yes |
| Missing dep fails at... | startup | first use | first use |
| Unit test | pass mocks to constructor | call setters with mocks | needs reflection |
| Best for | required deps | optional/reconfigurable | demos only |

### Why constructor injection wins

- Dependencies become **final** — immutable and thread-friendly
- The object is **never half-built**: no valid constructor, no object
- ==Fails fast: a missing dependency stops the app at startup — not a 2 AM production bug.==
- Single constructor? ~@Autowired~ is implicit since Spring 4.3
- Bonus: circular dependencies blow up at startup instead of hiding

### Where it matters

- Code review: five constructor params = a visible "this class does too much" smell
- Most teams' rule: ==constructor injection everywhere, field injection never.==

> WARNING: field injection hides dependencies, blocks ~final~ and makes tests ugly (reflection to inject mocks). It survives in old tutorials — do not copy it into production code.`,
        explanationHi: `### Naye flat mein shift hone ki tarah socho

**Constructor injection** = keys tabhi milti hain jab paani, bijli, gas — sab connected ho. Aadha-ready flat mein kabhi shift nahi ho sakte.

**Setter injection** = furniture baad mein aana — optional cheezon ke liye theek. **Field injection** = raat ko koi chupke se aake band ghar mein furniture rakh deta hai. Convenient... par hua kaise? Aur guests (aapke tests) ke liye dobara kaise karoge?

### Teeno styles, side by side

| | Constructor | Setter | Field |
|---|---|---|---|
| ~final~ fields? | haan | nahi | nahi |
| Aadha-bana object possible? | kabhi nahi | haan | haan |
| Missing dep fail hota hai... | startup pe | first use pe | first use pe |
| Unit test | constructor mein mocks | setters mein mocks | reflection chahiye |
| Best for | required deps | optional/reconfigurable | sirf demos |

### Constructor injection kyun jeetta hai

- Dependencies **final** ban jaati hain — immutable, thread-friendly
- Object **kabhi aadha nahi bana**: constructor valid nahi = object hi nahi
- ==Fail fast: dependency missing to app startup pe rukega — 2 AM wala prod bug nahi.==
- Single constructor ho to Spring 4.3 se ~@Autowired~ implicit hai
- Bonus: circular dependencies chhupne ki jagah startup pe pakde jaate hain

### Yeh kahan matter karta hai

- Code review: paanch constructor params = saaf dikhta hai "yeh class bahut kuch kar rahi hai"
- Zyada tar teams ka rule: ==constructor injection har jagah, field injection kahin nahi.==

> WARNING: field injection deps chhupa deta hai, ~final~ block karta hai, tests ugly banata hai (mocks ke liye reflection). Purane tutorials mein zinda hai — production code mein mat copy karna.`,
        diagram: `CONSTRUCTOR  "keys only when everything's ready"
  OrderService(pay, notifier)
  → complete object, or app refuses to start

SETTER       "furniture arrives later"
  new OrderService() → setPay(pay)
  → object may exist half-ready

FIELD        "furniture appears by magic" ✗
  @Autowired private PaymentService pay;
  → reflection sneaks in — no final fields,
    painful tests. Avoid in real code.`,
        memoryHook: `Constructor = required at birth, final, test-friendly. Field = hidden, banned in prod reviews.`,
        hint: `Which injection style allows final fields?`,
        tags: 'spring-core, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Service\npublic class OrderService {\n  private final PaymentService pay;   // final!\n  private final Notifier notifier;    // optional? no - required\n  OrderService(PaymentService pay, Notifier notifier) { // @Autowired implicit\n    this.pay = pay; this.notifier = notifier;\n  }\n}',
      },
      {
        question: `Difference between @Component, @Service, @Repository, @Controller and @Bean?`,
        answer: `All four stereotypes make a class a bean — the difference is meaning plus one power:

- ~@Component~ — generic "make me a bean"
- ~@Service~ / ~@Controller~ — business / web layer markers
- ~@Repository~ — data layer + **exception translation** (via proxy)
- ~@Bean~ — different animal: registers a class **you don't own** inside ~@Configuration~

==Own classes → stereotypes. Everyone else → @Bean.==`,
        answerHi: `Chaaron stereotype class ko bean banate hain — farak sirf matlab aur ek power ka hai:

- ~@Component~ — generic "mujhe bean banao"
- ~@Service~ / ~@Controller~ — business / web layer ke naam
- ~@Repository~ — data layer + **exception translation** (proxy se)
- ~@Bean~ — alag cheez: ~@Configuration~ ke andar **jo class aapke paas nahi** use register karta hai

==Apni classes → stereotypes. Baaki sab → @Bean.==`,
        explanation: `### Think of office ID badges

Everyone who joins the company gets a badge — that is becoming a **bean**. ~@Component~ is the plain generic badge.

~@Service~, ~@Repository~ and ~@Controller~ are badges with the **department printed on them**. Same door access (identical registration), but they tell Spring what the class is *for* — and ~@Repository~'s badge comes with one real superpower.

### The stereotype family

| Annotation | Layer | Extra power |
|---|---|---|
| ~@Component~ | any | none — the generic badge |
| ~@Service~ | business | marker only (readability) |
| ~@Repository~ | data | translates SQL/JPA exceptions into Spring's ~DataAccessException~ |
| ~@Controller~ | web | handles requests; add ~@ResponseBody~ = ~@RestController~ |

### @Bean — the visitor desk

You cannot put a company badge on someone from *another* company. Third-party classes (~RestClient~, ~ObjectMapper~, ~Clock~) cannot be annotated — you don't own the source.

So you register them at the front desk: a ~@Bean~ method inside a ~@Configuration~ class.

- Your own classes → stereotype annotations
- ==Classes you don't own → @Bean method in a @Configuration class==

### Where it matters

- Layered code reads itself: controller → service → repository is visible in the imports
- ~@Repository~ + JPA gives you consistent, translated DB exceptions everywhere — no raw ~SQLException~ leaking up

> INTERVIEW: how does ~@Repository~ translate exceptions? A **BeanPostProcessor** wraps the bean in a **proxy** that catches low-level exceptions and rethrows them as Spring's ~DataAccessException~ hierarchy. Saying "proxy" here scores points.`,
        explanationHi: `### Office ID badge ki tarah socho

Company join karte hi sabko badge milta hai — wahi **bean** banna hai. ~@Component~ = seedha generic badge.

~@Service~, ~@Repository~, ~@Controller~ = badge pe **department print hota hai**. Door access same (registration bhi same), par Spring ko batata hai class *kis kaam* ki hai — aur ~@Repository~ ke badge ke saath ek asli superpower aati hai.

### Stereotype family

| Annotation | Layer | Extra power |
|---|---|---|
| ~@Component~ | koi bhi | kuch nahi — generic badge |
| ~@Service~ | business | sirf naam (readability) |
| ~@Repository~ | data | SQL/JPA exceptions ko Spring ke ~DataAccessException~ mein badalta hai |
| ~@Controller~ | web | requests handle karta hai; ~@ResponseBody~ jodo = ~@RestController~ |

### @Bean — visitor desk

Doosri company ke aadmi pe aap apni company ka badge nahi laga sakte. Third-party classes (~RestClient~, ~ObjectMapper~, ~Clock~) pe annotation nahi laga sakte — source aapke paas nahi hai.

To front desk pe register karo: ~@Configuration~ class ke andar ~@Bean~ method.

- Apni classes → stereotype annotations
- ==Jo classes aapke paas nahi hain → @Configuration mein @Bean method==

### Yeh kahan matter karta hai

- Layered code khud bolta hai: imports dekho → controller → service → repository clear
- ~@Repository~ + JPA = har jagah consistent, translated DB exceptions — raw ~SQLException~ upar leak nahi hota

> INTERVIEW: ~@Repository~ exception translate kaise karta hai? Ek **BeanPostProcessor** bean ko **proxy** mein wrap karta hai jo low-level exceptions pakad ke Spring ke ~DataAccessException~ hierarchy mein rethrow karta hai. Yahan "proxy" bolna points laata hai.`,
        diagram: `      HTTP request
          ▼
    @Controller     ← web layer
          ▼
    @Service        ← business rules
          ▼
    @Repository     ← DB + exception
          ▼             translation
      [ DB ]

 @Component = any layer (generic badge)
 @Bean      = register code you DON'T own`,
        memoryHook: `Component = generic badge. Repository = DB + exception translation. Bean = for code you do not own.`,
        hint: `How do you turn a third-party class into a Spring bean?`,
        tags: 'spring-core, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Configuration\npublic class AppConfig {\n  @Bean\n  RestClient restClient(RestClient.Builder b) {\n    return b.baseUrl("https://api.example.com").build();\n  }\n}',
      },
      {
        question: `Walk through the Spring bean lifecycle — from creation to destruction.`,
        answer: `Read definitions → **instantiate** → inject deps → Aware callbacks
→ BPP before-init → ~@PostConstruct~ → BPP after-init (**AOP proxy born here**)
→ live in container → shutdown: ~@PreDestroy~

==All the "magic" — @Autowired, @Transactional — happens in the BeanPostProcessor hooks: steps 5 and 7.==`,
        answerHi: `Definitions padho → **instantiate** → deps inject → Aware callbacks
→ BPP before-init → ~@PostConstruct~ → BPP after-init (**AOP proxy yahin banta hai**)
→ container mein live → shutdown: ~@PreDestroy~

==Saara "magic" — @Autowired, @Transactional — BeanPostProcessor hooks (step 5 aur 7) mein hota hai.==`,
        explanation: `### Think of joining a company

Your first day: HR reads your file, you sign, you get a laptop and accounts, you learn your employee ID, orientation happens, you receive the access badge — only then do you start working. Leaving? Exit interview, handover, bye.

A bean lives the same life. ==Spring runs every bean through the same fixed assembly line — every bean, every time.==

### The full journey

1. **Read bean definitions** — Spring loads the blueprint (metadata from annotations and ~@Bean~ methods)
2. **Instantiate** — the constructor runs, the object is born
3. **Populate properties** — dependency injection happens here
4. **Aware callbacks** — ~BeanNameAware~, ~ApplicationContextAware~ tell the bean its own name and context
5. ~BeanPostProcessor~ **before-init** hook
6. **Init**: ~@PostConstruct~ → ~afterPropertiesSet()~ → custom init method
7. ~BeanPostProcessor~ **after-init** hook — ==AOP proxies are usually created HERE==
8. **Bean is live** — serving requests from the container
9. **Shutdown**: ~@PreDestroy~ → ~destroy()~ callback

### Where the "magic" happens

- Steps 5 and 7 are the ~BeanPostProcessor~ hooks — where annotations actually get processed
- ~@Autowired~ fields, ~@Transactional~ proxies, ~@ConfigurationProperties~ binding — all done by post-processors
- ==@PostConstruct runs AFTER injection — that's why it's the safe place for startup work.==

### Where it matters

- Warm a cache after DI but before traffic: ~@PostConstruct~ (see the code example)
- Close connections and files on shutdown: ~@PreDestroy~ — graceful, not killed mid-query

> WARNING: a ~@Transactional~ method called from *another method in the same bean* skips the proxy (self-invocation). The proxy wraps the bean from the outside — internal calls never pass through it.`,
        explanationHi: `### Company join karne ki tarah socho

Pehla din: HR file padhti hai, aap sign karte ho, laptop aur accounts milte hain, employee ID pata chalti hai, orientation hoti hai, access badge milta hai — tab kaam shuru. Jaate waqt? Exit interview, handover, bye.

Bean bhi yahi zindagi jeeta hai. ==Spring har bean ko same fixed assembly line se guzaarta hai — har bean, har baar.==

### Pura safar

1. **Bean definitions padhna** — blueprint load hota hai (annotations aur ~@Bean~ methods ka metadata)
2. **Instantiate** — constructor chalta hai, object paida
3. **Properties bharna** — dependency injection yahan hoti hai
4. **Aware callbacks** — ~BeanNameAware~, ~ApplicationContextAware~ bean ko uska naam aur context batate hain
5. ~BeanPostProcessor~ ka **before-init** hook
6. **Init**: ~@PostConstruct~ → ~afterPropertiesSet()~ → custom init method
7. ~BeanPostProcessor~ ka **after-init** hook — ==AOP proxies yahin bante hain==
8. **Bean live** — container se requests serve karta hai
9. **Shutdown**: ~@PreDestroy~ → ~destroy()~ callback

### "Magic" kahan hota hai

- Step 5 aur 7 ~BeanPostProcessor~ hooks hain — annotations ka asli processing yahin hota hai
- ~@Autowired~ fields, ~@Transactional~ proxies, ~@ConfigurationProperties~ binding — sab post-processors karte hain
- ==@PostConstruct injection ke BAAD chalta hai — isliye startup ke kaam ke liye yahi safe jagah hai.==

### Yeh kahan matter karta hai

- DI ke baad, traffic se pehle cache warm karna: ~@PostConstruct~ (code example dekho)
- Shutdown pe connections/files band karna: ~@PreDestroy~ — graceful, mid-query kill nahi

> WARNING: ek hi bean ke *doosre method* se ~@Transactional~ method call karo to proxy skip ho jaata hai (self-invocation). Proxy bean ke bahar se wrap karta hai — andar ki calls kabhi usse guzarti hi nahi.`,
        diagram: ` read bean definitions
         ▼
 (1) instantiate ── constructor runs
         ▼
 (2) populate properties ── DI happens
         ▼
 (3) Aware callbacks (name, context)
         ▼
 (4) BPP.postProcessBeforeInit
         ▼
 (5) @PostConstruct / afterPropertiesSet
         ▼
 (6) BPP.postProcessAfterInit
     ← AOP proxy wraps the bean HERE
         ▼
 (7) BEAN IS LIVE (serves requests)
         ▼
 shutdown: @PreDestroy → destroy()`,
        memoryHook: `Create → Inject → Aware → Before → Init → After (proxy!) → Live → PreDestroy.`,
        hint: `At which lifecycle step does @Transactional create its proxy?`,
        tags: 'spring-core, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '@Component\npublic class CacheWarmer {\n  @PostConstruct void warm() { /* after DI, before traffic */ }\n  @PreDestroy  void close() { /* graceful shutdown */ }\n}',
      },
      {
        question: `Explain bean scopes: singleton, prototype, request, session. What is the prototype-in-singleton problem?`,
        answer: `- **singleton** (default) — one instance per container; keep it stateless
- **prototype** — a new instance on every ~get()~ or injection
- **request / session** — one per HTTP request / user session (web only)

**The trap:** a singleton captures its injected prototype *once* — then reuses that same instance forever.

**Fix:** ~@Scope(proxyMode = TARGET_CLASS)~ (proxy → fresh instance per call) or ~ObjectProvider~.`,
        answerHi: `- **singleton** (default) — container mein ek hi instance; stateless rakho
- **prototype** — har ~get()~ ya injection pe naya instance
- **request / session** — har HTTP request / user session pe ek (sirf web)

**Trap:** singleton apna injected prototype *ek hi baar* pakadta hai — phir wahi instance hamesha use karta hai.

**Fix:** ~@Scope(proxyMode = TARGET_CLASS)~ (proxy → har call pe fresh instance) ya ~ObjectProvider~.`,
        explanation: `### Think of office equipment

- **singleton** — the office **printer**. One machine, everyone shares it
- **prototype** — **paper cups**. Fresh cup every single time
- **request** — a **visitor pass**. Valid for exactly one HTTP request
- **session** — your **desk drawer**. Yours for the whole login session

### The four scopes

| Scope | How many instances | Default? |
|---|---|---|
| ~singleton~ | one per container | yes |
| ~prototype~ | new one on every ~get()~ or injection | no |
| ~request~ | one per HTTP request | web apps only |
| ~session~ | one per user session | web apps only |

### The prototype-in-singleton trap

A singleton is created **once** — so its dependencies are injected **once**. Inject a prototype into it, and the "fresh every time" promise dies at birth.

~~~
Singleton created → injected with prototype #1
request A → singleton uses prototype #1  (not new!)
request B → singleton uses prototype #1  (still #1)
... forever. The prototype is frozen.
~~~

### The fixes

- ~@Scope(proxyMode = ScopedProxyMode.TARGET_CLASS)~ — inject a **proxy**; every method call reaches a fresh instance
- ~ObjectProvider<TaskProcessor>~ — ask for a new one each time with ~getObject()~

### Where it matters

- Stateless services are the norm — that's why singleton is correct for 95% of beans
- ==Mutable per-request state belongs in method parameters or request-scoped beans — never in singleton fields.==

> WARNING: a mutable field in a singleton is a shared bug — two users' requests writing to the same variable at the same time. Keep singletons stateless.`,
        explanationHi: `### Office equipment ki tarah socho

- **singleton** — office ka **printer**. Ek machine, sab use karte hain
- **prototype** — **paper cups**. Har baar naya cup
- **request** — **visitor pass**. Sirf ek HTTP request ke liye valid
- **session** — aapka **desk drawer**. Poore login session ke liye aapka

### Chaar scopes

| Scope | Kitne instances | Default? |
|---|---|---|
| ~singleton~ | container pe ek | haan |
| ~prototype~ | har ~get()~ ya injection pe naya | nahi |
| ~request~ | har HTTP request pe ek | sirf web apps |
| ~session~ | har user session pe ek | sirf web apps |

### Prototype-in-singleton trap

Singleton **ek baar** banta hai — to uski dependencies bhi **ek baar** inject hoti hain. Usme prototype inject karo, to "har baar naya" wala vaada janam ke din hi mar jaata hai.

~~~
Singleton bana → prototype #1 inject hua
request A → singleton prototype #1 use karta hai  (naya nahi!)
request B → singleton prototype #1 hi use karta hai  (ab bhi #1)
... hamesha ke liye. Prototype jam gaya.
~~~

### Fixes

- ~@Scope(proxyMode = ScopedProxyMode.TARGET_CLASS)~ — ek **proxy** inject hota hai; har method call fresh instance tak pahunchti hai
- ~ObjectProvider<TaskProcessor>~ — har baar ~getObject()~ se naya maango

### Yeh kahan matter karta hai

- Stateless services hi norm hain — isliye 95% beans ke liye singleton sahi hai
- ==Mutable per-request state method parameters ya request-scoped beans mein — singleton fields mein kabhi nahi.==

> WARNING: singleton mein mutable field = shared bug — do users ki requests ek hi variable pe ek saath likh rahi hain. Singletons stateless rakho.`,
        diagram: `SINGLETON  one office printer, shared
   user1 ─┐
   user2 ─┼──▶ [ PRINTER ]  (one for all)
   user3 ─┘

PROTOTYPE  fresh paper cup every time
   get() ──▶ [cup #1]
   get() ──▶ [cup #2]   (new each time)

TRAP: prototype injected into a singleton
   [Singleton]──holds──▶ [cup #1] ...forever

FIX:  [Singleton]──holds──▶ (proxy)
                            └─▶ fresh cup
                                each call`,
        memoryHook: `Singleton = one per app. Prototype = new every time. Prototype inside a singleton = frozen forever (use proxyMode).`,
        hint: `What happens if a singleton holds a reference to a prototype?`,
        tags: 'spring-core, scopes',
        difficulty: 'MEDIUM',
        codeExample:
          '@Bean\n@Scope(value = "prototype", proxyMode = ScopedProxyMode.TARGET_CLASS)\nTaskProcessor taskProcessor() { return new TaskProcessor(); }\n// or inject Provider:\nObjectProvider<TaskProcessor> tp;',
      },
      {
        question: `Multiple beans implement one interface — how does @Autowired decide? (@Primary, @Qualifier, generics, @Fallback)`,
        answer: `~@Autowired~ resolution order:

1. One candidate → inject; many → **@Primary** wins
2. No primary → **@Qualifier("name")** (or the param name as bean name)
3. Still stuck → ~NoUniqueBeanDefinitionException~

Pro move: inject ~List<Interface>~, choose at runtime. ==That's the strategy pattern.==`,
        answerHi: `~@Autowired~ ka resolution order:

1. Ek candidate → inject; kai saare → **@Primary** jeeta
2. Primary nahi → **@Qualifier("name")** (ya param ka naam bean name ki tarah)
3. Phir bhi stuck → ~NoUniqueBeanDefinitionException~

Pro move: ~List<Interface>~ inject karo, runtime pe chuno. ==Wahi strategy pattern hai.==`,
        explanation: `### Think of a kitchen with two cooks

Two cooks, one dish. An order arrives — who cooks? You need a rule, or it's chaos.

Spring faces the same situation when two beans implement the same interface. ~@Autowired~ follows a fixed decision ladder, top to bottom.

### The decision ladder

1. **Exactly one** candidate? Inject it, done
2. More than one? ~@Primary~ wins — the head cook
3. No primary? ~@Qualifier("name")~ picks by name — "customer asked for Ramu specifically"
4. Still tied? The **field/parameter name** is tried as a bean name
5. Nothing works → ~NoUniqueBeanDefinitionException~ at startup

Note on generics: type arguments count too. ~JpaRepository<User,Long>~ and ~JpaRepository<Order,Long>~ are different candidates to Spring.

### The tools, side by side

| Tool | What it does |
|---|---|
| ~@Primary~ | the default winner among candidates |
| ~@Qualifier("name")~ | pick one bean by name |
| ~@Qualifier(CustomAnn.class)~ | filter by a marker annotation |
| ~@Order~ | sort candidates (matters for List injection) |
| ~List<PaymentService>~ | inject ALL implementations |
| ~@Fallback~ | backup bean when no regular candidate matches |

### The List trick (the one teams love)

Inject ~List<PaymentProvider>~ and pick at runtime. Every new implementation self-registers — ==no if/else chain to edit. That's the open-closed principle in action.==

> INTERVIEW: interviewers love the List pattern as an OCP example: add ~class UpiPay implements PaymentProvider~ and the service picks it up with zero changes to existing code.`,
        explanationHi: `### Do cooks wali kitchen ki tarah socho

Do cooks, ek dish. Order aaya — kaun pakayega? Rule chahiye, warna bawaal.

Spring yahi situation face karta hai jab do beans ek hi interface implement karte hain. ~@Autowired~ ek fixed decision ladder follow karta hai, upar se neeche.

### Decision ladder

1. **Exactly ek** candidate? Inject, done
2. Ek se zyada? ~@Primary~ jeeta — head cook
3. Primary nahi? ~@Qualifier("name")~ naam se pakadta hai — "customer ne specifically Ramu maanga"
4. Ab bhi tie? **field/parameter ka naam** bean name ki tarah try hota hai
5. Kuch nahi chala → startup pe ~NoUniqueBeanDefinitionException~

Generics ka note: type arguments bhi count hote hain. ~JpaRepository<User,Long>~ aur ~JpaRepository<Order,Long>~ Spring ke liye alag candidates hain.

### Tools, side by side

| Tool | Kya karta hai |
|---|---|
| ~@Primary~ | candidates mein default winner |
| ~@Qualifier("name")~ | naam se ek bean pick |
| ~@Qualifier(CustomAnn.class)~ | marker annotation se filter |
| ~@Order~ | candidates sort karta hai (List ke liye matter karta hai) |
| ~List<PaymentService>~ | SAB implementations inject |
| ~@Fallback~ | backup bean jab koi regular candidate na mile |

### List trick (jo teams ko pasand hai)

~List<PaymentProvider>~ inject karo aur runtime pe chuno. Har nayi implementation khud register ho jaati hai — ==if/else chain edit karne ki zaroorat nahi. Yahi open-closed principle live hai.==

> INTERVIEW: List pattern ko interviewers OCP example ki tarah pasand karte hain: ~class UpiPay implements PaymentProvider~ add karo, service bina kisi change ke use utha leti hai.`,
        diagram: ` @Autowired PaymentService pay
         │
         ▼
  exactly one bean? ──yes──▶ inject ✓
         │ no
         ▼
  a @Primary exists? ──yes──▶ primary ✓
         │ no
         ▼
  @Qualifier("name")? ──yes──▶ by name ✓
         │ no
         ▼
  param name = bean name? ─yes─▶ inject ✓
         │ no
         ▼
  NoUniqueBeanDefinitionException ✗`,
        memoryHook: `Primary = favorite child. Qualifier = call by name. List = take them all.`,
        hint: `What happens with two @Service classes implementing PaymentService?`,
        tags: 'spring-core, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Service @Primary\nclass StripePay implements PaymentService {}\n@Service("paypal")\nclass PaypalPay implements PaymentService {}\n\nOrderService(@Qualifier("paypal") PaymentService pay) {}\n// or all of them:\nOrderService(List<PaymentService> providers) {}',
      },
      {
        question: `BeanFactory vs ApplicationContext — what is the difference?`,
        answer: `- **BeanFactory** — the minimal container: lazy bean creation + DI, nothing else
- **ApplicationContext** — extends it: eager singletons, events, i18n, resources, profiles, and auto-registered **BeanPostProcessors**

Without that last one, ~@Autowired~ and ~@Transactional~ would do nothing. ==Spring Boot always uses ApplicationContext.==`,
        answerHi: `- **BeanFactory** — minimal container: lazy bean creation + DI, bas
- **ApplicationContext** — ise extend karta hai: eager singletons, events, i18n, resources, profiles, aur auto-registered **BeanPostProcessors**

Aakhri wale ke bina ~@Autowired~ aur ~@Transactional~ kuch nahi karte. ==Spring Boot hamesha ApplicationContext use karta hai.==`,
        explanation: `### Think of engine vs full car

**BeanFactory** is the bare engine: it creates beans and injects dependencies. Nothing more.

**ApplicationContext** is the full car you actually drive: engine + AC + music system + GPS. ==It extends BeanFactory — everything the engine does, plus what real apps need.==

Spring Boot always hands you an ~ApplicationContext~. You never assemble the bare engine yourself.

### Side by side

| Feature | BeanFactory | ApplicationContext |
|---|---|---|
| Create beans + DI | yes | yes |
| Default creation | lazy (on first request) | eager singletons at startup |
| Event publishing (~publishEvent~) | no | yes |
| i18n (~MessageSource~) | no | yes |
| Resource loading | no | yes |
| Profiles / environment | no | yes |
| Auto-registers BeanPostProcessors | no | yes |
| Spring Boot uses it | — | always |

### The detail that matters

- Without auto-registered **BeanPostProcessors**, ~@Autowired~, ~@Transactional~ and ~@ConfigurationProperties~ would silently do nothing
- That is the real reason the "basic" container is not enough for real apps

### Where it matters

- Events give you clean decoupling: ~OrderService~ publishes ~OrderPlacedEvent~; a listener sends the email
- ==Neither class knows the other exists — the container connects them.==

> TIP: asked "how do you decouple two services?" — say ~publishEvent~ + ~@EventListener~. The order service stops caring about emails entirely.`,
        explanationHi: `### Engine vs full car ki tarah socho

**BeanFactory** = nanga engine: beans banata hai, dependencies inject karta hai. Bas.

**ApplicationContext** = woh poori car jo aap actually chalate ho: engine + AC + music + GPS. ==Yeh BeanFactory ko extend karta hai — engine ke saare kaam, plus real apps ko jo chahiye.==

Spring Boot hamesha ~ApplicationContext~ deta hai. Nanga engine aap kabhi khud assemble nahi karte.

### Side by side

| Feature | BeanFactory | ApplicationContext |
|---|---|---|
| Beans banana + DI | haan | haan |
| Default creation | lazy (pehle request pe) | startup pe eager singletons |
| Event publishing (~publishEvent~) | nahi | haan |
| i18n (~MessageSource~) | nahi | haan |
| Resource loading | nahi | haan |
| Profiles / environment | nahi | haan |
| BeanPostProcessors auto-register | nahi | haan |
| Spring Boot use karta hai | — | hamesha |

### Jo detail matter karta hai

- Auto-registered **BeanPostProcessors** ke bina ~@Autowired~, ~@Transactional~, ~@ConfigurationProperties~ chupchaap kuch nahi karte
- Isi wajah se real apps ke liye "basic" container kaafi nahi hota

### Yeh kahan matter karta hai

- Events se saaf decoupling milta hai: ~OrderService~ ~OrderPlacedEvent~ publish karta hai; listener email bhejta hai
- ==Dono classes ek doosre ko jaanti tak nahi — container jodta hai.==

> TIP: "do services ko decouple kaise karoge?" poocha jaaye to bolo: ~publishEvent~ + ~@EventListener~. Order service ko email ka kuch farak nahi padta.`,
        diagram: `┌─────── ApplicationContext (full car) ───────┐
│ events · i18n · resources · profiles       │
│ eager singletons · auto BeanPostProcessors │
│  ┌────── BeanFactory (engine) ──────┐      │
│  │  creates beans, injects deps     │      │
│  │  lazy + minimal                  │      │
│  └──────────────────────────────────┘      │
└────────────────────────────────────────────┘`,
        memoryHook: `BeanFactory = engine. ApplicationContext = full car (engine + events + i18n + env).`,
        hint: `Which one publishes events and resolves messages?`,
        tags: 'spring-core',
        difficulty: 'MEDIUM',
      },
      {
        question: `How does Spring handle circular dependencies? Why does constructor injection break them?`,
        answer: `**Setter/field injection:** Spring hands out an **early reference** (a half-built A) via its three-level cache, then finishes A — the cycle resolves.

**Constructor injection:** needs the FULL object immediately → ~new A(B(A(B(...))))~ → ~BeanCurrentlyInCreationException~.

Fixes: redesign into a third service (correct), ~@Lazy~ proxy, or setter injection.`,
        answerHi: `**Setter/field injection:** Spring **early reference** deta hai (aadha-bana A), phir A complete karta hai — cycle resolve ho jaata hai.

**Constructor injection:** ko FULL object turant chahiye → ~new A(B(A(B(...))))~ → ~BeanCurrentlyInCreationException~.

Fix: teesri service mein redesign (sahi), ~@Lazy~ proxy, ya setter injection.`,
        explanation: `### Think of two friends waiting for a call

A needs B to exist. B needs A to exist. Both keep waiting for the other's call — the friendship never starts.

That is a circular dependency: ~A → B → A~. Whether Spring can escape depends on *when* the wiring happens.

### Why setter/field injection survives

- Spring can create A **half-built** (constructor done, fields still empty)
- It hands B an **early reference** — a note saying "this is A, trust me"
- B finishes, gets injected into A, and A's fields are filled in
- ==The trick: fields can be filled AFTER birth. A note is enough.==

### Why constructor injection cannot

- A constructor needs the **fully built object, right now**
- No half-built A exists yet — so there is no note to hand over
- ~new A(needs B) → new B(needs A) → new A(...)~ — forever
- Result: ~BeanCurrentlyInCreationException~ at startup

For the curious: Spring keeps **three caches** — finished singletons, early references, and factories that can produce early references. That is the famous "three-level cache".

### The fixes, best to worst

1. **Redesign** — extract the shared logic into a third service C. The correct fix
2. ~@Lazy~ on one side — inject a proxy, build the real bean on first use
3. **Setter injection** on one side — works, but you are keeping a design smell alive

> INTERVIEW: since Boot 2.6, circular references fail by default (~spring.main.allow-circular-references=true~ opts back in). The answer interviewers want: "a cycle is a design smell — I'd split the responsibilities."`,
        explanationHi: `### Do doston ki tarah socho, dono call ka wait kar rahe hain

A ko B chahiye banne ke liye. B ko A chahiye. Dono doosre ke call ka wait karte reh gaye — dosti shuru hi nahi hui.

Yahi circular dependency hai: ~A → B → A~. Spring bach paata hai ya nahi, woh depend karta hai ki wiring *kab* hoti hai.

### Setter/field injection bach kaise jaata hai

- Spring A ko **aadha-bana** bana sakta hai (constructor ho gaya, fields abhi khaali)
- B ko **early reference** deta hai — note: "yeh A hai, bharosa karo"
- B ban jaata hai, A ke andar inject hota hai, A ke fields bhar jaate hain
- ==Trick: fields paidaish ke BAAD bhar sakte hain. Note kaafi hai.==

### Constructor injection bach kyun nahi paata

- Constructor ko **poora bana hua object, abhi** chahiye
- Aadha-bana A hai hi nahi — dene ke liye note bhi nahi hai
- ~new A(needs B) → new B(needs A) → new A(...)~ — hamesha ke liye
- Result: startup pe ~BeanCurrentlyInCreationException~

Curious logon ke liye: Spring **teen caches** rakhta hai — complete singletons, early references, aur factories jo early references bana sakti hain. Yahi famous "three-level cache" hai.

### Fixes, best se worst

1. **Redesign** — shared logic nikal ke teesri service C banao. Sahi fix yahi hai
2. Ek taraf ~@Lazy~ — proxy inject karo, pehle use pe real bean bane
3. Ek taraf **setter injection** — chal jaata hai, par design smell zinda rakhte ho

> INTERVIEW: Boot 2.6 se circular references default mein fail hote hain (~spring.main.allow-circular-references=true~ se wapas on kar sakte ho). Interviewer ye sunna chahta hai: "cycle ek design smell hai — main responsibilities tod dunga."`,
        diagram: `SETTER / FIELD — saved by "early reference"

  A (half-built) ──ref note──▶ B (fully built)
        ▲                          │
        └── note filled once A ────┘
            is finished

CONSTRUCTOR — no notes allowed

  new A( needs B )
       └─▶ new B( needs A )
             └─▶ new A( needs B ) ... ✗

  → BeanCurrentlyInCreationException`,
        memoryHook: `Fields can be filled later (early reference saves you). Constructors need the object NOW — circular = impossible.`,
        hint: `What did Boot 2.6 change about circular references by default?`,
        tags: 'spring-core, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          '@Service\nclass A { A(@Lazy B b) { this.b = b; } } // proxy breaks the cycle\n// better: extract C used by both A and B',
      },
      {
        question: `What does @Lazy do, and where is it genuinely useful?`,
        answer: `~@Lazy~ = "don't build until first use." Spring injects a **proxy**; the real bean is created on the first method call (only once).

Genuinely useful for: breaking circular deps, skipping heavy rare beans, faster startup, optional beans with ~ObjectProvider~.

==Cost: errors and delays move from startup to first call.==`,
        answerHi: `~@Lazy~ = "pehle use se pehle mat banao." Spring **proxy** inject karta hai; pehle method call pe real bean banta hai (sirf ek baar).

Kaam aata hai: circular deps todne, heavy rare beans chhodne, fast startup, ~ObjectProvider~ ke saath optional beans mein.

==Cost: errors aur delay startup se first call pe chalte hain.==`,
        explanation: `### Think of pay-on-delivery

Normal beans are pre-paid: Spring builds them all at startup, so the app opens late. ~@Lazy~ beans are pay-on-delivery: Spring takes the order (a proxy shell) and only builds the real thing when you actually use it.

### What actually happens

- At startup, ~@Lazy~ beans are **not created**
- Spring injects a **proxy** — an empty shell with the same interface
- ==First method call → proxy builds the real bean → the method runs on it==
- Every later call reuses that real bean — it is built only once

### Where it genuinely helps

- **Circular dependencies** — one lazy side breaks the ~A → B → A~ loop
- **Heavy, rarely-used beans** — a monthly report generator should not slow every startup
- **Startup speed** — ~@Lazy~ on heavy ~@Configuration~ classes, or globally with ~spring.main.lazy-initialization=true~
- **Optional beans** — combined with ~ObjectProvider~, for dependencies that may or may not exist

### The price you pay

- Errors move from startup to first call: ==a missing dependency explodes at 2 PM in production instead of at boot.==
- The first user pays the cold-start cost
- Great for dev speed and serverless; risky as a blanket production setting

> TIP: in an interview, name the trade-off yourself: "lazy shifts cost from startup to first use — I'd use it surgically, not globally."`,
        explanationHi: `### Pay-on-delivery ki tarah socho

Normal beans pre-paid hote hain: Spring unhe startup pe hi bana deta hai, isliye app late khulti hai. ~@Lazy~ beans pay-on-delivery hain: Spring order le leta hai (proxy ka khaali shell), asli cheez tab banata hai jab aap actually use karo.

### Asal mein kya hota hai

- Startup pe ~@Lazy~ beans **nahi bante**
- Spring ek **proxy** inject karta hai — same interface wala khaali shell
- ==Pehla method call → proxy real bean banata hai → method uspe chalta hai==
- Baad ki saari calls usi real bean pe — wo sirf ek baar banta hai

### Kahan sach mein kaam aata hai

- **Circular dependencies** — ek taraf lazy daal do, ~A → B → A~ loop toot jaata hai
- **Heavy, rarely-used beans** — monthly chalne wala report generator har startup ko slow nahi karna chahiye
- **Startup speed** — heavy ~@Configuration~ classes pe ~@Lazy~, ya globally ~spring.main.lazy-initialization=true~
- **Optional beans** — ~ObjectProvider~ ke saath, aisi deps ho bhi sakti hain na bhi

### Daav kya lagta hai

- Errors startup se first call pe chale jaate hain: ==missing dependency boot pe nahi, dopahar 2 baje prod mein phategi.==
- Pehla user cold-start ka time de deta hai
- Dev speed aur serverless ke liye badhiya; prod mein blanket setting risky hai

> TIP: interview mein trade-off khud bolo: "lazy ka cost startup se first use pe shift hota hai — main isse surgically use karunga, globally nahi."`,
        diagram: `startup:
  [UserBean] ──gets──▶ [ lazy proxy ]
                       (empty shell,
                        real bean NOT built)

first call:
  [UserBean] ──pay()──▶ [ proxy ] ─builds─▶ [RealBean]
                                 first call!    │
                                                ▼
                                           pay() runs`,
        memoryHook: `@Lazy = "don't build until needed" — debt moved from startup to first call.`,
        hint: `Where does a lazy bean's missing dependency error appear?`,
        tags: 'spring-core',
        difficulty: 'MEDIUM',
      },
      {
        question: `Why must @Bean methods live in @Configuration classes, not plain @Component classes? (proxyBeanMethods)`,
        answer: `~@Configuration~ classes are **CGLIB-proxied**: one ~@Bean~ method calling another is intercepted and returns the **existing singleton**.

In a ~@Component~ (lite mode), the call runs the method body for real — a **second, unmanaged object**. Bug factory.

==Full mode = same bean every call. Lite = new object every call.==`,
        answerHi: `~@Configuration~ classes **CGLIB-proxied** hoti hain: ek ~@Bean~ method doosre ko call kare to call intercept hoti hai aur **existing singleton** milta hai.

~@Component~ (lite mode) mein method body asli mein chalti hai — ek **doosra, unmanaged object**. Bug factory.

==Full mode = har call pe same bean. Lite = har call pe naya object.==`,
        explanation: `### Think of a smart receptionist

Ask the receptionist for Ravi twice — you get the **same Ravi** both times. She tracks who is already in the building.

A ~@Configuration~ class has this receptionist: a **CGLIB proxy** stands in front of every method call. A ~@Component~ class has none — ask twice, and two lookalike twins walk in.

### What the proxy actually does

- You call ~om()~ from inside another ~@Bean~ method
- The CGLIB proxy **intercepts** the call
- It checks the container: does the ~om~ bean already exist?
- ==Yes → return the SAME singleton. That is why inter-bean calls are safe in full mode.==

### Side by side

| | ~@Configuration~ (full) | ~@Component~ (lite) |
|---|---|---|
| CGLIB proxy in front? | yes | no |
| ~om()~ called twice returns | the same singleton | two different objects |
| Inter-bean ~@Bean~ calls safe? | yes | **NO** |
| Startup cost | slightly slower | faster |

### proxyBeanMethods = false

The Boot-era option: skip the proxy when you *never* call ~@Bean~ methods cross-bean. Faster startup — but inter-bean calls become raw method calls again. The rule that replaces it: **inject beans into each other as method parameters** (see the code example).

> WARNING: the classic bug — a lite-mode config calls ~this.objectMapper()~ twice, gets two ~ObjectMapper~ instances, and the app shows "random" serialization differences nobody can explain.`,
        explanationHi: `### Smart receptionist ki tarah socho

Receptionist se Ravi ko do baar maango — dono baar **wahi Ravi** milega. Woh track karti hai kaun building mein already hai.

~@Configuration~ class ke paas yeh receptionist hai: har method call ke aage ek **CGLIB proxy** khada hai. ~@Component~ class ke paas koi nahi — do baar maango, do exactly same dikhne wale twins aa jaate hain.

### Proxy asal mein kya karta hai

- Aap doosre ~@Bean~ method ke andar se ~om()~ call karte ho
- CGLIB proxy call ko **intercept** karta hai
- Container check karta hai: ~om~ bean pehle se exist karta hai?
- ==Haan → WAHI singleton return. Isiliye full mode mein inter-bean calls safe hain.==

### Side by side

| | ~@Configuration~ (full) | ~@Component~ (lite) |
|---|---|---|
| Aage CGLIB proxy? | haan | nahi |
| ~om()~ do baar call pe milega | wahi singleton | do alag objects |
| Inter-bean ~@Bean~ calls safe? | haan | **NAHI** |
| Startup cost | thoda slow | fast |

### proxyBeanMethods = false

Boot-era option: jab aap ~@Bean~ methods cross-bean call *karte hi nahi*, proxy hata do. Startup fast — par ab inter-bean calls raw method calls hain. Naya rule: **beans ko method parameters ke roop mein inject karo** (code example dekho).

> WARNING: classic bug — lite-mode config ~this.objectMapper()~ do baar call karta hai, do ~ObjectMapper~ instances milte hain, aur app mein "random" serialization differences hote hain jo koi explain nahi kar paata.`,
        diagram: `@Configuration (proxied — receptionist on duty)

  jm() ──calls──▶ om()
         │
         ▼
   CGLIB proxy: "om() bean already exists?
                 → return the SAME singleton" ✓

@Component lite mode (no receptionist)

  jm() ──calls──▶ om() ──▶ NEW ObjectMapper ✗
                  (raw call, method runs again)`,
        memoryHook: `@Configuration = proxy in the middle (same bean every call). @Component + @Bean = raw call (new object every call!).`,
        hint: `What does the CGLIB proxy intercept inside a @Configuration class?`,
        tags: 'spring-core, advanced',
        difficulty: 'HARD',
        codeExample:
          '@Configuration(proxyBeanMethods = false)\nclass FastConfig {\n  @Bean ObjectMapper om() { return new ObjectMapper(); }\n  @Bean JsonMapper jm(ObjectMapper om) { ... } // inject instead of calling om()\n}',
      },
      {
        question: `What are BeanPostProcessor and BeanFactoryPostProcessor? Where do you meet them in daily work?`,
        answer: `- **BeanFactoryPostProcessor** — runs *before* beans exist; edits bean **definitions** (e.g. property placeholder resolution)
- **BeanPostProcessor** — runs around *each* bean's init (two hooks); this is how ~@Autowired~, ~@Transactional~ proxies, ~@ConfigurationProperties~ and ~@PostConstruct~ actually happen

==You rarely write them — but every Spring "magic" annotation rides on one.==`,
        answerHi: `- **BeanFactoryPostProcessor** — beans banne se *pehle* chalta hai; bean **definitions** edit karta hai (jaise property placeholder resolution)
- **BeanPostProcessor** — *har* bean ke init ke around do hooks; ~@Autowired~, ~@Transactional~ proxies, ~@ConfigurationProperties~, ~@PostConstruct~ — sab isi se hote hain

==Aap ye kabhi likhte nahi — par Spring ki har "magic" annotation isi pe chalti hai.==`,
        explanation: `### Think of building a school

Before one brick is laid, the **architect** can still redraw the blueprint — move a wall, shrink a hall. Once construction starts, a **finishing crew** works on every single room: paint, fixtures, inspection — before and after each room is declared ready.

~BeanFactoryPostProcessor~ = the architect. ~BeanPostProcessor~ = the finishing crew.

### The two, side by side

| | BFPP | BPP |
|---|---|---|
| Runs | before any bean exists | around each bean's init |
| Can touch | bean **definitions** (blueprints) | bean **instances** |
| Runs how often | once per container | twice per bean (before/after init) |
| Star example | ~PropertySourcesPlaceholderConfigurer~ | ~AutowiredAnnotationBeanPostProcessor~ |

### The magic you use daily

Every "magic" annotation rides on a processor:

- ~@Autowired~ → ~AutowiredAnnotationBeanPostProcessor~ injects from the container
- ~@Transactional~ / ~@Async~ / ~@Cacheable~ → a BPP wraps your bean in a **proxy** (after-init hook)
- ~@PostConstruct~ → ~CommonAnnotationBeanPostProcessor~ invokes it
- ~@ConfigurationProperties~ binding → another BPP
- Placeholders in your ~.properties~ config → ~PropertySourcesPlaceholderConfigurer~ (a BFPP) swaps them in before beans are built

### Where it matters

- ==You rarely write one — but every Spring annotation you love is powered by one.==
- The placeholder resolution in your config files? That's a BFPP doing blueprint edits before anything exists

> INTERVIEW: "How does ~@Autowired~ work internally?" — "The ~AutowiredAnnotationBeanPostProcessor~ scans fields and constructors after instantiation, then injects matching beans from the container." That exact sentence is senior-level depth.`,
        explanationHi: `### School banane ki tarah socho

Ek brick lagne se pehle **architect** blueprint dobara bana sakta hai — deewar hilao, hall chhota karo. Construction shuru hone ke baad **finishing crew** har room pe kaam karti hai: paint, fittings, inspection — har room ke "ready" declare hone se pehle aur baad.

~BeanFactoryPostProcessor~ = architect. ~BeanPostProcessor~ = finishing crew.

### Dono, side by side

| | BFPP | BPP |
|---|---|---|
| Kab chalta hai | koi bean bane se pehle | har bean ke init ke around |
| Kya touch kar sakta hai | bean **definitions** (blueprints) | bean **instances** |
| Kitni baar | container pe ek baar | har bean pe do baar (init se pehle/baad) |
| Star example | ~PropertySourcesPlaceholderConfigurer~ | ~AutowiredAnnotationBeanPostProcessor~ |

### Roz use hone wala magic

Har "magic" annotation kisi processor pe chalti hai:

- ~@Autowired~ → ~AutowiredAnnotationBeanPostProcessor~ container se inject karta hai
- ~@Transactional~ / ~@Async~ / ~@Cacheable~ → ek BPP bean ko **proxy** mein wrap karta hai (after-init hook)
- ~@PostConstruct~ → ~CommonAnnotationBeanPostProcessor~ use invoke karta hai
- ~@ConfigurationProperties~ binding → doosra BPP
- Config files ke property placeholders → ~PropertySourcesPlaceholderConfigurer~ (BFPP) beans banne se pehle unhe bhar deta hai

### Yeh kahan matter karta hai

- ==Aap ye kabhi likhte nahi — par aapki har pasandeeda Spring annotation inhi pe chalti hai.==
- ~.properties~ files ka placeholder resolution? Woh BFPP ka blueprint-edit kaam hai

> INTERVIEW: "~@Autowired~ internally kaise kaam karta hai?" — "~AutowiredAnnotationBeanPostProcessor~ instantiation ke baad fields aur constructors scan karta hai, phir container se matching beans inject karta hai." Yeh exact line senior-level depth hai.`,
        diagram: ` bean definitions (blueprints)
         ▼
 ━━ BeanFactoryPostProcessor ━━
    edits definitions BEFORE any
    bean exists (placeholders etc.)
         ▼
 for EVERY bean:
    instantiate → inject deps
         ▼
 ━━ BeanPostProcessor.beforeInit ━━
         ▼
    @PostConstruct
         ▼
 ━━ BeanPostProcessor.afterInit ━━
    ← AOP proxy wraps the bean here
         ▼
    bean ready for work`,
        memoryHook: `FactoryPostProcessor edits the blueprint. BeanPostProcessor dresses the bean (proxy, inject, bind).`,
        hint: `Which processor makes @Transactional create a proxy?`,
        tags: 'spring-core, advanced',
        difficulty: 'HARD',
      },
      {
        question: `What is AOP in Spring? Explain advice types, pointcuts and a real use case.`,
        answer: `**AOP** pulls cross-cutting concerns (logging, timing, security, retries) out of business code into **aspects**.

- **Aspect** = the class, **pointcut** = WHERE, **advice** = WHAT
- Advice types: ~@Before~, ~@After~, ~@AfterReturning~, ~@AfterThrowing~ and ~@Around~ (the wrap-everything superpower)

==Spring AOP is proxy-based (JDK/CGLIB) — self-invocation and final methods break it.==`,
        answerHi: `**AOP** cross-cutting concerns (logging, timing, security, retries) ko business code se nikaal ke **aspects** mein rakhta hai.

- **Aspect** = class, **pointcut** = KAHAN, **advice** = KYA
- Advice types: ~@Before~, ~@After~, ~@AfterReturning~, ~@AfterThrowing~ aur ~@Around~ (sab kuch wrap karne wala superpower)

==Spring AOP proxy-based hai (JDK/CGLIB) — self-invocation aur final methods isse tod dete hain.==`,
        explanation: `### Think of airport security

Every passenger passes one security check before the gates. Now imagine every shop inside running its own metal detector — duplicated guards everywhere.

Logging, security, timing, retries — these are **cross-cutting concerns**: needed everywhere, belonging to no single class. **AOP** (Aspect-Oriented Programming) puts them in one place.

### The three keywords

| Word | In plain words |
|---|---|
| **Aspect** | the class holding the cross-cutting logic (~@Aspect~) |
| **Pointcut** | WHERE to intercept — an expression like ~@annotation(Monitored)~ |
| **Advice** | WHAT to run at that spot |
| Join point | one interceptable point (a method execution) |

### The five advice types

- ~@Before~ — runs before the method
- ~@After~ — runs after, success or failure
- ~@AfterReturning~ — only on success (can see the return value)
- ~@AfterThrowing~ — only on exception
- ~@Around~ — wraps the call completely via ~pjp.proceed()~: ==time it, cache it, retry it, or skip it entirely==

### How it actually works

- Spring builds a **proxy** around your bean (that after-init step from the lifecycle question)
- Calls hit the proxy first → your advice runs → then the real method
- Real uses: ~@Timed~ metrics, an ~@Around~ aspect logging calls slower than 500 ms, a custom ~@RateLimit~ annotation
- Need more? **AspectJ** weaves aspects in at compile time — Spring AOP is the easy, proxy-based subset

> WARNING: proxy-based means two classic breaks: calling an advised method from *inside the same bean* (self-invocation), and ~final~ methods. The proxy never sees those calls.`,
        explanationHi: `### Airport security ki tarah socho

Har passenger gate se pehle ek hi security check se guzarta hai. Ab socho agar andar ki *har dukaan* ka apna metal detector hota — har jagah duplicate guards.

Logging, security, timing, retries — yeh sab **cross-cutting concerns** hain: har jagah chahiye, kisi ek class ka kaam nahi. **AOP** (Aspect-Oriented Programming) inhe ek jagah rakhta hai.

### Teen keywords

| Word | Saaf matlab |
|---|---|
| **Aspect** | class jisme cross-cutting logic hai (~@Aspect~) |
| **Pointcut** | KAHAN intercept karna hai — expression jaise ~@annotation(Monitored)~ |
| **Advice** | us jagah KYA chalana hai |
| Join point | ek interceptable point (method execution) |

### Paanch advice types

- ~@Before~ — method se pehle chalta hai
- ~@After~ — baad mein, fail ho ya pass
- ~@AfterReturning~ — sirf success pe (return value dikhti hai)
- ~@AfterThrowing~ — sirf exception pe
- ~@Around~ — ~pjp.proceed()~ se call ko poora wrap karta hai: ==time nikaalo, cache karo, retry karo, ya skip hi kar do==

### Asal mein kaise chalta hai

- Spring aapke bean ke around ek **proxy** banata hai (lifecycle wala after-init step)
- Calls pehle proxy pe aati hain → aapki advice chalti hai → phir asli method
- Real uses: ~@Timed~ metrics, ~@Around~ aspect jo 500 ms se slow calls log kare, custom ~@RateLimit~ annotation
- Aur chahiye? **AspectJ** compile time pe weave karta hai — Spring AOP easy, proxy-based subset hai

> WARNING: proxy-based matlab do classic breaks: *usi bean ke andar se* advised method call karna (self-invocation), aur ~final~ methods. Proxy un calls ko kabhi dekhta hi nahi.`,
        diagram: `          caller
            │ pay()
            ▼
 ┌───────────────────────────┐
 │  PROXY — @Around advice   │
 │   ┌───────────────────┐   │
 │   │ @Before (check)   │   │
 │   │  ┌─────────────┐  │   │
 │   │  │ target pay()│  │   │
 │   │  └─────────────┘  │   │
 │   │ @AfterReturning   │   │
 │   └───────────────────┘   │
 └───────────────────────────┘`,
        memoryHook: `Pointcut = WHERE. Advice = WHAT. @Around = the wrap-all superpower.`,
        hint: `Which advice type can both skip the method call and measure its time?`,
        tags: 'spring-core, aop',
        difficulty: 'MEDIUM',
        codeExample:
          '@Aspect @Component\npublic class TimingAspect {\n  @Around("@annotation(Monitored)")\n  public Object time(ProceedingJoinPoint pjp) throws Throwable {\n    long t0 = System.nanoTime();\n    try { return pjp.proceed(); }\n    finally { log.info("{} took {} us", pjp.getSignature(), (System.nanoTime()-t0)/1000); }\n  }\n}',
      },
      {
        question: `What is the difference between a Spring proxy created for an interface vs a class (JDK vs CGLIB)?`,
        answer: `- **JDK proxy** — implements your interface; the proxy IS-A the interface but NOT the class → injecting by concrete class fails
- **CGLIB proxy** — runtime subclass of your class; works without interfaces, but cannot proxy ~final~ classes/methods, and constructors run twice

==Boot defaults to CGLIB (proxy-target-class=true) so @Transactional works regardless of interfaces.==`,
        answerHi: `- **JDK proxy** — aapka interface implement karta hai; proxy IS-A interface, class NAHI → concrete class se inject karna fail hota hai
- **CGLIB proxy** — aapki class ka runtime subclass; interface ke bina chalta hai, par ~final~ class/method nahi pakad paata, constructor do baar chalta hai

==Boot ka default CGLIB hai (proxy-target-class=true) — isliye @Transactional interface ho ya na ho, chalta hai.==`,
        explanation: `### Think of a receptionist vs a body double

**JDK proxy** = a receptionist who answers the same phone *lines* as the employee (implements the same interface). Great — but the receptionist is NOT the employee. Ask for "the employee himself" (inject by concrete class) and it fails.

**CGLIB proxy** = a body double: generated at runtime as a **subclass** of your class. Looks like him, hired "as him" — the double IS-A ~StripePay~.

But a body double cannot impersonate someone **sealed in amber**: ~final~ classes and ~final~ methods cannot be extended or overridden.

### Side by side

| | JDK dynamic proxy | CGLIB proxy |
|---|---|---|
| Mechanism | implements the interface | extends your class |
| Requires | an interface | a non-final class |
| Inject by concrete class? | fails — proxy is not a ~StripePay~ | works |
| ~final~ methods | — | silently not proxied |
| Constructor runs | once | twice (target + proxy subclass) |

### Why Boot defaults to CGLIB

- ~spring.aop.proxy-target-class=true~ is the Boot default
- ==Result: @Transactional works on your services with or without interfaces.==
- Plain Framework apps historically preferred JDK proxies when an interface existed

### The gotchas that bite in production

- ~@Transactional~ on a **final** method → silently ignored, no proxy, no error
- Self-invocation: internal calls skip the proxy entirely (same as AOP)
- CGLIB needs public methods for reliable interception

> WARNING: "my transaction isn't rolling back" bugs are very often exactly this — a ~final~ method, or a self-invocation. Check the proxy first.`,
        explanationHi: `### Receptionist vs body double ki tarah socho

**JDK proxy** = receptionist jo employee wahi *phone lines* attend karti hai (same interface implement karti hai). Badhiya — par receptionist employee NAHI hai. "Employee khud chahiye" bolo (concrete class se inject karo) — fail.

**CGLIB proxy** = body double: runtime pe aapki class ka **subclass** bana ke. Waisa hi dikhta hai, "usi ke roop mein" hire hota hai — double IS-A ~StripePay~.

Par body double uski nakal nahi kar sakta jo **amber mein seal** ho: ~final~ classes aur ~final~ methods extend/override nahi ho sakte.

### Side by side

| | JDK dynamic proxy | CGLIB proxy |
|---|---|---|
| Mechanism | interface implement karta hai | aapki class extend karta hai |
| Kya chahiye | ek interface | non-final class |
| Concrete class se inject? | fail — proxy ~StripePay~ nahi hai | chalta hai |
| ~final~ methods | — | chupchaap proxy nahi hote |
| Constructor chalta hai | ek baar | do baar (target + proxy subclass) |

### Boot CGLIB default kyun hai

- ~spring.aop.proxy-target-class=true~ Boot ka default hai
- ==Result: @Transactional aapki services pe interface ho ya na ho, chalta hai.==
- Plain Framework apps mein historically JDK proxy pasand kiya jaata tha jab interface hota tha

### Production mein kaatne wale gotchas

- **final** method pe ~@Transactional~ → chupchaap ignore, no proxy, no error
- Self-invocation: andar ki calls proxy ko bypass kar jaati hain (AOP jaisa hi)
- CGLIB ko reliable interception ke liye public methods chahiye

> WARNING: "mera transaction rollback nahi ho raha" wale bugs aksar yahi hote hain — ~final~ method, ya self-invocation. Pehle proxy check karo.`,
        diagram: `JDK PROXY (interface mode)   CGLIB PROXY (class mode)

 interface PaymentSvc         class StripePay
        ▲                          ▲
        │ implements                │ extends
   [ JDK proxy ]                [ CGLIB proxy ]

 ✓ IS-A PaymentSvc            ✓ IS-A StripePay
 ✗ NOT a StripePay            ✗ final class? refused
 inject by class → FAIL       ✗ final method? skipped`,
        memoryHook: `JDK proxy = implements the interface. CGLIB = extends the class. Final methods = unproxyable.`,
        hint: `Why does @Transactional fail on a final method?`,
        tags: 'spring-core, aop, advanced',
        difficulty: 'HARD',
      },
    ],
  },
]
