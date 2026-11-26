import type { SeedTopic } from './types'

export const s4: SeedTopic[] = [
  {
    name: '4. REST API Development',
    description: 'Controllers, DTOs, validation, global error handling, HTTP semantics, pagination, CORS, interceptors — building production APIs.',
    color: 'cyan',
    icon: 'globe',
    order: 4,
    questions: [
      {
        question: `@Controller vs @RestController — what changes in the response flow?`,
        answer: `~@Controller~ is for **HTML pages** — the method returns a *view name*, and a ViewResolver turns it into a page.

~@RestController~ = ==@Controller + @ResponseBody==:
- Return objects go **straight into the response body**
- **Jackson** serializes them to JSON
- No view resolution at all — built for APIs`,
        answerHi: `~@Controller~ HTML pages ke liye hai — method *view name* return karta hai, ViewResolver use page mein badalta hai.

~@RestController~ = ==@Controller + @ResponseBody==:
- Return object seedha **response body** mein jaata hai
- **Jackson** use JSON bana deta hai
- View ka koi chakkar nahi — APIs ke liye bana hai`,
        explanation: `### Think of it like a restaurant

- **@Controller** is the *dine-in waiter*. He takes your order to the kitchen and returns a **fully plated dish** — a decorated HTML page.
- **@RestController** is the *takeaway counter*. Food goes **straight into a box** — raw JSON, no plating, no table.

### What actually happens

With ~@Controller~:

1. The method returns a string like ~"users"~ — a **view name**, not data
2. A **ViewResolver** (the kitchen) finds the template, e.g. ~users.html~
3. A full HTML page goes back to the browser

With ~@RestController~:

1. ~@ResponseBody~ on the class tells Spring: *"whatever the method returns IS the body"*
2. **HttpMessageConverters** pick the right serializer — **Jackson** for JSON (chosen by content negotiation)
3. Your object becomes JSON and leaves. ==No view resolution ever happens.==

### Side by side

| | @Controller | @RestController |
|---|---|---|
| Built for | Server-rendered HTML | REST APIs |
| Return value | View name (template) | Data → JSON body |
| Uses ViewResolver | Yes | No |
| Uses Jackson | Only with @ResponseBody | Always |
| Typical consumer | Browser | Angular / React / mobile |

### The hybrid trick

You can mix them: a ~@Controller~ where a few methods carry ~@ResponseBody~.
That gives HTML pages + a couple of JSON endpoints in one class. Rarely needed today.

> INTERVIEW: "How do I lock one endpoint to JSON?" — add ~produces = MediaType.APPLICATION_JSON_VALUE~ to the mapping. It fixes the response type per endpoint and shows up in the docs.`,
        explanationHi: `### Restaurant ki tarah socho

- **@Controller** = *dine-in waiter*. Order leta hai, kitchen jaata hai, aur **poori plate sajaa kar** lautaata hai — ek decorated HTML page.
- **@RestController** = *takeaway counter*. Khaana **seedha dabbe mein** — raw JSON, no plating.

### Asal mein kya hota hai

~@Controller~ ke saath:

1. Method ~"users"~ jaisa string return karta hai — ye **view name** hai, data nahi
2. **ViewResolver** (kitchen) template dhoondta hai, jaise ~users.html~
3. Browser ko poora HTML page milta hai

~@RestController~ ke saath:

1. Class pe ~@ResponseBody~ Spring ko bolta hai: *"method jo return kare wahi body hai"*
2. **HttpMessageConverters** sahi serializer chunte hain — JSON ke liye **Jackson** (content negotiation se)
3. Object JSON ban ke nikal jaata hai. ==View resolution kabhi hota hi nahi.==

### Side by side

| | @Controller | @RestController |
|---|---|---|
| Kis liye | Server-rendered HTML | REST APIs |
| Return value | View name (template) | Data → JSON body |
| ViewResolver | Haan | Nahi |
| Jackson | Sirf @ResponseBody ke saath | Hamesha |
| Consumer kaun | Browser | Angular / React / mobile |

### Hybrid trick

Mix bhi kar sakte ho: ~@Controller~ jisme kuch methods pe ~@ResponseBody~ laga ho.
Ek class mein HTML pages + thode JSON endpoints. Aaj kal zaroorat nahi padti.

> INTERVIEW: "Ek endpoint pe JSON lock kaise karu?" — mapping pe ~produces = MediaType.APPLICATION_JSON_VALUE~ laga do. Response type per endpoint fix ho jaata hai.`,
        diagram: `   @Controller              @RestController
   return "users"           return userDto
        │                        │
        ▼                        ▼
   ViewResolver            HttpMessageConverter
   picks users.html        Jackson: object → JSON
        │                        │
        ▼                        ▼
   full HTML page          raw JSON body
   (server-rendered)       (no view involved)`,
        memoryHook: `@RestController = JSON machine. @Controller = HTML page machine.`,
        hint: `Which extra annotation turns @Controller into @RestController?`,
        tags: 'rest, frequently-asked',
        difficulty: 'EASY',
      },
      {
        question: `@PathVariable vs @RequestParam vs @RequestBody vs @RequestHeader — when is each used?`,
        answer: `Four annotations, four slots:

- ~@PathVariable~ — value **from the URL path**: ~/users/42/orders~ → ~userId = 42~ (identity)
- ~@RequestParam~ — **query string**: ~?page=2&sort=date~ (filters, paging, sorting)
- ~@RequestBody~ — the **request body** (POST/PUT JSON) bound to a DTO
- ~@RequestHeader~ — **headers** like ~Authorization~ or ~X-Trace-Id~ (context)

==Path = who. Query = modifiers. Body = data. Header = context.==`,
        answerHi: `Chaar annotations, chaar slots:

- ~@PathVariable~ — **URL path se**: ~/users/42/orders~ → ~userId = 42~ (identity)
- ~@RequestParam~ — **query string se**: ~?page=2&sort=date~ (filter, paging, sort)
- ~@RequestBody~ — **request body** (POST/PUT JSON) DTO mein bind hota hai
- ~@RequestHeader~ — **headers** jaise ~Authorization~ ya ~X-Trace-Id~ (context)

==Path = kaun. Query = modifiers. Body = data. Header = context.==`,
        explanation: `### Think of sending a courier

- The **flat number** is part of the *address itself* → ~@PathVariable~. It identifies THE parcel.
- The note "**deliver after 5 PM**" hangs after the address → ~@RequestParam~
- The **actual stuff inside the box** → ~@RequestBody~
- The **"FRAGILE" sticker** on the outside → ~@RequestHeader~

### The design principle (say this line in interviews)

==Identity in the path, modifiers in the query, data in the body, context in the headers.==

- ~@PathVariable~: ~/users/{userId}/orders~ — which user? **Identity**
- ~@RequestParam~: ~?page=0&status=PAID~ — filtering, sorting, paging. **Modifiers**
- ~@RequestBody~: the JSON payload — actual data, bound to a DTO
- ~@RequestHeader~: ~Authorization~, ~X-Trace-Id~, ~Accept~ — request context
- Bonus: ~@CookieValue~ reads cookies; a ~Map<String,String>~ parameter captures them all

### Side by side

| Annotation | Reads from | Example | Typical use |
|---|---|---|---|
| @PathVariable | URL path segment | /users/42 | Resource identity |
| @RequestParam | Query string | ?page=2 | Filters, paging, sorting |
| @RequestBody | Request body | {"name":"Asha"} | POST/PUT payloads |
| @RequestHeader | Headers | Authorization: Bearer... | Auth, tracing, context |

### Two gotchas worth knowing

- Spring 6 can **infer parameter names** (the ~-parameters~ compile flag) — but stay explicit (~@RequestParam("q")~) if your build may strip names
- ~@RequestBody~ can appear **at most once** — a request has only one body

> TIP: In the code below, notice ~defaultValue = "0"~ — it makes a query param optional with a fallback. ~required = false~ + a null check is the other style.`,
        explanationHi: `### Courier bhejne ki tarah socho

- **Flat number** address ka hissa hai → wahi ~@PathVariable~ hai. Ye THE parcel ko pehchanta hai.
- "**5 baje ke baad deliver karo**" wali extra line → ~@RequestParam~
- **Dabbe ke andar ka saamagri** → ~@RequestBody~
- Bahar laga **"FRAGILE" sticker** → ~@RequestHeader~

### Design principle (interview mein ye line bolo)

==Path mein identity, query mein modifiers, body mein data, headers mein context.==

- ~@PathVariable~: ~/users/{userId}/orders~ — kaunsa user? **Identity**
- ~@RequestParam~: ~?page=0&status=PAID~ — filter, sort, paging. **Modifiers**
- ~@RequestBody~: JSON payload — asli data, DTO mein bind hota hai
- ~@RequestHeader~: ~Authorization~, ~X-Trace-Id~, ~Accept~ — request ka context
- Bonus: ~@CookieValue~ cookies padhta hai; ~Map<String,String>~ parameter sab le leta hai

### Side by side

| Annotation | Kahan se | Example | Use |
|---|---|---|---|
| @PathVariable | URL path segment | /users/42 | Resource identity |
| @RequestParam | Query string | ?page=2 | Filter, paging, sort |
| @RequestBody | Request body | {"name":"Asha"} | POST/PUT payload |
| @RequestHeader | Headers | Authorization: Bearer... | Auth, tracing |

### Do gotchas

- Spring 6 parameter names **infer** kar sakta hai (~-parameters~ compile flag) — par build names strip kare toh explicit likho (~@RequestParam("q")~)
- ~@RequestBody~ **max ek baar** aa sakta hai — request ka sirf ek body hota hai

> TIP: Neeche ke code mein ~defaultValue = "0"~ dekho — query param optional ban jaata hai fallback ke saath. ~required = false~ + null check dusra style hai.`,
        diagram: `URL:  GET /users/42/orders?page=0&status=PAID

  /users/42/orders   → WHO: user 42's orders
      └ 42 → @PathVariable userId

  ?page=0&status=PAID → modifiers: filter/paging
      └ page, status → @RequestParam

Header:  Authorization: Bearer xyz → @RequestHeader
Body:    {"itemId": 7}             → @RequestBody`,
        memoryHook: `Path = who. Query = modifiers. Body = data. Header = context.`,
        hint: `Where does the resource identifier conventionally live?`,
        tags: 'rest, frequently-asked',
        difficulty: 'EASY',
        codeExample:
          '@GetMapping("/users/{userId}/orders")\nList<OrderDto> list(@PathVariable Long userId,\n                    @RequestParam(defaultValue = "0") int page,\n                    @RequestParam(required = false) String status,\n                    @RequestHeader(value = "X-Trace-Id", required = false) String traceId)',
      },
      {
        question: `Why should you never expose JPA entities directly as REST responses?`,
        answer: `An entity is your **DB shape** — exposing it leaks and breaks:

- **Lazy fields explode** — ~LazyInitializationException~, infinite JSON recursion
- **Internals leak** — ~id~, ~version~, audit data
- **Clients can write forbidden fields** (~isAdmin~) — the *mass assignment* attack
- **API gets glued to the DB schema** — rename a column, break every client

==Fix: request DTOs with validation, response DTOs with exactly your contract.==`,
        answerHi: `Entity tumhara **DB ka shape** hai — use expose karna risky hai:

- **Lazy fields phat jaate hain** — ~LazyInitializationException~, infinite JSON recursion
- **Internals leak** — ~id~, ~version~, audit data
- **Client forbidden fields likh sakte hain** (~isAdmin~) — *mass assignment* attack
- **API DB schema se chipak jaati hai** — column rename, sab clients toot gaye

==Fix: request DTOs (validation ke saath), response DTOs (sirf wahi fields jo promise kiye).==`,
        explanation: `### Think of it like your home vs its photo

- Your **entity** is your *home* — bedrooms, wallet, passwords, everything inside
- A **DTO** (Data Transfer Object) is the *photo* you send guests — only what you want them to see

You would never hand a stranger your house keys. ==Don't hand clients your entities.==

### What actually goes wrong

- **Lazy loading crashes**: Jackson serializes the entity outside the transaction. Lazy fields try to load → ~LazyInitializationException~
- **Infinite recursion**: ~User → Orders → User → Orders~... the JSON never ends (until StackOverflow)
- **Mass assignment**: client sends ~"isAdmin": true~ in the JSON. Bind the entity directly and you just promoted a stranger
- **Accidental DB writes**: serialization calls getters, getters trigger lazy loads — surprise queries
- **Contract lock-in**: rename ~name~ to ~fullName~ in the DB → every mobile app crashes

### Entity vs DTO — who goes where

| Layer | Allowed to touch | Never touches |
|---|---|---|
| Controller | DTOs (in + out) | Entities |
| Service | DTOs + entities | — |
| Repository | Entities | — |
| Client | JSON matching DTOs | Your tables |

### The fix in one look

Request DTOs carry ~@Valid~ constraints. Response DTOs (records are perfect here) expose exactly the promised fields. Map between them in the service or a ~from()~ factory — see the code example.

> WARNING: The #1 real-world incident here is mass assignment. Bind request JSON to a **DTO**, never to an entity — no exceptions.`,
        explanationHi: `### Ghar aur uski photo ki tarah socho

- **Entity** tumhara *ghar* hai — bedroom, wallet, passwords, sab kuch andar
- **DTO** (Data Transfer Object) wahi *photo* hai jo guests ko bhejte ho — sirf jo dikhana chahte ho

Ajnabi ko ghar ki chaabi nahi dete. ==Clients ko entities nahi dete.==

### Asal mein kya tootta hai

- **Lazy loading crash**: Jackson entity ko transaction ke bahar serialize karta hai. Lazy fields load hone ki koshish karte hain → ~LazyInitializationException~
- **Infinite recursion**: ~User → Orders → User → Orders~... JSON khatam nahi hota (StackOverflow tak)
- **Mass assignment**: client JSON mein ~"isAdmin": true~ bhej deta hai. Entity directly bind ki toh seedha asli admin bana diya
- **Accidental DB writes**: serialization getters call karta hai, getters lazy load trigger karte hain — achanak queries
- **Contract lock-in**: DB mein ~name~ ko ~fullName~ kiya → har mobile app crash

### Entity vs DTO — kaun kahan

| Layer | Chhoo sakta hai | Kabhi nahi |
|---|---|---|
| Controller | DTOs (in + out) | Entities |
| Service | DTOs + entities | — |
| Repository | Entities | — |
| Client | DTO jaisa JSON | Tumhari tables |

### Ek nazar mein fix

Request DTOs pe ~@Valid~ constraints. Response DTOs (records perfect hain) sirf promised fields dete hain. Service ya ~from()~ factory mein map karo — code example dekho.

> WARNING: Sabse common real-world ghatna mass assignment hai. Request JSON hamesha **DTO** se bind karo, entity se kabhi nahi — no exceptions.`,
        diagram: `   Client
     │  JSON in/out (DTO shape)
     ▼
   Controller      ── speaks DTO only
     │  DTO
     ▼
   Service         ── maps DTO <-> Entity
     │  entity
     ▼
   Repository      ── speaks Entity only
     │
     ▼
   Database

   entities never go above the Service`,
        memoryHook: `Entity = DB shape, DTO = API shape. Never let clients see or steer your tables.`,
        hint: `What happens when Jackson serializes a lazy proxy?`,
        tags: 'rest, frequently-asked, security',
        difficulty: 'MEDIUM',
        codeExample:
          'public record UserResponse(Long id, String name, String email) {\n  static UserResponse from(User u) {\n    return new UserResponse(u.getId(), u.getName(), u.getEmail());\n  }\n}\n// request DTO with validation\npublic record CreateUserRequest(\n  @NotBlank @Size(max = 50) String name,\n  @NotBlank @Email String email) {}',
      },
      {
        question: `How does Bean Validation work in Spring — @Valid, constraint annotations, and what exception surfaces?`,
        answer: `Put **constraint annotations** on DTO fields (~@NotBlank~, ~@Email~, ~@Size~, ~@Min~), then add ~@Valid~ on the controller parameter.

- Spring validates **before the method runs**
- Failure throws ~MethodArgumentNotValidException~ → **HTTP 400** by default
- Nested objects: ~@Valid~ on the field; cross-field rules: class-level constraints

==Bean validation checks SHAPE ("is it an email?"), not STATE ("is this email taken?").==`,
        answerHi: `DTO fields pe **constraint annotations** lagao (~@NotBlank~, ~@Email~, ~@Size~, ~@Min~), phir controller parameter pe ~@Valid~.

- Spring method **chalne se pehle** validate karta hai
- Fail hone pe ~MethodArgumentNotValidException~ → default mein **HTTP 400**
- Nested objects ke liye field pe ~@Valid~; cross-field rules ke liye class-level constraint

==Bean validation SHAPE check karta hai ("email hai ya nahi?"), STATE nahi ("ye email taken hai?").==`,
        explanation: `### Think of it like a party bouncer

- The **DTO annotations** (~@Email~, ~@Size~) are the *rules on the guest list*: "ID needed, dress code, no plus-ones"
- ~@Valid~ is you telling the bouncer: *"please actually check this guest before letting them in"*
- If the check fails, the guest never reaches the party — your method **never runs**

### What actually happens, step by step

1. Request JSON arrives and binds to the DTO
2. Spring sees ~@Valid~ on the parameter and runs every constraint
3. All pass → your handler method runs normally
4. Any fails → ~MethodArgumentNotValidException~ → ==HTTP 400, before your code even runs==

### The constraint toolbox

| Annotation | Checks |
|---|---|
| @NotNull | Field is present (can still be "") |
| @NotBlank | Not null AND has non-space text |
| @Size(min=, max=) | String/collection length |
| @Min / @Max | Number range |
| @Email | Looks like an email |
| @Pattern(regexp=) | Matches a regex |
| @Past / @Future | Date is in the past/future |

Careful — the classic trap: ~@NotNull~ lets ~""~ through, ~@NotBlank~ doesn't.

### Beyond single fields

- Nested objects: put ~@Valid~ on the field inside the DTO
- Lists: ~List<@Valid Item>~ validates each element
- Cross-field rules (password must match confirmPassword): write a **class-level constraint**
- Messages support i18n via ~ValidationMessages.properties~
- Need manual validation? Inject ~Validator~ and call ~validate()~ yourself

> TIP: "Is this email already taken?" is NOT bean validation — that needs the database. Throw a custom exception from the service and handle it in your advice. ==Shape = validator, state = service.==`,
        explanationHi: `### Party bouncer ki tarah socho

- DTO ke **annotations** (~@Email~, ~@Size~) *guest list ke rules* hain: "ID chahiye, dress code hai"
- ~@Valid~ bouncer ko kehta hai: *"is guest ko andar jaane se pehle check karo"*
- Check fail → guest party tak pahunchta hi nahi — tumhara method **kabhi chalta nahi**

### Step by step kya hota hai

1. Request JSON aake DTO mein bind hota hai
2. Spring parameter pe ~@Valid~ dekh kar saari constraints chalata hai
3. Sab pass → handler method normal chalta hai
4. Koi fail → ~MethodArgumentNotValidException~ → ==HTTP 400, tumhara code chalne se pehle==

### Constraint toolbox

| Annotation | Kya check karta hai |
|---|---|
| @NotNull | Field null nahi ("" chal sakta hai) |
| @NotBlank | Null nahi AND kuch text ho |
| @Size(min=, max=) | String/collection ki length |
| @Min / @Max | Number range |
| @Email | Email jaisa dikhe |
| @Pattern(regexp=) | Regex se match |
| @Past / @Future | Date past/future mein ho |

Careful — classic trap: ~@NotNull~ mein ~""~ pass ho jaata hai, ~@NotBlank~ mein nahi.

### Single field se aage

- Nested objects: DTO ke andar field pe ~@Valid~
- Lists: ~List<@Valid Item>~ — har element check hota hai
- Cross-field rules (password confirmPassword se match kare): **class-level constraint** likho
- Messages i18n ke liye ~ValidationMessages.properties~ se aa sakte hain
- Manual validation chahiye? ~Validator~ inject karo aur khud ~validate()~ bulao

> TIP: "Ye email already taken hai?" bean validation NAHI hai — wo DB maangta hai. Service se custom exception phenko aur advice mein handle karo. ==Shape = validator, state = service.==`,
        diagram: `POST /signup  {"name":"", "email":"nope"}
      │
      ▼
  binds to SignupRequest DTO
      │
      ▼
  @Valid → Spring runs constraints
      │
      ├── all pass ──> handler runs
      │
      └── any fail ──> MethodArgument
                       NotValidException
                       → 400, method
                       never runs`,
        memoryHook: `Constraints on the DTO, @Valid on the door. Shape = validator, state = service.`,
        hint: `Which exception does a failed @RequestBody validation throw?`,
        tags: 'rest, validation, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          'public record SignupRequest(\n  @NotBlank String name,\n  @Email @NotBlank String email,\n  @Size(min = 8) String password) {}\n\n@PostMapping("/signup")\nUserResponse signup(@Valid @RequestBody SignupRequest req)',
      },
      {
        question: `How do you write a custom validator annotation?`,
        answer: `Three pieces, one stamp:

1. The **annotation** (e.g. ~@Phone~) with ~@Constraint(validatedBy = PhoneValidator.class)~ plus ~message~, ~groups~, ~payload~
2. The **validator class** implementing ~ConstraintValidator<Phone, String>~ with ~isValid()~
3. Use ~@Phone~ on any field or parameter

==Spring can inject beans into validators — so isValid() can even query the DB (@UniqueEmail).==`,
        answerHi: `Teen pieces, ek stamp:

1. **Annotation** (jaise ~@Phone~) jisme ~@Constraint(validatedBy = PhoneValidator.class)~ aur ~message~, ~groups~, ~payload~
2. **Validator class** jo ~ConstraintValidator<Phone, String>~ implement kare, ~isValid()~ ke saath
3. Kisi bhi field pe ~@Phone~ laga do

==Spring validators ke andar beans inject kar sakta hai — isValid() DB bhi query kar sakta hai (@UniqueEmail).==`,
        explanation: `### Think of making your own rubber stamp

- The **annotation** is the *stamp design* — just a marker, no logic
- The **validator class** is the *person holding the stamp* — they inspect each document and decide
- ~@Constraint(validatedBy = ...)~ is the *glue* — it says which person owns which stamp

### The three pieces

1. **Define the annotation** — ~@Target~ says where it can go, ~@Retention(RUNTIME)~ keeps it visible at runtime. Link the validator with ~@Constraint(validatedBy = PhoneValidator.class)~
2. **Write the validator** — implement ~ConstraintValidator<Phone, String>~; the logic lives in ~isValid(value, context)~
3. **Use it** — put ~@Phone~ on a DTO field, right next to built-in ~@NotBlank~

| Piece | Its job |
|---|---|
| ~@Phone~ annotation | The marker Spring looks for |
| ~PhoneValidator~ class | The logic — ~isValid()~ says yes or no |
| ~@Constraint(validatedBy=...)~ | The link between the two |

Every custom annotation must carry three mandatory attributes: ~message()~, ~groups()~, ~payload()~ — copy them from the example.

### Why this is powerful

- ConstraintValidator instances are **Spring beans** when managed by Spring
- So ~isValid()~ can ~@Autowired~ a repository — ==that is exactly how @UniqueEmail checks the DB==
- Works everywhere bean validation works: DTOs, ~@RequestParam~, service methods

### The DB-check trade-off

A validator that queries the DB adds **one extra query per request** on that endpoint. On hot paths:

- Prefer a **unique index** + catch ~DataIntegrityViolationException~
- Cross-field rule (endDate > startDate)? Put the constraint at **class level**, with the whole object as the type

> WARNING: ~isValid~ returning ~true~ for ~null~ is intentional — leave null-checking to ~@NotNull~. One annotation, one job.`,
        explanationHi: `### Apna rubber stamp banana samjho

- **Annotation** *stamp ka design* hai — bas marker, koi logic nahi
- **Validator class** *stamp pakadne wala aadmi* hai — wo har document dekhta hai, decision leta hai
- ~@Constraint(validatedBy = ...)~ *glue* hai — batata hai kaunsa aadmi kaunsa stamp sambhalta hai

### Teen pieces

1. **Annotation banao** — ~@Target~ batata hai kahan lagega, ~@Retention(RUNTIME)~ runtime pe dikhaega. ~@Constraint(validatedBy = PhoneValidator.class)~ se validator jodo
2. **Validator likho** — ~ConstraintValidator<Phone, String>~ implement karo; logic ~isValid(value, context)~ mein
3. **Use karo** — DTO field pe ~@Phone~ laga do, built-in ~@NotBlank~ ke bagal mein

| Piece | Kaam |
|---|---|
| ~@Phone~ annotation | Marker jo Spring dhoondhta hai |
| ~PhoneValidator~ class | Logic — ~isValid()~ haan ya na bolta hai |
| ~@Constraint(validatedBy=...)~ | Dono ke beech ka link |

Har custom annotation ke teen mandatory attributes: ~message()~, ~groups()~, ~payload()~ — example se copy kar lo.

### Ye powerful kyun hai

- ConstraintValidator instances Spring mein **beans** hote hain
- Matlab ~isValid()~ ke andar repository ~@Autowired~ ho sakti hai — ==yahi @UniqueEmail ka tarika hai==
- Kahin bhi kaam karta hai jahan bean validation chalta hai: DTOs, ~@RequestParam~, service methods

### DB-check wala trade-off

Validator jo DB query karta hai, us endpoint pe **har request ek extra query**. Hot paths pe:

- **Unique index** + ~DataIntegrityViolationException~ pakdo — better
- Cross-field rule (endDate > startDate)? Constraint **class level** pe rakho, poora object type ban jaata hai

> WARNING: ~isValid~ ka ~null~ ke liye ~true~ return karna jaanbujhkar hai — null-check ~@NotNull~ ka kaam hai. Ek annotation, ek kaam.`,
        diagram: `  @Phone   (the stamp: just a marker)
     │
     │  glued by @Constraint(
     │    validatedBy = PhoneValidator.class)
     ▼
  PhoneValidator
  implements ConstraintValidator
             <Phone, String>
     │
     ▼
  isValid("+919876543210")
     ├── matches regex → true
     └── null → true (@NotNull's job)`,
        memoryHook: `Annotation + validator class + @Constraint link. Spring beans inside = DB checks possible.`,
        hint: `Which interface does the validator class implement?`,
        tags: 'rest, validation',
        difficulty: 'HARD',
        codeExample:
          '@Target({FIELD, PARAMETER})\n@Retention(RUNTIME)\n@Constraint(validatedBy = PhoneValidator.class)\npublic @interface Phone {\n  String message() default "invalid phone";\n  Class<?>[] groups() default {};\n  Class<? extends Payload>[] payload() default {};\n}\npublic class PhoneValidator implements ConstraintValidator<Phone, String> {\n  public boolean isValid(String v, ConstraintValidatorContext ctx) {\n    return v == null || v.matches("\\\\+?[0-9]{10,15}");\n  }\n}',
      },
      {
        question: `Design a global error handling strategy with @RestControllerAdvice. What structure should an error response have?`,
        answer: `One class catches exceptions from **all controllers** and returns consistent JSON:

- ~@RestControllerAdvice~ on the class, ~@ExceptionHandler(X.class)~ per method
- ~MethodArgumentNotValidException~ → **400** + field errors, ~NotFoundException~ → **404**, ~ConflictException~ → **409**, fallback → **500** (no stack trace)
- Response shape: ~{ timestamp, status, error, message, path, traceId, fieldErrors[] }~

==One stable error format everywhere + traceId for logs, never leak internals.==`,
        answerHi: `Ek class **saare controllers** ki exceptions pakad kar consistent JSON return karti hai:

- Class pe ~@RestControllerAdvice~, har method pe ~@ExceptionHandler(X.class)~
- ~MethodArgumentNotValidException~ → **400** + field errors, ~NotFoundException~ → **404**, ~ConflictException~ → **409**, fallback → **500** (no stack trace)
- Response shape: ~{ timestamp, status, error, message, path, traceId, fieldErrors[] }~

==Har jagah ek hi error format + logs ke liye traceId, internals kabhi leak nahi.==`,
        explanation: `### Think of a restaurant complaint desk

- Without a desk: every waiter handles complaints differently — one shouts, one hides, one cries. Clients get confused.
- With a **complaint desk** (~@RestControllerAdvice~): every complaint gets the same form, same tone, same process
- ==One desk, one response format, every controller.==

### How it flows

1. A controller method throws ~NotFoundException("user 42")~
2. Spring scans the ~@ExceptionHandler~ methods inside the advice
3. The matching method builds an ~ApiError~ and returns ~404~
4. The client always sees the **same JSON shape**, whatever went wrong

Scope choices worth knowing:

- ~@ExceptionHandler~ inside one controller = local to that controller
- ~@RestControllerAdvice~ = global, all controllers at once
- Body vs query-param validation fail with different exceptions (~MethodArgumentNotValidException~ vs ~BindException~) — map both

### The mapping you should be able to recite

| Exception | Status | Typical case |
|---|---|---|
| MethodArgumentNotValidException | 400 | DTO validation failed |
| NotFoundException (custom) | 404 | Resource missing |
| ConflictException (custom) | 409 | Duplicate email, version clash |
| AccessDeniedException | 403 | Not allowed |
| Exception (catch-all) | 500 | Server bug — log, don't expose |

### The response shape that works

~~~
{
  "timestamp": "2024-05-01T10:15:30Z",
  "status": 404,
  "error": "Not Found",
  "message": "user 42 not found",
  "path": "/api/users/42",
  "traceId": "a1b2c3",
  "fieldErrors": []
}
~~~

- Clients write **one parser** for every error
- ~traceId~ links the error to your logs — support will love you
- Spring 6 alternative: RFC 7807 ~ProblemDetail~ (enable ~spring.mvc.problemdetails.enabled=true~)

> WARNING: Never send SQL fragments, class names or stack traces to clients. Log the details server-side with the traceId; give the client a clean message.`,
        explanationHi: `### Restaurant complaint desk ki tarah socho

- Desk nahi hai: har waiter apne style se shikayat sambhalta hai — ek chillata hai, ek chupata hai. Client confuse.
- **Complaint desk** (~@RestControllerAdvice~) hai: har shikayat ko same form, same tone, same process
- ==Ek desk, ek response format, har controller.==

### Flow kaise chalta hai

1. Controller method ~NotFoundException("user 42")~ phenkta hai
2. Spring advice ke ~@ExceptionHandler~ methods scan karta hai
3. Match hone wala method ~ApiError~ banata hai aur ~404~ return karta hai
4. Client ko hamesha **wahi JSON shape** dikhti hai, kuch bhi galat ho

Scope choices:

- Ek controller ke andar ~@ExceptionHandler~ = sirf us controller ke liye
- ~@RestControllerAdvice~ = global, saare controllers
- Body vs query-param validation alag exceptions dete hain (~MethodArgumentNotValidException~ vs ~BindException~) — dono map karo

### Ye mapping ratt lo

| Exception | Status | Typical case |
|---|---|---|
| MethodArgumentNotValidException | 400 | DTO validation fail |
| NotFoundException (custom) | 404 | Resource missing |
| ConflictException (custom) | 409 | Duplicate email, version clash |
| AccessDeniedException | 403 | Allowed nahi |
| Exception (catch-all) | 500 | Server bug — log karo, dikhao nahi |

### Jo response shape kaam karta hai

~~~
{
  "timestamp": "2024-05-01T10:15:30Z",
  "status": 404,
  "error": "Not Found",
  "message": "user 42 not found",
  "path": "/api/users/42",
  "traceId": "a1b2c3",
  "fieldErrors": []
}
~~~

- Clients har error ke liye **ek parser** likhte hain
- ~traceId~ error ko logs se jodta hai — support team khush
- Spring 6 option: RFC 7807 ~ProblemDetail~ (~spring.mvc.problemdetails.enabled=true~)

> WARNING: Clients ko SQL, class names ya stack traces kabhi mat bhejo. Details traceId ke saath server pe log karo; client ko clean message do.`,
        diagram: `  any controller throws
           │
           ▼
  @RestControllerAdvice catches
           │
           ▼
  @ExceptionHandler matches
           │
   ┌───────┼──────────┬────────────┐
   ▼       ▼          ▼            ▼
NotFound Conflict  NotValid    Exception
   │       │          │            │
  404    409        400          500
   └───────┴──────────┴────────────┘
                 │
                 ▼
      same ApiError JSON shape`,
        memoryHook: `One advice to rule all errors. Stable JSON shape. traceId for support, no stack leaks.`,
        hint: `Which annotation class-level catches exceptions from ALL controllers?`,
        tags: 'rest, frequently-asked, error-handling',
        difficulty: 'MEDIUM',
        codeExample:
          '@RestControllerAdvice\npublic class GlobalExceptionHandler {\n  @ExceptionHandler(NotFoundException.class)\n  ResponseEntity<ApiError> notFound(NotFoundException ex, HttpServletRequest req) {\n    return ResponseEntity.status(404).body(\n      new ApiError(404, ex.getMessage(), req.getRequestURI()));\n  }\n  @ExceptionHandler(MethodArgumentNotValidException.class)\n  ResponseEntity<ApiError> invalid(MethodArgumentNotValidException ex) {\n    var fields = ex.getBindingResult().getFieldErrors().stream()\n      .map(f -> new FieldError(f.getField(), f.getDefaultMessage())).toList();\n    return ResponseEntity.badRequest().body(new ApiError(400, "validation failed", fields));\n  }\n}',
      },
      {
        question: `When do you return which HTTP status code? (200/201/204/400/401/403/404/409/422/429/500)`,
        answer: `Quick map:

- **200** OK (GET/PUT success), **201** Created (POST + ~Location~ header), **204** No Content (DELETE)
- **400** malformed/validation, **401** not logged in, **403** logged in but not allowed, **404** missing, **409** conflict, **422** business rule, **429** rate limit (+ ~Retry-After~)
- **500** my bug, **503** down/maintenance

==401 = "who are you?", 403 = "I know you — but no."==`,
        answerHi: `Quick map:

- **200** OK (GET/PUT success), **201** Created (POST + ~Location~ header), **204** No Content (DELETE)
- **400** galat request/validation, **401** login nahi, **403** login hai par allowed nahi, **404** nahi mila, **409** conflict, **422** business rule, **429** rate limit (+ ~Retry-After~)
- **500** mera bug, **503** server down

==401 = "kaun ho tum?", 403 = "jaanta hoon, phir bhi nahi."==`,
        explanation: `### Think of a doctor's one-line replies

Status codes are your API's tone of voice:

- **200** — "All good, here's your report"
- **404** — "Never heard of this patient"
- **401** — "Who are you? Show me your ID"
- **403** — "I know you, but you're not family — no file for you"
- **500** — "Sorry, that was MY mistake"

### The full cheat sheet

| Code | Name | Use when |
|---|---|---|
| 200 | OK | Normal success with a body |
| 201 | Created | POST created something + Location header |
| 204 | No Content | DELETE/PUT succeeded, nothing to return |
| 400 | Bad Request | Malformed JSON, validation failed |
| 401 | Unauthorized | Missing/invalid token — authenticate first |
| 403 | Forbidden | Authenticated, but not allowed |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate email, version clash |
| 422 | Unprocessable | Syntax fine, business rule broke |
| 429 | Too Many Requests | Rate limit + Retry-After header |
| 500 | Server Error | Your bug — log everything |
| 503 | Unavailable | Overloaded / maintenance |

### The pair interviewers love: 401 vs 403

- **401** = *authentication* failed. "I don't know who you are." The client should retry **with credentials**
- **403** = *authorization* failed. "I know exactly who you are — the answer is still no." Retrying won't help

==401 is an identity problem. 403 is a permission problem.==

One more subtlety: returning **404** for another user's resource is a **security choice** — it avoids leaking that the resource exists at all.

### Quick decision flow

~~~
success + body          → 200
POST created something  → 201 + Location header
success, no body        → 204
bad JSON / validation   → 400
no / bad token          → 401
right user, no rights   → 403
does not exist          → 404
duplicate / clash       → 409
business rule broke     → 422
slow down!              → 429 + Retry-After
my code blew up         → 500
~~~

> INTERVIEW: "Duplicate email during signup — which code?" Say **409 Conflict** (the email resource already exists). Some teams use 400/422 — pick one, document it, stay consistent.`,
        explanationHi: `### Doctor ke one-line replies samjho

Status codes tumhari API ka tone of voice hain:

- **200** — "Sab theek, report le lo"
- **404** — "Aisa patient suna hi nahi"
- **401** — "Kaun ho? ID dikhao"
- **403** — "Jaanta hoon tumhe, par family member nahi ho — file nahi milegi"
- **500** — "Sorry, meri galti thi"

### Full cheat sheet

| Code | Naam | Kab |
|---|---|---|
| 200 | OK | Normal success, body ke saath |
| 201 | Created | POST ne banaya + Location header |
| 204 | No Content | DELETE/PUT hua, body kuch nahi |
| 400 | Bad Request | Galat JSON, validation fail |
| 401 | Unauthorized | Token nahi/galat — pehle auth karo |
| 403 | Forbidden | Authenticated, par allowed nahi |
| 404 | Not Found | Resource exist nahi karta |
| 409 | Conflict | Duplicate email, version clash |
| 422 | Unprocessable | Syntax theek, business rule toota |
| 429 | Too Many Requests | Rate limit + Retry-After header |
| 500 | Server Error | Tumhara bug — sab log karo |
| 503 | Unavailable | Overloaded / maintenance |

### Jo pair interviewer pasand karte hain: 401 vs 403

- **401** = *authentication* fail. "Main nahi jaanta tum kaun ho." Client **credentials ke saath** retry kare
- **403** = *authorization* fail. "Jaanta hoon tum kaun ho — phir bhi nahi." Retry se kuch nahi hoga

==401 identity ka problem hai. 403 permission ka.==

Ek aur subtlety: dusre user ka resource maangne pe **404** dena ek **security choice** hai — exist karne ka leak nahi hota.

### Quick decision flow

~~~
success + body          → 200
POST ne banaya          → 201 + Location header
success, body nahi      → 204
galat JSON / validation → 400
token nahi / galat      → 401
sahi user, adhikar nahi → 403
exist nahi karta        → 404
duplicate / clash       → 409
business rule toota     → 422
slow down!              → 429 + Retry-After
mera code phat gaya     → 500
~~~

> INTERVIEW: "Signup pe duplicate email — kaunsa code?" Bolo **409 Conflict** (email resource pehle se hai). Kuch teams 400/422 deti hain — ek chuno, document karo, consistent raho.`,
        diagram: `Request finished
    │
    ├── success, body returned ...... 200
    ├── success, created thing ...... 201
    ├── success, nothing to say ..... 204
    ├── client's JSON is broken ..... 400
    ├── client has no identity ...... 401
    ├── client has no permission .... 403
    ├── thing does not exist ........ 404
    ├── state clash / duplicate ..... 409
    ├── business rule said no ....... 422
    ├── too many requests ........... 429
    └── my server bug ............... 500`,
        memoryHook: `401 identity, 403 permission, 404 absent, 409 clash, 422 rule, 429 slow down.`,
        hint: `Duplicate email during signup — 400, 404 or 409?`,
        tags: 'rest, http, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: `PUT vs PATCH — and what does idempotency mean for HTTP methods?`,
        answer: `**PUT** *replaces* the whole resource — you send **all fields**. Repeat it and the final state is unchanged → **idempotent**.

**PATCH** sends *only the changed fields*. Idempotency **depends on the operation**: ~{"op":"set"}~ is idempotent, ~{"op":"increment"}~ is not.

- **Idempotent**: GET, PUT, DELETE — safe to retry
- **Not idempotent**: POST — retries create duplicates, hence **Idempotency-Key**
- PATCH: implementation-dependent

==Retry-safe by design: PUT. Duplicate risk: POST.==`,
        answerHi: `**PUT** poore resource ko *replace* karta hai — **saare fields** bhejo. Dobara bhejo to final state same → **idempotent**.

**PATCH** sirf *changed fields* bhejta hai. Idempotency **operation pe depend karti hai**: ~{"op":"set"}~ idempotent hai, ~{"op":"increment"}~ nahi.

- **Idempotent**: GET, PUT, DELETE — retry karna safe
- **Not idempotent**: POST — retry se duplicates bante hain, isliye **Idempotency-Key**
- PATCH: implementation pe depend

==Retry-safe: PUT. Duplicate ka risk: POST.==`,
        explanation: `### Think of a pizza order

- **PUT** = "scrap my old order, here is the NEW complete order" — one large margherita, extra cheese, no olives. You repeat the whole thing every time.
- **PATCH** = "just remove the olives from what I ordered" — only the change.
- Send a PUT twice → the kitchen makes the *same final pizza* both times. ==Send the same PATCH twice? Depends what the patch does.==

### What idempotency really means

**Idempotent** = doing it N times has the **same effect as doing it once**. The lift-button test: press the button 5 times, the lift still comes once.

- ~PUT {name: "A", age: 30}~ twice → final state: A, 30. Same. **Idempotent** ✓
- ~PATCH {"op": "increment"}~ twice → 31 then 32. Different. **Not idempotent** ✗
- ~DELETE /orders/5~ twice → gone, then still gone. **Idempotent** ✓
- ~POST /orders~ twice → two orders, two charges. **Not idempotent** ✗

### Side by side

| | PUT | PATCH |
|---|---|---|
| Semantics | Full replace | Partial update |
| Fields sent | ALL fields | Only the changed ones |
| Missing fields | Become null/default | Untouched |
| Idempotent? | Yes, always | Depends on the operation |

### The real-world pattern: idempotency keys

Network retries happen — mobile apps, flaky wifi, gateway timeouts. So payment APIs do this:

1. Client sends ~POST /payments~ with header ~Idempotency-Key: abc123~
2. Server stores the key + response for 24h
3. A retry with the same key → the server **replays the stored response** instead of charging again

This is exactly how **Stripe** handles it. In Spring: unique constraint on the key + upsert.

> INTERVIEW: "DELETE is idempotent but the 2nd call returns 404 — still idempotent?" Yes — idempotency is about **server state**, not the status code. The state after call 1 and call 5 is identical: resource gone.`,
        explanationHi: `### Pizza order ki tarah socho

- **PUT** = "purana order cancel, NAYA poora order" — one large margherita, extra cheese, no olives. Har baar poora bolna hai.
- **PATCH** = "bas olives hata do jo maine order kiya tha" — sirf change.
- PUT do baar bhejo → kitchen dono baar *wahi final pizza* banayega. ==Same PATCH do baar? Depends patch kya karta hai.==

### Idempotency ka asli matlab

**Idempotent** = N baar karne ka effect **ek baar karne jaisa**. Lift-button test: button 5 baar dabao, lift ek hi baar aayegi.

- ~PUT {name: "A", age: 30}~ do baar → final: A, 30. Same. **Idempotent** ✓
- ~PATCH {"op": "increment"}~ do baar → 31 phir 32. Alag. **Not idempotent** ✗
- ~DELETE /orders/5~ do baar → gaya, phir bhi gaya. **Idempotent** ✓
- ~POST /orders~ do baar → do orders, do charges. **Not idempotent** ✗

### Side by side

| | PUT | PATCH |
|---|---|---|
| Matlab | Full replace | Partial update |
| Fields | SAARE fields | Sirf changed |
| Missing fields | Null/default ho jaate | Untouched |
| Idempotent? | Haan, hamesha | Operation pe depend |

### Real-world pattern: idempotency keys

Network retries hoti rehti hain — mobile apps, weak wifi, gateway timeout. Isliye payment APIs ye karte hain:

1. Client ~POST /payments~ bhejta hai header ~Idempotency-Key: abc123~ ke saath
2. Server key + response 24h ke liye store karta hai
3. Same key se retry → server **stored response replay** karta hai, dobara charge nahi

Yehi **Stripe** karta hai. Spring mein: key pe unique constraint + upsert.

> INTERVIEW: "DELETE idempotent hai par 2nd call pe 404 — phir bhi idempotent?" Haan — idempotency **server state** ke baare mein hai, status code ke baare mein nahi. Call 1 ke baad bhi, call 5 ke baad bhi state same: resource gaya.`,
        diagram: `PUT: full replace           PATCH: partial
send {name, age}            send {age: 30}
     │                           │
 run 1 → A, 30              run 1 → age 30
 run 2 → A, 30  same ✓      run 2 → age 30 ✓ if
 run 5 → A, 30  still          the op is "set"
                                ✗ if "increment":
                                31, 32, 33...

  IDEMPOTENCY LADDER
  GET ✓    PUT ✓    DELETE ✓
  PATCH ?  POST ✗ (needs Idempotency-Key)`,
        memoryHook: `PUT = full replacement (safe to retry). PATCH = diff. POST retries need an idempotency key.`,
        hint: `Why does the payments API send an Idempotency-Key header?`,
        tags: 'rest, http, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: `What are REST resource naming and endpoint design best practices?`,
        answer: `URLs are **nouns, plural** — library shelf labels, not orders:

- ~GET /users~, ~POST /orders~ — never ~/getAllUsers~ or ~/createOrder~
- Nest for ownership: ~GET /users/{id}/orders/{orderId}~
- Filters, sort, paging go in **query params**: ~?status=PAID&sort=date&page=2~
- Non-CRUD actions: ~POST /orders/{id}/cancel~

==Resource + HTTP method tell the story; the URL stays a noun.==`,
        answerHi: `URLs **nouns, plural** hote hain — library ke shelf labels jaise, orders nahi:

- ~GET /users~, ~POST /orders~ — kabhi ~/getAllUsers~ ya ~/createOrder~ nahi
- Ownership ke liye nesting: ~GET /users/{id}/orders/{orderId}~
- Filter, sort, paging **query params** mein: ~?status=PAID&sort=date&page=2~
- Non-CRUD action: ~POST /orders/{id}/cancel~

==Resource + HTTP method kahani batate hain; URL noun hi rehta hai.==`,
        explanation: `### Think of a library

Shelf labels say **"Fiction"**, **"Science"** — nouns. No shelf says *"Read these!"* or *"Fetch books now!"*. The *action* (read, borrow, return) is what YOU do at the shelf.

REST URLs work the same way:

- The **URL is the shelf** (a noun): ~/users~, ~/orders~
- The **HTTP method is the action**: GET (look), POST (add), PUT (replace), DELETE (remove)

==The URL names the thing; the method names the action.==

### The rules, bad vs good

| Bad (verb in URL) | Good (method + noun) |
|---|---|
| GET /getAllUsers | GET /users |
| POST /createOrder | POST /orders |
| GET /order?id=5 | GET /orders/5 |
| GET /getUserOrders?userId=5 | GET /users/5/orders |
| PUT /orders/5?cancel=true | POST /orders/5/cancel |

### The details that show experience

- **Plural nouns**: ~/orders~, not ~/order~ — a collection holds many
- **Hierarchy = containment**: ~/users/{id}/orders/{orderId}~ — order 9 *of user 5*
- **Modifiers live in the query**: ~?status=PAID&sort=createdAt,desc&page=2~
- **Actions that aren't CRUD**: model them as a sub-resource you POST to — ~POST /orders/{id}/cancel~
- **Casing**: URLs kebab-case (~order-items~), JSON fields camelCase (~orderItems~)

### Why verbs-in-URLs hurt

- Two ways to say the same thing (~getUser~ vs ~GET /users~) → inconsistent clients
- You lose HTTP semantics — caching, idempotency and status codes all key off **methods**

> INTERVIEW: "How do you model a password change?" → ~POST /users/{id}/password-change~ (or ~:changePassword~ in Google style). A resource-shaped noun you POST to — because REST is about resource state transitions.`,
        explanationHi: `### Library ki tarah socho

Shelf labels pe likha hota hai **"Fiction"**, **"Science"** — nouns. Koi shelf nahi kehta *"Inhe padho!"* ya *"Books ab lao!"*. *Action* (padhna, udhaar, wapsi) wahi hai jo TUM shelf pe karte ho.

REST URLs bilkul aise hi:

- **URL shelf hai** (noun): ~/users~, ~/orders~
- **HTTP method action hai**: GET (dekhna), POST (add), PUT (replace), DELETE (hatana)

==URL cheez ka naam batata hai; method action ka naam batata hai.==

### Rules — bad vs good ke saath

| Bad (URL mein verb) | Good (method + noun) |
|---|---|
| GET /getAllUsers | GET /users |
| POST /createOrder | POST /orders |
| GET /order?id=5 | GET /orders/5 |
| GET /getUserOrders?userId=5 | GET /users/5/orders |
| PUT /orders/5?cancel=true | POST /orders/5/cancel |

### Wo details jo experience dikhati hain

- **Plural nouns**: ~/orders~, ~/order~ nahi — collection mein bahut hote hain
- **Hierarchy = containment**: ~/users/{id}/orders/{orderId}~ — user 5 ka order 9
- **Modifiers query mein**: ~?status=PAID&sort=createdAt,desc&page=2~
- **Non-CRUD actions**: sub-resource bana ke POST karo — ~POST /orders/{id}/cancel~
- **Casing**: URLs kebab-case (~order-items~), JSON fields camelCase (~orderItems~)

### URL mein verb kyun bura hai

- Ek hi kaam ke do tareeke (~getUser~ vs ~GET /users~) → clients inconsistent
- HTTP semantics waste — caching, idempotency, status codes sab **methods** se judte hain

> INTERVIEW: "Password change kaise model karoge?" → ~POST /users/{id}/password-change~ (ya Google style mein ~:changePassword~). Resource jaisa noun jise POST karo — kyunki REST resource state transitions ka khel hai.`,
        diagram: `  URL = shelf (noun)      METHOD = action

  GET    /orders          browse orders
  POST   /orders          add an order
  GET    /orders/5        look at order 5
  PUT    /orders/5        replace order 5
  DELETE /orders/5        remove order 5
  POST   /orders/5/cancel cancel (sub-resource)

  ?status=PAID&page=2     modifiers in query`,
        memoryHook: `Plural nouns, nested ownership, verbs only as sub-resources, modifiers in query.`,
        hint: `Why is /getAllUsers a bad endpoint name?`,
        tags: 'rest, frequently-asked',
        difficulty: 'EASY',
      },
      {
        question: `How do you version a REST API? Compare URL, header and query-param versioning.`,
        answer: `Three styles:

- **URL path** (~/api/v1/orders~) — simplest, visible in logs, cache-friendly. ==The default choice.==
- **Header** (~Accept: application/vnd.myapp.v2+json~) — clean URLs, but hard to debug, test, share
- **Query param** (~?version=2~) — easy, but pollutes URLs and confuses caches

Between majors, change **additively only** (new optional fields). Breaking change = new major, run v1 + v2 side by side, deprecate with ~Sunset~ headers.`,
        answerHi: `Teen styles:

- **URL path** (~/api/v1/orders~) — sabse simple, logs mein dikhta hai, cache-friendly. ==Default choice.==
- **Header** (~Accept: application/vnd.myapp.v2+json~) — URLs clean, par debug/test/share mushkil
- **Query param** (~?version=2~) — easy, par URLs gande aur caching confuse

Majors ke beech sirf **additive** badlav (naye optional fields). Breaking change = naya major, v1 + v2 saath chalo, ~Sunset~ headers ke saath deprecate karo.`,
        explanation: `### Think of a restaurant menu change

- The old menu card (**v1**) keeps working — regulars keep ordering from it
- A new card (**v2**) appears with the new dishes
- One day a notice goes up: *"Old menu retires in March"* — that's a **Sunset header**

You never snatch the old card from someone mid-meal. ==Versioning is about migrating clients gently.==

### The three styles compared

| | URL path | Header | Query param |
|---|---|---|---|
| Looks like | /api/v1/orders | Accept: ...v2+json | /orders?version=2 |
| Visibility | High (logs, docs) | Hidden | Medium |
| Debug in browser | Easy | Painful | Easy |
| Caching | Clean | Clean | Can get confused |
| Who uses it | Most public APIs | Some big APIs | Rare |

Stripe, GitHub and most public APIs use **URL path**. In Spring it's just ~@RequestMapping("/api/v1/orders")~ — literally two controllers in the same app.

### The unspoken rule: additive-only evolution

You can often **avoid** v2 entirely:

- Add **new optional response fields** — old clients ignore unknown JSON keys
- Add **new endpoints** — nobody is forced to call them
- Add **optional query params** — defaults keep the old behavior
- Relax validation — never tighten it silently

Save the new major for real breaks: removed fields, changed types, changed status codes.

### Ship it safely

1. New version alongside the old one — new DTOs, new controllers (version the **contract**, not just the URL)
2. ~Deprecation~ + ~Sunset~ headers announce the retirement date
3. Contract tests (~Pact~) in CI prove you didn't break v1 by accident

> TIP: When asked "how do you version?", give the comparison, then land the line: =="path versioning in the URL, additive-only changes between majors."== It sounds like real production experience.`,
        explanationHi: `### Restaurant menu change ki tarah socho

- Purana menu card (**v1**) chalta rehta hai — regulars wahi se order karte hain
- Naya card (**v2**) aata hai naye dishes ke saath
- Ek din notice lagti hai: *"Purana menu March mein jayega"* — wahi **Sunset header** hai

Kisi ke khane ke beech card cheena nahi jaata. ==Versioning clients ko dheere-dheere migrate karna hai.==

### Teen styles compare

| | URL path | Header | Query param |
|---|---|---|---|
| Dikhta hai | /api/v1/orders | Accept: ...v2+json | /orders?version=2 |
| Visibility | High (logs, docs) | Chhupa hua | Medium |
| Browser debug | Easy | Painful | Easy |
| Caching | Clean | Clean | Confuse ho sakta |
| Kaun use karta | Most public APIs | Kuch bade APIs | Rare |

Stripe, GitHub aur zyada tar public APIs **URL path** use karte hain. Spring mein bas ~@RequestMapping("/api/v1/orders")~ — literally ek hi app mein do controllers.

### Unspoken rule: additive-only evolution

Aksar **v2 ki zaroorat hi nahi** padti:

- **Naye optional response fields** — purane clients unknown JSON ignore karte hain
- **Naye endpoints** — call karne pe koi majboor nahi
- **Naye optional query params** — default purana behaviour
- Validation **loose** karo — kabhi chupke se tight nahi

Naya major asli breaks ke liye bachao: field remove, type change, status code change.

### Safely ship karo

1. Naya version purane ke saath — naye DTOs, naye controllers (**contract** version karo, sirf URL nahi)
2. ~Deprecation~ + ~Sunset~ headers retirement date batate hain
3. CI mein contract tests (~Pact~) prove karte hain ki v1 galti se nahi toota

> TIP: "Versioning kaise karte ho?" — pehle comparison, phir ek line: =="URL mein path versioning, majors ke beech sirf additive changes."== Ye real production experience jaisi lagti hai.`,
        diagram: `  /api/v1/orders   ← old clients (app v1)
  /api/v2/orders   ← new clients (web v2)
         │
         └─ same app, same DB,
            two doors side by side

  timeline:
  v2 ships → Deprecation + Sunset headers → v1 off
  (today)     (months of notice)           (quietly)`,
        memoryHook: `v1 in the URL = simple and visible. Header = clean but hidden.`,
        hint: `Which versioning style does Stripe, GitHub and most public APIs use?`,
        tags: 'rest, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: `How does pagination work in Spring Data REST endpoints — Pageable, Page vs Slice vs List?`,
        answer: `The controller takes a ~Pageable~ — Spring builds it from ~?page=0&size=20&sort=createdAt,desc~.

Return one of:

- ~Page<T>~ — content + ~totalElements~ + ~totalPages~ (needs an extra **COUNT** query). For UI page numbers.
- ~Slice<T>~ — content + ~hasNext()~ only, **no COUNT**. For infinite scroll.
- ~List<T>~ — raw rows, for capped "get all" endpoints

==Cap size (e.g. max 100) or ?size=999999 becomes a DoS.==`,
        answerHi: `Controller ~Pageable~ leta hai — Spring use ~?page=0&size=20&sort=createdAt,desc~ se banata hai.

Return in mein se koi ek:

- ~Page<T>~ — content + ~totalElements~ + ~totalPages~ (extra **COUNT** query chahiye). UI page numbers ke liye.
- ~Slice<T>~ — sirf content + ~hasNext()~, **COUNT nahi**. Infinite scroll ke liye.
- ~List<T>~ — raw rows, capped "sab lao" endpoints ke liye

==size cap karo (jaise max 100) warna ?size=999999 ek DoS hai.==`,
        explanation: `### Think of a book vs a paper towel roll

- **Page** is a *book*: you get page numbers and "1 of 47" — you know exactly how much is left. But someone had to **count all the pages** (an extra COUNT query).
- **Slice** is a *paper towel roll*: pull 20 sheets, and the only thing you know is =="there is more" (hasNext) — nobody counted the roll.==
- **List** is just *20 loose sheets* handed to you. No metadata at all.

### How the request flows

1. Client sends ~GET /orders?page=0&size=20&sort=createdAt,desc~
2. Spring builds a ~Pageable~ automatically (page, size, sort)
3. The repository runs a LIMIT/OFFSET query
4. You map entities to DTOs (~.map(OrderDto::from)~) and return

### Page vs Slice vs List

| | Page | Slice | List |
|---|---|---|---|
| Content | ✓ | ✓ | ✓ |
| totalElements / totalPages | ✓ | ✗ | ✗ |
| hasNext | ✓ | ✓ | ✗ |
| Extra COUNT query | Yes | No | No |
| Best for | Numbered UI pages | Infinite scroll | Small fixed sets |

### The deep-pages problem

OFFSET pagination gets slow at page 10,000 — the DB **still scans all the skipped rows**. For huge datasets, switch to **keyset (cursor) pagination**:

~~~
-- offset: scans 200,000 rows first (slow)
SELECT * FROM orders ORDER BY id DESC
LIMIT 20 OFFSET 200000;

-- keyset: jumps straight in (fast)
SELECT * FROM orders
WHERE id < :lastSeenId
ORDER BY id DESC LIMIT 20;
~~~

That's what modern "cursor pagination" APIs (GraphQL-style) do.

> WARNING: Always cap ~spring.data.web.pageable.max-page-size~ (or validate ~size~ yourself). ==?size=10000000 is a free denial-of-service attack on your DB.==`,
        explanationHi: `### Kitaab vs paper towel roll

- **Page** ek *kitaab* hai: page numbers milte hain, "1 of 47" — kitna bacha hai pata hai. Par kisi ne **saare pages gine** (extra COUNT query).
- **Slice** ek *towel roll* hai: 20 sheet kheenche, sirf itna pata hai =="aur bache hain" (hasNext) — roll kisi ne gina nahi.==
- **List** bas *20 alag sheets* hain. Koi metadata nahi.

### Request kaise flow hota hai

1. Client bhejta hai ~GET /orders?page=0&size=20&sort=createdAt,desc~
2. Spring khud ~Pageable~ bana leta hai (page, size, sort)
3. Repository LIMIT/OFFSET query chalata hai
4. Entities ko DTOs mein map karo (~.map(OrderDto::from)~) aur return karo

### Page vs Slice vs List

| | Page | Slice | List |
|---|---|---|---|
| Content | ✓ | ✓ | ✓ |
| totalElements / totalPages | ✓ | ✗ | ✗ |
| hasNext | ✓ | ✓ | ✗ |
| Extra COUNT query | Haan | Nahi | Nahi |
| Best for | Numbered UI pages | Infinite scroll | Chhota fixed set |

### Deep pages wali problem

OFFSET pagination page 10,000 pe slow ho jaati hai — DB **skipped rows bhi scan karta hai**. Bahut bade datasets pe **keyset (cursor) pagination** lo:

~~~
-- offset: pehle 200,000 rows scan (slow)
SELECT * FROM orders ORDER BY id DESC
LIMIT 20 OFFSET 200000;

-- keyset: seedha jump (fast)
SELECT * FROM orders
WHERE id < :lastSeenId
ORDER BY id DESC LIMIT 20;
~~~

Yahi modern "cursor pagination" (GraphQL-style) APIs karti hain.

> WARNING: ~spring.data.web.pageable.max-page-size~ hamesha cap karo (ya ~size~ khud validate karo). ==?size=10000000 tumhari DB pe free denial-of-service hai.==`,
        diagram: `GET /orders?page=0&size=20&sort=createdAt,desc
        │
        ▼
 Spring auto-builds a Pageable
        │
        ▼
 repository runs LIMIT/OFFSET query
        │
        ├── return Page  → rows + COUNT(*)
        │                  → "page 1 of 47"
        ├── return Slice → rows + hasNext
        │                  (no COUNT query)
        └── return List  → rows, nothing else

 book (Page)  = numbers + total
 roll (Slice) = "more left, dunno how many"`,
        memoryHook: `Page = total + numbers (COUNT). Slice = hasNext only (fast). Deep data = keyset/cursor.`,
        hint: `Which one avoids the COUNT query entirely?`,
        tags: 'rest, jpa, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@GetMapping("/orders")\nPage<OrderDto> list(Pageable pageable) {\n  return orderRepo.findBy(pageable).map(OrderDto::from);\n}\n// ?page=0&size=20&sort=createdAt,desc',
      },
      {
        question: `What is CORS, what is a preflight request, and how do you configure it in Spring?`,
        answer: `**CORS** is the *browser's* rule: JS on origin A can't call origin B unless **B allows it** in headers.

- "Non-simple" requests (custom headers like ~Authorization~, JSON bodies, PUT/DELETE) trigger an **OPTIONS preflight** first
- The preflight must return ~Access-Control-Allow-Origin/-Methods/-Headers~ — or the browser blocks the real call
- Configure: ~WebMvcConfigurer.addCorsMappings~... and with Spring Security, ~http.cors(...)~ + a ~CorsConfigurationSource~ bean

==Postman ignores CORS — "works in Postman, fails in the browser" = CORS.==`,
        answerHi: `**CORS** *browser* ka rule hai: origin A ka JS origin B ko call nahi kar sakta jab tak **B haan bole** (headers mein).

- "Non-simple" requests (custom headers jaise ~Authorization~, JSON body, PUT/DELETE) pehle **OPTIONS preflight** trigger karte hain
- Preflight ko ~Access-Control-Allow-Origin/-Methods/-Headers~ return karna padta hai — warna browser asli call block kar deta hai
- Config: ~WebMvcConfigurer.addCorsMappings~... aur Spring Security ke saath ~http.cors(...)~ + ~CorsConfigurationSource~ bean

==Postman CORS ignore karta hai — "Postman mein chalta hai, browser mein nahi" = CORS.==`,
        explanation: `### Think of a delivery-zone check

Your API is a restaurant that delivers **only to certain areas** (origins):

- The browser's JS is the customer calling from ~localhost:3000~
- Before the real order, the browser asks: *"Do you deliver to my area? Do you take card? Do you take big orders?"* — that's the **preflight (OPTIONS)**
- The restaurant answers with its rules: ~Access-Control-Allow-Origin~, ~-Methods~, ~-Headers~
- Only then does the real request go out

### What CORS actually is

- **Same-origin policy**: a page at ~http://app.com~ can't read responses from ~http://api.com~ — different origin (scheme + host + port)
- **CORS** (Cross-Origin Resource Sharing) is the *relaxation mechanism*: ==the SERVER declares which foreign origins are welcome, and the BROWSER enforces it.==
- Note the direction: your server must allow it, but it's the **browser** that blocks

### The preflight dance

~~~
Browser (app.com:3000)       Server (api.com:8080)
       │                           │
       │ 1. OPTIONS /orders        │
       │    Origin: http://app.com │
       │    Access-Control-Req-    │
       │    Method: DELETE         │
       │    Headers: authorization │
       │──────────────────────────>│
       │                           │
       │ 2. Allow-Origin: app.com  │
       │    Allow-Methods: DELETE  │
       │    Allow-Headers: Auth... │
       │<──────────────────────────│
       │                           │
       │ 3. real DELETE /orders/5  │
       │    (only if step 2 ok)    │
       │──────────────────────────>│
~~~

**Simple requests** (GET/POST with basic headers) skip the preflight. JSON APIs with ~Authorization~ headers almost always need it.

### Configuring it in Spring

- Global MVC: override ~addCorsMappings~ in a ~WebMvcConfigurer~
- With Spring Security (usually both exist): ~http.cors(Customizer.withDefaults())~ + a ~CorsConfigurationSource~ bean — ==when both exist, the security one wins==
- ~@CrossOrigin~ per controller works, but scatters config — avoid in real apps

> WARNING: ~allowCredentials(true)~ forbids the wildcard origin ~*~ — list your origins by name. And remember: CORS never protects the server; it's a browser-only rule. curl doesn't care.`,
        explanationHi: `### Delivery-zone check ki tarah socho

Tumhara API wo restaurant hai jo **sirf kuch areas** (origins) mein deliver karta hai:

- Browser ka JS wo customer hai jo ~localhost:3000~ se call karta hai
- Asli order se pehle browser poochta hai: *"Mere area mein deliver karte ho? Card lete ho? Bada order lete ho?"* — wahi **preflight (OPTIONS)** hai
- Restaurant rules ke saath jawab deta hai: ~Access-Control-Allow-Origin~, ~-Methods~, ~-Headers~
- Tab jaake asli request nikalti hai

### CORS asal mein kya hai

- **Same-origin policy**: ~http://app.com~ ka page ~http://api.com~ ka response nahi padh sakta — origin alag (scheme + host + port)
- **CORS** (Cross-Origin Resource Sharing) usi ki *relaxation* hai: ==SERVER bolta hai kaunse foreign origins welcome hain, aur BROWSER enforce karta hai.==
- Direction note: allow karna tumhare server ka kaam hai, block **browser** karta hai

### Preflight dance

~~~
Browser (app.com:3000)       Server (api.com:8080)
       │                           │
       │ 1. OPTIONS /orders        │
       │    Origin: http://app.com │
       │    Access-Control-Req-    │
       │    Method: DELETE         │
       │    Headers: authorization │
       │──────────────────────────>│
       │                           │
       │ 2. Allow-Origin: app.com  │
       │    Allow-Methods: DELETE  │
       │    Allow-Headers: Auth... │
       │<──────────────────────────│
       │                           │
       │ 3. asli DELETE /orders/5  │
       │    (sirf tab jab 2 ok)    │
       │──────────────────────────>│
~~~

**Simple requests** (GET/POST, basic headers) preflight skip karti hain. ~Authorization~ headers wali JSON APIs ko almost hamesha chahiye.

### Spring mein config

- Global MVC: ~WebMvcConfigurer~ mein ~addCorsMappings~ override karo
- Spring Security ke saath (aksar dono hote hain): ~http.cors(Customizer.withDefaults())~ + ~CorsConfigurationSource~ bean — ==dono hain to security wala jeetta hai==
- ~@CrossOrigin~ per controller chalta hai, par config bikhra deta hai — asli apps mein avoid

> WARNING: ~allowCredentials(true)~ ke saath wildcard origin ~*~ allowed nahi — origins saaf naam se do. Aur yaad rakho: CORS server ko protect nahi karta; ye sirf browser ka rule hai. curl ko farak nahi padta.`,
        diagram: `JS at app.com:3000 → calls api.com:8080
        │
        ▼
  simple request? (GET, basic headers)
   ├── yes → send directly, browser checks
   │         Allow-Origin on response
   └── no  → OPTIONS preflight first
              ├── allowed → real request flies
              └── blocked → browser error,
                  controller NEVER runs`,
        memoryHook: `OPTIONS before the real call. Allow origin + methods + headers or the browser refuses.`,
        hint: `Why does the failing request never appear in your controller logs?`,
        tags: 'rest, security, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Bean\nCorsConfigurationSource corsSource() {\n  CorsConfiguration c = new CorsConfiguration();\n  c.setAllowedOrigins(List.of("https://app.example.com"));\n  c.setAllowedMethods(List.of("GET","POST","PUT","DELETE"));\n  c.setAllowedHeaders(List.of("Authorization","Content-Type"));\n  UrlBasedCorsConfigurationSource s = new UrlBasedCorsConfigurationSource();\n  s.registerCorsConfiguration("/**", c);\n  return s;\n}',
      },
      {
        question: `Servlet Filter vs HandlerInterceptor vs AOP — where does each sit and what belongs there?`,
        answer: `Three layers, outside → in:

- **Filter** (~jakarta.servlet.Filter~) — wraps the **whole servlet pipeline**, before DispatcherServlet. Auth tokens, CORS, trace-ids, body masking, compression.
- **HandlerInterceptor** — inside Spring MVC, around handlers (~preHandle/postHandle/afterCompletion~). Handler-level checks, locale, audit.
- **AOP** — around plain **method calls**, no HTTP knowledge. Transactions, metrics, authorization on services.

==Filter = building gate. Interceptor = room door. AOP = around the worker.==`,
        answerHi: `Teen layers, bahar se andar:

- **Filter** (~jakarta.servlet.Filter~) — **poore servlet pipeline** ko wrap karta hai, DispatcherServlet se pehle. Auth tokens, CORS, trace-ids, body masking, compression.
- **HandlerInterceptor** — Spring MVC ke andar, handlers ke around (~preHandle/postHandle/afterCompletion~). Handler-level checks, locale, audit.
- **AOP** — plain **method calls** ke around, HTTP ka kuch nahi pata. Transactions, metrics, service methods pe authorization.

==Filter = building ka gate. Interceptor = kamre ka darwaza. AOP = kaam karne wale ke paas.==`,
        explanation: `### Think of an office building

- **Filter** = *security at the main gate*. Everyone passes it — even delivery guys who never reach a desk. It sees the raw request before Spring MVC even exists.
- **Interceptor** = *the manager at the meeting-room door*. Checks your invite, knows WHICH meeting (handler) you're joining, can prep the room (Model).
- **AOP** = *the team lead sitting with the employee*. Knows nothing about visitors or rooms — just watches specific **work being done** (method calls).

### Where each one sits

~~~
request → FILTERS → DispatcherServlet
        → INTERCEPTORS (preHandle)
        → CONTROLLER → AOP-wrapped @Service
        → back: postHandle → afterCompletion → filters
~~~

### Who does what

| | Filter | Interceptor | AOP |
|---|---|---|---|
| Lives at | Servlet container | Spring MVC | Spring container |
| Knows HTTP? | Raw request/response | Handler + Model | Nothing |
| Sees response body? | Only if it wraps it | No | Args + return value |
| Typical jobs | Auth, CORS, masking, gzip | Audit, locale, checks | @Transactional, metrics |

### Order matters (classic interview twist)

- Filters run **before** interceptors — ==a request rejected at the gate never reaches the room==
- ~OncePerRequestFilter~ guarantees single execution even with forwards/includes
- Spring Security's ~SecurityFilterChain~ is just a **chain of filters near the front**

> TIP: Picking rule: need the raw body or must run for non-MVC requests too → **filter**. Need handler info (which method, which annotations) → **interceptor**. No HTTP at all → **AOP**.`,
        explanationHi: `### Office building ki tarah socho

- **Filter** = *main gate ka security*. Har koi wahan se guzarta hai — wo delivery wale bhi jo desk tak nahi pahunchte. Spring MVC ke bane se pehle raw request dikhta hai.
- **Interceptor** = *meeting room ke darwaze ka manager*. Invite check karta hai, pata hai KAUNSA meeting (handler) ho raha hai, room ready kar sakta hai (Model).
- **AOP** = *employee ke saath baitha team lead*. Visitors ya rooms ka nahi pata — sirf dekhta hai **kaunsa kaam** (method calls) ho raha hai.

### Har ek kahan baithta hai

~~~
request → FILTERS → DispatcherServlet
        → INTERCEPTORS (preHandle)
        → CONTROLLER → AOP-wrapped @Service
        → wapas: postHandle → afterCompletion → filters
~~~

### Kaun kya karta hai

| | Filter | Interceptor | AOP |
|---|---|---|---|
| Rehta hai | Servlet container | Spring MVC | Spring container |
| HTTP pata hai? | Raw request/response | Handler + Model | Kuch nahi |
| Response body? | Wrap kare to dikhe | Nahi | Args + return value |
| Typical kaam | Auth, CORS, masking, gzip | Audit, locale, checks | @Transactional, metrics |

### Order matter karta hai (classic twist)

- Filters interceptors se **pehle** chalte hain — ==gate pe reject hui request room tak pahunchti hi nahi==
- ~OncePerRequestFilter~ guarantee deta hai ki forward hone par bhi ek hi baar chale
- Spring Security ka ~SecurityFilterChain~ bas **filters ki chain hai, aage ki taraf**

> TIP: Chunne ka rule: raw body chahiye ya non-MVC requests pe bhi chalna hai → **filter**. Handler ki info chahiye (kaunsa method, kaunse annotations) → **interceptor**. HTTP ka lena-dena hi nahi → **AOP**.`,
        diagram: `┌─ FILTERS ── building gate ────────┐
│ CORS, auth token, trace-id, gzip  │
│                                   │
│  ┌─ INTERCEPTOR ── room door ──┐  │
│  │ preHandle, audit, locale    │  │
│  │                             │  │
│  │  ┌─ CONTROLLER ── room ──┐  │  │
│  │  │ handler method runs   │  │  │
│  │  │                       │  │  │
│  │  │  ┌─ AOP @Service ──┐  │  │  │
│  │  │  │ @Transactional, │  │  │  │
│  │  │  │ metrics, logging│  │  │  │
│  │  │  └─────────────────┘  │  │  │
│  │  └───────────────────────┘  │  │
│  └─────────────────────────────┘  │
└───────────────────────────────────┘`,
        memoryHook: `Filter = door of the building. Interceptor = door of the room. AOP = around the worker.`,
        hint: `Which one can read the URL pattern BEFORE deciding to run logic?`,
        tags: 'rest, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Component\npublic class TraceIdFilter extends OncePerRequestFilter {\n  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)\n      throws ServletException, IOException {\n    String traceId = Optional.ofNullable(req.getHeader("X-Trace-Id"))\n        .orElse(UUID.randomUUID().toString());\n    MDC.put("traceId", traceId);\n    res.setHeader("X-Trace-Id", traceId);\n    chain.doFilter(req, res);\n    MDC.clear();\n  }\n}',
      },
      {
        question: `What is content negotiation and how do you support multiple response formats?`,
        answer: `The **Accept header** tells the server which format the client wants; Spring picks a matching ~HttpMessageConverter~:

- JSON: **Jackson** converter (the default)
- XML: add ~MappingJackson2XmlHttpMessageConverter~ (jackson-dataformat-xml)
- Per endpoint: ~produces~ / ~consumes~ constraints

No converter matches the ~Accept~ → **406 Not Acceptable**. Wrong ~Content-Type~ on the body → **415 Unsupported Media Type**.`,
        answerHi: `**Accept header** server ko batata hai client ko kaunsa format chahiye; Spring matching ~HttpMessageConverter~ chunta hai:

- JSON: **Jackson** converter (default)
- XML: ~MappingJackson2XmlHttpMessageConverter~ add karo (jackson-dataformat-xml)
- Per endpoint: ~produces~ / ~consumes~ constraints

~Accept~ ka koi converter match nahi hua → **406 Not Acceptable**. Body ka ~Content-Type~ galat → **415 Unsupported Media Type**.`,
        explanation: `### Think of a coffee order

- You say: *"One latte — in a paper cup"* (~Accept: application/json~)
- Or: *"One latte — in a mug"* (~Accept: application/xml~)
- The barista (Spring) checks what the kitchen can make (registered converters)
- Ask for something the kitchen can't make → *"Sorry, can't serve that"* — **406 Not Acceptable**

The same drink, different packaging — ==the CLIENT chooses the format, the SERVER serves it if it can.==

### What actually happens

1. The request arrives with ~Accept: application/xml~
2. DispatcherServlet asks every registered ~HttpMessageConverter~: "who can write ~Order~ as XML?"
3. The Jackson-XML converter raises its hand → XML response
4. Nobody does → **406 Not Acceptable**

For request bodies it mirrors: the ~Content-Type~ header says what the body IS. Wrong type → **415 Unsupported Media Type**.

### 406 vs 415 — don't mix them

| | 406 | 415 |
|---|---|---|
| About | Response format | Request body format |
| Header | Accept (client's wish) | Content-Type (body's type) |
| Meaning | "I can't produce what you want" | "I can't read what you sent" |

### Ways to steer the format

- ~Accept~ header — the main channel (content negotiation)
- ~produces = "application/xml"~ on a mapping — locks one endpoint to one format
- URL suffix (~.xml~) — legacy, disabled by default (~favorPathExtension=false~ since 5.3), don't rely on it

> TIP: Modern APIs ship **JSON only** — add a second format only when a real consumer needs it. And remember: clients sending ~Accept: */*~ get JSON, because the first converter wins.`,
        explanationHi: `### Coffee order ki tarah socho

- Tum bolte ho: *"Ek latte — paper cup mein"* (~Accept: application/json~)
- Ya: *"Ek latte — mug mein"* (~Accept: application/xml~)
- Barista (Spring) check karta hai kitchen kya bana sakta hai (registered converters)
- Aisa maango jo kitchen nahi bana sakta → *"Sorry, wo nahi ho sakta"* — **406 Not Acceptable**

Wahi drink, alag packaging — ==format CLIENT chunta hai, SERVER serve karta hai agar kar sakta hai.==

### Asal mein kya hota hai

1. Request aata hai ~Accept: application/xml~ ke saath
2. DispatcherServlet har registered ~HttpMessageConverter~ se poochta hai: "~Order~ ko XML mein kaun likhega?"
3. Jackson-XML converter haath uthata hai → XML response
4. Koi nahi uthata → **406 Not Acceptable**

Request body ke liye mirror hota hai: ~Content-Type~ header batata hai body KYA hai. Galat type → **415 Unsupported Media Type**.

### 406 vs 415 — mix mat karna

| | 406 | 415 |
|---|---|---|
| Kis baare mein | Response format | Request body format |
| Header | Accept (client ki wish) | Content-Type (body ka type) |
| Matlab | "Jo tum chahte ho wo nahi bana sakta" | "Jo bheja hai wo nahi padha ja sakta" |

### Format steer karne ke tareeke

- ~Accept~ header — main channel (content negotiation)
- Mapping pe ~produces = "application/xml"~ — ek endpoint, ek format
- URL suffix (~.xml~) — legacy, default off (~favorPathExtension=false~ 5.3 se), bharosa mat karo

> TIP: Modern APIs sirf **JSON** deti hain — dusra format tab add karo jab koi asli consumer maange. Aur yaad rakho: ~Accept: */*~ bhejne wale clients ko JSON milta hai, kyunki pehla converter jeet jaata hai.`,
        diagram: `GET /orders
Accept: application/xml
        │
        ▼
 DispatcherServlet asks every
 HttpMessageConverter:
 "who can write Order as XML?"
        │
   ┌────┴─────┐
   ▼          ▼
 someone     nobody
 raises      raises a
 a hand      hand
   │          │
   ▼          ▼
 XML body    406 Not Acceptable`,
        memoryHook: `Accept header = menu order. No matching converter = 406.`,
        hint: `Which header tells the server "I want XML please"?`,
        tags: 'rest, http',
        difficulty: 'MEDIUM',
      },
      {
        question: `How do you implement file upload and download endpoints safely?`,
        answer: `**Upload:** take the ~MultipartFile~, then:

- Validate **magic bytes**, not the extension (extensions lie)
- **Sanitize the filename** — never trust it in a path (path traversal!)
- Store **outside the app** (or S3) under **your own name** (UUID)

**Download:** return ~ResponseEntity<Resource>~ with ~Content-Disposition: attachment~ — **stream** it, never load the whole file into RAM. ==Authorize every download; never expose storage paths.==`,
        answerHi: `**Upload:** ~MultipartFile~ lo, phir:

- **Magic bytes** check karo, extension nahi (extension jhooth bolti hai)
- Filename **sanitize** karo — path mein kabhi trust nahi (path traversal!)
- App ke **bahar** (ya S3) store karo, **apne naam** (UUID) ke saath

**Download:** ~ResponseEntity<Resource>~ return karo ~Content-Disposition: attachment~ ke saath — **stream** karo, poori file RAM mein kabhi mat laao. ==Har download authorize karo; storage path kabhi expose mat karo.==`,
        explanation: `### Think of a parcel reception desk

- The label says *"books"* — but a good receptionist **opens the box** and checks (magic bytes, not the label)
- They never trust the sender's handwriting — they **write their own tracking number** (UUID) and use their own shelf (storage outside the app)
- Before anyone picks a parcel up: *"Which one? Show me your ID"* (authorization)

### Upload — the safe checklist

1. Reject empty files; enforce ~spring.servlet.multipart.max-file-size~
2. Check **magic bytes** (the file's first bytes — a JPEG starts ~FF D8 FF~). ==The extension lies; bytes don't.==
3. **Sanitize the filename** — strip paths. ~../../etc/passwd~ as a "filename" is the classic **path traversal** attack
4. Generate your own key: ~UUID + safe extension~
5. Store **outside the app jar** or in object storage (S3)
6. Public files? Scan for malware first

### Download — stream, don't buffer

- Return ~ResponseEntity<Resource>~ (~FileSystemResource~ / ~InputStreamResource~)
- Set ~Content-Disposition: attachment; filename="..."~ so the browser saves instead of opening
- Let it **stream** — never read the whole file into a ~byte[]~
- Private files: authorize first, stream through the controller (or hand out **signed S3 URLs**)

### Attack → defense table

| Attack | Defense |
|---|---|
| ~evil.exe~ renamed to ~photo.jpg~ | Magic-byte validation |
| Filename ~../../app.jar~ | Own storage key, never client paths |
| A 2 GB upload filling RAM | Multipart size limits + streaming copy |
| Guessing other users' files | Authorize every download by key |

> WARNING: For 100MB+ files, plain multipart gets painful — use chunked/resumable uploads (tus protocol, S3 multipart) so a failed 99% upload doesn't restart from zero.`,
        explanationHi: `### Parcel reception desk ki tarah socho

- Label pe likha hai *"books"* — par accha receptionist **dabba khol ke check** karta hai (magic bytes, label nahi)
- Sender ki handwriting pe bharosa nahi — wo **apna tracking number** likhta hai (UUID) aur apni shelf use karta hai (app ke bahar storage)
- Parcel uthane se pehle: *"Kaunsa? ID dikhao"* (authorization)

### Upload — safe checklist

1. Khali file reject karo; ~spring.servlet.multipart.max-file-size~ enforce karo
2. **Magic bytes** check karo (file ke pehle bytes — JPEG ~FF D8 FF~ se shuru hota hai). ==Extension jhooth bolti hai, bytes nahi.==
3. Filename **sanitize** karo — paths strip karo. ~../../etc/passwd~ bhi ek "filename" hai — classic **path traversal** attack
4. Apna key banao: ~UUID + safe extension~
5. **App jar ke bahar** ya object storage (S3) mein rakho
6. Public files? Pehle malware scan

### Download — stream karo, buffer nahi

- ~ResponseEntity<Resource>~ return karo (~FileSystemResource~ / ~InputStreamResource~)
- ~Content-Disposition: attachment; filename="..."~ set karo taaki browser kholne ki jagah save kare
- **Stream** hone do — poori file kabhi ~byte[]~ mein mat padho
- Private files: pehle authorize, controller se stream karo (ya **signed S3 URLs** do)

### Attack → defense table

| Attack | Defense |
|---|---|
| ~evil.exe~ ka naam ~photo.jpg~ | Magic-byte validation |
| Filename ~../../app.jar~ | Apna storage key, client paths kabhi nahi |
| 2 GB upload RAM bhar de | Multipart limits + streaming copy |
| Dusre users ki files guess karna | Har download key se authorize |

> WARNING: 100MB+ files ke liye plain multipart painful hai — chunked/resumable upload use karo (tus protocol, S3 multipart) taaki 99% fail hua upload zero se restart na ho.`,
        diagram: `UPLOAD                       DOWNLOAD
MultipartFile in             GET /files/{key}
     │                            │
     ▼                            ▼
 empty? → reject               authorize caller
     │                            │
     ▼                            ▼
 magic bytes ok?              resolve YOUR key
 (extension lies!)            (never client path)
     │                            │
     ▼                            ▼
 store as UUID + safe ext     stream Resource out
 OUTSIDE the app / S3         (never whole file
                              in RAM)`,
        memoryHook: `Validate bytes not names, store outside the app, stream don't buffer, authorize every download.`,
        hint: `What is dangerous about using the uploaded file's original name as the storage path?`,
        tags: 'rest, security',
        difficulty: 'MEDIUM',
        codeExample:
          '@PostMapping(value = "/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)\nFileMeta upload(@RequestParam MultipartFile file) throws IOException {\n  if (file.isEmpty()) throw new BadRequestException("empty file");\n  String key = UUID.randomUUID() + "-" + sanitize(file.getOriginalFilename());\n  Path target = uploadDir.resolve(key);\n  try (InputStream in = file.getInputStream()) {\n    Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);\n  }\n  return new FileMeta(key, file.getSize());\n}\n\n@GetMapping("/files/{key}")\nResponseEntity<Resource> download(@PathVariable String key) {\n  var res = new FileSystemResource(uploadDir.resolve(key).normalize());\n  if (!res.exists()) throw new NotFoundException();\n  return ResponseEntity.ok()\n    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\\"" + key + "\\"")\n    .contentLength(res.contentLength())\n    .body(res);\n}',
      },
      {
        question: `How would you make a REST API backward-compatible while adding features? What breaks clients?`,
        answer: `**Safe:** new optional response fields (clients ignore unknown JSON), new endpoints, new optional query params, relaxed validation.

**Breaking:** removing/renaming fields, changing types, optional → required, changed status codes or error shape, changed URL semantics.

- Evolve **additively** between major versions
- Catch accidents with **contract tests** (Pact) in CI
- Announce removals with ~Deprecation~ / ~Sunset~ headers; keep old DTOs as frozen v1 records

==Add is safe. Remove/rename is a bomb.==`,
        answerHi: `**Safe:** naye optional response fields (clients unknown JSON ignore karte hain), naye endpoints, naye optional query params, relaxed validation.

**Breaking:** field remove/rename, type change, optional → required, status code ya error shape change, URL semantics change.

- Majors ke beech **additive** badlav karo
- Galtiyan pakadne ke liye CI mein **contract tests** (Pact)
- Removal se pehle ~Deprecation~ / ~Sunset~ headers; purane DTOs frozen v1 records ke roop mein rakho

==Add karna safe hai. Remove/rename = bomb.==`,
        explanation: `### Think of renovating a running hotel

- Add a **new wing** (new endpoint)? Guests don't even notice. Safe.
- Add a **new lamp in every room** (new optional field)? Nobody complains. Safe.
- **Brick up the old entrance** (remove/rename a field)? ==Guests arrive at a wall. Breaking.==

Old apps keep calling your API for years. Every change ships to devices you don't control.

### Safe vs breaking — the table to memorize

| Change | Impact |
|---|---|
| Add optional response field | SAFE — clients ignore unknown JSON |
| Add a new endpoint | SAFE |
| Add optional query param (with default) | SAFE |
| Relax validation | SAFE |
| Remove / rename a field | BREAKS |
| Change a type (int → string) | BREAKS |
| Optional → required | BREAKS |
| Change status code / error shape | BREAKS |

The deep rule: clients written against **your old contract** must keep working — that's the whole game.

### How real teams stay safe

1. **Additive-first rules**: new fields are optional; old fields never disappear inside a major version
2. **Tolerant readers**: Jackson's ~FAIL_ON_UNKNOWN_PROPERTIES~ is off by default in Boot — keep it that way on clients
3. **Contract tests (Pact)**: each consumer's expectations run in your CI — rename a field and the build goes red before production does
4. **Separate DTOs per version**: ~UserResponseV1~ stays frozen while ~V2~ evolves
5. **Deprecation + Sunset headers** announce removal dates politely

> INTERVIEW: They love a war story. Try: *"We renamed status → state and 40 mobile app versions crashed overnight. Now every change ships behind additive-first rules + contract tests."* ==That one story shows more than ten definitions.==`,
        explanationHi: `### Chalte-chalte hotel renovate karna

- **Naya wing** jodna (naya endpoint)? Guests ko pata bhi nahi chalta. Safe.
- Har room mein **naya lamp** (naya optional field)? Koi complain nahi karta. Safe.
- **Purana entrance de dena** (field remove/rename)? ==Guests deewar pe pahunchte hain. Breaking.==

Purane apps saalon tak tumhari API call karte hain. Har change un devices pe jaata hai jo tum control nahi karte.

### Safe vs breaking — ye table ratt lo

| Change | Impact |
|---|---|
| Naya optional response field | SAFE — clients unknown JSON ignore karte hain |
| Naya endpoint | SAFE |
| Naya optional query param (default ke saath) | SAFE |
| Validation loose karna | SAFE |
| Field remove / rename | BREAKS |
| Type change (int → string) | BREAKS |
| Optional → required | BREAKS |
| Status code / error shape change | BREAKS |

Deep rule: **tumhare purane contract** pe likhe clients chalte rehne chahiye — poora khel wahi hai.

### Asli teams kaise safe rehte hain

1. **Additive-first rules**: naye fields optional; ek major ke andar purane fields kabhi gayab nahi
2. **Tolerant readers**: Jackson ka ~FAIL_ON_UNKNOWN_PROPERTIES~ Boot mein default off hai — clients pe bhi aisa hi rakho
3. **Contract tests (Pact)**: har consumer ki expectations tumhari CI mein chalti hain — field rename se build production se pehle red ho jaata hai
4. **Alag DTOs per version**: ~UserResponseV1~ frozen rehta hai jab ~V2~ evolve hota hai
5. **Deprecation + Sunset headers** removal ki date politely batate hain

> INTERVIEW: Unhe war stories pasand hain. Bolo: *"Humne status → state rename kiya aur raat bhar mein 40 mobile app versions crash ho gaye. Ab har change additive-first rules + contract tests ke peeche ship hota hai."* ==Ye ek story 10 definitions se zyada dikhati hai.==`,
        diagram: ` ADD optional response field ... SAFE
 ADD a new endpoint ............. SAFE
 ADD optional query param ....... SAFE
 RELAX validation ............... SAFE
 RENAME a field ................ BREAKS
 REMOVE a field ................ BREAKS
 CHANGE a field type ........... BREAKS
 optional → required ........... BREAKS
 change status/error shape ..... BREAKS

 old contract = a promise:
 add inside a major, never subtract`,
        memoryHook: `Add is safe, remove is a bomb. Contract tests = seatbelt.`,
        hint: `Is adding a new field to a response DTO breaking?`,
        tags: 'rest, design',
        difficulty: 'HARD',
      },
    ],
  },
]
