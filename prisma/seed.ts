import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

const topics = [
  {
    slug: 'spring-core',
    name: 'Spring Core Basics',
    description: 'IoC, Dependency Injection, Beans — Spring ka foundation',
    icon: 'sprout',
    color: 'green',
    roadmapStep: 1,
    order: 1,
  },
  {
    slug: 'spring-boot-fundamentals',
    name: 'Spring Boot Fundamentals',
    description: 'Auto-configuration, annotations, starters, embedded server',
    icon: 'rocket',
    color: 'orange',
    roadmapStep: 2,
    order: 2,
  },
  {
    slug: 'rest-api',
    name: 'REST API Development',
    description: 'Controllers, mappings, request/response handling',
    icon: 'globe',
    color: 'emerald',
    roadmapStep: 3,
    order: 3,
  },
  {
    slug: 'spring-data-jpa',
    name: 'Spring Data JPA & Hibernate',
    description: 'Entities, repositories, relationships, queries',
    icon: 'database',
    color: 'amber',
    roadmapStep: 4,
    order: 4,
  },
  {
    slug: 'exception-validation',
    name: 'Exception Handling & Validation',
    description: 'Global handlers, @Valid, custom exceptions, error responses',
    icon: 'shield-alert',
    color: 'rose',
    roadmapStep: 5,
    order: 5,
  },
  {
    slug: 'spring-security',
    name: 'Spring Security & JWT',
    description: 'Authentication, authorization, JWT, filters',
    icon: 'lock',
    color: 'red',
    roadmapStep: 6,
    order: 6,
  },
  {
    slug: 'microservices',
    name: 'Microservices & Spring Cloud',
    description: 'Gateway, service discovery, config server, resilience',
    icon: 'network',
    color: 'violet',
    roadmapStep: 7,
    order: 7,
  },
  {
    slug: 'testing-performance',
    name: 'Testing, Actuator & Performance',
    description: 'JUnit, Mockito, actuator, caching, profiling',
    icon: 'gauge',
    color: 'cyan',
    roadmapStep: 8,
    order: 8,
  },
]

type SeedQuestion = {
  topic: string
  question: string
  answer: string
  hinglish: string
  codeExample?: string
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
}

const questions: SeedQuestion[] = [
  // ==================== SPRING CORE ====================
  {
    topic: 'spring-core',
    question: 'What is Spring Framework and why is it popular?',
    answer:
      'Spring is an open-source Java framework for building enterprise applications. It is popular because of: (1) Dependency Injection — loose coupling and easy testing, (2) Aspect-Oriented Programming — separates cross-cutting concerns like logging, (3) Declarative transaction management, (4) Huge ecosystem — Spring Boot, Spring Data, Spring Security, Spring Cloud. It reduces boilerplate code so developers focus on business logic.',
    hinglish:
      'Simple bhasha mein: Spring ek framework hai jo aapke Java code ko manage karta hai. Iska main magic hai Dependency Injection — matlab objects aapko khud nahi banane padte, Spring bana ke deta hai. Jaise mummy aapke liye tiffin ready karke deti hai, aapko kitchen mein jaane ki zaroorat nahi. Isse code loose-coupled hota hai aur testing bahut easy ho jaati hai.',
    difficulty: 'EASY',
  },
  {
    topic: 'spring-core',
    question: 'What is Inversion of Control (IoC)?',
    answer:
      'IoC is a design principle where the control of object creation and lifecycle is transferred from the programmer to the framework. Instead of a class creating its own dependencies using `new`, the Spring container creates, wires, and manages them. This is achieved via Dependency Injection. Benefits: loose coupling, easier unit testing (inject mocks), cleaner code, singleton management.',
    hinglish:
      'IoC ka matlab: control ulti ho gaya. Normal Java mein aap khud object banate ho (`new ClassName()`). IoC mein ye control Spring ke haath mein chala jaata hai — Spring aapko ready-made object deta hai. Jaise pehle aap khud khana pakate the, ab cook aapke liye pakata hai. Isko hi Inversion of Control bolte hain.',
    codeExample: `// WITHOUT IoC - tight coupling
class OrderService {
  private PaymentService payment = new PaymentService(); // khud bana rahe
}

// WITH IoC - Spring injects it
@Service
class OrderService {
  private final PaymentService payment;
  
  OrderService(PaymentService payment) { // Spring yahan de dega
    this.payment = payment;
  }
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'spring-core',
    question: 'What is Dependency Injection (DI)? Explain its types.',
    answer:
      'DI is the process of providing a class its dependencies from outside rather than creating them internally. Three types: (1) Constructor Injection — via constructor, recommended by Spring team, ensures immutability and required dependencies, (2) Setter Injection — via setter methods, good for optional dependencies, (3) Field Injection — via @Autowired on fields, convenient but bad for testing and hides dependencies. Constructor injection is best practice because the object can never exist in a half-initialized state.',
    hinglish:
      'DI matlab dependencies ko bahar se dena. Teen tarike hain: Constructor injection (sabse best — Shaadi ke saath hi sab kuch mil jaata hai, object bante hi ready), Setter injection (baad mein dena — optional cheezon ke liye theek hai), aur Field injection (@Autowired seedha field pe — shortcut hai lekin testing mein problem karta hai). Interview mein hamesha bolo: "I prefer Constructor Injection".',
    codeExample: `// 1. Constructor Injection (BEST)
@Service
public class UserService {
  private final UserRepository repo;
  
  public UserService(UserRepository repo) {
    this.repo = repo;
  }
}

// 2. Setter Injection
@Service
public class UserService {
  private UserRepository repo;
  
  @Autowired
  public void setRepo(UserRepository repo) {
    this.repo = repo;
  }
}

// 3. Field Injection (avoid)
@Service
public class UserService {
  @Autowired
  private UserRepository repo;
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'spring-core',
    question: 'What is a Spring Bean? What is the default scope?',
    answer:
      'A bean is a Java object that is instantiated, assembled, and managed by the Spring IoC container. Beans are created from bean definitions (@Component, @Bean, etc). Default scope is SINGLETON — one instance per Spring container, shared everywhere. Other scopes: PROTOTYPE — new instance every time it is requested, REQUEST — one per HTTP request, SESSION — one per HTTP session, APPLICATION — one per ServletContext. Note: prototype beans used inside singleton beans stay with the singleton (the injection happens once).',
    hinglish:
      'Bean wo Java object hai jiska poora control Spring ke paas hai — bananna, milaana, destroy karna, sab Spring karta hai. Default scope SINGLETON hai — matlab ek hi object sab jagah use hota hai (jaise ek hi CM poore state ke liye). PROTOTYPE scope mein har baar maango, naya object milega (jaise har order pe fresh samosa). Interview mein singleton vs prototype ka difference zaroor yaad rakho.',
    codeExample: `@Component
@Scope("prototype")
public class TaskExecutor {
  // Har request pe naya object milega
}

@Component // default singleton
public class CacheManager {
  // Poore application mein ek hi instance
}

// @Bean method se bhi bean ban sakta hai
@Configuration
public class AppConfig {
  @Bean
  public RestTemplate restTemplate() {
    return new RestTemplate();
  }
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'spring-core',
    question: 'Difference between @Component, @Service, @Repository, @Controller?',
    answer:
      "All four are stereotype annotations that mark a class as a Spring-managed bean. @Component is the generic one. The others specialize it: @Service marks the business-logic layer, @Repository marks the data-access layer AND enables automatic exception translation (converts DB exceptions into Spring DataAccessException), @Controller/@RestController mark the presentation layer handling HTTP requests. Technically all work the same, but they communicate the layer's role, enable AOP pointcuts per layer, and make the architecture readable.",
    hinglish:
      'Ye chaaron annotation bean hi banate hain, farak sirf role batane ka hai. @Component = general purpose (koi bhi class). @Service = business logic layer. @Repository = database wala layer (ye extra kaam karta hai — database exceptions ko Spring ke standard exceptions mein convert karta hai). @Controller = HTTP requests handle karne wala layer. Socho: ek building mein sab log "insaan" hain, lekin koi doctor, koi engineer, koi guard — role alag hai.',
    codeExample: `@Service // Business logic
public class OrderService {
  public Order processOrder(Order o) { ... }
}

@Repository // Data access + exception translation
public interface OrderRepository extends JpaRepository<Order, Long> {}

@RestController // HTTP layer
@RequestMapping("/api/orders")
public class OrderController {
  @GetMapping("/{id}")
  public Order get(@PathVariable Long id) { ... }
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'spring-core',
    question: 'What is @Autowired and how does it work internally?',
    answer:
      '@Autowired tells Spring to inject a matching bean automatically. Process: (1) Spring scans and registers all beans, (2) During injection it looks for a bean whose type matches the field/parameter, (3) If multiple beans match, it tries to narrow by field name, then checks @Primary and @Qualifier. If still ambiguous, it throws NoUniqueBeanDefinitionException. @Autowired works on constructors, setters, and fields. If no bean exists, startup fails unless `required = false`. Tip: from Spring 4.3, a class with a single constructor does not need @Autowired at all.',
    hinglish:
      '@Autowired matlab "Spring bhai, ye khali jagah khud bhar do". Spring dekhta hai ki kaunsa bean type match karta hai aur chupchap daal deta hai. Agar same type ke 2 beans mile to confusion ho jaata hai — tab @Qualifier("naam") ya @Primary use karte hain. Ek single constructor hone pe @Autowired likhna optional hai, Spring khud samajh jaata hai.',
    codeExample: `@Service
public class NotificationService {
  // 2 implementations hain: EmailSender, SmsSender

  @Autowired
  @Qualifier("emailSender") // specific bean chuno
  private MessageSender sender;
}

@Component
@Primary // conflict ho to yeh jeetega
public class EmailSender implements MessageSender {}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-core',
    question: 'What is AOP (Aspect Oriented Programming) in Spring?',
    answer:
      'AOP modularizes cross-cutting concerns — logic that spans many parts of the app (logging, security, transactions, caching). Instead of repeating logging code in every method, you write it once in an Aspect and attach it via pointcuts. Key terms: Aspect (the module), Advice (the action — @Before, @After, @Around), Pointcut (which methods to target), JoinPoint (a point during execution). Spring AOP uses dynamic proxies (JDK proxy for interfaces, CGLIB for classes). @Transactional is itself implemented using AOP.',
    hinglish:
      'AOP ka idea: jo kaam har jagah repeat hota hai (logging, timing, security check), usko har method mein copy-paste mat karo — ek jagah likho aur Spring use automatically har jagah laga dega. Jaise building mein har floor pe CCTV alag banane ki jagah ek central system lagao. Advice = kya karna hai (Before/After/Around), Pointcut = kahan karna hai. Spring isko proxy objects se implement karta hai.',
    codeExample: `@Aspect
@Component
public class LoggingAspect {

  @Around("execution(* com.app.service.*.*(..))")
  public Object logTime(ProceedingJoinPoint pjp) throws Throwable {
    long start = System.currentTimeMillis();
    Object result = pjp.proceed(); // actual method chalao
    long time = System.currentTimeMillis() - start;
    System.out.println(pjp.getSignature() + " took " + time + "ms");
    return result;
  }
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-core',
    question: 'What is the difference between BeanFactory and ApplicationContext?',
    answer:
      'BeanFactory is the basic IoC container — provides bean creation and DI lazily (beans created only when requested). ApplicationContext extends BeanFactory and adds: eager singleton instantiation at startup, internationalization (MessageSource), event publishing (ApplicationEvent), @Autowired/@Qualifier processing, AOP integration, and environment/profile handling. In modern Spring Boot you always use ApplicationContext ( SpringApplication.run returns it). Lazy vs eager: BeanFactory = lazy, ApplicationContext = eager for singletons.',
    hinglish:
      'BeanFactory basic version hai — sirf beans banata hai, wo bhi jab maango (lazy). ApplicationContext iska advanced version hai — startup pe hi beans ready karta hai (eager), events, i18n messages, AOP sab support karta hai. Analogy: BeanFactory = chhata dukaan (maangoge to milega), ApplicationContext = supermarket (sab ready rakha hai). Spring Boot mein hamesha ApplicationContext hi use hota hai.',
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-core',
    question: 'What are Bean Lifecycle callbacks? Explain @PostConstruct and @PreDestroy.',
    answer:
      'A Spring bean goes through: instantiation → populate properties → Aware interfaces (BeanNameAware, ApplicationContextAware) → BeanPostProcessor.before → @PostConstruct / afterPropertiesSet() / init-method → BeanPostProcessor.after (proxies created here) → ready → @PreDestroy / destroy() on shutdown. @PostConstruct runs after dependencies are injected, perfect for validation or cache warm-up. @PreDestroy runs before the container destroys the bean, used to release resources, close connections. Order guarantee: @PostConstruct always after injection, @PreDestroy always before destruction.',
    hinglish:
      'Bean ki bhi ek zindagi hoti hai: paida hua (instantiate) → properties mili (dependencies inject hui) → @PostConstruct (setup ka kaam) → kaam karta raha → @PreDestroy (jaate jaate cleanup) → destroy. @PostConstruct = dependency milne ke BAAD ka startup code. @PreDestroy = band hone se PEHLE ka cleanup code. Jaise mummy: subah utho fresh ho jao (PostConstruct), raat ko sone se pehle room saaf karo (PreDestroy).',
    codeExample: `@Component
public class DataLoader {

  @PostConstruct
  public void init() {
    // Dependencies ready! Cache warm-up, validation etc.
    System.out.println("Bean ready, loading master data...");
  }

  @PreDestroy
  public void cleanup() {
    // Release resources before shutdown
    System.out.println("Shutting down, closing connections...");
  }
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-core',
    question: 'What is circular dependency and how does Spring handle it?',
    answer:
      'Circular dependency: A needs B, B needs A. Spring resolves this for singleton beans with constructor or setter injection using three-level caches: singletonObjects (fully created), earlySingletonObjects (partially created, exposed early), singletonFactories (can produce early references). Spring creates A, exposes its reference early, injects it into B, then completes A. With constructor injection on both sides, Spring FAILS (cannot create either without the other) — fixes: use @Lazy on one dependency, setter injection, or redesign. Spring Boot 2.6+ disables circular references by default (spring.main.allow-circular-references=false).',
    hinglish:
      'Circular dependency = do beans ek doosre ko hi maang rahe hain (A ko B chahiye, B ko A chahiye — anda pehle ya murga?). Spring ka jugaad: teen-level cache se pehle A ka adhoora (early) reference bana leta hai, wo B ko de deta hai, phir dono complete ho jaate hain. Lekin agar dono constructor injection use kar rahe hain to Spring fail ho jaata hai — tab @Lazy lagao ya design hi sudharo. Spring Boot 2.6 ke baad ye default mein allowed bhi nahi hai.',
    codeExample: `// Ye fail hoga (both constructor injection):
@Service
class A { 
  A(B b) {} // B chahiye
}
@Service
class B { 
  B(A a) {} // A chahiye
}

// Fix: @Lazy lagao
@Service
class A {
  A(@Lazy B b) { // ab B ki zaroorat sirf use karte waqt padegi
  }
}`,
    difficulty: 'HARD',
  },

  // ==================== SPRING BOOT FUNDAMENTALS ====================
  {
    topic: 'spring-boot-fundamentals',
    question: 'What is Spring Boot? How is it different from Spring?',
    answer:
      'Spring Boot is an opinionated layer on top of Spring Framework that simplifies setup. Differences: (1) Auto-configuration — configures beans based on classpath, (2) Starters — one dependency pulls everything (spring-boot-starter-web brings MVC + Jackson + embedded Tomcat), (3) Embedded server — Tomcat/Jetty/Umdertow inside the JAR, no WAR deployment to external server, (4) Production features — Actuator metrics, health checks, (5) No XML, minimal config. In short: Spring = engine parts, Spring Boot = ready-to-drive car with sensible defaults.',
    hinglish:
      'Spring framework = engine ke alag alag parts (khud jodna padega). Spring Boot = ready-made gaadi, key daalte hi chal padegi. Auto-configuration se aapko manual setup nahi karna padta, starters se dependencies ka confusion khatam, aur embedded server matlab Tomcat aapke JAR ke andar hi hai — alag server install nahi karna padta. "Convention over configuration" — ye Spring Boot ka motto hai.',
    difficulty: 'EASY',
  },
  {
    topic: 'spring-boot-fundamentals',
    question: 'What is @SpringBootApplication annotation? Break it down.',
    answer:
      '@SpringBootApplication is a combo of three annotations: (1) @SpringBootConfiguration — marks the class as a configuration class (specialized @Configuration), (2) @EnableAutoConfiguration — turns on Spring Boot auto-configuration magic, (3) @ComponentScan — scans the package of this class and sub-packages for components. That is why the main class should be in the root package — component scan flows downward from it. Only one @SpringBootConfiguration per application.',
    hinglish:
      '@SpringBootApplication = teen annotations ka combo pack: @SpringBootConfiguration (ye class config hai), @EnableAutoConfiguration (auto-setup on karo), @ComponentScan (is package aur uske neeche sab components dhoondo). Isliye main class hamesha root package mein rakhte hain — scan neeche ki taraf hota hai. Jaise shaadi ka card ek hai lekin usme teen kaam ek saath: venue, time, menu.',
    codeExample: `// Ye dono same cheez hain:

@SpringBootApplication
public class MyApp {
  public static void main(String[] args) {
    SpringApplication.run(MyApp.class, args);
  }
}

// = 

@SpringBootConfiguration
@EnableAutoConfiguration
@ComponentScan
public class MyApp { ... }`,
    difficulty: 'EASY',
  },
  {
    topic: 'spring-boot-fundamentals',
    question: 'How does Spring Boot Auto-Configuration work internally?',
    answer:
      'Step-by-step: (1) @EnableAutoConfiguration imports a list of auto-configuration classes via AutoConfigurationImportSelector, (2) Modern Spring Boot reads them from META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports file, (3) Each class has @Conditional annotations — @ConditionalOnClass (is this class on classpath?), @ConditionalOnMissingBean (user has not defined their own?), @ConditionalOnProperty (property enabled?), (4) Only conditions passing get applied. So if H2 is on classpath and you did not configure a DataSource, auto-config creates one. You can exclude any auto-config via exclude attribute or @EnableAutoConfiguration(exclude=...). Debug mode: --debug flag shows the auto-configuration report (what matched, what did not).',
    hinglish:
      'Auto-configuration ka jugaad: Spring Boot classpath dekhta hai (kaunsi libraries aapne add ki hain) aur uske hisaab se setup kar deta hai. H2 database classpath pe hai + aapne khud kuch nahi banaya = Spring Boot khud DataSource bana dega. Har auto-config class pe conditions lagi hoti hain — @ConditionalOnClass ("ye library hai to hi chalao"), @ConditionalOnMissingBean ("user ka khud ka bean nahi hai to hi chalao"). Aapka manual config hamesha auto-config ko override karta hai — ye rule yaad rakho.',
    codeExample: `// Auto-config class ka example (simplified):
@AutoConfiguration
@ConditionalOnClass(DataSource.class) // DataSource classpath pe hai?
@EnableConfigurationProperties(DataSourceProperties.class)
public class DataSourceAutoConfiguration {

  @Bean
  @ConditionalOnMissingBean // user ka apna nahi hai?
  public DataSource dataSource(DataSourceProperties props) {
    return props.initializeDataSourceBuilder().build();
  }
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-boot-fundamentals',
    question: 'What are Spring Boot Starters? Name a few important ones.',
    answer:
      'Starters are curated dependency descriptors that bundle everything needed for a feature, solving the "dependency hell" of version conflicts. spring-boot-starter-parent manages all versions. Important starters: starter-web (REST + embedded Tomcat), starter-data-jpa (Hibernate + JPA), starter-security (Spring Security), starter-test (JUnit + Mockito + AssertJ), starter-validation (Bean Validation), starter-actuator (production endpoints), starter-aop, starter-webflux (reactive), starter-cache. All starters of the same Boot version are guaranteed compatible.',
    hinglish:
      'Starters = thali system. Ek "starter-web" maango, usme MVC + JSON + Tomcat sab included aata hai — sabzi, dal, chawal alag alag order nahi karna padta. Aur version-mismatch ka tension bhi khatam kyunki spring-boot-starter-parent sab versions ko manage karta hai. Interview mein kam se kam 5-6 starters ke naam ready rakho.',
    codeExample: `<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-web</artifactId>
  <!-- is ek se mila: spring-mvc, jackson, tomcat, validation -->
</dependency>

<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-data-jpa</artifactId>
  <!-- is ek se mila: hibernate, spring-data-jpa, jdbc -->
</dependency>`,
    difficulty: 'EASY',
  },
  {
    topic: 'spring-boot-fundamentals',
    question: 'What is application.properties vs application.yml? Which is better?',
    answer:
      'Both configure the application, loaded from src/main/resources. .properties is flat key=value: server.port=8081. .yml is hierarchical, avoids repetition with anchors, and reads cleaner for grouped config: server: port: 8081. YAML pitfalls: indentation matters (2 spaces), a space is required after colon, tabs are forbidden. You can use both simultaneously (properties takes precedence). Profile-specific files: application-dev.yml, application-prod.yml with spring.profiles.active=dev. YML is generally preferred for readability in real projects.',
    hinglish:
      'Dono ka kaam same hai — configuration. Properties flat hai (key=value), YAML stair-case style hai jisme repeated prefixes hat jaate hain. YAML sundar lagta hai but uska mood bahut sensitive hai: 2 space indentation galat hui to app start nahi hoga, tab bilkul nahi chalega, colon ke baad space zaroori hai. Chhote project mein koi bhi chalega, bade project mein YAML readable hota hai.',
    codeExample: `# application.properties (flat)
server.port=8081
spring.datasource.url=jdbc:mysql://localhost:3306/app
spring.datasource.username=root

# application.yml (hierarchical)
server:
  port: 8081
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/app
    username: root`,
    difficulty: 'EASY',
  },
  {
    topic: 'spring-boot-fundamentals',
    question: 'What are Profiles in Spring Boot? How do you use them?',
    answer:
      'Profiles let you maintain different configurations for different environments (dev, test, prod). Activation: spring.profiles.active=dev in properties, or -Dspring.profiles.active=prod as JVM arg, or SPRING_PROFILES_ACTIVE env variable. Beans can be profile-specific via @Profile("dev"). Config files per profile: application-dev.yml, application-prod.yml. Default fallback: application.yml always loads first, profile file overrides. You can also group profiles (spring.profiles.group). Multiple active profiles possible. This avoids the "works on my machine" problem.',
    hinglish:
      'Profile = ek app, kai avataar. Dev machine pe local DB, production pe cloud DB — config alag chahiye. Profile banao: application-dev.yml (local settings), application-prod.yml (production settings). Activate karo: spring.profiles.active=dev. Beans ko bhi profile se band/on kar sakte ho @Profile annotation se. Jaise phone ke multiple modes: Normal, Silent, Meeting — same phone, different behaviour.',
    codeExample: `# application-dev.yml
spring:
  datasource:
    url: jdbc:h2:mem:devdb

# application-prod.yml  
spring:
  datasource:
    url: jdbc:mysql://prod-server:3306/appdb

// Profile-specific beans
@Configuration
@Profile("dev")
class DevConfig {
  @Bean
  PaymentService mockPayment() { return new MockPaymentService(); }
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'spring-boot-fundamentals',
    question: 'Difference between @Configuration and @Component?',
    answer:
      '@Configuration is a specialized @Component for classes that define beans via @Bean methods. The key difference is CGLIB proxying: @Configuration classes are proxied so that @Bean method calls inside the same class return the SAME singleton bean (intercepted). With @Component ("lite mode"), calling another @Bean method creates a NEW instance — no interception. Also @Configuration declares @Bean methods by design; @Component classes usually declare beans via field injection, not method calls. Rule: use @Configuration for centralized bean definitions, @Component for auto-detected application classes.',
    hinglish:
      'Dikhta dono me same, but @Configuration ke paas ek secret power hai: CGLIB proxy. @Configuration class ke andar ek @Bean method dusre ko call kare to Spring intercept karke wahi purana singleton return karta hai. @Component mein aisa nahi hota — har call pe naya object ban jaata hai (lite mode). Isliye bean definitions ke liye hamesha @Configuration use karo. Interview mein ye CGLIB proxy wala point bolo, impression pakka.',
    codeExample: `@Configuration
public class AppConfig {
  @Bean public ServiceA serviceA() { return new ServiceA(serviceB()); }

  @Bean public ServiceB serviceB() { return new ServiceB(); }
  // serviceB() yahan 10 baar call ho to bhi SAME instance milega
  // kyunki @Configuration method calls intercept karta hai
}

@Component // lite mode
public class LiteConfig {
  @Bean public ServiceA serviceA() { return new ServiceA(serviceB()); }
  @Bean public ServiceB serviceB() { return new ServiceB(); }
  // yahan serviceB() har baar NAYA instance banayega!
}`,
    difficulty: 'HARD',
  },
  {
    topic: 'spring-boot-fundamentals',
    question: 'How do you run code at application startup in Spring Boot?',
    answer:
      'Multiple ways: (1) @PostConstruct on a bean method — runs when that bean initializes, (2) CommandLineRunner — its run() executes after context is ready, receives raw String[] args, (3) ApplicationRunner — same but typed ApplicationArguments, (4) ApplicationListener<ApplicationReadyEvent> — event-driven, fires after runners, (5) SmartLifecycle for phase-based startup/shutdown. Order: @PostConstruct (per bean) → ApplicationReadyEvent → CommandLineRunner/ApplicationRunner (sorted by @Order). For DB seeding or cache warmup, CommandLineRunner is the standard choice.',
    hinglish:
      'App start hote hi kuch code chalana hai (jaise DB mein default data daalna) — 3 main tarike: @PostConstruct (bean bante hi), CommandLineRunner (poora context ready hone ke baad — ye most common hai), aur ApplicationReadyEvent listener. Yaad rakho: @PostConstruct pehle chalta hai (bean level pe), CommandLineRunner baad mein (poore app ready hone pe). DB seeding ke liye CommandLineRunner best hai.',
    codeExample: `@Component
public class DataSeeder implements CommandLineRunner {

  private final UserRepository repo;

  DataSeeder(UserRepository repo) { this.repo = repo; }

  @Override
  public void run(String... args) {
    if (repo.count() == 0) {
      repo.save(new User("admin", "admin@app.com"));
      System.out.println("Seeded default data!");
    }
  }
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-boot-fundamentals',
    question: 'What is the embedded server in Spring Boot? Can you change it?',
    answer:
      'Embedded server means the HTTP server (Tomcat by default) runs inside your application JAR — java -jar app.jar is enough, no external Tomcat installation. spring-boot-starter-web brings Tomcat. To switch: exclude the default and add another starter — starter-jetty or starter-undertow (Jetty/Undertow scale better with async; Undertow has low memory footprint). Server tuning via properties: server.port, server.tomcat.threads.max, server.compression.enabled. You can also deploy as a WAR to external Tomcat by extending SpringBootServletInitializer, but the standard today is embedded + JAR.',
    hinglish:
      'Pehle ke zamane mein: WAR file banate, alag Tomcat server mein deploy karte. Spring Boot ne game badal diya — Tomcat aapke JAR ke andar hi aa gaya. Ek command: java -jar app.jar — server ready! Tomcat nahi chahiye to Jetty ya Undertow bhi laga sakte ho (dependency swap karke). Interview mein bolo: "embedded server means self-contained executable JAR".',
    codeExample: `<!-- Tomcat hatao -->
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-web</artifactId>
  <exclusions>
    <exclusion>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-tomcat</artifactId>
    </exclusion>
  </exclusions>
</dependency>
<!-- Jetty lagao -->
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-jetty</artifactId>
</dependency>`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-boot-fundamentals',
    question: 'How does Spring Boot resolve external configuration? Priority order?',
    answer:
      'Spring Boot loads config from many sources with a strict precedence (highest wins): (1) Command-line args (--server.port=9090), (2) SPRING_APPLICATION_JSON env, (3) OS environment variables, (4) application-{profile}.yml OUTSIDE the jar, (5) application-{profile}.yml INSIDE the jar, (6) application.yml outside, (7) application.yml inside, (8) @PropertySource, (9) default properties. Command line beats file, external file beats internal, profile-specific beats generic. @Value and @ConfigurationProperties both bind values. This layering lets the same artifact run in any environment without rebuilds.',
    hinglish:
      'Spring Boot config bahut se sources se aata hai aur ek fixed priority list hai — upar wala jeet-ta hai. Sabse powerful: command-line arguments, phir environment variables, phir external files, sabse kamzor: JAR ke andar ki default file. Jaise court mein arguments ki hierarchy hoti hai. Yaad rakhna: "command line > env variables > external config > JAR ke andar ki config". Same JAR ko bina rebuild kiye har env mein chala sakte ho — ye hi is system ka fayda hai.',
    codeExample: `# Priority (High to Low):
# 1. Command line:  java -jar app.jar --server.port=9090
# 2. Env variable:  SERVER_PORT=9090
# 3. External file: ./config/application.yml (jar ke bahar)
# 4. Internal file: src/main/resources/application.yml
# → Higher priority wali value jeetegi

// Binding ke 2 tarike:
@Value("\${app.name}")           // ek-ek value
@ConfigurationProperties(prefix="app")  // poora group (better)`,
    difficulty: 'MEDIUM',
  },

  // ==================== REST API ====================
  {
    topic: 'rest-api',
    question: 'Difference between @Controller and @RestController?',
    answer:
      '@Controller marks a class as an MVC controller whose methods return views (HTML) by default; combining with @ResponseBody on each method returns data instead. @RestController = @Controller + @ResponseBody — every method returns data (JSON/XML) directly, no view resolution. Use @Controller for server-side rendered pages (Thymeleaf), @RestController for REST APIs. Response serialization is done by HttpMessageConverters (Jackson for JSON).',
    hinglish:
      '@Controller purana style hai — HTML pages return karta hai (websites ke liye). @RestController naya style — seedha data (JSON) return karta hai (APIs ke liye). @RestController asal mein shortcut hai: @Controller + @ResponseBody. REST API banate waqt 99% @RestController hi use hota hai. Yaad rakho: Controller = page, RestController = data.',
    codeExample: `@RestController // = @Controller + @ResponseBody
@RequestMapping("/api/users")
public class UserController {

  @GetMapping("/{id}")
  public User getUser(@PathVariable Long id) {
    return userService.findById(id); // JSON mein convert hoke jayega
  }
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'rest-api',
    question: 'Explain @RequestBody, @PathVariable, @RequestParam, @RequestHeader with examples.',
    answer:
      '@PathVariable extracts values from the URI path: GET /users/42 → @PathVariable Long id. @RequestParam extracts query parameters: GET /search?q=laptop&page=2 → @RequestParam String q, @RequestParam(defaultValue="1") int page. @RequestBody binds the HTTP request body (JSON) to a POJO — used with POST/PUT. @RequestHeader reads HTTP headers: @RequestHeader("Authorization") String token. Bonus: @ModelAttribute binds form data, @RequestPart for multipart files. Path variables identify a resource (/users/42), query params filter/sort (/users?role=admin).',
    hinglish:
      'Ye chaaron annotation HTTP request se data nikaalne ke tarike hain: @PathVariable = URL ke path se data (/users/42 mein 42), @RequestParam = question-mark ke baad se data (?role=admin), @RequestBody = body mein bheja JSON → Java object, @RequestHeader = header se data (token, API key). Trick yaad rakho: ID dhoondhni hai → PathVariable, filter karna hai → RequestParam, data bhejna hai → RequestBody.',
    codeExample: `@RestController
@RequestMapping("/api")
public class ProductController {

  // GET /api/products/42
  @GetMapping("/products/{id}")
  public Product getById(@PathVariable Long id) { ... }

  // GET /api/products/search?name=laptop&sort=price
  @GetMapping("/products/search")
  public List<Product> search(
      @RequestParam String name,
      @RequestParam(defaultValue = "price") String sort) { ... }

  // POST /api/products  (body: {"name":"Laptop","price":50000})
  @PostMapping("/products")
  public Product create(@RequestBody Product product) { ... }

  // Header se data
  @GetMapping("/me")
  public User me(@RequestHeader("X-User-Id") Long userId) { ... }
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'rest-api',
    question: 'What is ResponseEntity and when do you use it?',
    answer:
      'ResponseEntity<T> gives full control over the HTTP response: status code, headers, and body together. Use it when you need non-default statuses — 201 for creation with Location header, 404 for not found, 204 for delete. For simple cases returning the object directly (200 OK implied) is fine. Builder pattern: ResponseEntity.status(HttpStatus.CREATED).header(...).body(obj). It represents the entire HTTP response — a domain object wrapped with HTTP semantics.',
    hinglish:
      'Plain object return karne pe Spring 200 OK maan leta hai. Lekin kabhi 201 bhejna hai, kabhi 404, kabhi custom header — tab ResponseEntity use hota hai. Ye ek dabba hai jisme teen cheezein rakhte ho: status code, headers, body. Interview mein bolo: "ResponseEntity gives fine-grained control over the HTTP response".',
    codeExample: `@PostMapping("/users")
public ResponseEntity<User> createUser(@RequestBody User user) {
  User saved = userService.save(user);
  return ResponseEntity
      .status(HttpStatus.CREATED)               // 201
      .header("Location", "/api/users/" + saved.getId())
      .body(saved);
}

@GetMapping("/users/{id}")
public ResponseEntity<User> getUser(@PathVariable Long id) {
  return userService.findById(id)
      .map(ResponseEntity::ok)                 // 200
      .orElse(ResponseEntity.notFound().build()); // 404
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'rest-api',
    question: 'What are HTTP status codes? Which ones matter for REST APIs?',
    answer:
      '2xx Success: 200 OK (GET/PUT success), 201 Created (POST created a resource — send Location header), 204 No Content (DELETE success, empty body), 202 Accepted (async processing started). 3xx Redirection: 301/302 moved. 4xx Client errors: 400 Bad Request (malformed input), 401 Unauthorized (not logged in / invalid token), 403 Forbidden (logged in but no permission), 404 Not Found, 405 Method Not Allowed, 409 Conflict (duplicate resource), 422 Unprocessable (validation failure), 429 Too Many Requests (rate limiting). 5xx Server errors: 500 Internal (bug), 502 Bad Gateway, 503 Unavailable. Common trap: 401 vs 403 — 401 = "I do not know you", 403 = "I know you but you cannot do this".',
    hinglish:
      'Status codes = server ka reaction batane wale signals. 2xx = sab badhiya (200 OK, 201 Created, 204 No Content). 4xx = client ki galti (400 galat data, 401 login nahi hai, 403 permission nahi hai, 404 mila nahi). 5xx = server ki galti (500 crash). Sabse famous confusion 401 vs 403: 401 = "tum kaun ho? pehchaan do" (authentication fail), 403 = "pehchana, lekin entry nahi milegi" (authorization fail). Ye difference interview mein pak poochte hain.',
    difficulty: 'EASY',
  },
  {
    topic: 'rest-api',
    question: 'What is idempotency in REST APIs?',
    answer:
      'An operation is idempotent if performing it N times has the same effect as performing it once. Idempotent methods: GET (safe, no side effects), PUT (idempotent — setting a resource to a fixed state repeatedly changes nothing after the first), DELETE (idempotent — deleting an already-deleted resource is fine, still 404/204), HEAD, OPTIONS. NOT idempotent: POST (each call creates a new resource — 3 calls = 3 resources), PATCH (can be non-idempotent). Real-world: idempotency keys (Stripe) make POST safe on retries — client sends the same key, server deduplicates.',
    hinglish:
      'Idempotent = ek baar call karo ya sau baar, result same. GET, PUT, DELETE idempotent hain. POST nahi hai — 3 baar order POST karoge to 3 orders banenge (dushman se baat kar raha hai kya?). Isi liye payment APIs mein "idempotency key" bhejte hain — network fail ho ke retry karo to bhi double payment na ho. Interview mein example do: "DELETE /users/5 — pehli baar user gaya, doosri baar 404. State same rehi, isliye idempotent."',
    difficulty: 'MEDIUM',
  },
  {
    topic: 'rest-api',
    question: 'How do you implement pagination and sorting in a REST API?',
    answer:
      'Spring Data provides PagingAndSortingRepository (JpaRepository extends it). Controller accepts page, size, sort params, creates Pageable (PageRequest.of(page, size, Sort.by("price").descending())), passes to repository method that returns Page<T>. Page exposes getContent(), getTotalElements(), getTotalPages(), hasNext(). Response wraps data + metadata. Custom repositories accept Pageable as the last parameter — add @Param and Pageable is auto-resolved. For large datasets, keyset/seek pagination (WHERE id > lastId LIMIT n) beats offset pagination.',
    hinglish:
      'Lakhs of records ek saath bhejna = server bhi thaka, client bhi. Solution: pagination — page number + size maango. Spring Data ka Pageable interface ye kaam ek line mein karta hai. URL aisa dikhega: /products?page=0&size=10&sort=price,desc. Page object mein data ke saath total count, total pages sab milta hai — frontend aasani se pager bana sakta hai. Sorting bhi free mein milti hai!',
    codeExample: `// Controller
@GetMapping("/products")
public Page<Product> list(
    @RequestParam(defaultValue = "0") int page,
    @RequestParam(defaultValue = "10") int size,
    @RequestParam(defaultValue = "id,asc") String[] sort) {

  Pageable pageable = PageRequest.of(page, size,
      Sort.by(Sort.Direction.fromString(sort[1]), sort[0]));
  return productRepository.findAll(pageable);
}

// URL: GET /products?page=0&size=10&sort=price,desc
// Response: { content: [...], totalElements: 250, totalPages: 25 }`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'rest-api',
    question: 'What is DTO pattern and why use it instead of entities in APIs?',
    answer:
      'A DTO (Data Transfer Object) is a plain object shaped for the API contract, separate from the JPA entity. Reasons: (1) Security — never expose password hash, internal IDs, or sensitive fields; (2) Decoupling — API contract stays stable even if entity evolves; (3) Control — different views (UserSummary vs UserDetail); (4) Prevent lazy-loading serialization issues (Entity in response can trigger N+1 or infinite recursion with bidirectional relations); (5) Validation annotations on DTOs keep entities clean. MapStruct is the standard mapper library. Rule: entities never leave the service layer.',
    hinglish:
      'Entity ko directly API mein return karna = bade risk. Password field chali jayegi, internal fields expose honge, bidirectional relations infinite JSON bana denge (User→Orders→User→Orders...). Isliye DTO banate hain — sirf wahi fields jo client ko dikhane hain. Jaise form mein full address nahi, sirf "city" maangte ho. Entity = database ki shape, DTO = API ki shape. In dono ke beech mapping ke liye MapStruct use hota hai (ya manually convert karo).',
    codeExample: `// Entity - database ki shape
@Entity
public class User {
  @Id private Long id;
  private String email;
  private String password;   // SECRET! kabhi expose nahi
  @OneToMany private List<Order> orders;
}

// DTO - API ki shape
public record UserResponse(
    Long id,
    String email,
    int orderCount
) {}

// Conversion
public UserResponse toDto(User u) {
  return new UserResponse(u.getId(), u.getEmail(), u.getOrders().size());
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'rest-api',
    question: 'How do you handle file upload and download in Spring Boot REST?',
    answer:
      'Upload: use MultipartFile parameter with @PostMapping, set spring.servlet.multipart.max-file-size (default 1MB!) and max-request-size. Save via Files.copy(file.getInputStream(), path) or store to S3. Always validate content type and generate your own filename (never trust client filename — path traversal risk). Download: return ResponseEntity<Resource> (ByteArrayResource/InputStreamResource) with Content-Disposition header, and stream large files instead of loading in memory. For huge files use streaming (InputStream) and avoid byte[] to prevent OutOfMemoryError.',
    hinglish:
      'File upload: MultipartFile type ka parameter lo, Spring file ko temp location pe rakhta hai. Download: Resource return karo with Content-Disposition header. Do traps yaad rakho: (1) default limit sirf 1MB hai — spring.servlet.multipart.max-file-size badhao, (2) client ka filename kabhi directly use mat karo — hack ho sakta hai (path traversal). Apna UUID filename banao. Badi files ko byte[] mein mat lo — memory phat jayegi, streaming use karo.',
    codeExample: `// UPLOAD
@PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
public ResponseEntity<String> upload(@RequestParam("file") MultipartFile file) throws IOException {
  String safeName = UUID.randomUUID() + getFileExtension(file.getOriginalFilename());
  Files.copy(file.getInputStream(), Paths.get("/uploads/" + safeName));
  return ResponseEntity.ok("Uploaded: " + safeName);
}

// application.yml
spring:
  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 10MB

// DOWNLOAD
@GetMapping("/download/{name}")
public ResponseEntity<Resource> download(@PathVariable String name) {
  Resource file = new ByteArrayResource(Files.readAllBytes(Paths.get("/uploads/" + name)));
  return ResponseEntity.ok()
      .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + name + "\"")
      .contentType(MediaType.APPLICATION_OCTET_STREAM)
      .body(file);
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'rest-api',
    question: 'What is ResponseEntity vs @ResponseStatus vs HttpServletResponse?',
    answer:
      'Three ways to control responses: @ResponseStatus sets a fixed status for a method/exception class (@ResponseStatus(HttpStatus.NO_CONTENT)), simple but static — no headers, no dynamic logic. ResponseEntity gives full dynamic control (status + headers + body computed at runtime) — the most flexible, use in controllers. HttpServletResponse is the low-level servlet way (response.setStatus(404), response.getWriter()) — avoid it, it bypasses Spring abstractions, hard to test. Modern choice: return DTO for default 200, ResponseEntity when status/headers vary, @ResponseStatus on exception classes.',
    hinglish:
      'Status set karne ke 3 tarike: @ResponseStatus = fixed status (hamesha 201 hi chahiye to use karo), ResponseEntity = dynamic control (runtime pe decide karna ho to), HttpServletResponse = purana servlet style (avoid karo, testing mushkil hoti hai). Simple rule: normal case → direct return, custom case → ResponseEntity, exception case → @ResponseStatus exception class pe.',
    difficulty: 'MEDIUM',
  },
  {
    topic: 'rest-api',
    question: 'How do you version REST APIs?',
    answer:
      'Strategies: (1) URI path versioning — /api/v1/users (most common, cache-friendly, visible in logs), (2) Request parameter — /api/users?version=1, (3) Header versioning — X-API-Version: 1 (clean URLs but harder to debug), (4) Media type (content negotiation) — Accept: application/vnd.app.v1+json. Spring implementation: @RequestMapping with headers/params/produces attributes, or multiple @GetMapping in different classes. When to version: breaking changes (removing/renaming fields, changing semantics). Additive changes (new optional field) do not need a new version. Deprecate old versions with Sunset headers rather than killing them.',
    hinglish:
      'API v1 production mein hai, v2 mein field ka naam badalna hai — purane clients todna nahi hai. Solution: versioning. Sabse popular: URL mein version (/api/v1/users → /api/v2/users). Simple, visible, cache-friendly. Doosre tarike: query param (?version=2) ya header (X-API-Version). Rule of thumb: breaking change (field hatana/naam badalna) = naya version. Chhota addition (naya optional field) = same version chalega. Purana version achanak mat hatao — deprecation notice do.',
    codeExample: `// URI Path Versioning (most popular)
@RestController
@RequestMapping("/api/v1/users")
public class UserV1Controller {
  @GetMapping("/{id}")
  public UserV1 getUser(@PathVariable Long id) { ... }
}

@RestController  
@RequestMapping("/api/v2/users")
public class UserV2Controller {
  @GetMapping("/{id}")
  public UserV2 getUser(@PathVariable Long id) { ... }
}

// Header Versioning
@GetMapping(value = "/users/{id}", headers = "X-API-Version=1")
public UserV1 v1(@PathVariable Long id) { ... }`,
    difficulty: 'HARD',
  },

  // ==================== SPRING DATA JPA ====================
  {
    topic: 'spring-data-jpa',
    question: 'What is Spring Data JPA? How does it relate to Hibernate?',
    answer:
      'Spring Data JPA is a Spring layer ON TOP of JPA (Java Persistence API specification). JPA defines the standard (annotations, EntityManager, JPQL); Hibernate is the most popular JPA implementation. Spring Data JPA removes boilerplate: no DAO implementations needed — you write just an interface, and Spring generates queries from method names (findByEmail). Stack: your code → Spring Data JPA (repository abstraction) → JPA (spec) → Hibernate (implementation) → JDBC → Database. You can swap Hibernate for EclipseLink without touching Spring Data code.',
    hinglish:
      'Teeno ka relationship samjho: JPA = rulebook (interface/spec), Hibernate = us rulebook ka sabse popular implementation, Spring Data JPA = upar se ek layer jo boilerplate khatam kar deti hai. Aap sirf interface likhte ho (findByEmail), query Spring khud bana leta hai — implementation likhne ki zaroorat hi nahi! Analogy: JPA = contract paper, Hibernate = mason jo kaam karta hai, Spring Data = contractor jo sab easy kar deta hai.',
    codeExample: `// Bas itna likho — implementation Spring khud banayega
public interface UserRepository extends JpaRepository<User, Long> {
  Optional<User> findByEmail(String email);
  List<User> findByAgeGreaterThan(int age);
  // SQL auto-generate: SELECT * FROM user WHERE email = ?
}

// Use directly
@Service
class UserService {
  private final UserRepository repo;
  User emailExists(String email) {
    return repo.findByEmail(email).orElseThrow();
  }
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'spring-data-jpa',
    question: 'Difference between save() and saveAndFlush() in JpaRepository?',
    answer:
      'save() queues the SQL via Hibernate persistence context but may not hit the DB immediately — writes are flushed later (at transaction commit, or when a query forces sync). saveAndFlush() forces the flush immediately, pushing pending changes to the DB now. Use saveAndFlush when: you need the DB-generated state immediately, you want DB constraint violations to surface right now (inside try-catch for precise error handling), or before executing native queries that must see the new row. Both return the managed entity. A flush is NOT a commit — changes still need the transaction to commit; a rollback undoes flushed statements.',
    hinglish:
      'save() = DB ko bolna "yaar ye change kar dena... jab time mile" (lazy). saveAndFlush() = "ABHI karo!" (eager). Flush ka matlab: pending SQL abhi DB pe bhej do, lekin COMMIT nahi hua — transaction rollback hua to flushed changes bhi gaye. saveAndFlush ka use: validation/constraint violation turant pakadna hai, ya DB-generated value abhi chahiye. 99% cases mein plain save() hi kaafi hai.',
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-data-jpa',
    question: 'What is the N+1 select problem and how do you fix it?',
    answer:
      'N+1 problem: fetching 1 list of N parent entities (1 query) and then, while accessing each parent\u2019s lazy children, Hibernate fires one query per parent (N queries) = N+1 total. Example: 100 Orders, accessing order.getCustomer() triggers 100 extra SELECTs. Fixes: (1) JOIN FETCH in JPQL — "SELECT o FROM Order o JOIN FETCH o.customer", (2) @EntityGraph(attributePaths = "customer") on repository method, (3) fetch = FetchType.EAGER (careful — global eager loading causes the reverse problem everywhere), (4) Batch fetching: @BatchSize(size = 50) reduces N queries to N/50. Detect with: hibernate query logging, datasource-proxy, or Hypersistence visualizer.',
    hinglish:
      'N+1 = chhupi hui performance bomb. Aapne 1 query se 100 orders liye, phir har order ka customer access kiya — Hibernate ne har baar alag query maari (100 aur queries). Total 101 queries! Fix: JOIN FETCH (ek hi query mein sab le aao) ya @EntityGraph. Detect kaise: logging mein dekho queries ki barsaat ho rahi hai. Interview mein ye question 100% aata hai serious roles pe — JOIN FETCH ka code example ready rakho.',
    codeExample: `// PROBLEM: 1 + N queries
List<Order> orders = orderRepo.findAll();     // 1 query
for (Order o : orders) {
  System.out.println(o.getCustomer().getName()); // 100 queries!
}

// FIX 1: JOIN FETCH
@Query("SELECT o FROM Order o JOIN FETCH o.customer")
List<Order> findAllWithCustomer();              // 1 query

// FIX 2: EntityGraph
@EntityGraph(attributePaths = "customer")
List<Order> findAll();                          // 1 query

// FIX 3: BatchSize
@BatchSize(size = 50)
@ManyToOne(fetch = FetchType.LAZY)
private Customer customer;`,
    difficulty: 'HARD',
  },
  {
    topic: 'spring-data-jpa',
    question: 'Explain FetchType.LAZY vs FetchType.EAGER.',
    answer:
      'EAGER: related entities are loaded immediately with the parent (in the same query or an extra one). LAZY: related entities load only when first accessed (proxy object, loads on method call). Defaults: @ManyToOne/@OneToOne = EAGER, @OneToMany/@ManyToMany = LAZY. Best practice: make everything LAZY and fetch explicitly per use-case (JOIN FETCH, EntityGraph) — EAGER is a global decision that fires every time whether needed or not. Traps: (1) LazyInitializationException — accessing lazy data outside a transaction (session closed); fixes: fetch join in the query, @Transactional boundaries, or DTO projections. (2) toString/serialization touching lazy proxies triggers accidental loads.',
    hinglish:
      'EAGER = "sab kuch abhi lao" (parent ke saath relationship wali bhi). LAZY = "jab zaroorat pade tab launga" (proxy dega, access karne pe load hoga). Rule of thumb: sab kuch LAZY rakho, jo chahiye use JOIN FETCH se explicitly lo. LAZY ka trap: transaction ke bahar lazy data access kiya to LazyInitializationException — "session band ho chuki hai, data la nahi sakta". Isliye service layer ke andar hi saara data load karke DTO mein convert karo.',
    codeExample: `@Entity
public class Employee {
  @Id @GeneratedValue
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)  // default EAGER tha, LAZY karo
  private Department department;

  @OneToMany(mappedBy = "employee", fetch = FetchType.LAZY)
  private List<Task> tasks;
}

// Traps:
// LazyInitializationException — session band ke access
@Transactional
public EmployeeDto getEmployee(Long id) {
  Employee e = repo.findById(id).orElseThrow();
  e.getTasks().size(); // OK — session abhi bhi khuli hai
  return new EmployeeDto(e, e.getTasks());
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-data-jpa',
    question: 'What is the difference between JPA, Hibernate, and JDBC?',
    answer:
      'JDBC is the low-level Java standard for DB access — manual connections, SQL strings, ResultSet mapping, resource cleanup. Hibernate is an ORM (Object-Relational Mapping) framework — maps Java objects to tables, generates SQL, caches, handles relations, HQL. JPA is the SPECIFICATION (interfaces + annotations like @Entity) that standardizes ORM in Java; Hibernate implements JPA (so does EclipseLink, OpenJPA). Analogy: JDBC = driving a manual-gear taxi yourself, Hibernate = automatic car, JPA = the rulebook all automatic cars follow. Level of abstraction: JDBC < JPA/Hibernate < Spring Data JPA.',
    hinglish:
      'Teeno levels of abstraction hain: JDBC = manual driving (sab khud karo — connection, SQL, ResultSet, band karna), Hibernate = automatic gaadi (objects likho, SQL khud banega), JPA = rulebook (kaunsa annotation, kaunsa interface — standard rules). Hibernate JPA ko follow karta hai (implementation hai), JPA khud kaam nahi karti (spec hai). Ecosystem: JDBC → Hibernate → JPA → Spring Data JPA — har layer upar jao to code aur kam hota jaata hai.',
    difficulty: 'EASY',
  },
  {
    topic: 'spring-data-jpa',
    question: 'Explain @Transactional — how does it work internally? Where to place it?',
    answer:
      '@Transactional starts a transaction before the method and commits on success, rolls back on runtime exceptions. Internally Spring AOP proxies the bean, intercepts method calls, gets a DB connection, disables autocommit, and manages commit/rollback around the invocation. Placement: on service-layer methods (not repository — repos are transactional by default, not controller — transaction held during HTTP response serialization = long-held connections). Gotchas: (1) self-invocation (this.method()) bypasses the proxy → no transaction, (2) only RuntimeException rolls back by default — checked exceptions need rollbackFor = Exception.class, (3) private methods cannot be proxied, (4) Propagation types: REQUIRED (default, join existing), REQUIRES_NEW (suspend existing, new one), NESTED (savepoint), SUPPORTS, NEVER, MANDATORY.',
    hinglish:
      '@Transactional = "is method ka poora kaam all-or-nothing". Beech mein error aaya to sab undo (rollback), sab badhiya raha to save (commit). Kaam kaise karta hai: Spring proxy bana ke method ko gher leta hai — pehle transaction start, phir method, phir commit/rollback. 3 traps yaad rakho: (1) same class ke andar this.method() se call karoge to proxy bypass → transaction NAHI chalega, (2) checked exception pe by default rollback NAHI hota (rollbackFor likhna padta hai), (3) private method pe @Transactional bekaar hai. Isko service layer pe lagao, controller pe nahi.',
    codeExample: `@Service
public class BankService {

  @Transactional(rollbackFor = Exception.class)
  public void transfer(Long from, Long to, double amount) {
    Account a = repo.findById(from).orElseThrow();
    Account b = repo.findById(to).orElseThrow();
    a.debit(amount);   // agar yahan exception aayi
    b.credit(amount);  // ye bhi rollback ho jayega — paisa safe!
  }

  @Transactional(propagation = Propagation.REQUIRES_NEW)
  public void auditLog(String msg) { // hamesha apni alag transaction mein
  }
}

// TRAP: self-invocation
public void outer() {
  this.transfer(1L, 2L, 500); // PROXY BYPASS! @Transactional ignore hoga
}`,
    difficulty: 'HARD',
  },
  {
    topic: 'spring-data-jpa',
    question: 'What are derived query methods in Spring Data JPA? List common keywords.',
    answer:
      'Derived (auto-generated) queries let you write JPQL just via method naming: findBy + EntityField + Operator keywords. Keywords: findBy, readBy, getBy, queryBy (all aliases), Or, And, Between, LessThan, GreaterThan, Like, StartsWith, EndsWith, Containing, IsNull, IsNotNull, True, False, In, NotIn, OrderBy, IgnoreCase, Distinct, First/Top (limit), Exists. Spring parses the method name, derives the WHERE clause. Limitations: complex joins/aggregates become unreadable — switch to @Query for those. Tip: method name length is a smell — if it exceeds ~3 conditions, write explicit @Query JPQL for readability.',
    hinglish:
      'Spring Data ka magic: method ka NAAM hi query hai! findByEmail("x@y.com") likha to Spring khud samajh gaya — SELECT * FROM user WHERE email = ?. Keywords: And/Or (combination), Between (range), Like/Containing (search), GreaterThan/LessThan (comparison), OrderBy (sorting), Exists (check). Lekin method name 5 lines lamba ho gaya to ruk jao — @Query use karo, warna padhne wala ro dega.',
    codeExample: `public interface ProductRepository extends JpaRepository<Product, Long> {

  // SELECT * FROM product WHERE name = ?
  Product findByName(String name);

  // WHERE price BETWEEN ? AND ?
  List<Product> findByPriceBetween(double min, double max);

  // WHERE name LIKE '%?%' ORDER BY price DESC
  List<Product> findByNameContainingOrderByPriceDesc(String q);

  // WHERE category IN (?)
  List<Product> findByCategoryIn(List<String> cats);

  // LIMIT 5
  List<Product> findTop5ByOrderByPriceDesc();

  // EXISTS check — count query se sasta
  boolean existsByEmail(String email);
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'spring-data-jpa',
    question: 'When do you use @Query vs derived methods vs native queries?',
    answer:
      'Derived methods for simple single-entity conditions (findByEmail). @Query (JPQL) when logic grows: joins, projections, aggregates, subqueries — "SELECT o FROM Order o WHERE o.status = :status AND o.total > :min". JPQL works on entities/fields, is database-independent, and validates at startup. Native queries (@Query(nativeQuery = true)) for DB-specific features: window functions, CTEs, hints, complex SQL tuning. For dynamic filters (optional conditions) use Specification (criteria API) or Querydsl. Modify queries need @Modifying + @Transactional. Prefer JPQL when possible; native only when JPQL cannot express it.',
    hinglish:
      '3 levels: simple query → derived method (findByEmail), medium complex → @Query JPQL (joins, aggregations), DB-specific cheez → native query. JPQL entities pe chalta hai (table name nahi, class name) — database badal bhi do to chalega. Native query = asli SQL — powerful but DB-specific (MySQL ka SQL Postgres mein nahi chalega). Dynamic filters (kabhi name se, kabhi price se filter) → Specification use karo. Rule: jitna ho sake JPQL, native last option.',
    codeExample: `// 1. Derived — simple cases
List<Product> findByCategoryAndPriceLessThan(String cat, double price);

// 2. @Query JPQL — joins, complex logic
@Query("SELECT o FROM Order o JOIN o.customer c " +
       "WHERE c.email = :email AND o.status = :status " +
       "ORDER BY o.createdAt DESC")
List<Order> findCustomerOrders(@Param("email") String email,
                               @Param("status") Status status);

// 3. Native — DB-specific features
@Query(value = "SELECT * FROM orders " +
       "WHERE created_at > NOW() - INTERVAL '7 days'",
       nativeQuery = true)
List<Order> recentOrders();

// 4. Modification query
@Modifying
@Transactional
@Query("UPDATE Product p SET p.stock = p.stock - 1 WHERE p.id = :id")
void decrementStock(@Param("id") Long id);`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-data-jpa',
    question: 'What are entity lifecycle callbacks in JPA?',
    answer:
      'JPA hooks methods into the entity lifecycle via annotations: @PrePersist (before INSERT — set createdAt), @PostPersist (after insert — use generated ID), @PreUpdate (before UPDATE — set updatedAt), @PostUpdate, @PreRemove (before delete — audit/cascade cleanup), @PostRemove, @PostLoad (after loading — compute derived fields). One method per annotation per entity, must return void, take no args. They run inside the same transaction/flush cycle. Common use: auditing fields via @PrePersist/@PreUpdate, or move to Spring Data auditing (@CreatedDate, @LastModifiedDate + @EntityListeners(AuditingEntityListener.class)) which is cleaner. Avoid heavy logic in callbacks — they run on every flush.',
    hinglish:
      'Entity ki life ke important moments pe hook laga sakte ho: @PrePersist = "save hone se pehle" (createdAt set karo), @PreUpdate = "update se pehle" (updatedAt set karo), @PostLoad = "load hone ke baad" (derived values calculate karo). Jaise mobile: call aane se pehle ring, call ke baad call log. Auditing (createdAt/updatedAt) ke liye perfect. Bade projects mein Spring Data ka @CreatedDate/@LastModifiedDate aur bhi clean option hai.',
    codeExample: `@Entity
@EntityListeners(AuditingEntityListener.class)
public class BaseAudit {

  @CreatedDate
  private LocalDateTime createdAt;

  @LastModifiedDate
  private LocalDateTime updatedAt;
}

// Ya manually:
@Entity
public class Product {
  @Id @GeneratedValue
  private Long id;

  private LocalDateTime createdAt;

  @PrePersist
  public void beforeInsert() {
    this.createdAt = LocalDateTime.now(); // insert se pehle
  }
}

// Enable auditing in config:
@Configuration
@EnableJpaAuditing
public class JpaConfig {}`,
    difficulty: 'HARD',
  },
  {
    topic: 'spring-data-jpa',
    question: 'Explain Entity relationships: @OneToMany, @ManyToOne, @OneToOne, @ManyToMany.',
    answer:
      '@ManyToOne: many employees → one department; owning side; FK in the many table. @OneToMany: department → list of employees; must set mappedBy to the owning @ManyToOne field (else hidden join table is created!). @OneToOne: person ↔ passport; owning side has the FK; unique constraint on FK. @ManyToMany: students ↔ courses; needs a @JoinTable; both sides set mappedBy on one side. Rules of thumb: always define both sides and keep them in sync (helper methods addChild), cascade carefully (CascadeType.ALL on @OneToMany can accidentally delete parents), orphanRemoval = true deletes children removed from collection. For @ManyToMany prefer a join ENTITY (with its own ID) in serious systems — easier to add extra columns (enrolledAt) and avoid quirks.',
    hinglish:
      'Relationships: @ManyToOne = "bohat log ek department mein" (FK is side pe), @OneToMany = "ek department ke bohat log" (mappedBy dena mat bhoolna warna secret join table ban jayega!), @OneToOne = "ek insaan ka ek hi passport", @ManyToMany = "students aur courses — kaunsa bhi kisi bhi se" (middle table chahiye). Pro tip: bidirectional relationship mein dono sides ko sync karna aapki zimmedari hai — helper method bana lo. Aur @ManyToMany ke bajaye beech mein ek Entity bana do (StudentCourse) — zyada control milega.',
    codeExample: `@Entity
public class Department {
  @Id @GeneratedValue
  private Long id;

  @OneToMany(mappedBy = "department", cascade = CascadeType.ALL)
  private List<Employee> employees = new ArrayList<>();

  // Helper — dono sides sync rahenge
  public void addEmployee(Employee e) {
    employees.add(e);
    e.setDepartment(this);
  }
}

@Entity
public class Employee {
  @Id @GeneratedValue
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "department_id") // FK yahan hai
  private Department department;
}

@Entity
public class Student {
  @ManyToMany
  @JoinTable(name = "student_course",
      joinColumns = @JoinColumn(name = "student_id"),
      inverseJoinColumns = @JoinColumn(name = "course_id"))
  private Set<Course> courses = new HashSet<>();
}`,
    difficulty: 'MEDIUM',
  },

  // ==================== EXCEPTION HANDLING & VALIDATION ====================
  {
    topic: 'exception-validation',
    question: 'How do you handle exceptions globally in Spring Boot? Explain @ControllerAdvice.',
    answer:
      '@RestControllerAdvice is a global interceptor for exceptions thrown by any controller. Workflow: controller throws → Spring searches @ExceptionHandler methods in the advice → matching handler runs → returns ResponseEntity. Structure: one class annotated @RestControllerAdvice, multiple @ExceptionHandler(SomeException.class) methods, a shared ErrorResponse DTO (timestamp, status, message, path, errors list). Best practices: handle each business exception specifically, one generic Exception fallback, log server errors but return a sanitized message (never stack traces to clients), use @ResponseStatus or explicit status codes. Without this, Spring Boot returns a Whitelabel error page / default JSON.',
    hinglish:
      'Har controller mein try-catch likhna = suicide. @RestControllerAdvice ek global bodyguard hai — kahin bhi exception pade, ye pakad leta hai aur ek clean JSON response deta hai. Banane ka tareeka: ek class pe @RestControllerAdvice lagao, har exception type ke liye ek @ExceptionHandler method likho, ek common ErrorResponse DTO banao. Interview mein ye "global exception handling" ke liye standard answer hai — code example ratta maar lo.',
    codeExample: `@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(ResourceNotFoundException.class)
  public ResponseEntity<ErrorResponse> notFound(ResourceNotFoundException ex) {
    return ResponseEntity.status(404)
        .body(new ErrorResponse(404, ex.getMessage(),
             LocalDateTime.now(), "/api/users/99"));
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ErrorResponse> invalid(MethodArgumentNotValidException ex) {
    List<String> errors = ex.getBindingResult().getFieldErrors()
        .stream()
        .map(e -> e.getField() + ": " + e.getDefaultMessage())
        .toList();
    return ResponseEntity.badRequest()
        .body(new ErrorResponse(400, "Validation failed", LocalDateTime.now(), errors));
  }

  @ExceptionHandler(Exception.class) // fallback — sabse akri dhaal
  public ResponseEntity<ErrorResponse> generic(Exception ex) {
    log.error("Unexpected", ex);
    return ResponseEntity.status(500)
        .body(new ErrorResponse(500, "Something went wrong", LocalDateTime.now(), null));
  }
}

record ErrorResponse(int status, String message,
                     LocalDateTime timestamp, Object details) {}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'exception-validation',
    question: 'How does Bean Validation work? Explain @Valid and common annotations.',
    answer:
      'Flow: annotate DTO fields (@NotNull, @NotBlank, @Size(min=8), @Email, @Min/@Max, @Pattern(regexp), @Past/@Future), then add @Valid on the controller parameter. Spring runs validation before the method body — failures throw MethodArgumentNotValidException (400 by default). Add a @ExceptionHandler to convert binding result into readable errors. Constraints can be on nested objects (@Valid on a nested field cascades), custom constraints via @Constraint + ConstraintValidator. For service-layer validation use @Validated on the class. Common trap: @NotNull allows empty string, @NotBlank is for strings only — use it for names, @NotEmpty for collections/strings requiring non-empty.',
    hinglish:
      'Validation ka simple flow: DTO ke fields pe rules lagao (@Email, @Size(min=8)) → controller mein parameter se pehle @Valid likho → galat data aaya to Spring method chalane se pehle hi reject kar dega (400 Bad Request). Yaad rakho: @NotNull = null nahi chalega (lekin "" chalega!), @NotBlank = string mein kuch to likha hona chahiye, @Email = format sahi ho. Har API mein validation zaroori hai — "garbage in, garbage out" nahi hona chahiye.',
    codeExample: `public record CreateUserRequest(
    @NotBlank(message = "Name is mandatory")
    String name,

    @Email(message = "Email format galat hai")
    @NotBlank
    String email,

    @Size(min = 8, max = 20, message = "Password 8-20 characters")
    String password,

    @Min(value = 18, message = "18+ only")
    int age,

    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Valid Indian mobile chahiye")
    String mobile
) {}

@PostMapping("/users")
public ResponseEntity<?> create(@Valid @RequestBody CreateUserRequest req) {
  // Yahan pahuncha matlab data VALID hai — no manual checks!
  return ResponseEntity.ok(userService.create(req));
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'exception-validation',
    question: 'How do you design a good error response structure for REST APIs?',
    answer:
      'A consistent error contract: timestamp, status (HTTP code), error (short reason), message (human-readable, safe to show), path (which endpoint), details (field-level validation errors), and a traceId/correlationId for support lookup. Follow RFC 7807 Problem Details (application/problem+json): type, title, status, detail, instance — Spring 6 supports it via ProblemDetail and spring.mvc.problemdetails.enabled=true. Rules: never leak stack traces, SQL, or internal class names; do not put different schemas per error; log full details server-side keyed by traceId; the client should be able to show the message directly. Consistency matters more than the exact shape.',
    hinglish:
      "Error response bhi ek proper format mein honi chahiye, kabhi kabhi bhi nahi. Standard shape: timestamp, status code, message (jo user ko dikha sakte ho), path (kaunsi API fail hui), traceId (support ke liye). Sabse important rule: kabhi bhi stack trace ya SQL client ko mat bhejo — wo internal info hai, security risk hai. RFC 7807 (Problem Details) ek standard format hai iske liye — Spring 6 mein built-in support bhi hai. Client ko message itna clear do ki wo khud samajh jaye kya galat hua.",
    codeExample: `// ProblemDetail (RFC 7807) — Spring 6 built-in
@ExceptionHandler(ResourceNotFound.class)
public ProblemDetail handleNotFound(ResourceNotFound ex) {
  ProblemDetail pd = ProblemDetail
      .forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
  pd.setTitle("Resource Not Found");
  pd.setProperty("timestamp", Instant.now());
  pd.setProperty("traceId", MDC.get("traceId"));
  return pd;
}

// Response:
{
  "type": "about:blank",
  "title": "Resource Not Found",
  "status": 404,
  "detail": "User with id 99 not found",
  "instance": "/api/users/99",
  "timestamp": "2026-11-25T10:00:00Z",
  "traceId": "abc-123"
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'exception-validation',
    question: 'Difference between checked and unchecked exceptions in Spring apps?',
    answer:
      'Checked (Exception subclasses, not RuntimeException): compiler forces try-catch or throws — IOException, SQLException. Unchecked (RuntimeException): no compile-time enforcement — NullPointerException, IllegalState, custom business exceptions. Spring philosophy: translate everything to unchecked. Rationale: checked exceptions cannot be rolled back by default in @Transactional, they clutter method signatures, and callers usually cannot recover anyway. Spring wraps JDBC/JPA checked exceptions into its DataAccessException hierarchy (unchecked). Best practice: business exceptions extend RuntimeException (ResourceNotFoundException extends RuntimeException), let @ControllerAdvice catch them.',
    hinglish:
      'Checked exception = compiler ki zid ("try-catch likho warna compile nahi hoga"). Unchecked = compiler chup ("tumhari marzi"). Spring ka mood hai: sab kuch unchecked rakho. Kyunki: (1) @Transactional by default sirf unchecked pe rollback karta hai, (2) har method pe throws likhna code ganda karta hai, (3) waise bhi caller kuch recover nahi kar sakta. Spring khud JDBC/SQL ke checked exceptions ko apne DataAccessException (unchecked) mein convert kar deta hai. Aapke custom business exceptions bhi RuntimeException extend karein — ye standard practice hai.',
    codeExample: `// Custom business exception — unchecked
public class ResourceNotFoundException extends RuntimeException {
  public ResourceNotFoundException(String msg) {
    super(msg);
  }
}

// Throw freely — no throws clause needed
public User getUser(Long id) {
  return repo.findById(id)
      .orElseThrow(() -> new ResourceNotFoundException(
          "User " + id + " not found"));
}

// Spring ne checked → unchecked conversion:
try {
  jdbcTemplate.queryForObject(sql, mapper);
} catch (DataAccessException e) { // unchecked, clean!
  // Spring ne SQLException ko pehle se wrap kar diya
}`,
    difficulty: 'MEDIUM',
  },

  // ==================== SPRING SECURITY ====================
  {
    topic: 'spring-security',
    question: 'What is Spring Security? Explain the core concepts.',
    answer:
      'Spring Security provides authentication (who are you?) and authorization (what can you do?). Core components: SecurityFilterChain — a chain of servlet filters every request passes through; SecurityContext — holds the authenticated Authentication object (available as a ThreadLocal via SecurityContextHolder); Authentication — principal + credentials + authorities; UserDetailsService — loads user details from your store; GrantedAuthority/Role — permissions. Modern config (Spring Security 6): SecurityFilterChain bean + lambda DSL — http.csrf(...).authorizeHttpRequests(auth -> auth.requestMatchers("/public/**").permitAll().anyRequest().authenticated()).formLogin(...). Default: everything requires auth, a generated password prints in logs.',
    hinglish:
      'Security ke 2 sawal: Authentication = "aap kaun ho?" (login), Authorization = "aapko kya allowed hai?" (permissions). Spring Security ka core ek filter chain hai — har request in filters se guzarti hai, jaise airport security checkpoints. Login hone pe aapki identity SecurityContext mein rakhi jaati hai (ThreadLocal — us thread ke liye accessible). Spring Security 6 mein pura XML/system lambda style mein hota hai — ek @Bean SecurityFilterChain banate ho.',
    codeExample: `@Configuration
@EnableWebSecurity
public class SecurityConfig {

  @Bean
  SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    return http
      .csrf(csrf -> csrf.disable())           // stateless APIs ke liye
      .authorizeHttpRequests(auth -> auth
          .requestMatchers("/api/public/**").permitAll()
          .requestMatchers("/api/admin/**").hasRole("ADMIN")
          .anyRequest().authenticated())
      .sessionManagement(s -> s
          .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
      .httpBasic(Customizer.withDefaults())
      .build();
  }

  @Bean
  UserDetailsService users(UserRepo repo) {
    return username -> repo.findByEmail(username)
        .map(u -> User.builder()
            .username(u.getEmail())
            .password(u.getPassword()) // encoded!
            .roles(u.getRole())
            .build())
        .orElseThrow(() -> new UsernameNotFoundException(username));
  }
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-security',
    question: 'How does JWT authentication work in Spring Boot? Full flow.',
    answer:
      'JWT (JSON Web Token) = self-contained signed token: header.payload.signature. Flow: (1) client POSTs credentials to /auth/login, (2) server validates, generates a signed JWT (claims: sub, roles, exp), returns it, (3) client stores it, sends in every request: Authorization: Bearer <token>, (4) a JwtAuthenticationFilter (OncePerRequestFilter) intercepts each request, parses and validates the token (signature + expiry), builds an Authentication and puts it in SecurityContext, (5) controller runs with the authenticated principal. Tokens are stateless — no server session — ideal for APIs/microservices. Libraries: jjwt or spring-security-oauth2-resource-server. Refresh tokens handle expiry securely. Sign with HMAC (HS256, shared secret) or RSA/ECDSA (private key signs, public key verifies).',
    hinglish:
      'JWT = digital token jisme aapki identity + expiry signed form mein packed hai. Story: login karo → server token de deta hai (haath pe likha identity card) → har request mein wo token header mein bhejo ("Bearer xyz...") → server token verify karta hai (signature sahi hai? expire to nahi hua?) → identity mil gayi, request chalne do. Sabse bada fayda: STATELESS — server ko session ya memory mein kuch rakhna nahi padta, har request apni identity khud saath laati hai. Isliye microservices mein JWT hit hai.',
    codeExample: `// 1. Token generate (login pe)
public String generateToken(User user) {
  return Jwts.builder()
      .subject(user.getEmail())
      .claim("role", user.getRole())
      .issuedAt(new Date())
      .expiration(new Date(System.currentTimeMillis() + 3600_000))
      .signWith(secretKey)  // 1 hour valid
      .compact();
}

// 2. Har request pe verify — filter
@Component
public class JwtFilter extends OncePerRequestFilter {
  @Override
  protected void doFilterInternal(HttpServletRequest req,
      HttpServletResponse res, FilterChain chain)
      throws ServletException, IOException {

    String token = req.getHeader("Authorization"); // "Bearer eyJ..."
    if (token != null && token.startsWith("Bearer ")) {
      Claims claims = parseAndValidate(token.substring(7));
      var auth = new UsernamePasswordAuthenticationToken(
          claims.getSubject(), null,
          List.of(new SimpleGrantedAuthority("ROLE_" + claims.get("role"))));
      SecurityContextHolder.getContext().setAuthentication(auth);
    }
    chain.doFilter(req, res); // aage badho
  }
}

// 3. Register filter in SecurityConfig
http.addFilterBefore(jwtFilter,
    UsernamePasswordAuthenticationFilter.class);`,
    difficulty: 'HARD',
  },
  {
    topic: 'spring-security',
    question: 'Difference between Authentication and Authorization?',
    answer:
      'Authentication = verifying identity (401 when it fails). Methods: form login, HTTP Basic, JWT/OAuth2 tokens, biometrics. Happens first. Authorization = verifying permissions (403 when it fails). Models: role-based (ROLE_ADMIN), authority-based (permission:write), ACL (per-object), OAuth2 scopes. Happens after authentication. Analogy: entering an office — showing your ID card at reception is authentication (who you are); the access card opening only the 3rd floor door is authorization (what you can access). HTTP mapping: 401 Unauthorized = actually means unauthenticated; 403 Forbidden = authenticated but not allowed. In Spring: AuthenticationManager handles authentication, AccessDecisionManager/authorizeHttpRequests handles authorization.',
    hinglish:
      'Authentication = pehchaan (401 fail ho to). Authorization = permission (403 fail ho to). Story: office gaye — reception pe ID card dikhaya (authentication: kaun ho tum), phir 3rd floor ka gate khola (authorization: tumhe yahan allowed ho). Confusion clear karo: 401 "Unauthorized" ka asli matlab hai "Unauthenticated" (pehchaan nahi hui), 403 "Forbidden" = "pehchaan ho gayi lekin entry nahi" — ye interview ka favorite point hai.',
    codeExample: `// Authentication — kaun ho? (login)
http.formLogin(form -> form
    .loginPage("/login")
    .successHandler((req, res, auth) ->
        res.getWriter().write("Welcome " + auth.getName())));

// Authorization — kya kar sakte ho? (access rules)
http.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/admin/**").hasRole("ADMIN")      // sirf admin
    .requestMatchers("/api/orders/**").hasAnyRole("USER", "ADMIN")
    .requestMatchers("/api/public/**").permitAll()          // sab ke liye
    .anyRequest().denyAll());                               // default deny

// Method-level security
@PreAuthorize("hasRole('ADMIN')")
public void deleteUser(Long id) { ... }`,
    difficulty: 'EASY',
  },
  {
    topic: 'spring-security',
    question: 'What is CSRF and when should you disable CSRF protection?',
    answer:
      'Cross-Site Request Forgery: a malicious site makes the victim\u2019s browser send an unintended request to your app using the victim\u2019s existing session cookie (browser sends cookies automatically). Example: user is logged into a bank; visits evil.com; evil.com posts a form to bank.com/transfer — the cookie rides along. CSRF protection works via a synchronizer token: server issues a random token, each state-changing request must echo it (a third-party site cannot read it due to same-origin policy). Disable it ONLY for stateless APIs using tokens in headers (JWT/Bearer) — no cookie session means nothing to ride. Keep CSRF protection for cookie/session-based (traditional server-rendered) apps. CORS is a different thing (browser reading responses cross-origin), CSRF is a forged WRITE request.',
    hinglish:
      'CSRF attack: aap bank mein logged in ho, background mein koi galti se evil website khol li — wo chupchap aapke browser se bank pe form submit kar deta hai, aur browser cookie automatically saath bhej deta hai — transaction ho gaya, aapko pata bhi nahi! Solution: CSRF token — har form mein ek secret code jo evil site paas nahi kar sakta. Kab disable kare: jab aap pure REST API (JWT token header mein) bana rahe ho — cookie use hi nahi ho rahi to attack possible hi nahi. Session/cookie based app mein CSRF ON hi rakho.',
    codeExample: `// Stateful (session/cookie) app — CSRF RAKHO
http.csrf(Customizer.withDefaults())
    .formLogin(Customizer.withDefaults());

// Stateless JWT API — CSRF band karo (koi cookie nahi hai)
http.csrf(csrf -> csrf.disable())
    .sessionManagement(s -> s
        .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .authorizeHttpRequests(auth -> auth
        .anyRequest().authenticated())
    .addFilterBefore(jwtFilter, 
        UsernamePasswordAuthenticationFilter.class);`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-security',
    question: 'How do you store passwords securely? Explain BCrypt.',
    answer:
      'Never store plain-text passwords. Hashing (one-way) not encryption (two-way). BCrypt is the standard: slow by design (cost factor — each +1 doubles compute time, default 10 = 2^10 rounds), salt is auto-generated and embedded in the output hash, resistant to GPU/rainbow-table attacks. Spring: PasswordEncoder bean (BCryptPasswordEncoder / Argon2PasswordEncoder for stronger), register: encoder.encode(rawPassword), login check: encoder.matches(raw, stored) — never compare manually. Never use MD5/SHA-1/SHA-256 alone for passwords (fast = easy to brute force). Even if the DB leaks, attackers must brute-force each password separately.',
    hinglish:
      'Rule number 1: password ko jaisa hai waisa kabhi store mat karo. Encryption se bhi nahi (wo ulti ho sakti hai) — HASHING karo (one-way, wapas nahi mil sakta). BCrypt kyu best hai: (1) jaan-bujh ke SLOW hai — hacker brute-force kare to har guess pe time lage, (2) har password ka alag SALT — same password bhi alag dikhe, (3) GPU attacks ke against strong. Spring mein: encode() se store karo, matches() se verify karo. MD5/SHA mat use karna passwords ke liye — wo tez hain, todna easy hai.',
    codeExample: `@Bean
PasswordEncoder passwordEncoder() {
  return new BCryptPasswordEncoder(); // cost 10 default
}

// Registration — encode karke store karo
public User register(String email, String rawPassword) {
  User u = new User();
  u.setEmail(email);
  u.setPassword(passwordEncoder.encode(rawPassword));
  // "$2a$10$X5wFBtLrL/kHcmrOGGTrGufsBX8CJ0WpQpF3pgeuxBB/H73BK1DW6"
  return userRepo.save(u);
}

// Login — matches() se verify
public boolean login(String email, String rawPassword) {
  User u = userRepo.findByEmail(email).orElse(null);
  return u != null && passwordEncoder.matches(rawPassword, u.getPassword());
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'spring-security',
    question: 'What is OAuth2 and how is it different from JWT?',
    answer:
      'OAuth2 is an AUTHORIZATION framework — lets a user grant a third-party app limited access to their resources without sharing credentials (Login with Google). Roles: resource owner (user), client (app), authorization server (issues tokens), resource server (API). Grant types: authorization code (+ PKCE for SPAs/mobile), client credentials (machine-to-machine), refresh token. JWT is a TOKEN FORMAT — how a token is structured and signed (header.payload.signature). They are complementary: OAuth2 is the protocol, JWT is often the vehicle for the access token it issues. OpenID Connect (OIDC) adds authentication (login) on top of OAuth2. Spring Boot: spring-boot-starter-oauth2-resource-server to validate JWTs, oauth2-client for login with Google/GitHub.',
    hinglish:
      'OAuth2 = permission dene ka system (Google se login karo — apna Google password app ko nahi dena padta). JWT = token ka format (data kaise pack aur sign hota hai). Ye dono competitors nahi hain — saath kaam karte hain: OAuth2 protocol hai, JWT us protocol mein chalne wali gaadi. Story: "Login with Google" pe click kiya → Google ne aapse poochha "is app ko aapka data dikhau?" → haan bola → Google ne app ko token diya → app us token se aapka naam/email laaya. Ye poora khel OAuth2 ka hai.',
    codeExample: `// Resource Server — JWT access tokens validate karo
http.oauth2ResourceServer(o -> o
    .jwt(jwt -> jwt.jwtDecoder(jwtDecoder())));

@Bean
JwtDecoder jwtDecoder() {
  return NimbusJwtDecoder
      .withJwkSetUri("https://auth.example.com/.well-known/jwks.json")
      .build(); // public key se verify — server pe secret nahi chahiye
}

// Client — "Login with Google"
http.oauth2Login(Customizer.withDefaults());
// application.yml:
// spring.security.oauth2.client.registration.google:
//   client-id: ...
//   client-secret: ...`,
    difficulty: 'HARD',
  },

  // ==================== MICROSERVICES ====================
  {
    topic: 'microservices',
    question: 'What are Microservices? Monolith vs Microservices — when to use which?',
    answer:
      'Monolith: one deployable unit — all features (auth, orders, billing) in one codebase and one deployment. Microservices: split into small, independently deployable services, each owning one business capability, communicating via APIs/messages. Monolith pros: simple dev/test/deploy, easy debugging, no network latency. Cons: one bug can crash everything, scaling is all-or-nothing, huge codebase slows teams. Microservices pros: independent scaling and deployment, team autonomy, tech freedom per service, fault isolation. Cons: distributed complexity — network failures, data consistency, distributed tracing, DevOps overhead. Start with a monolith (or modular monolith), split into services when scale/team size demands it — not for fashion.',
    hinglish:
      'Monolith = ek bada building jahan sab kuch ek hi jagah (kitchen, kamra, baithak — sab ek floor pe). Microservices = alag-alag chhote ghar — kitchen ghar, TV wala ghar, sohne wala ghar. Microservices ke fayde: ek service crash ho to baaki chalti rehti hain, alag scale kar sakte ho, teams alag kaam kar sakte hain. Nuksan: network calls, data sync karne ka drama, debugging khatarnak. PRO TIP (interview mein bolo): "Start with a monolith, split when you actually need it" — bina zaroorat ke microservices banana = khud khushi se complexity order karna.',
    difficulty: 'EASY',
  },
  {
    topic: 'microservices',
    question: 'What is Spring Cloud and what problems does it solve?',
    answer:
      'Spring Cloud is a toolkit for common distributed-system patterns on top of Spring Boot. It solves: (1) Service Discovery — Eureka/Consul — services find each other by name instead of hardcoded IPs (Eureka Server + @EnableDiscoveryClient), (2) API Gateway — Spring Cloud Gateway — single entry point, routing, rate limiting, auth, (3) Config Management — Config Server — central externalized config for all services, (4) Resilience — Resilience4j — circuit breakers, retries, rate limiting, (5) Load balancing — Spring Cloud LoadBalancer — client-side balancing, (6) Tracing/observability — Micrometer Tracing (formerly Sleuth+Zipkin) — follows a request across services. Together these turn a pile of services into a manageable system.',
    hinglish:
      'Microservices ban gayi — ab naye problems: services ek doosre ko kaise dhoondhein (IPs badalte rehte hain)? Config kahan rakhein? Ek service down ho to poora system na doobe? In sab problems ka solution-bundle hai Spring Cloud: Eureka (address book — services apna naam register karti hain), Gateway (chowkidar — ek main gate se sab entry), Config Server (ek jagah se saari settings), Resilience4j (circuit breaker — fail service ko alag kar do). Ek ek problem ka ek tool — ye table yaad rakho.',
    codeExample: `// Eureka Server (service registry)
@SpringBootApplication
@EnableEurekaServer
public class RegistryApp { ... }

// Microservice — register yourself
@SpringBootApplication
@EnableDiscoveryClient
public class OrderApp { ... }
// application.yml:
// eureka.client.service-url.defaultZone: http://registry:8761/eureka

// Call another service BY NAME (not IP!)
@Bean
@LoadBalanced // ye magic hai — "order-service" naam se IP resolve hoga
RestTemplate restTemplate() { return new RestTemplate(); }

// Use
Order order = restTemplate.getForObject(
    "http://order-service/api/orders/42", Order.class);`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'microservices',
    question: 'What is an API Gateway? Why do you need one in Microservices?',
    answer:
      'An API Gateway is the single entry point for all clients — every external request hits the gateway, which routes it to the right microservice. Responsibilities: routing (path-based), authentication/authorization (centralize JWT validation instead of each service doing it), rate limiting (protect backends), request/response transformation, SSL termination, aggregation (merge multiple service calls), CORS handling, caching. Spring Cloud Gateway (reactive, WebFlux-based) config: routes with predicates (Path=/api/orders/**) and filters (AddRequestHeader, RewritePath). Benefits: clients do not know internal topology, services can change/move freely, cross-cutting concerns live in one place.',
    hinglish:
      'API Gateway = society ka main gate + chowkidar + receptionist. Sab pehle wahin aate hain. Kaam: (1) routing — /orders wala order-service ko, /payments wala payment-service ko bhejo, (2) security — token yahi check hoga, har service mein alag se nahi, (3) rate limiting — koi ek client API pe hamla na kar paye, (4) ek response mein do services ka data jodo. Sabse bada fayda: client ko andar ki architecture ka pata hi nahi chalta — services aata-jaati rehti hain, client ka URL same rehta hai.',
    codeExample: `// Spring Cloud Gateway — application.yml
spring:
  cloud:
    gateway:
      routes:
        - id: order-service
          uri: lb://ORDER-SERVICE   # load-balanced Eureka naam
          predicates:
            - Path=/api/orders/**
          filters:
            - name: RequestRateLimiter
              args:
                redis-rate-limiter.replenishRate: 10
        - id: payment-service
          uri: lb://PAYMENT-SERVICE
          predicates:
            - Path=/api/payments/**
            - Method=GET,POST        # sirf yeh methods

// Custom filter (Java DSL)
@Bean
RouteLocator routes(RouteLocatorBuilder b) {
  return b.routes()
    .route("orders", r -> r.path("/api/orders/**")
        .filters(f -> f.addRequestHeader("X-Gateway", "v1"))
        .uri("lb://ORDER-SERVICE"))
    .build();
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'microservices',
    question: 'What is a Circuit Breaker pattern? Explain Resilience4j usage.',
    answer:
      'A circuit breaker prevents cascading failures: when a downstream service keeps failing, stop hammering it and fail fast instead. States: CLOSED (normal — calls go through; failures counted), OPEN (threshold crossed — calls rejected instantly, no real request), HALF_OPEN (after a wait, a few trial calls — success → CLOSED, failure → OPEN). Resilience4j in Spring Boot: @CircuitBreaker(name="orderService", fallbackMethod="fallback") on methods. Related patterns: Retry (transient errors — try again with backoff), TimeLimiter (timeout per call), Bulkhead (limit concurrent calls — one slow service cannot eat all threads), RateLimiter. Always combine with monitoring — actuator exposes circuit breaker metrics.',
    hinglish:
      'Circuit breaker = ghar ka MCB fuse. Jab tak bijli theek hai, current jaari rehta hai (CLOSED). Short circuit hua to fuse turant kaat deta hai (OPEN) — poora ghar nahi jalta! Thodi der baad check karta hai ki line theek hui kya (HALF_OPEN) — haan to wapas chalu, nahi to doob kaat gaya. Microservices mein: payment service down hai to uspe 1000 requests maar ke apne resources waste mat karo — turant fail karo ya fallback response do (cached data / friendly error). Resilience4j ye pattern annotations se deta hai.',
    codeExample: `@Service
public class PaymentClient {

  @CircuitBreaker(name = "paymentService", fallbackMethod = "fallbackPayment")
  @Retry(name = "paymentService")
  @TimeLimiter(name = "paymentService")
  public CompletableFuture<PaymentResult> pay(Order order) {
    return CompletableFuture.supplyAsync(() ->
        restClient.post().body(order).retrieve().body(PaymentResult.class));
  }

  // Circuit OPEN hone pe ye chalega
  private CompletableFuture<PaymentResult> fallbackPayment(Order order, Throwable t) {
    return CompletableFuture.completedFuture(
        PaymentResult.queued(order)); // queue kar do, baad mein process
  }
}

// application.yml
resilience4j.circuitbreaker:
  instances:
    paymentService:
      slidingWindowSize: 10          # last 10 calls dekho
      failureRateThreshold: 50       # 50% fail = OPEN
      waitDurationInOpenState: 30s   # 30 sec baad HALF_OPEN trial
      permittedNumberOfCallsInHalfOpenState: 3`,
    difficulty: 'HARD',
  },
  {
    topic: 'microservices',
    question: 'How do microservices communicate with each other?',
    answer:
      'Two styles. Synchronous (request-response): REST (RestClient/WebClient — simple, human-readable, but caller blocks and waits), gRPC (protobuf, HTTP/2 — fast, strongly typed, good for internal service-to-service), GraphQL federation (client-driven aggregation). Async (message-driven): Kafka / RabbitMQ — producer publishes an event, consumers react independently; benefits: decoupling (consumer down does not break producer), buffering under load, natural event-driven flows (OrderPlaced → notify, invoice, analytics). Choose: sync for queries needing an immediate answer (get order status), async for state changes with side effects (order placed). Beware sync chains (A→B→C): latency adds up and one failure cascades — the Saga pattern handles distributed transactions via events/choreography.',
    hinglish:
      'Services aapas mein baat kaise karein — 2 tareeke: (1) Synchronous = phone call (poochho, turant jawab lo) — REST ya gRPC. Simple but line kharab ho to tang ho jaoge. (2) Asynchronous = letter/WhatsApp message (bhej do, jab free ho tab padhna) — Kafka/RabbitMQ. Fayda: receiver band ho to bhi sender ka kaam nahi rukta. Rule of thumb: turant jawab chahiye (order status) → sync. Kaam hua hai sabko batana hai (order place ho gaya → email bhejo, stock update karo) → async. Interview mein Saga pattern (distributed transaction) ka naam bhi le aao — bonus points.',
    codeExample: `// 1. SYNC — REST call (RestClient)
@Autowired RestClient restClient;

public OrderDto getOrder(Long id) {
  return restClient.get()
      .uri("http://order-service/api/orders/{id}", id)
      .retrieve()
      .body(OrderDto.class);
}

// 2. ASYNC — Kafka event publish
@Service
public class OrderService {
  private final KafkaTemplate<String, OrderEvent> kafka;

  public void placeOrder(Order order) {
    repo.save(order);
    kafka.send("order-events", 
        new OrderEvent("ORDER_PLACED", order.getId()));
    // OrderService ko farak nahi padta kaun sun raha hai
  }
}

// 3. ASYNC — consume
@KafkaListener(topics = "order-events")
public void onOrderEvent(OrderEvent event) {
  if (event.type().equals("ORDER_PLACED"))
    emailService.sendOrderConfirmation(event.orderId());
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'microservices',
    question: 'What is the Saga pattern for distributed transactions?',
    answer:
      'A saga is a sequence of local transactions — each service updates its own DB and publishes an event; the next service reacts. No distributed 2PC lock. If any step fails, compensating transactions undo previous steps. Two orchestration styles: (1) Choreography — services listen to each other\u2019s events, no central brain (simple for few steps, flow is hard to track as it grows), (2) Orchestration — a saga orchestrator commands each service and handles rollback (clear flow, central logic — use for complex sagas). Example: Order service creates order (PENDING) → Payment charges → Stock reserves → Order marked CONFIRMED; if payment fails → compensations: cancel order, release stock. Consistency model: eventual consistency. Spring tools: Eventuate, Axon, or plain Kafka + outbox pattern (write event + state in ONE local transaction to avoid the dual-write problem).',
    hinglish:
      'Problem: order + payment + stock — teen services, teen databases. Sab ek saath commit kaise ho? 2PC (two-phase commit) bahut heavy hai. Solution: Saga — step by step local transactions. Har step ke baad event: "payment done" → ab stock service apna kaam kare. Agar beech mein kuch FAIL ho to ulta khel (compensating transactions): order cancel, paisa wapas. Do styles: Choreography (har service khud react karti hai — WhatsApp group jaisa) vs Orchestration (ek manager sab ko order deta hai — shaadi ke planner jaisa). Consistency "eventual" hoti hai — thoda time mein sab settle ho jaata hai.',
    codeExample: `// Choreography example (Kafka events)

// Order Service
public Order placeOrder(OrderRequest req) {
  Order order = new Order(req, OrderStatus.PENDING);
  orderRepo.save(order);
  kafka.send("orders", new OrderEvent("ORDER_CREATED", order));
  return order;
}

// Payment Service
@KafkaListener(topics = "orders")
public void onOrderCreated(OrderEvent e) {
  try {
    paymentGateway.charge(e.order());
    kafka.send("payments", new PaymentEvent("PAYMENT_OK", e.orderId()));
  } catch (Exception ex) {
    kafka.send("payments", new PaymentEvent("PAYMENT_FAILED", e.orderId()));
  }
}

// Order Service — dono cases sune
@KafkaListener(topics = "payments")
public void onPayment(PaymentEvent e) {
  if (e.isOk()) markConfirmed(e.orderId());
  else markCancelled(e.orderId()); // COMPENSATION
}`,
    difficulty: 'HARD',
  },

  // ==================== TESTING / ACTUATOR / PERFORMANCE ====================
  {
    topic: 'testing-performance',
    question: 'How do you unit test a Spring Boot service? Mockito basics.',
    answer:
      'Unit test = test the class in isolation, dependencies mocked. Stack: JUnit 5 + Mockito (spring-boot-starter-test includes both). Approach: @ExtendWith(MockitoExtension.class), @Mock the repository, @InjectMocks the service, stub calls with when(...).thenReturn(...) / any() matchers, verify interactions with verify(repo, times(1)).save(...). Do NOT use @SpringBootTest for unit tests — it boots the whole context (slow, integration-level). Use AssertJ assertions (assertThat(x).isEqualTo(y)) — fluent and readable. Test naming: methodName_condition_expectedResult. Test all branches: success, not found, invalid input, edge cases. given-willReturn is BDD style alias of when-thenReturn.',
    hinglish:
      'Unit test = akela test. Service ko alag karke test karo, uski dependencies (repo, external calls) fake (mock) bana lo — asli DB nahi chahiye. Mockito ka magic: when(repo.findById(1L)).thenReturn(user) — matlab "jab repo 1L maange to ye user dikha dena, asli DB gaya tel lene". Phir verify() se check karo ki repo wala method call hua ya nahi. @SpringBootTest sirf integration testing ke liye — unit test ke liye use mat karo (10 guna slow hai).',
    codeExample: `@ExtendWith(MockitoExtension.class)
class UserServiceTest {

  @Mock UserRepository repo;      // fake dependency
  @InjectMocks UserService service; // real service, mocks injected

  @Test
  void getUser_validId_returnsUser() {
    // given
    when(repo.findById(1L)).thenReturn(Optional.of(new User("Ravi")));

    // when
    User result = service.getUser(1L);

    // then
    assertThat(result.getName()).isEqualTo("Ravi");
    verify(repo, times(1)).findById(1L);
  }

  @Test
  void getUser_notFound_throws() {
    when(repo.findById(99L)).thenReturn(Optional.empty());
    assertThatThrownBy(() -> service.getUser(99L))
        .isInstanceOf(ResourceNotFoundException.class);
  }
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'testing-performance',
    question: 'What is @SpringBootTest vs @WebMvcTest vs @DataJpaTest?',
    answer:
      '@SpringBootTest: full application context (all beans), DB as configured (or mock with @MockBean, or @Testcontainers for real DB). Slow — use for integration tests of the full flow. @WebMvcTest: loads ONLY the web layer — controllers, filters, JSON converters; services must be @MockBean. Pair with MockMvc: perform(get(...)).andExpect(status().isOk()). Fast and focused. @DataJpaTest: loads only JPA pieces — repositories, entity manager; auto-configures an embedded DB (H2) by default, each test runs in a rolled-back transaction. Also @JsonTest (serialization), @RestClientTest (client side). Slicing = test only the layer you care about — fast, focused failures.',
    hinglish:
      'Test layers ke hisaab se alag annotations: @SpringBootTest = poora app utha lo (slow but sab kuch real) — integration test ke liye. @WebMvcTest = sirf controller layer uthao (service ko @MockBean se replace karo) — API testing fast hai. @DataJpaTest = sirf database layer (repositories) — H2 in-memory DB apne aap mil jaata hai, har test ke baad rollback. Yaad rakho: har layer ka test slice alag hai — poora context har test mein uthana stupidity hai, slow test suite = koi test nahi likhega.',
    codeExample: `// Web layer only
@WebMvcTest(UserController.class)
class UserControllerTest {
  @Autowired MockMvc mvc;
  @MockBean UserService service; // service fake

  @Test
  void getUser_returns200() throws Exception {
    when(service.getUser(1L)).thenReturn(new UserDto(1L, "Ravi"));

    mvc.perform(get("/api/users/1"))
       .andExpect(status().isOk())
       .andExpect(jsonPath("$.name").value("Ravi"));
  }
}

// JPA layer only
@DataJpaTest
class UserRepositoryTest {
  @Autowired UserRepository repo;

  @Test
  void findByEmail_works() {
    repo.save(new User("ravi@x.com"));
    assertThat(repo.findByEmail("ravi@x.com")).isPresent();
    // har test ke baad auto-rollback
  }
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'testing-performance',
    question: 'What is Spring Boot Actuator? Which endpoints matter?',
    answer:
      'Actuator adds production-ready endpoints (spring-boot-starter-actuator) exposing health and metrics. Key endpoints: /actuator/health — liveness/readiness (Kubernetes probes love it; add details via management.endpoint.health.show-details=when-authorized), /actuator/metrics — counters, gauges, timers (JVM memory, GC, HTTP request stats), /actuator/info — build/git info, /actuator/env — environment properties (SENSITIVE — secure it), /actuator/loggers — change log levels at runtime without restart, /actuator/threaddump — deadlocks, /actuator/prometheus — metrics in Prometheus format for scraping. Security: only health is exposed over web by default; expose the rest via management.endpoints.web.exposure.include and protect them. Micrometer is the metrics facade underneath (SLF4J-for-metrics).',
    hinglish:
      'Actuator = app ke liye health checkup machine. Dependency add karo aur /actuator/health pe poochho: "app theek hai?" — {"status": "UP"} milega. Kubernetes/load balancer isi endpoint se check karte hain. /metrics pe sab numbers milte hain (memory, requests per second, GC). /loggers se bina restart ke log level change kar sakte ho (production debugging ka jaadu!). Warning: /env jaise endpoints sensitive hain — public mat chhodna, security lagao.',
    codeExample: `<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>

# application.yml
management:
  endpoints:
    web:
      exposure:
        include: health,metrics,info,prometheus,loggers
  endpoint:
    health:
      show-details: when-authorized
      probes:
        enabled: true   # Kubernetes liveness/readiness

# GET /actuator/health
# { "status": "UP",
#   "components": { "db": { "status": "UP" } } }

# Custom health check
@Component
public class PaymentHealth implements HealthIndicator {
  @Override
  public Health health() {
    return paymentGateway.ping()
        ? Health.up().build()
        : Health.down().withDetail("error", "gateway down").build();
  }
}`,
    difficulty: 'EASY',
  },
  {
    topic: 'testing-performance',
    question: 'How does caching work in Spring Boot? @Cacheable, @CacheEvict, @CachePut.',
    answer:
      'Spring Cache abstracts caching behind annotations; swap providers (Caffeine in-JVM, Redis distributed) without code changes. @Cacheable("products") — before executing, check the cache by key (default = all params), hit → return cached, miss → run method, store result. @CacheEvict — remove entries (allEntries = true for cache clear, e.g. after an update). @CachePut — always run the method and update the cache (refresh). @Caching groups multiple, @CacheConfig shares settings at class level. Keys via SpEL: key = "#id", condition = "#id > 100". Enable with @EnableCaching. Pitfalls: (1) cached method called via self-invocation bypasses the proxy — no caching, (2) cache only what is expensive AND frequently read, (3) TTLs matter — set expireAfterWrite (Caffeine) or Redis TTLs, (4) never cache mutable objects you hand out — callers may mutate shared cached state.',
    hinglish:
      'Caching = ek baar mehnat se answer nikala, board pe likh liya — agli baar poochho to seedha board se utha do (DB jaane ki zaroorat nahi). @Cacheable = "pehle cache dekho, mil gaya to method chalao hi mat". @CacheEvict = data badla to board saaf karo (purana galat jawab mat batate raho). @CachePut = method chalao AUR cache update karo. Provider: chhote app ke liye Caffeine (app ki memory mein), distributed/multi-instance ke liye Redis (sab instances share karein). Trap: cache TTL set karna mat bhoolna — infinite cache = stale data.',
    codeExample: `@EnableCaching  // main class pe
@SpringBootApplication
public class App { ... }

@Service
public class ProductService {

  @Cacheable(value = "products", key = "#id")
  public Product getProduct(Long id) {
    // pehli call pe chalega, uske baad cache se milega
    log.info("DB se laa raha hoon..."); 
    return repo.findById(id).orElseThrow();
  }

  @CachePut(value = "products", key = "#p.id")
  public Product update(Product p) {
    return repo.save(p); // method chalega + cache bhi update
  }

  @CacheEvict(value = "products", allEntries = true)
  public void clearCache() { } // sab products cache saaf

  @CacheEvict(value = "products", key = "#id")
  public void delete(Long id) { repo.deleteById(id); }
}`,
    difficulty: 'MEDIUM',
  },
  {
    topic: 'testing-performance',
    question: 'Common Spring Boot performance issues and how to fix them?',
    answer:
      'Top culprits: (1) N+1 queries — fix with JOIN FETCH/EntityGraph (biggest DB win), (2) missing pagination — findAll() on big tables = OOM; use Pageable, (3) lazy loading outside transactions — LazyInitializationException and accidental N+1 in views; fetch in service layer, return DTOs, (4) oversized JSON responses — use DTO projections (constructor expressions) instead of fat entities, (5) missing indexes — log slow queries (logging.level.org.hibernate.SQL=DEBUG + p6spy), add indexes on FK/join/filter columns, (6) no connection pool tuning — HikariCP defaults are sane; size = cores * 2 + effective_spindle, (7) synchronous external calls — parallelize with CompletableFuture or go async (WebClient), (8) no caching for hot reads — @Cacheable + Caffeine/Redis, (9) fat classpath scanning — keep packages tight, (10) unbounded threads in @Async — configure the executor pool. Measure first: Actuator metrics, JProfiler/VisualVM, slow query logs — never optimize blind.',
    hinglish:
      'Performance ke 5 sabse bade chor (fixed order mein check karo): (1) N+1 queries — JOIN FETCH karo, (2) bina pagination ke findAll() — table bada hua to app mar jayega, (3) EAGER fetch sab jagah — LAZY karo, jo chahiye explicitly lo, (4) DB indexes missing — slow query log on karo, index lagao, (5) koi caching nahi — jo data bar bar padha ja raha hai use cache karo. GOLDEN RULE (interview mein bolo): "Measure first, optimize second" — bina metric dekhe optimization = andhere mein teer.',
    codeExample: `# 1. Slow queries pakdo
logging:
  level:
    org.hibernate.SQL: DEBUG
    org.hibernate.orm.jdbc.bind: TRACE

# 2. HikariCP pool tuning
spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      connection-timeout: 3000

// 3. Parallel external calls
CompletableFuture<User> userF = 
    CompletableFuture.supplyAsync(() -> userService.get(id));
CompletableFuture<Orders> ordersF = 
    CompletableFuture.supplyAsync(() -> orderService.get(id));
// dono parallel — total time = max(t1, t2), not t1 + t2

// 4. DTO projection — sirf zaroori columns uthao
@Query("SELECT new com.app.dto.UserSummary(u.id, u.name) FROM User u")
List<UserSummary> findAllSummaries();`,
    difficulty: 'HARD',
  },
  {
    topic: 'testing-performance',
    question: 'What is async processing in Spring Boot? @Async and thread pools.',
    answer:
      '@Async makes a method run on a separate thread — the caller does not wait. Setup: @EnableAsync on a config class, @Async on the method (must be public, called from OUTSIDE the class — proxy limitation again). Return void for fire-and-forget or CompletableFuture<T> to compose results. By default it uses SimpleAsyncTaskExecutor (creates a NEW thread per call — dangerous under load!). Always define a ThreadPoolTaskExecutor bean with corePoolSize, maxPoolSize, queueCapacity, and a RejectedExecutionHandler (CallerRunsPolicy). For scheduled jobs: @EnableScheduling + @Scheduled(cron = "0 0 2 * * *"). For heavy background jobs consider message queues (Kafka/RabbitMQ) — @Async is in-process and dies with the app.',
    hinglish:
      '@Async = "ye kaam koi aur karega, main aage badhta hoon". Email bhejna hai? 5 second lagta hai? @Async lagao — user ka response turant milega, email background mein jayega. 3 rules yaad rakho: (1) method public hona chahiye, (2) same class se call kiya to kaam NAHI karega (proxy issue — @Transactional jaisa), (3) default thread pool bahut kharab hai (har call pe naya thread!) — apna ThreadPoolTaskExecutor bean zaroor define karo. Bada kaam hai to @Async ki jagah Kafka/RabbitMQ socho.',
    codeExample: `@EnableAsync
@SpringBootApplication
public class App { ... }

@Configuration
public class AsyncConfig {
  @Bean("taskExecutor")
  Executor taskExecutor() {
    ThreadPoolTaskExecutor ex = new ThreadPoolTaskExecutor();
    ex.setCorePoolSize(4);      # hamesha 4 threads ready
    ex.setMaxPoolSize(8);       # load pe max 8
    ex.setQueueCapacity(100);   # 100 kaam queue mein ruk sakte
    ex.setThreadNamePrefix("async-");
    ex.setRejectedExecutionHandler(
        new ThreadPoolExecutor.CallerRunsPolicy()); # overload = caller karega
    return ex;
  }
}

@Service
public class NotificationService {

  @Async("taskExecutor")
  public CompletableFuture<Void> sendEmail(String to, String msg) {
    mailClient.send(to, msg); // background thread pe
    return CompletableFuture.completedFuture(null);
  }
}`,
    difficulty: 'MEDIUM',
  },
]

async function main() {
  console.log('🌱 Seeding Spring Boot Prep database...')

  // Clear existing data
  await db.note.deleteMany()
  await db.progress.deleteMany()
  await db.question.deleteMany()
  await db.topic.deleteMany()
  await db.quizAttempt.deleteMany()

  // Insert topics
  for (const t of topics) {
    await db.topic.create({
      data: {
        slug: t.slug,
        name: t.name,
        description: t.description,
        icon: t.icon,
        color: t.color,
        roadmapStep: t.roadmapStep,
        order: t.order,
      },
    })
  }
  console.log(`✅ ${topics.length} topics created`)

  // Insert questions
  const topicMap = new Map(topics.map((t) => [t.slug, t]))
  for (const q of questions) {
    const topic = topicMap.get(q.topic)
    if (!topic) throw new Error(`Unknown topic: ${q.topic}`)
    await db.question.create({
      data: {
        topicId: (await db.topic.findUnique({ where: { slug: topic.slug } }))!.id,
        question: q.question,
        answer: q.answer,
        hinglish: q.hinglish,
        codeExample: q.codeExample ?? null,
        difficulty: q.difficulty,
      },
    })
  }
  console.log(`✅ ${questions.length} questions created`)

  const counts = await db.question.groupBy({
    by: ['difficulty'],
    _count: true,
  })
  console.log('📊 By difficulty:', counts)

  console.log('🎉 Done!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
