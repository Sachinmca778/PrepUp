import type { SeedTopic } from './types'

export const s5: SeedTopic[] = [
  {
    name: '5. Spring Data JPA & Hibernate',
    description: 'Entities, relationships, fetch strategies, N+1, queries, locking, caching — the deepest interview section for backend roles.',
    color: 'orange',
    icon: 'database',
    order: 5,
    questions: [
      {
        question: `JPA vs Hibernate vs Spring Data JPA — what is each one exactly?`,
        answer: `Three layers, top to bottom:

- **JPA** — a *specification*: just interfaces + annotations (~jakarta.persistence~). No working code inside.
- **Hibernate** — the most popular *implementation* of that spec. It writes the SQL.
- **Spring Data JPA** — a convenience layer on top: ~JpaRepository~, derived queries, auditing. It delegates the real work to Hibernate.

==You call Spring Data; JPA defines the contract; Hibernate does the actual work.==`,
        answerHi: `Teen layers, upar se neeche:

- **JPA** — ek *specification*: sirf interfaces + annotations (~jakarta.persistence~). Andar koi chalne wala code nahi.
- **Hibernate** — us spec ka sabse popular *implementation*. SQL yahi likhta hai.
- **Spring Data JPA** — upar ki aaraam ki layer: ~JpaRepository~, derived queries, auditing. Asli kaam Hibernate ko de deti hai.

==Tum Spring Data ko bolo; contract JPA ne banaya; asli kaam Hibernate karta hai.==`,
        explanation: `### Think of it like a cricket team

- **JPA** is the *rulebook* — it only says what a persistence provider must do. Pages of rules, no player.
- **Hibernate** is the *player* — it follows the rulebook and actually plays: writes SQL, maps rows to objects, adds extras like the second-level cache.
- **Spring Data JPA** is the *coach* — you just whisper "find by email" and it writes the query for you.

### What each one really is

- **JPA** (Jakarta Persistence API): a **specification** — interfaces like ~EntityManager~ plus annotations like ~@Entity~ and ~@Id~. Zero implementation code.
- **Hibernate**: an **implementation** of JPA. The engine that turns entities into SQL and SQL rows back into entities.
- **Spring Data JPA**: an **abstraction on top** — ~JpaRepository~ interfaces, derived queries (~findByEmail~), ~Specification~ API, auditing. It delegates saving to whichever provider you configured (usually Hibernate).

### How a call flows down

~~~
orderRepo.findByEmail("a@b.com")   <- you write this
        |
        v
Spring Data: builds the query from the method name
        |
        v
JPA API: EntityManager / Query contract
        |
        v
Hibernate: generates SQL, runs it, maps the row
        |
        v
Database
~~~

### Side by side

| | JPA | Hibernate | Spring Data JPA |
|---|---|---|---|
| Kind | Specification | Implementation | Convenience layer |
| You write | Annotations, JPQL | (almost nothing) | Repository interfaces |
| Swappable? | — | For EclipseLink, OpenJPA | Rarely needed |

> INTERVIEW: "Can you use JPA without Spring?" Yes. "Hibernate without JPA?" Also yes — its native ~Session~ API. ==Spring Data is optional sugar; Hibernate is the engine; JPA is only the contract.==`,
        explanationHi: `### Cricket team ki tarah socho

- **JPA** = *rulebook* — sirf batata hai ki persistence provider kya karna chahiye. Rules ki kitaab, koi player nahi.
- **Hibernate** = *player* — rulebook follow karke asli khel yahi khelta hai: SQL likhna, rows ko objects mein badalna, extras jaise second-level cache.
- **Spring Data JPA** = *coach* — tum bas fufaao "find by email", query yahi likh dega.

### Har ek asal mein kya hai

- **JPA** (Jakarta Persistence API): ek **specification** — ~EntityManager~ jaise interfaces aur ~@Entity~, ~@Id~ jaise annotations. Implementation code zero.
- **Hibernate**: JPA ka **implementation**. Engine jo entities ko SQL mein aur SQL ki rows ko entities mein badalta hai.
- **Spring Data JPA**: upar ki **abstraction layer** — ~JpaRepository~ interfaces, derived queries (~findByEmail~), ~Specification~ API, auditing. Asli saving configured provider (aam taur par Hibernate) ke hawale kar deti hai.

### Call kaise neeche jaati hai

~~~
orderRepo.findByEmail("a@b.com")   <- tum yeh likhte ho
        |
        v
Spring Data: method ke naam se query banata hai
        |
        v
JPA API: EntityManager / Query contract
        |
        v
Hibernate: SQL banata hai, chalata hai, row map karta hai
        |
        v
Database
~~~

### Side by side

| | JPA | Hibernate | Spring Data JPA |
|---|---|---|---|
| Type | Specification | Implementation | Aaraam ki layer |
| Tum likhte ho | Annotations, JPQL | (kuch khaas nahi) | Repository interfaces |
| Replace kar sakte? | — | EclipseLink, OpenJPA se | Shayad hi kabhi |

> INTERVIEW: "JPA without Spring?" Haan. "Hibernate without JPA?" Bhi haan — uski native ~Session~ API hai. ==Spring Data optional cheeni hai; Hibernate engine hai; JPA sirf contract hai.==`,
        diagram: `   you write: orderRepo.findByEmail(...)
        |
        v
+-------------------------------+
| SPRING DATA JPA (the coach)   |
| repositories, derived queries |
+-------------------------------+
| JPA (the rulebook)            |
| interfaces + annotations only |
+-------------------------------+
| HIBERNATE (the player)        |
| writes SQL, maps rows         |
+-------------------------------+
| DATABASE                      |
+-------------------------------+
  (the Hibernate slot could also
   be EclipseLink or OpenJPA)`,
        memoryHook: `JPA = the rulebook. Hibernate = the player. Spring Data = the coach who writes your queries.`,
        hint: `Which one is just interfaces and annotations — no working code inside?`,
        tags: `jpa, frequently-asked`,
        difficulty: `EASY`,
      },
      {
        question: `Explain the four JPA entity lifecycle states.`,
        answer: `- **Transient** — ~new User()~: no id, unknown to JPA
- **Managed** — attached to the persistence context. ==Field changes auto-sync to the DB at flush== (dirty checking) — no ~save()~ needed
- **Detached** — the context closed; changes no longer tracked. Reattach with ~merge()~
- **Removed** — marked for deletion; the DELETE runs at flush/commit`,
        answerHi: `- **Transient** — ~new User()~: id nahi, JPA ko pata hi nahi
- **Managed** — persistence context ke andar. ==Field badlo to DB khud update hoti hai== (dirty checking) — ~save()~ ki zaroorat nahi
- **Detached** — context band ho gaya; changes track nahi hote. ~merge()~ se wapas jodo
- **Removed** — delete mark ho gaya; flush/commit pe DELETE chalti hai`,
        explanation: `### Think of it like files with autosave

- **Transient** = a note on paper. Not saved anywhere yet.
- **Managed** = a file open in Word with **autosave ON**. Type anything and it gets saved. That is dirty checking.
- **Detached** = the file is closed. You can still edit the paper, but nothing syncs anymore.
- **Removed** = the file is in the recycle bin — the actual delete happens at flush.

### The four states, precisely

- **Transient**: created with ~new~, no ~@Id~ value, unknown to JPA.
- **Managed**: loaded with ~findById~ or saved with ~persist~ inside a transaction. The persistence context (the first-level cache, one per transaction) is watching it.
- **Detached**: it *was* managed, but the transaction ended or the entity was serialized. Still a normal Java object — just unwatched.
- **Removed**: ~delete()~ was called. The DELETE executes at flush/commit.

### How entities move between states

~~~
  new User()      persist()/save()
      |                  |
      v                  v
 [TRANSIENT] -----> [MANAGED] ----> [REMOVED]
                       |    ^        DELETE at
   context closes,    |    |        flush
   tx ends            v    |
                    [DETACHED]
                       |
                       + merge() -> back to MANAGED
~~~

### The famous dirty-checking surprise

Inside ~@Transactional~:

1. ~findById~ → the entity becomes **managed**
2. ~u.setName(name)~ → the context notices the change
3. Commit → Hibernate auto-runs the UPDATE

==No save() call anywhere — the DB still updates.== Developers lose hours hunting these "phantom updates".

> WARNING: ~merge()~ does NOT attach your object. It loads a copy, copies the state onto it, and returns that NEW managed instance. Forgetting to use the returned instance is a classic bug.`,
        explanationHi: `### Autosave wali files ki tarah socho

- **Transient** = kaagaz pe likhi note. Abhi kahin save nahi hui.
- **Managed** = Word mein khuli file, **autosave ON**. Kuch bhi likho — save ho jayega. Yahi dirty checking hai.
- **Detached** = file band ho gayi. Kaagaz pe edit kar sakte ho, par sync ab nahi hoga.
- **Removed** = file recycle bin mein — asli delete flush pe hota hai.

### Chaar states, saaf-saaf

- **Transient**: ~new~ se bani, ~@Id~ ki value nahi, JPA ko jaanta hi nahi.
- **Managed**: transaction ke andar ~findById~ ya ~persist~ se aayi. Persistence context (first-level cache, har transaction ka ek) isse dekh raha hai.
- **Detached**: pehle managed thi, par transaction khatam ho gaya. Abhi bhi normal Java object hai — bas ab koi dekh nahi raha.
- **Removed**: ~delete()~ ho gaya. DELETE flush/commit pe chalegi.

### Entity kaise state badalti hai

~~~
  new User()      persist()/save()
      |                  |
      v                  v
 [TRANSIENT] -----> [MANAGED] ----> [REMOVED]
                       |    ^        DELETE at
   context closes,    |    |        flush
   tx ends            v    |
                    [DETACHED]
                       |
                       + merge() -> back to MANAGED
~~~

### Mashhoor dirty-checking surprise

~@Transactional~ ke andar:

1. ~findById~ → entity **managed** ban gayi
2. ~u.setName(name)~ → context ne change pakad liya
3. Commit → Hibernate khud UPDATE chala dega

==Kahin save() nahi likha — phir bhi DB update ho gayi.== Developers ghante "phantom updates" ke peeche lagate hain.

> WARNING: ~merge()~ tumhara object attach NAHI karta. Woh ek copy load karta hai, state usme copy karta hai, aur woh NAYA managed instance return karta hai. Return value use karna bhool jaana classic bug hai.`,
        diagram: `  new User()      persist()/save()
      |                  |
      v                  v
 [TRANSIENT] -----> [MANAGED] ----> [REMOVED]
                       |    ^        DELETE at
   context closes,    |    |        flush
   tx ends            v    |
                    [DETACHED]
                       |
                       + merge() -> MANAGED again`,
        memoryHook: `new = Transient. Inside @Transactional = Managed (auto-update!). Context closed = Detached. delete() = Removed.`,
        hint: `Why does a field change inside a transaction update the DB without save()?`,
        tags: `jpa, frequently-asked`,
        difficulty: `HARD`,
        codeExample: '@Transactional\nvoid rename(Long id, String name) {\n  User u = repo.findById(id).orElseThrow(); // managed\n  u.setName(name);  // UPDATE at commit - no save() call!\n}',
      },
      {
        question: `Compare @Id generation strategies: IDENTITY, SEQUENCE, UUID, AUTO. Why does IDENTITY disable JDBC batching?`,
        answer: `- **IDENTITY** — DB auto-increment. Simple, but Hibernate must run the INSERT *immediately* to learn the id → ==no insert batching==
- **SEQUENCE** — ids come from a DB sequence *before* the insert. Batching works. Use ~@SequenceGenerator(allocationSize = 50)~ to fetch ids in blocks
- **UUID** — app-generated. No DB roundtrip, safe across services; but 36 random chars → fat indexes
- **AUTO** — provider picks (MySQL has no sequences → IDENTITY there)`,
        answerHi: `- **IDENTITY** — DB ka auto-increment. Simple, par id jaanne ke liye Hibernate ko INSERT *turant* chalani padti hai → ==insert batching band==
- **SEQUENCE** — insert se *pehle* DB sequence se id. Batching chalti hai. ~allocationSize = 50~ se ids block mein lo
- **UUID** — app khud banata hai. DB roundtrip nahi, services ke beech safe; par 36 random chars → mota index
- **AUTO** — provider khud chunta hai (MySQL mein sequence nahi hoti → IDENTITY)`,
        explanation: `### Think of it like roll numbers

- **IDENTITY**: the school gives the roll number only when the student *physically sits* on a bench. Every single student must walk to the office — one trip each.
- **SEQUENCE**: the school pre-prints roll numbers in blocks — "take 50 at a time". Students sit in batches.
- **UUID**: you bring your own unique ID card from home. No office trip — but the card is long and random.

### What each one costs

| Strategy | Who makes the id | Batching? | Watch out |
|---|---|---|---|
| IDENTITY | DB, during INSERT | ==no== | insert must execute immediately |
| SEQUENCE | DB, before INSERT | yes | set ~allocationSize = 50~ for volume |
| UUID | your app | yes | fat index, random pages |
| AUTO | provider decides | depends | usually IDENTITY or SEQUENCE |

### Why IDENTITY kills batching

JDBC batching means sending many INSERTs together in one network trip. But with IDENTITY the id exists only *after* the row is inserted — so Hibernate cannot queue the inserts.

~~~
IDENTITY:  INSERT -> get id 7   (must wait!)
           INSERT -> get id 8   (must wait!)
           ... 1000 inserts = 1000 round trips

SEQUENCE (allocationSize=50):
           nextval -> ids 1..50     (1 trip)
           INSERT INSERT INSERT...  (1 batched trip)
           ... 1000 inserts = 20 sequence calls
                            + batched inserts
~~~

### Where it matters

- High-throughput inserts (orders, events): SEQUENCE is ==orders of magnitude faster==
- Postgres/Oracle: sequences are native. MySQL: no sequences → IDENTITY
- Distributed services with no shared DB: UUID — prefer **UUIDv7** (time-ordered) so indexes stay healthy

> TIP: In interviews, say the number: "IDENTITY turned 1000 inserts into 1000 round trips; SEQUENCE with allocationSize 50 made it about 20 sequence calls plus batched inserts." That one line shows you have seen real load.`,
        explanationHi: `### Roll number ki tarah socho

- **IDENTITY**: school roll number tabhi deta hai jab student *asli mein* bench pe baith jaye. Har student ko office tak jaana padta hai — ek-ek trip.
- **SEQUENCE**: school roll numbers pehle se blocks mein print karke rakhta hai — "ek baar mein 50 lo". Students batch mein baithte hain.
- **UUID**: tum apni unique ID card ghar se lekar aao. Office ka trip nahi — par card bada aur random hai.

### Har ek ki keemat

| Strategy | Id kaun banata hai | Batching? | Dhyan rakhna |
|---|---|---|---|
| IDENTITY | DB, INSERT ke time | ==nahi== | insert turant chalani padti hai |
| SEQUENCE | DB, INSERT se pehle | haan | volume ke liye ~allocationSize = 50~ |
| UUID | tumhara app | haan | mota index, random pages |
| AUTO | provider decide karta | depend | usually IDENTITY ya SEQUENCE |

### IDENTITY batching ko kyun maarti hai

JDBC batching ka matlab: kai INSERTs ek hi network trip mein bhejna. Par IDENTITY mein id *row insert hone ke baad hi* milti hai — Hibernate inserts line mein nahi rakh sakta.

~~~
IDENTITY:  INSERT -> id 7 mila   (rukna pada!)
           INSERT -> id 8 mila   (rukna pada!)
           ... 1000 inserts = 1000 round trips

SEQUENCE (allocationSize=50):
           nextval -> ids 1..50     (1 trip)
           INSERT INSERT INSERT...  (1 batched trip)
           ... 1000 inserts = 20 sequence calls
                            + batched inserts
~~~

### Kahan matter karta hai

- High-throughput inserts (orders, events): SEQUENCE ==kai guna faster== hai
- Postgres/Oracle: sequence native hai. MySQL: sequence nahi hoti → IDENTITY
- Distributed services jahan common DB nahi: UUID — **UUIDv7** (time-ordered) lo, index healthy rehta hai

> TIP: Interview mein number bolo: "IDENTITY se 1000 inserts = 1000 round trips; SEQUENCE allocationSize 50 se lagbhag 20 sequence calls aur batched inserts." Bas ek line — samajh gaya ki tumne asli load dekha hai.`,
        diagram: `IDENTITY (ask the DB every time):
  INSERT->id? INSERT->id? INSERT->id? ...
  1000 inserts = 1000 network trips

SEQUENCE (allocationSize = 50):
  nextval -> ids 1..50      (1 trip)
  [INS][INS][INS]...[INS]   (1 batch)
  nextval -> ids 51..100    (1 trip)
  ...
  1000 inserts = approx. 20 trips + batched inserts`,
        memoryHook: `IDENTITY = ask DB first (no batching). SEQUENCE = pre-allocate (fast batches). UUID = offline-safe, fat index.`,
        hint: `Which strategy forces Hibernate to know the id before it can defer the insert?`,
        tags: `jpa, frequently-asked, performance`,
        difficulty: `HARD`,
        codeExample: '@Id\n@GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "order_seq")\n@SequenceGenerator(name = "order_seq", sequenceName = "order_seq", allocationSize = 50)\nprivate Long id;',
      },
      {
        question: `How do @OneToMany / @ManyToOne / @ManyToMany work — what is the owning side and mappedBy?`,
        answer: `The **owning side** is the entity whose table holds the **foreign key column** — always the ~@ManyToOne~ side.

- ~@OneToMany(mappedBy = "order")~ is the *inverse side*: a mirror, read-only for persistence. Changing only it does NOT update the DB.
- So set **both sides** in helper methods: ~item.setOrder(o)~ *and* ~o.getItems().add(item)~.
- ~@ManyToMany~ uses a join table — usually replaced by **two @ManyToOne** to a join entity (~OrderItem~) so you can add columns like *quantity*.`,
        answerHi: `**Owning side** = woh entity jiski table mein **foreign key column** hai — hamesha ~@ManyToOne~ wali side.

- ~@OneToMany(mappedBy = "order")~ *inverse side* hai: sirf aaina, DB likhne mein iska koi role nahi
- Isliye helper method mein **dono side** set karo: ~item.setOrder(o)~ *aur* ~o.getItems().add(item)~
- ~@ManyToMany~ join table banata hai — aam taur par uski jagah **do @ManyToOne** se ek join entity (~OrderItem~) banao, taaki *quantity* jaise columns add kar sako`,
        explanation: `### Think of it like holding the key

An ~OrderItem~ row has a column ~order_id~ — like a key to the parent's house. The side that *holds the key* is the **owning side**. The ~@OneToMany~ list on Order is just a mirror: it shows who lives there, but the mirror itself stores nothing.

### The two sides, exactly

- **Owning side** (~@ManyToOne~ + ~@JoinColumn~): the table with the FK column. Writing to this side updates the DB.
- **Inverse side** (~@OneToMany(mappedBy = "order")~): no column of its own. ==Changing only the collection does nothing to the DB.==
- That is why good entities have a helper method:

~~~
public void addItem(OrderItem item) {
    items.add(item);        // inverse side (mirror)
    item.setOrder(this);    // owning side (the key)
}
~~~

### The three relationship types

| Annotation | Where the FK lives | Typical shape |
|---|---|---|
| @ManyToOne | child table (~order_items.order_id~) | one column |
| @OneToMany | nowhere (mirror) | same column, other view |
| @ManyToMany | a separate join table | ~order_items_tags~ |

### Why @ManyToMany usually dies

Real projects always need extra data on the link — *quantity*, *added_at*. A plain join table cannot hold that. So teams replace it with an explicit join entity:

~~~
Order --< OrderItem >-- Product
         (quantity, price_at_order)
         = two @ManyToOne + extra columns
~~~

> WARNING: Bidirectional entities + Jackson = infinite recursion (~StackOverflowError~). Fix with ~@JsonManagedReference~ / ~@JsonBackReference~ — or better, map to DTOs. Also prefer unidirectional ~@ManyToOne~ plus a separate query for children; huge bidirectional graphs cause more trouble than they solve.`,
        explanationHi: `### Chabi pakadne wali side ki tarah socho

~OrderItem~ row ke paas ~order_id~ column hai — jaise parent ke ghar ki chabi. **Owning side** woh hai *jiske paas chabi hai*. Order ka ~@OneToMany~ list sirf aaina hai: dikhata hai kaun andar rehta hai, par aaina khud kuch store nahi karta.

### Dono side, saaf-saaf

- **Owning side** (~@ManyToOne~ + ~@JoinColumn~): jiski table mein FK column hai. Is side pe likho to DB update hota hai.
- **Inverse side** (~@OneToMany(mappedBy = "order")~): apna koi column nahi. ==Sirf collection badalne se DB mein kuch nahi hota.==
- Isiliye achhi entities mein helper method hota hai:

~~~
public void addItem(OrderItem item) {
    items.add(item);        // inverse side (aaina)
    item.setOrder(this);    // owning side (chabi)
}
~~~

### Teeno relationship types

| Annotation | FK kahan rehta hai | Table ka shape |
|---|---|---|
| @ManyToOne | child table (~order_items.order_id~) | ek column |
| @OneToMany | kahin nahi (mirror) | wahi column, doosra view |
| @ManyToMany | alag join table | ~order_items_tags~ |

### @ManyToMany aksar kyun mar jaata hai

Real projects ko link pe extra data chahiye hi — *quantity*, *added_at*. Plain join table woh rakh nahi sakta. To teams explicit join entity bana leti hain:

~~~
Order --< OrderItem >-- Product
         (quantity, price_at_order)
         = do @ManyToOne + extra columns
~~~

> WARNING: Bidirectional entities + Jackson = infinite recursion (~StackOverflowError~). ~@JsonManagedReference~ / ~@JsonBackReference~ se theek karo — ya better, DTO mein map karo. Unidirectional ~@ManyToOne~ aur children ke liye alag query bhi achha option hai; bade bidirectional graphs zyada pareshani karte hain.`,
        diagram: `order_items table
+---------------------------+
| id  | order_id  | qty     |
| 101 |     7     |  2      |
| 102 |     7     |  1      |
+---------------------------+
          |
          | FK: order_id lives HERE
          v
orders table
+---------------+
| id  | total   |
| 7   | 1499.00 |
+---------------+

OrderItem = OWNER (@ManyToOne,
  holds the order_id column)
Order = MIRROR (@OneToMany,
  mappedBy="order", no column)`,
        memoryHook: `FK holder = owner = @ManyToOne. OneToMany with mappedBy = mirror only. ManyToMany → two ManyToOnes.`,
        hint: `Which side's column actually exists in the database?`,
        tags: `jpa, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample: '@Entity class Order {\n  @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)\n  private List<OrderItem> items = new ArrayList<>();\n}\n@Entity class OrderItem {\n  @ManyToOne(fetch = FetchType.LAZY)   // owner side\n  @JoinColumn(name = "order_id")\n  private Order order;\n}',
      },
      {
        question: `LAZY vs EAGER fetching — defaults per relation, and why is EAGER dangerous?`,
        answer: `- Defaults: ~@ManyToOne~ and ~@OneToOne~ = **EAGER**; ~@OneToMany~ and ~@ManyToMany~ = **LAZY**
- **EAGER** loads the association on *every* parent load — chain a few EAGERs and one ~findById()~ explodes into a cartesian-product monster
- **LAZY** returns a proxy and loads on first access — but touching it after the transaction ends throws ~LazyInitializationException~
- Best practice: ==make everything LAZY, fetch per query== with ~join fetch~ / ~@EntityGraph~ / DTO projections`,
        answerHi: `- Defaults: ~@ManyToOne~ aur ~@OneToOne~ = **EAGER**; ~@OneToMany~ aur ~@ManyToMany~ = **LAZY**
- **EAGER** parent ke har load pe association bhi laata hai — kai EAGER chain karo to ek ~findById()~ hi cartesian-product monster ban jaata hai
- **LAZY** proxy deta hai, pehle access pe load hota hai — par transaction band hone ke baad touch karo to ~LazyInitializationException~
- Best practice: ==sab LAZY karo, per query fetch karo== — ~join fetch~ / ~@EntityGraph~ / DTO projections se`,
        explanation: `### Think of it like ordering food

- **EAGER** = thali — hungry or not, the whole plate arrives: sabzi, dal, rice, dessert. Every single time.
- **LAZY** = ordering from the menu — the kitchen cooks only when you actually order.

Loading an Order with 40 items and a customer with full history? You rarely need all of that. LAZY keeps loads slim.

### The defaults (memorize these)

| Relation | Default fetch | Why |
|---|---|---|
| @ManyToOne | ==EAGER== | "one parent row is cheap" — Hibernate's old guess |
| @OneToOne | ==EAGER== | same guess |
| @OneToMany | LAZY | a list could be huge |
| @ManyToMany | LAZY | same |

Careful — this is where most people slip: ==ToOne relations are EAGER by default.== Chain ~Order -> Customer -> Orders -> Items~ and every ~findById~ drags the whole graph along — multiple queries or one giant cartesian join.

### The LAZY trap and the real fix

Accessing a lazy proxy *after* the transaction closes throws ~LazyInitializationException~ ("could not initialize proxy — no session"). Fix it properly:

1. Fetch inside the transaction: ~join fetch~ in your query
2. ~@EntityGraph(attributePaths = ...)~ on the repository method
3. Map to a **DTO** inside the transaction — nothing lazy ever leaves it

### Where it matters

- List endpoints: EAGER chains = slow pages, heavy DB load
- APIs returning entities directly: proxies explode at serialization time
- The fix is per use case — that is why fetching belongs in *queries*, not in mapping

> WARNING: NEVER "fix" ~LazyInitializationException~ with ~spring.jpa.open-in-view=true~. OSIV keeps a DB connection open for the whole request (even view rendering) — under load your connection pool empties and every request waits. Boot itself logs a warning about it.`,
        explanationHi: `### Khana order karne ki tarah socho

- **EAGER** = thali — bhookh ho ya na ho, poora plate aata hai: sabzi, dal, rice, dessert. Har baar.
- **LAZY** = menu se order — khana tabhi banta hai jab tum sach mein order karo.

Order load karo jisme 40 items aur customer ki poori history ho — itna sab kabhi-kabhi hi chahiye. LAZY loads patli rakhta hai.

### Defaults (yaad kar lo)

| Relation | Default fetch | Kyun |
|---|---|---|
| @ManyToOne | ==EAGER== | "ek parent row sasti hai" — Hibernate ka purana andaza |
| @OneToOne | ==EAGER== | wahi andaza |
| @OneToMany | LAZY | list badi ho sakti hai |
| @ManyToMany | LAZY | same |

Dhyan do — yahin log slip karte hain: ==ToOne relations default mein EAGER hote hain.== ~Order -> Customer -> Orders -> Items~ chain karo aur har ~findById~ poora graph ghisat laayega — kai queries ya ek giant cartesian join.

### LAZY ka trap aur asli fix

Lazy proxy ko transaction *band hone ke baad* touch karo to ~LazyInitializationException~ aata hai ("could not initialize proxy — no session"). Sahi fix:

1. Transaction ke andar fetch karo: query mein ~join fetch~
2. Repository method pe ~@EntityGraph(attributePaths = ...)~
3. Transaction ke andar hi **DTO** mein map karo — kuch lazy bahar nahi niklega

### Kahan matter karta hai

- List endpoints: EAGER chains = slow pages, DB pe load
- Entities direct return karne wali APIs: serialization ke time proxy phat jaata hai
- Fix *use case ke hisaab se* hota hai — isiliye fetching query mein honi chahiye, mapping mein nahi

> WARNING: ~LazyInitializationException~ ko ~spring.jpa.open-in-view=true~ se "fix" karna kabhi mat karo. OSIV poore request bhar (view render tak) ek DB connection pakde rakhta hai — load pe pool sookh jaata hai aur har request wait karti hai. Boot khud warning log karta hai.`,
        diagram: `findById(orderId) with an EAGER chain:

[1 query: order]
  |- EAGER customer --> [query 2]
  |    |- EAGER its orders --> [query 3, huge]
  |- EAGER items --> [query 4, 5, ...]

ALL-LAZY + join fetch in the query:
[1 query: order JOIN customer JOIN items]

LAZY touched AFTER the transaction:
[proxy] --> LazyInitializationException`,
        memoryHook: `EAGER default on *ToOne = hidden join tax. Make ALL lazy, fetch on demand. OSIV is a patch, not a fix.`,
        hint: `What does open-in-view=true trade away for convenience?`,
        tags: `jpa, frequently-asked, performance`,
        difficulty: `HARD`,
      },
      {
        question: `What is the N+1 query problem? Show every fix.`,
        answer: `Load 100 Orders (1 query), then touch ~order.getCustomer()~ on each — **100 more queries fire**. Total 1 + N. Fixes:

- ~join fetch~ in JPQL — one query, rows joined
- ~@EntityGraph(attributePaths = {...})~ on the repo method
- ~@BatchSize(50)~ → N queries become N/50 ~IN (...)~ queries
- DTO projections — select exactly the columns you need`,
        answerHi: `100 Orders load karo (1 query), phir har ek pe ~order.getCustomer()~ touch karo — **100 extra queries** chal jaati hain. Total 1 + N. Fixes:

- JPQL mein ~join fetch~ — ek query, rows joined
- repo method pe ~@EntityGraph(attributePaths = {...})~
- ~@BatchSize(50)~ → N queries ban jaati hain N/50 ~IN (...)~ queries
- DTO projections — jo columns chahiye wahi select karo`,
        explanation: `### Think of it like shopping trips

You need 10 things from the market. The smart move: one list, one trip. The N+1 move: go, buy the *list of items* (1 trip), then drive back **once for every single item** (N trips). The DB feels exactly that.

### How it happens

1. ~orderRepo.findAll()~ → 1 query loads 100 orders
2. Somewhere: ~orders.forEach(o -> o.getCustomer().getName())~
3. Each ~getCustomer()~ is LAZY → fires its own SELECT
4. Result: **1 + 100 = 101 queries** for one endpoint

~~~
findAll()  ----------------> 1 query (100 orders)
o1.getCustomer() ---------> query 2
o2.getCustomer() ---------> query 3
...
o100.getCustomer() -------> query 101   <- ouch
~~~

### Every fix, side by side

| Fix | How | Queries for 100 orders |
|---|---|---|
| join fetch | ~select o from Order o join fetch o.customer~ | ==1== |
| @EntityGraph | ~@EntityGraph(attributePaths = "customer")~ | 1 |
| @BatchSize(50) | Hibernate loads 50 customers per ~IN~ query | 1 + 2 = 3 |
| DTO projection | select only the columns you need | 1 |

- ~join fetch~ / ~@EntityGraph~: one round trip, everything joined
- ~@BatchSize(size = 50)~ or ~hibernate.default_batch_fetch_size = 50~: lazy loads get batched into ~IN (...)~ queries — 100 lazies become just 2 queries
- DTO projections: no entities at all, so no lazy traps either
- Complex graphs: Blaze-Persistence or QueryDSL

### How to catch it

- Dev: ~hibernate.generate_statistics=true~ + ~spring.jpa.show-sql=true~ — count the queries per request
- Better: **datasource-proxy** (vladmihalcea) logs a warning the moment N+1 happens
- Prod: watch query counts per request in your tracing (Datadog, Grafana)

> INTERVIEW: They love the follow-up "why not just make it EAGER?" — because EAGER pays the tax on *every* query, even the ones that never touch customers. ==join fetch pays only when you ask for it.==`,
        explanationHi: `### Shopping trips ki tarah socho

Market se 10 cheezein chahiye. Smart move: ek list, ek trip. N+1 wala move: jao, *list of items* lao (1 trip), phir **har cheez ke liye alag trip** maaro (N trips). DB ko bilkul yahi mehsoos hota hai.

### Ye kaise hota hai

1. ~orderRepo.findAll()~ → 1 query, 100 orders load
2. Kahin: ~orders.forEach(o -> o.getCustomer().getName())~
3. Har ~getCustomer()~ LAZY hai → apni SELECT chalata hai
4. Result: **1 + 100 = 101 queries** ek endpoint pe

~~~
findAll()  ----------------> 1 query (100 orders)
o1.getCustomer() ---------> query 2
o2.getCustomer() ---------> query 3
...
o100.getCustomer() -------> query 101   <- aah
~~~

### Saare fixes, side by side

| Fix | Kaise | 100 orders pe queries |
|---|---|---|
| join fetch | ~select o from Order o join fetch o.customer~ | ==1== |
| @EntityGraph | ~@EntityGraph(attributePaths = "customer")~ | 1 |
| @BatchSize(50) | Hibernate 50 customers per ~IN~ query laata hai | 1 + 2 = 3 |
| DTO projection | sirf zaroori columns select karo | 1 |

- ~join fetch~ / ~@EntityGraph~: ek round trip, sab joined
- ~@BatchSize(size = 50)~ ya ~hibernate.default_batch_fetch_size = 50~: lazy loads ~IN (...)~ queries mein batch ho jaate hain — 100 lazy = sirf 2 queries
- DTO projections: entity hi nahi, lazy trap hi nahi
- Complex graphs: Blaze-Persistence ya QueryDSL

### Pakadna kaise

- Dev: ~hibernate.generate_statistics=true~ + ~spring.jpa.show-sql=true~ — per request queries gino
- Better: **datasource-proxy** (vladmihalcea) N+1 hote hi warning deta hai
- Prod: tracing (Datadog, Grafana) mein per request query count dekho

> INTERVIEW: Follow-up aata hai — "EAGER kar dete hain?" — kyunki EAGER *har* query pe tax lagata hai, un pe bhi jo customer ko chhoote tak nahi. ==join fetch tabhi deta hai jab tum maango.==`,
        diagram: `THE N+1 PATTERN

[ 1 query: all orders ]--+-> o1.getCustomer() = query 2
                         |+-> o2.getCustomer() = query 3
                         ++-> ...             = query N+1

join fetch fix:
[ 1 query: orders JOIN customers ] -> done. One trip.

@BatchSize(50) fix:
[orders] + [IN(50 customers)] + [IN(50)] = 3 total`,
        memoryHook: `1 parent query + N child queries = N+1. join fetch or EntityGraph = one query.`,
        hint: `Enable SQL logging on a list endpoint and count the queries — what do you see?`,
        tags: `jpa, performance, frequently-asked`,
        difficulty: `HARD`,
        codeExample: '// Problem\nList<Order> orders = orderRepo.findAll();      // 1 query\norders.forEach(o -> o.getCustomer().getName()); // +N queries\n\n// Fix 1: JPQL\n@Query("select o from Order o join fetch o.customer")\nList<Order> findAllWithCustomer();\n// Fix 2: EntityGraph\n@EntityGraph(attributePaths = "customer")\nList<Order> findAllByStatus(OrderStatus s);',
      },
      {
        question: `save() vs saveAndFlush() vs persist() — and when does save() issue an UPDATE even though you never asked?`,
        answer: `- ~save()~ (Spring Data): id **null** → ~persist~ (INSERT). id **present** → merge semantics: SELECT, then maybe UPDATE
- ~saveAndFlush()~: same, plus pushes the SQL **right now** — for generated ids or native queries mid-transaction
- ~persist()~: pure JPA — marks for insert, no extra SELECT
- The surprise: ==a managed entity updated inside @Transactional writes itself to the DB at commit== (dirty checking) — ~save()~ on it is redundant`,
        answerHi: `- ~save()~ (Spring Data): id **null** → ~persist~ (INSERT). id **milla hai** → merge wala behaviour: SELECT, phir shayad UPDATE
- ~saveAndFlush()~: wahi + SQL **abhi abhi** push karta hai — generated ids ya beech mein native query ke liye
- ~persist()~: pure JPA — insert mark karta hai, extra SELECT nahi
- Twist: ==@Transactional ke andar managed entity commit pe khud DB update ho jaati hai== (dirty checking) — uspe ~save()~ faltu hai`,
        explanation: `### Think of it like posting letters

- ~save()~ = drop the letter in the postbox. It goes with the next pickup (flush at commit).
- ~saveAndFlush()~ = the courier takes it *right now*.
- ~persist()~ = the pure JPA way to say "this is a new letter" — nothing more.

### What each one really does

- ~save()~ is Spring Data's Swiss knife. It checks the ~@Id~: no id → ~persist()~. Id present → ==merge semantics: SELECT the row, copy changes, UPDATE== — that is why you sometimes see an unexpected SELECT before your UPDATE.
- ~saveAndFlush()~ = ~save()~ + immediate ~flush()~. Use it when, still inside the same transaction, you need the generated id or a native query must see the row.
- ~persist()~ is JPA-native: marks a transient entity for INSERT. No SELECT dance.

### And the famous "ghost UPDATE"

~~~
@Transactional
void update(Long id, String name) {
    User u = repo.findById(id).orElseThrow(); // u is MANAGED
    u.setName(name);        // dirty checking noticed
    // no save() anywhere...
}                           // commit -> UPDATE runs!
~~~

==Managed entities update themselves.== ~save()~ is only needed for *transient* (new) objects. Calling ~save()~ on a managed entity is harmless but noisy — and it may add a useless SELECT.

> WARNING: ~merge()~ does not attach your object. It loads a copy, copies state onto it, and returns the managed copy. Always keep using the returned instance — ~u = repo.save(u)~ style.`,
        explanationHi: `### Chithi bhejne ki tarah socho

- ~save()~ = chithi postbox mein daal do. Agle pickup ke saath jayegi (commit pe flush).
- ~saveAndFlush()~ = courier abhi, isi waqt le gaya.
- ~persist()~ = pure JPA tareeka bolna "yeh nayi chithi hai" — bas itna.

### Har ek asal mein kya karta hai

- ~save()~ Spring Data ka Swiss knife hai. Pehle ~@Id~ dekhta hai: id nahi → ~persist()~. Id hai → ==merge wala behaviour: row SELECT, changes copy, UPDATE== — isiliye UPDATE se pehle kabhi-kabhi ek extra SELECT dikhta hai.
- ~saveAndFlush()~ = ~save()~ + turant ~flush()~. Tab use karo jab same transaction mein generated id chahiye ya native query ko row dikhni chahiye.
- ~persist()~ JPA ka native hai: transient entity ko INSERT ke liye mark karta hai. SELECT ka naatak nahi.

### Aur mashhoor "ghost UPDATE"

~~~
@Transactional
void update(Long id, String name) {
    User u = repo.findById(id).orElseThrow(); // u MANAGED hai
    u.setName(name);        // dirty checking ne pakad liya
    // kahin save() nahi likha...
}                           // commit -> UPDATE chal gayi!
~~~

==Managed entities khud update hoti hain.== ~save()~ sirf *transient* (naye) objects ke liye chahiye. Managed entity pe ~save()~ bekar hai — aur kabhi-kabhi ek faltu SELECT bhi laata hai.

> WARNING: ~merge()~ tumhara object attach nahi karta. Woh copy load karta hai, state copy karta hai, managed copy return karta hai. Hamesha returned instance use karo — ~u = repo.save(u)~ style.`,
        diagram: `        repo.save(entity)
              |
      @Id has a value?
        |           |
       null         yes
        |           |
        v           v
    persist()    merge path:
    INSERT at    SELECT row first,
    flush        copy changes,
                UPDATE at flush

MANAGED entity inside @Transactional:
   u.setName(...) --> auto UPDATE at commit
   (save() not needed!)`,
        memoryHook: `save = insert-or-update safety net. saveAndFlush = push NOW. Managed entity = updates itself, save() unneeded.`,
        hint: `Why does calling save() on a managed entity trigger a SELECT first?`,
        tags: `jpa, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How do derived query methods get parsed — findByEmailAndStatus? What are the limitations?`,
        answer: `Spring Data reads the **method name** and writes the query: ~findBy~ + property (~Email~) + ~And/Or~ + property (~Status~). Plus operators (~GreaterThan~, ~Like~, ~In~, ~Between~, ~IsNull~, ~IgnoreCase~), ~OrderByXxxDesc~ and ~Pageable/Sort~ parameters.

- Strengths: type-safe, readable, no SQL
- Limits: 3+ conditions = unreadable names; every filter combination = a new method; no fetch-join control, no grouping/subqueries
- Escape hatch: ==@Query when the name gets silly==`,
        answerHi: `Spring Data **method ke naam** se query likh deta hai: ~findBy~ + property (~Email~) + ~And/Or~ + property (~Status~). Saath mein operators (~GreaterThan~, ~Like~, ~In~, ~Between~, ~IsNull~, ~IgnoreCase~), ~OrderByXxxDesc~ aur ~Pageable/Sort~ parameters.

- Khoobsurti: type-safe, padhne mein aasan, SQL zero
- Limits: 3+ conditions = naam ajeeb; har filter combo = naya method; fetch-join control nahi, grouping/subquery nahi
- Escape hatch: ==naam ajeeb ho jaye to @Query==`,
        explanation: `### Think of it like a magic waiter

You do not say "SQL query 47". You just describe the dish: "bun, cheese, grilled". The waiter (Spring Data) translates it to the kitchen. ~findByEmailAndStatus~ is exactly that — a description the framework turns into a query.

### What the name can say

- Prefix = the action: ~find~, ~exists~, ~count~, ~delete~, even ~First10By~
- Then properties: ~Email~ → ~where email = ?~
- Operators after each property: ~GreaterThan~, ~After~, ~Like~, ~Containing~, ~In~, ~Between~, ~IsNull~, ~IgnoreCase~
- ~And~ / ~Or~ join conditions; ~OrderByXxxDesc~ sorts; ~Pageable~ / ~Sort~ parameters page it
- ==Names are parsed at startup — a typo fails the app at boot, not in production at 2 am==

### The good and the ugly

| | Derived methods | @Query |
|---|---|---|
| Writing effort | none (just a name) | write JPQL |
| Complex filters | ugly fast | full JPQL |
| Dynamic combos | one method per combo | Specifications / QueryDSL |
| Fetch joins | not possible | ~join fetch~ works |

### When to walk away

- Three or more conditions: ~findByStatusOrDateAfterAnd...~ — nobody can read that
- Optional filters at runtime: the combinations explode into a method per mix
- You need ~join fetch~, grouping or a subquery: names cannot express those

> TIP: Say this in the interview: "Derived queries are validated when the repository bean is created, so typos fail fast at startup." It shows you know query *derivation* is a boot-time mechanism, not runtime magic.`,
        explanationHi: `### Magic waiter ki tarah socho

Tum "SQL query 47" nahi bolte. Bas dish batao: "bun, cheese, grilled". Waiter (Spring Data) use kitchen ki bhasha mein translate kar deta hai. ~findByEmailAndStatus~ bilkul wahi hai — ek description jo framework query mein badal deta hai.

### Naam kya kuch keh sakta hai

- Prefix = kaam: ~find~, ~exists~, ~count~, ~delete~, ~First10By~ bhi
- Phir properties: ~Email~ → ~where email = ?~
- Har property ke baad operators: ~GreaterThan~, ~After~, ~Like~, ~Containing~, ~In~, ~Between~, ~IsNull~, ~IgnoreCase~
- ~And~ / ~Or~ conditions jodte hain; ~OrderByXxxDesc~ sort karta hai; ~Pageable~ / ~Sort~ paging karta hai
- ==Naam startup pe parse hota hai — typo app ko boot pe hi fail karega, production mein raat 2 baje nahi==

### Achha aur bura

| | Derived methods | @Query |
|---|---|---|
| Likhne ka mehnat | zero (bas naam) | JPQL likhna padta hai |
| Complex filters | jaldi ajeeb | full JPQL |
| Dynamic combos | har combo ka naya method | Specifications / QueryDSL |
| Fetch joins | possible nahi | ~join fetch~ chalta hai |

### Kab ruk jaana chahiye

- Teen ya zyada conditions: ~findByStatusOrDateAfterAnd...~ — padha nahi jaata
- Runtime pe optional filters: har combination ka alag method banega
- ~join fetch~, grouping ya subquery chahiye: naam yeh express nahi kar sakta

> TIP: Interview mein bolo: "Derived queries repository bean bante waqt validate hoti hain, isliye typo startup pe hi pakda jaata hai." Isse lagta hai ki tumhe query *derivation* ka boot-time mechanism pata hai, runtime jadu nahi.`,
        diagram: `findByEmailAndStatusOrderByCreatedAtDesc
|      |     |  |        |          |
|      |     |  |        |          + Desc (order)
|      |     |  |        + OrderByCreatedAt
|      |     |  + Status -> AND status = ?
|      |     + Email -> WHERE email = ?
|      + By = conditions start here
+ find = the action: find / exists / count / delete

=> WHERE email = ? AND status = ?
   ORDER BY created_at DESC`,
        memoryHook: `Method name = tiny DSL. Gets ugly at 3+ conditions → switch to @Query.`,
        hint: `What prefix returns only whether a row exists?`,
        tags: `jpa`,
        difficulty: `EASY`,
        codeExample: 'List<Order> findByStatusAndCreatedAtAfter(OrderStatus s, LocalDateTime after, Pageable p);\nPage<User> findByNameContainingIgnoreCase(String q, Pageable p);\nboolean existsByEmail(String email);\n@Modifying @Query("update User u set u.active = false where u.lastLogin < :cut")\nint deactivateOlderThan(@Param("cut") LocalDateTime cut);',
      },
      {
        question: `@Query with JPQL vs native SQL — when do you need which? What is @Modifying?`,
        answer: `- **JPQL** queries *entities and fields* (~select o from Order o where o.status = :s~) — portable, parsed at startup
- **Native SQL** (~nativeQuery = true~) queries *tables* — needed for window functions, JSON operators, CTEs, hints
- ~@Modifying~ marks UPDATE/DELETE queries; needs a transaction; ~clearAutomatically = true~ clears stale entities
- ==Bulk JPQL bypasses the persistence context== — in-memory entities go stale, and @PreUpdate/auditing listeners do not fire`,
        answerHi: `- **JPQL** *entities aur fields* pe chalta hai (~select o from Order o where o.status = :s~) — portable, startup pe parse
- **Native SQL** (~nativeQuery = true~) *tables* pe chalta hai — window functions, JSON operators, CTEs, hints ke liye
- ~@Modifying~ UPDATE/DELETE queries pe lagta hai; transaction chahiye; ~clearAutomatically = true~ stale entities hataata hai
- ==Bulk JPQL persistence context ke upar se nikal jaata hai== — memory mein entities stale ho jaati hain, @PreUpdate/auditing listeners bhi nahi chalte`,
        explanation: `### Think of it like a restaurant chain

- **JPQL** = ordering by *dish name* from the common menu. Works in every branch (every database) — Hibernate translates it to the local language.
- **Native SQL** = walking into one kitchen and speaking the local dialect. Full power (Postgres ~jsonb~ operators, window functions) — but tied to that one database.

### Side by side

| | JPQL | Native SQL |
|---|---|---|
| Talks about | entities + fields | tables + columns |
| Portable across DBs | yes | no |
| Checked when | startup (parse) | runtime |
| DB-specific features | no | ==yes — that is its whole job== |

### What @Modifying is for

A ~@Query~ that UPDATEs or DELETEs must be marked ~@Modifying~ (and run inside a transaction) — otherwise Spring Data treats it as a SELECT and fails. ~@Modifying(clearAutomatically = true)~ also empties the persistence context so you do not read back stale entities.

### The bulk-update trap

~~~
@Transactional
@Modifying
@Query("update User u set u.active = false where ...")
~~~

==The UPDATE runs straight against the DB — memory is bypassed.== Entities already loaded are NOT refreshed — they still say ~active = true~. And ~@PreUpdate~ listeners / auditing do not fire for bulk DML. Fix: ~clearAutomatically = true~, or ~refresh()~ the entities you still hold.

> INTERVIEW: "When do you *need* native SQL?" — window functions (~row_number() over(...)~), JSON operators, CTEs, database hints. Everything else: stay in JPQL for portability and startup checking.`,
        explanationHi: `### Restaurant chain ki tarah socho

- **JPQL** = common menu se *dish ke naam* se order karna. Har branch (har database) mein chalta hai — Hibernate use local bhasha mein translate karta hai.
- **Native SQL** = ek kitchen mein ghus kar local dialect mein bolna. Poora power (Postgres ~jsonb~ operators, window functions) — par usi ek database ke saath bandha.

### Side by side

| | JPQL | Native SQL |
|---|---|---|
| Kis baare mein | entities + fields | tables + columns |
| Har DB pe chalega? | haan | nahi |
| Check kab | startup (parse) | runtime |
| DB-specific features | nahi | ==haan — yahi to iska kaam hai== |

### @Modifying kya hai

~@Query~ jo UPDATE ya DELETE kare, use ~@Modifying~ mark karna padta hai (aur transaction ke andar chalna chahiye) — warna Spring Data use SELECT samajh ke fail ho jaata hai. ~@Modifying(clearAutomatically = true)~ persistence context bhi khaali karta hai taaki stale entities wapas na padho.

### Bulk-update wala trap

~~~
@Transactional
@Modifying
@Query("update User u set u.active = false where ...")
~~~

==UPDATE seedha DB pe chalti hai — memory bypass ho jaati hai.== Pehle se load entities refresh NAHI hoti — woh abhi bhi ~active = true~ bol rahi hain. Aur bulk DML pe ~@PreUpdate~ listeners / auditing nahi chalte. Fix: ~clearAutomatically = true~, ya jo entity pakde ho use ~refresh()~ karo.

> INTERVIEW: "Native SQL kab *chahiye*?" — window functions (~row_number() over(...)~), JSON operators, CTEs, database hints. Baaki sab: portability aur startup check ke liye JPQL mein raho.`,
        diagram: `JPQL (talks OBJECTS):
  select o from Order o
  where o.customer.email = :email
        |
        |  Hibernate translates (any DB)
        v
SQL (talks TABLES):
  select * from orders o
  join customers c ...
  where c.email = ?

@Modifying + bulk update:
  SQL --> straight to DB (memory bypassed)
  loaded entities --> stale! refresh them`,
        memoryHook: `JPQL = entities, portable, startup-checked. Native = tables, DB superpowers. Bulk = bypasses memory.`,
        hint: `Why can a bulk UPDATE leave your in-memory entities stale?`,
        tags: `jpa`,
        difficulty: `MEDIUM`,
        codeExample: '@Query("select o from Order o where o.customer.email = :email")\nList<Order> byCustomerEmail(@Param("email") String email);\n\n@Query(value = "select * from orders o where o.meta \u2192> \'tag\' = :tag", nativeQuery = true)\nList<Order> byTag(String tag); // DB-specific operator',
      },
      {
        question: `How do you do dynamic queries — Specification API and QueryDSL?`,
        answer: `When filters are optional at runtime, derived methods explode. Two tools:

- **Specification API**: repo extends ~JpaSpecificationExecutor<T>~; build ~Predicate~ blocks and compose them with ~and()/or()~. Perfect for filter endpoints.
- **QueryDSL**: generated ~Q~-types (~QOrder.order.status~) + fluent chains — compile-time safe, great for big codebases.
- Both beat the derived-method explosion: ==8 optional filters means 256 derived methods... or just 8 Specifications==`,
        answerHi: `Jab filters runtime pe optional hon, derived methods phat jaate hain. Do tools:

- **Specification API**: repo extends ~JpaSpecificationExecutor<T>~; ~Predicate~ blocks banao aur ~and()/or()~ se jodo. Filter endpoints ke liye perfect
- **QueryDSL**: generated ~Q~-types (~QOrder.order.status~) + fluent chains — compile-time safe, bade codebases ke liye best
- Dono derived-method explosion se bachaate hain: ==8 optional filters matlab 256 methods... ya bas 8 Specifications==`,
        explanation: `### Think of it like LEGO blocks

Your search endpoint has filters: status, date-from, date-to, min total, city... The user may send *any* combination. Derived methods would need one method per combination — that dies fast.

Instead: each filter is a **LEGO block** (a ~Specification~). Build only with the blocks that arrived in the request, snap them together with ~and()~ / ~or()~.

### Specification API, step by step

1. Repository extends ~JpaSpecificationExecutor<Order>~
2. Each block is a lambda: ~(root, query, cb) -> cb.equal(root.get("status"), s)~
3. Collect blocks only for filters that are present, then ~cb.and(...)~ them

~~~
[status]     [from]     [minTotal]     <- each null-checked
    |           |           |
    +---- and --+---- and --+
                  |
                  v
  SELECT ... WHERE status = ?
    AND createdAt > ? AND total >= ?
~~~

### QueryDSL, the type-safe cousin

- Annotation processor generates ~QOrder~ classes: ~QOrder.order.status.eq(NEW)~
- Fluent chains: ~new JPAQuery<>(em).from(order).where(...).fetch()~
- ==Refactor-safe: rename a field and the compiler tells you which queries broke== — Specifications with string paths (~root.get("status")~) only fail at runtime.

### How to choose

| | Specifications | QueryDSL |
|---|---|---|
| Dependency | inside spring-data-jpa | extra library + codegen |
| Safety | runtime (string paths) | compile-time |
| Best for | simple optional filters | complex joins, big codebases |

> INTERVIEW: The classic prompt — "a search endpoint with 8 optional filters, how?" Answer: one Specification per filter, null-safe composition, applied to a pageable query. Mention that the raw JPA underneath is the **Criteria API** — Specifications are just its friendly wrapper.`,
        explanationHi: `### LEGO blocks ki tarah socho

Search endpoint pe filters hain: status, date-from, date-to, min total, city... User *koi bhi* combination bhej sakta hai. Derived methods ko har combination ka ek method chahiye — jaldi mar jayega.

Uski jagah: har filter ek **LEGO block** hai (ek ~Specification~). Sirf un blocks se banao jo request mein aaye, ~and()~ / ~or()~ se jodo.

### Specification API, step by step

1. Repository extends ~JpaSpecificationExecutor<Order>~
2. Har block ek lambda: ~(root, query, cb) -> cb.equal(root.get("status"), s)~
3. Sirf present filters ke blocks lo, phir ~cb.and(...)~ se jodo

~~~
[status]     [from]     [minTotal]     <- har ek null-checked
    |           |           |
    +---- and --+---- and --+
                  |
                  v
  SELECT ... WHERE status = ?
    AND createdAt > ? AND total >= ?
~~~

### QueryDSL, type-safe cousin

- Annotation processor ~QOrder~ classes banata hai: ~QOrder.order.status.eq(NEW)~
- Fluent chains: ~new JPAQuery<>(em).from(order).where(...).fetch()~
- ==Refactor-safe: field ka naam badlo to compiler bata dega kaunsi queries tooti== — Specifications ke string paths (~root.get("status")~) runtime pe hi phatte hain.

### Kaise chunein

| | Specifications | QueryDSL |
|---|---|---|
| Dependency | spring-data-jpa ke andar | alag library + codegen |
| Safety | runtime (string paths) | compile-time |
| Best for | simple optional filters | complex joins, bade codebases |

> INTERVIEW: Classic sawaal — "search endpoint pe 8 optional filters, kaise?" Answer: har filter ka ek Specification, null-safe composition, pageable query pe lagao. Batao ki neeche wala raw JPA **Criteria API** hai — Specifications uska friendly wrapper hain.`,
        diagram: `request: status YES   from NO   minTotal YES
              |                     |
    [Specification]       [Specification]
              |                     |
              +-------- and() ------+
                        |
                        v
     orderRepo.findAll(spec, pageable)
                        |
                        v
   ... WHERE status = ? AND total >= ?
   ("from" was null -> its block never built)`,
        memoryHook: `Spec = lego predicates, and()/or(). QueryDSL = typesafe fluent SQL builder.`,
        hint: `What do you build when filters are optional at runtime?`,
        tags: `jpa`,
        difficulty: `HARD`,
        codeExample: 'public static Specification<Order> matches(OrderFilter f) {\n  return (root, q, cb) -> {\n    var preds = new ArrayList<Predicate>();\n    if (f.status() != null) preds.add(cb.equal(root.get("status"), f.status()));\n    if (f.from() != null) preds.add(cb.greaterThan(root.get("createdAt"), f.from()));\n    return cb.and(preds.toArray(Predicate[]::new));\n  };\n}\norderRepo.findAll(matches(filter), pageable);',
      },
      {
        question: `What are JPA projections and why are they faster than loading entities?`,
        answer: `Projections fetch **only the columns you need**, not the whole entity:

- **Interface projection**: ~interface UserSummary { String getName(); }~ — Spring Data auto-implements it
- **Constructor/record projection**: ~select new com.app.UserDto(u.id, u.name)~
- **Tuple**: dynamic column picking

Why faster: smaller payload, ==no dirty-checking overhead, no lazy-loading traps== — ideal for read-only lists and aggregates.`,
        answerHi: `Projections sirf **zaroori columns** laate hain, poori entity nahi:

- **Interface projection**: ~interface UserSummary { String getName(); }~ — Spring Data khud implement kar deta hai
- **Constructor/record projection**: ~select new com.app.UserDto(u.id, u.name)~
- **Tuple**: dynamic column picking

Fast kyun: payload chhota, ==dirty-checking ka kharcha nahi, lazy-loading ka trap nahi== — read-only lists aur aggregates ke liye perfect.`,
        explanation: `### Think of it like a shopping list

You need milk, bread and eggs. Loading an entity is wheeling out the *whole trolley* — every column, every relation, plus the store watching everything in your basket (dirty checking). A projection is a small basket with exactly three items.

### The three flavours

- **Interface projection** — declare an interface whose getters match property names: ~interface UserSummary { String getName(); String getEmail(); }~ — then ~List<UserSummary> findByStatus(...)~. Spring generates the implementation.
- **Constructor / record projection** — instantiate straight in the query: ~select new com.app.UserDto(u.id, u.name) from User u~. The Boot 3 favourite, thanks to records.
- **Tuple** — dynamic: ~q.multiselect(...)~ then ~tuple.get(0, String.class)~

### Why it is faster

| | Full entity | Projection |
|---|---|---|
| Columns fetched | all | ==only what you asked== |
| Dirty checking | yes (every field watched) | no |
| Lazy relations | loaded or trap you | none |
| Aggregates (count/sum) | awkward | natural home |

### Where it matters

- Dropdowns, tables, reports: you display 3 fields — fetch 3 fields
- Dashboards with ~count()~ / ~sum()~: aggregates were never entities anyway
- Rule of thumb: ==read-only lists → projections; write flows → entities==

> WARNING: Interface projections use proxies — getter names must match the entity property names *exactly* (~getName~ for ~name~). One wrong getter and you get ~PropertyNotFoundException~ at startup, or nulls at runtime.`,
        explanationHi: `### Shopping list ki tarah socho

Tumhe milk, bread aur eggs chahiye. Entity load karna = *poora trolley* dhakelna — har column, har relation, aur store tumhare basket pe nazar rakhta hai (dirty checking). Projection = chhoti jhaali, sirf teen cheezein.

### Teen flavours

- **Interface projection** — ek interface declare karo jiske getters property names se match karein: ~interface UserSummary { String getName(); String getEmail(); }~ — phir ~List<UserSummary> findByStatus(...)~. Spring implementation bana deta hai.
- **Constructor / record projection** — seedha query mein banao: ~select new com.app.UserDto(u.id, u.name) from User u~. Records ki wajah se Boot 3 ka favourite.
- **Tuple** — dynamic: ~q.multiselect(...)~ phir ~tuple.get(0, String.class)~

### Fast kyun hai

| | Full entity | Projection |
|---|---|---|
| Columns aate hain | sab | ==jo maanga wahi== |
| Dirty checking | haan (har field pe nazar) | nahi |
| Lazy relations | load hoti ya trap karti | koi nahi |
| Aggregates (count/sum) | awkward | natural ghar |

### Kahan matter karta hai

- Dropdowns, tables, reports: 3 fields dikhane hain — 3 fields lo
- Dashboards ~count()~ / ~sum()~ ke saath: aggregates waise bhi entity nahi the
- Rule of thumb: ==read-only lists → projections; write flows → entities==

> WARNING: Interface projections proxy use karte hain — getter names entity property names se *bilkul* match hone chahiye (~name~ ke liye ~getName~). Ek getter galat to startup pe ~PropertyNotFoundException~, ya runtime pe nulls.`,
        diagram: `SELECT *  (full entity)   SELECT name, email (projection)
      |                            |
      v                            v
+------------------+     +------------------+
| all 20 columns   |     | 2 columns only   |
| + relations      |     | no relations     |
| + dirty checking |     | no tracking      |
| + lazy traps     |     | slim and fast    |
+------------------+     +------------------+
   whole trolley            small basket`,
        memoryHook: `Need 3 columns? Fetch 3 columns. select new Dto(...) = the record trick.`,
        hint: `What JPQL keyword instantiates a DTO directly in the query?`,
        tags: `jpa, performance`,
        difficulty: `MEDIUM`,
        codeExample: 'interface UserSummary {\n  String getName();\n  String getEmail();\n}\nList<UserSummary> findByStatus(UserStatus status);\n\n@Query("select new com.app.dto.UserDto(u.id, u.name) from User u where u.active = true")\nList<UserDto> activeUsers();',
      },
      {
        question: `How does optimistic locking with @Version work? What do you do when OptimisticLockException fires?`,
        answer: `Add ~@Version private Long version;~. Every UPDATE then becomes:

~... set version = version + 1 where id = ? and version = ?~

If someone changed the row in between, **0 rows match** → ~OptimisticLockException~ (Spring: ~ObjectOptimisticLockingFailureException~). No DB locks are held. On conflict: **retry** (reload + reapply, e.g. ~@Retryable~) or return **409 Conflict** to the client.`,
        answerHi: `~@Version private Long version;~ field daalo. Har UPDATE ban jaati hai:

~... set version = version + 1 where id = ? and version = ?~

Beech mein kisi ne row badli to **0 rows match** → ~OptimisticLockException~ (Spring: ~ObjectOptimisticLockingFailureException~). Koi DB lock nahi. Conflict pe: **retry** (reload + dobara apply, ~@Retryable~) ya client ko **409 Conflict**.`,
        explanation: `### Think of it like editing a shared doc

Google Docs shows "last saved by Priya at 4:02 pm". If you both opened the doc and Priya saves first, your save is refused: "someone edited since you opened — refresh and try again". Nobody locked your keyboard. ==The check happens only at save time== — that is *optimism*.

### The mechanics

1. The entity gets a ~@Version Long version~ column
2. Hibernate includes it in every UPDATE — and bumps it
3. Two threads read the same version → the first UPDATE wins and moves the version forward
4. The second UPDATE matches 0 rows → exception

~~~
Thread A: SELECT  -> qty=10, version=3
Thread B: SELECT  -> qty=10, version=3
Thread A: UPDATE ... WHERE id=? AND version=3
          -> 1 row ok, version is now 4
Thread B: UPDATE ... WHERE id=? AND version=3
          -> 0 rows! OptimisticLockException
~~~

### When it fires, what you do

- **Retry**: catch it, reload fresh data, re-apply the change, save again (~@Retryable~ with backoff works well)
- **Give up politely**: return **409 Conflict** — "someone changed this, refresh and try"
- Choose by feature: a profile edit can retry silently; a booking might need the user to decide

### Where it matters

- Inventory decrements, seat booking, profile editing — anywhere concurrent edits are plausible
- Protects against **lost updates** in long conversations too
- Alternative for constant conflicts: pessimistic locking (~SELECT ... FOR UPDATE~) — the next question

> INTERVIEW: "Optimistic vs pessimistic — how do you pick?" Conflicts rare → optimistic (no locks, cheap). Conflicts frequent and retries costly → pessimistic. Say it with a concrete example (profile edit vs last-seat booking) and you sound senior.`,
        explanationHi: `### Shared doc edit karne ki tarah socho

Google Docs dikhata hai "last saved by Priya at 4:02 pm". Dono ne doc khola aur Priya pehle save kar gayi, to tumhara save mana ho jaata hai: "kisi ne edit kiya — refresh karke try karo". Tumhara keyboard kisi ne lock nahi kiya. ==Check sirf save ke time hota hai== — yahi *optimism* hai.

### Mechanics

1. Entity mein ~@Version Long version~ column
2. Hibernate har UPDATE mein version daalta hai — aur badha deta hai
3. Do threads same version padhti hain → pehli UPDATE jeet gayi, version aage badha
4. Doosri UPDATE ko 0 rows mili → exception

~~~
Thread A: SELECT  -> qty=10, version=3
Thread B: SELECT  -> qty=10, version=3
Thread A: UPDATE ... WHERE id=? AND version=3
          -> 1 row ok, version ab 4
Thread B: UPDATE ... WHERE id=? AND version=3
          -> 0 rows! OptimisticLockException
~~~

### Fire ho to kya karo

- **Retry**: catch karo, fresh data reload karo, change dobara lagao, phir save (~@Retryable~ backoff ke saath achha chalta hai)
- **Politely ruk jao**: client ko **409 Conflict** — "kisi ne badla, refresh karke try karo"
- Feature se chuno: profile edit chupchap retry kar sakta hai; booking mein user ko decide karne do

### Kahan matter karta hai

- Inventory decrement, seat booking, profile editing — jahan concurrent edits possible hon
- Lambi conversations mein **lost updates** se bhi bachaata hai
- Constant conflicts ka option: pessimistic locking (~SELECT ... FOR UPDATE~) — agla sawaal

> INTERVIEW: "Optimistic vs pessimistic — kaise chuno?" Conflicts kam → optimistic (locks nahi, sasta). Conflicts zyada aur retry mehnga → pessimistic. Concrete example ke saath bolo (profile edit vs last-seat booking) — senior lagoge.`,
        diagram: `        read qty=10, version=3
T1 -------------------+
       UPDATE ... WHERE version=3
       -> OK, version becomes 4

        read qty=10, version=3
T2 -------------------+
       UPDATE ... WHERE version=3
       -> 0 rows! OptimisticLockException
                |
        +-------+--------+
        v                v
   reload + retry   409 Conflict`,
        memoryHook: `Version column = seatbelt. Conflict = reload + retry or 409.`,
        hint: `Which extra WHERE clause does every update get?`,
        tags: `jpa, concurrency, frequently-asked`,
        difficulty: `HARD`,
        codeExample: '@Entity\nclass Inventory {\n  @Id Long sku;\n  int qty;\n  @Version Long version;\n}\n// two threads read qty=10, both set qty=9 → second commit fails\n// → catch ObjectOptimisticLockingFailureException → retry with fresh read',
      },
      {
        question: `When do you need PESSIMISTIC locking? How do you apply it in JPA?`,
        answer: `Use it when the **same row is updated constantly** and optimistic retries would thrash: hot inventory item, seat booking, balance transfer.

- ~@Lock(LockModeType.PESSIMISTIC_WRITE)~ on a repository method → ~SELECT ... FOR UPDATE~
- The row stays locked **until commit/rollback** — keep the transaction short
- ~PESSIMISTIC_READ~ = shared lock for consistent reads; timeout via ~@QueryHints~ (~javax.persistence.lock.timeout~)

==Reserve first, everyone else waits.== That is pessimism.`,
        answerHi: `Tab use karo jab **same row baar-baar update** hoti hai aur optimistic retries system thaka dein: hot inventory item, seat booking, balance transfer.

- Repository method pe ~@Lock(LockModeType.PESSIMISTIC_WRITE)~ → ~SELECT ... FOR UPDATE~
- Row **commit/rollback tak locked** rehti hai — transaction chhoti rakho
- ~PESSIMISTIC_READ~ = consistent reads ke liye shared lock; timeout ~@QueryHints~ se (~javax.persistence.lock.timeout~)

==Pehle reserve karo, baaki wait karenge.== Yahi pessimism hai.`,
        explanation: `### Think of it like a train reservation

The last window seat. Optimistic booking says: "everyone books freely; if two collide, one retries." Pessimistic says: "==the first person holds the seat token==" until their booking completes; everyone else waits. When the fight is guaranteed (last seat, hot item), waiting in line beats colliding and retrying.

### How to apply it in JPA

~~~
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select i from Inventory i where i.sku = :sku")
Inventory lockItem(@Param("sku") String sku);
        |
        v  Hibernate generates:
SELECT ... WHERE sku = ? FOR UPDATE
(row locked until transaction ends)
~~~

- ~PESSIMISTIC_WRITE~: exclusive lock — writers AND readers of that row wait
- ~PESSIMISTIC_READ~: shared lock — consistent reads, others can still read
- Never wait forever: timeout via ~@QueryHints~ with ~javax.persistence.lock.timeout = 3000~

### Where it matters

- Hot inventory items, seat booking, balance transfers — constant conflicts
- Multi-row invariants (a transfer must debit A and credit B together)
- Job queues on Postgres: ~FOR UPDATE SKIP LOCKED~ — workers pick *different* rows without blocking each other

> WARNING: ~FOR UPDATE~ blocks other transactions — long locks cause pool exhaustion and deadlocks. Always lock rows **in a fixed order** (e.g. by id) so two transactions never wait on each other in a circle.`,
        explanationHi: `### Train reservation ki tarah socho

Aakhri window seat. Optimistic booking kehti hai: "sab azaad book karo; do takraayein to ek retry kare." Pessimistic kehti hai: "==pehla banda seat ka token pakde rakhe==" jab tak uski booking poori na ho; baaki wait karein. Jab takkar guaranteed ho (last seat, hot item), line mein wait karna takkar ke baad retry karne se better hai.

### JPA mein kaise lagate hain

~~~
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select i from Inventory i where i.sku = :sku")
Inventory lockItem(@Param("sku") String sku);
        |
        v  Hibernate banata hai:
SELECT ... WHERE sku = ? FOR UPDATE
(row transaction khatam hone tak locked)
~~~

- ~PESSIMISTIC_WRITE~: exclusive lock — us row ke writers AUR readers wait karte hain
- ~PESSIMISTIC_READ~: shared lock — consistent reads, baaki abhi bhi padh sakte hain
- Hamesha wait mat karo — timeout: ~@QueryHints~ mein ~javax.persistence.lock.timeout = 3000~

### Kahan matter karta hai

- Hot inventory items, seat booking, balance transfers — constant conflicts
- Multi-row invariants (transfer mein A se debit AUR B mein credit saath-saath)
- Postgres pe job queues: ~FOR UPDATE SKIP LOCKED~ — workers *alag-alag* rows uthaate hain, ek doosre ko block nahi karte

> WARNING: ~FOR UPDATE~ doosre transactions ko block karta hai — lambe locks pool exhaust aur deadlock kar dete hain. Rows hamesha **fixed order mein** lock karo (jaise id se), taaki do transactions ek doosre pe circle mein wait na karein.`,
        diagram: `T1: BEGIN
    SELECT ... WHERE id = 7 FOR UPDATE
    (row 7 is LOCKED)

T2: BEGIN
    SELECT ... WHERE id = 7 FOR UPDATE
    (waits... and waits...)

T1: COMMIT ---------> lock released
                      T2 finally proceeds
                      (sees committed data)

Job queue (Postgres):
    SELECT ... FOR UPDATE SKIP LOCKED
    -> each worker grabs DIFFERENT rows`,
        memoryHook: `Optimistic = try and see. Pessimistic = reserve the seat. FOR UPDATE until commit.`,
        hint: `Which SQL suffix implements PESSIMISTIC_WRITE?`,
        tags: `jpa, concurrency, frequently-asked`,
        difficulty: `HARD`,
        codeExample: '@Lock(LockModeType.PESSIMISTIC_WRITE)\n@Query("select i from Inventory i where i.sku = :sku")\nInventory lockItem(@Param("sku") String sku);\n\n// job queue: Postgres SKIP LOCKED\n@Query(value = "select * from jobs where status = \'NEW\' order by id limit 10 for update skip locked", nativeQuery = true)',
      },
      {
        question: `Cascade types and orphanRemoval — what is the difference between CascadeType.ALL and orphanRemoval=true, and what are the dangers?`,
        answer: `- **cascade** = "do to my children what I do to myself": PERSIST, MERGE, REMOVE, REFRESH, DETACH. Delete the Order → its items are deleted too
- **orphanRemoval = true** goes further: a child **removed from the collection** is deleted from the DB — even if the parent survives
- ALL + orphanRemoval = the parent fully owns the children's lifecycle
- ==Danger: never cascade REMOVE toward shared entities== — removing an order must never delete its customer`,
        answerHi: `- **cascade** = "mere saath jo hua, bachon ke saath wahi": PERSIST, MERGE, REMOVE, REFRESH, DETACH. Order delete → items bhi delete
- **orphanRemoval = true** isse bhi aage: collection se **hata diya bacha** DB se delete ho jaata hai — parent zinda rahe tab bhi
- ALL + orphanRemoval = parent bachon ki poori lifecycle ka maalik
- ==Khatra: shared entities pe kabhi REMOVE cascade mat karo== — order hataate hue customer kabhi delete nahi hona chahiye`,
        explanation: `### Think of it like a school register

- **Cascade** = "whatever the class does, the students do" — the class goes on a trip, everyone goes; the class is dissolved, its students leave the school too.
- **orphanRemoval** = the stricter rule: ==a student removed from the register is expelled from the school== — even if the class itself continues.

### What each setting does

| Setting | Trigger | Result |
|---|---|---|
| cascade = PERSIST | save parent | children saved too |
| cascade = REMOVE | delete parent | children deleted too |
| cascade = ALL | anything on parent | all five cascade (PERSIST, MERGE, REMOVE, REFRESH, DETACH) |
| orphanRemoval = true | child leaves the collection | child row DELETED |

- ALL + orphanRemoval on a ~@OneToMany~ = full parent-owned lifecycle — perfect for Order → OrderItem.

### The dangers (interview gold)

1. ~CascadeType.REMOVE~ on ~@ManyToOne~ points *upward*: deleting one item can delete the Order, then every other item, then the Customer. Data gone.
2. ALL on ~@ManyToMany~ with shared entities (tags, products): ==removing a tag from one post deletes the tag — and its links to every other post.==
3. Cascaded REMOVE fires one DELETE per child — bulk deletes become slow, and they bypass bulk ~@Modifying~ performance anyway.

### The decision rule

- True parent–child aggregate (Order → OrderItem): cascade **PERSIST + MERGE**, orphanRemoval = true
- Shared reference (Customer, Product, Tag): ==no cascade at all==
- Anything else: you probably do not need cascade

> TIP: One-line interview answer — "Cascade propagates my actions to my children; orphanRemoval deletes children that leave the collection. I cascade only inside a real aggregate, never to shared entities."`,
        explanationHi: `### School register ki tarah socho

- **Cascade** = "class jo kare, students wahi karein" — class trip pe gayi, sab gaye; class bikhri, to students bhi school se chale gaye.
- **orphanRemoval** = aur sakht rule: ==register se hata diya bacha, school se nikal gaya bacha== — class chalti rahe tab bhi.

### Har setting kya karti hai

| Setting | Trigger | Result |
|---|---|---|
| cascade = PERSIST | parent save | bachon ke saath save |
| cascade = REMOVE | parent delete | bachon ke saath delete |
| cascade = ALL | parent pe kuch bhi | paanchon cascade (PERSIST, MERGE, REMOVE, REFRESH, DETACH) |
| orphanRemoval = true | bacha collection se nikla | bacha ki row DELETED |

- ~@OneToMany~ pe ALL + orphanRemoval = parent poori lifecycle ka maalik — Order → OrderItem ke liye perfect.

### Khatre (interview gold)

1. ~@ManyToOne~ pe ~CascadeType.REMOVE~ *upar* point karta hai: ek item delete → Order delete → baaki saare items delete → Customer delete. Data gaya.
2. Shared entities wale ~@ManyToMany~ pe ALL: ==ek post se tag hataya to tag delete — aur har doosre post se uske links bhi.==
3. Cascaded REMOVE har bacha ke liye ek DELETE chalata hai — bulk delete slow; bulk ~@Modifying~ ka fayda bhi khatam.

### Decision rule

- Sachcha parent–child aggregate (Order → OrderItem): cascade **PERSIST + MERGE**, orphanRemoval = true
- Shared reference (Customer, Product, Tag): ==cascade bilkul nahi==
- Baaki jagah: shayad cascade chahiye hi nahi

> TIP: Ek line ka interview answer — "Cascade mere actions bachon tak pahunchata hai; orphanRemoval collection se nikle bachon ko delete karta hai. Main sirf real aggregate ke andar cascade karta hoon, shared entities pe kabhi nahi."`,
        diagram: `cascade REMOVE, parent -> children (correct):

  delete Order --> its OrderItems deleted OK

cascade REMOVE on @ManyToOne (child -> parent!):

  delete OrderItem
      +--> deletes the Order
              +--> deletes ALL items
                      +--> can reach Customer! DANGER

orphanRemoval = true:

  order.getItems().remove(item)
      +--> that item's row: DELETED`,
        memoryHook: `Cascade = do to children what I do. orphanRemoval = child off the list = child off the planet. Never cascade REMOVE to shared things.`,
        hint: `Deleting one order deletes the customer too — which cascade mistake is that?`,
        tags: `jpa, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `Why does @Transactional belong on the service layer, not the repository or controller?`,
        answer: `A transaction should cover **one business use case** — and that lives in the service.

- **Repository**: already transactional per method (~SimpleJpaRepository~). Adding yours there = each repo call is its own tiny transaction — no atomicity across calls
- **Controller**: the transaction would span network I/O — emails, API calls — holding a DB connection and locks the whole time
- ==Service means multiple repo calls in one all-or-nothing unit==`,
        answerHi: `Transaction ka scope = **ek business use case** — aur woh service mein rehta hai.

- **Repository**: har method pe pehle se transaction hai (~SimpleJpaRepository~). Wahan apna lagaya to har repo call apni alag chhoti transaction — calls ke beech atomicity zero
- **Controller**: transaction network I/O ko bhi gheregi — email, API calls — poora time DB connection aur locks pakde hue
- ==Service matlab kai repo calls, ek all-or-nothing unit==`,
        explanation: `### Think of it like a wedding caterer

One wedding = one contract. The caterer (service) coordinates the hall, the food, the decorators — either the whole event happens or the whole booking is cancelled. If each supplier (repository) worked on its own separate contract, you could end up with a hall but no food. And you would never make the *guests* (the network) stand around while contracts are being signed.

### Layer by layer

- **Controller**: takes HTTP in, returns a response. No business rules. If it were ~@Transactional~, the DB connection is held while you call payment APIs and send emails — slow network work *inside* your transaction. Your connection pool empties.
- **Service**: the use case lives here — "place order" = save order + save items + update stock. ==These three repo calls must commit together or roll back together.== That is the unit of work.
- **Repository**: ~SimpleJpaRepository~ is already ~@Transactional~ per method. Fine for single saves — useless for multi-step atomicity.

### What the boundary looks like

~~~
Controller (no @Transactional)
    |
    v
@Service placeOrder()        <- @Transactional STARTS
    |- orderRepo.save(order)       |
    |- itemRepo.saveAll(items)     | one atomic unit
    |- stockRepo.decrement(...)    |
    |
    v COMMIT (all or nothing)
    +- AFTER COMMIT: send email / publish event
~~~

### Where it matters

- Multi-table business flows: half-committed data is the classic production bug
- Slow calls inside transactions = connection-pool starvation under load
- Notifications: use ~@TransactionalEventListener(phase = AFTER_COMMIT)~ — the email goes out only if the commit succeeded

> TIP: The rule to say out loud: "acquire transaction → do DB work → commit → *then* do slow non-DB work." Controller too wide, repository too small, ==service is just right.==`,
        explanationHi: `### Shaadi ke caterer ki tarah socho

Ek shaadi = ek contract. Caterer (service) hall, khana, decorators sab coordinate karta hai — ya poora event hoga ya poori booking cancel. Agar har supplier (repository) ka apna alag contract ho, to ho sakta hai hall aa gaya par khana nahi. Aur *mehmaanon* (network) ko contract sign hone tak khade nahi rakha jaata.

### Layer by layer

- **Controller**: HTTP leta hai, response deta hai. Business rules nahi. Agar ~@Transactional~ ho to payment API, email — saara slow network kaam transaction ke andar, DB connection pakde hue. Pool sookh jayega.
- **Service**: use case yahan rehta hai — "place order" = order save + items save + stock update. ==Teeno repo calls saath commit hon, saath rollback hon.== Yahi unit of work hai.
- **Repository**: ~SimpleJpaRepository~ har method pe pehle se ~@Transactional~ hai. Ek save ke liye theek — multi-step atomicity ke liye bekaar.

### Boundary kaisi dikhti hai

~~~
Controller (@Transactional nahi)
    |
    v
@Service placeOrder()        <- @Transactional START
    |- orderRepo.save(order)       |
    |- itemRepo.saveAll(items)     | ek atomic unit
    |- stockRepo.decrement(...)    |
    |
    v COMMIT (sab ya kuch nahi)
    +- COMMIT ke BAAD: email / event bhejo
~~~

### Kahan matter karta hai

- Multi-table business flows: aadha-committed data classic production bug hai
- Transaction ke andar slow calls = load pe connection-pool starvation
- Notifications: ~@TransactionalEventListener(phase = AFTER_COMMIT)~ — email tabhi jayega jab commit hua ho

> TIP: Bolne ka rule: "transaction lo → DB kaam karo → commit → *phir* slow non-DB kaam." Controller bahut bada, repository bahut chhota, ==service bilkul sahi.==`,
        diagram: `Controller -- no @Transactional here!
    |
    v
Service ---- @Transactional starts HERE
    |- repo.save(order)     |
    |- repo.saveAll(items)  |- one atomic unit:
    |- repo.updateStock()   |  all commit or none
    |
    v
 COMMIT --> only now: email, events, API calls`,
        memoryHook: `Transaction = business use case. Controller = no. Repository = too small. Service = just right.`,
        hint: `Where do multiple repository calls become one atomic unit?`,
        tags: `jpa, transactions, frequently-asked`,
        difficulty: `MEDIUM`,
      },
      {
        question: `First-level vs second-level cache in Hibernate — how do they differ?`,
        answer: `- **L1 = the persistence context**: per transaction, always on. ~findById~ twice in one transaction = **one SQL query**. It also powers dirty checking
- **L2**: optional, **shared across sessions/transactions**, pluggable (Ehcache, Infinispan, Hazelcast). Per-entity via ~@Cacheable~ + strategy (READ_ONLY / READ_WRITE)
- Fits **reference data** (countries, catalog) — read a lot, rarely changes
- Query cache is a third beast — it caches result **ids**, with strict invalidation`,
        answerHi: `- **L1 = persistence context**: har transaction ka apna, hamesha ON. Ek transaction mein ~findById~ do baar = **ek hi SQL**. Dirty checking bhi isi se chalta hai
- **L2**: optional, **sessions/transactions ke beech shared**, pluggable (Ehcache, Infinispan, Hazelcast). Per-entity ~@Cacheable~ + strategy (READ_ONLY / READ_WRITE)
- **Reference data** (countries, catalog) ke liye — jo bahut padha jaata hai aur rarely badalta hai
- Query cache teesra janwar — woh result ke **ids** cache karta hai, strict invalidation ke saath`,
        explanation: `### Think of it like pockets and fridges

- **L1 = your pocket**: private, always with you, emptied when you leave (the transaction ends). Nobody else can reach into it.
- **L2 = the office fridge**: shared by the whole team, stays stocked overnight — but it needs rules (who refreshes the milk?), and stale food is a real risk.
- **Query cache = the sticky note on the fridge**: "the list of snack ids is on page 2". It stores *ids*, not snacks — and one restock can make the note wrong.

### L1: the persistence context

- One per transaction (~Session~ / ~EntityManager~), always on, cannot be disabled
- ~findById(7)~ twice → the first call runs SQL, the second hits memory. ==One query, two calls.==
- This is also what tracks your entity changes (dirty checking) — it is not *just* a cache

### L2: optional and shared

| | L1 | L2 |
|---|---|---|
| Scope | one transaction | all sessions (shared) |
| On by default | yes | no — opt-in per entity |
| Provider | built-in (the context) | Ehcache, Infinispan, Hazelcast |
| Best data | anything you work on | read-heavy, rarely changes |

- Enable per entity: ~@Cacheable~ + a strategy like ~@Cache(usage = READ_ONLY)~
- Perfect for countries and product categories — loaded thousands of times, changed once a quarter

### Where it matters (and where it bites)

- Wins: reference-data endpoints stop hammering the DB
- Bites: clustered apps get **stale reads** unless the provider does distributed invalidation
- Modern take: many teams skip L2 and use ~@Cacheable~ with Redis/Caffeine at the service layer — more explicit control

> INTERVIEW: They may ask "why did findById twice run one query?" — answer: the first-level cache (persistence context) already holds the managed entity. Say "persistence context" instead of just "cache" and you get extra points.`,
        explanationHi: `### Jeb aur fridge ki tarah socho

- **L1 = tumhara jeb**: private, hamesha saath, transaction khatam = jeb khaali. Koi doosra haath nahi daal sakta.
- **L2 = office ka fridge**: poore team ka shared, raat bhar bhara rehta hai — par rules chahiye (doodh kaun refresh karega?), aur basi cheez ka risk asli hai.
- **Query cache = fridge pe chipka note**: "snacks ki id list page 2 pe hai". Woh *ids* rakhta hai, snacks nahi — aur koi ek restock kare to note galat ho jaata hai.

### L1: persistence context

- Har transaction ka ek (~Session~ / ~EntityManager~), hamesha ON, band karaya nahi ja sakta
- ~findById(7)~ do baar → pehli call SQL, doosri memory se. ==Ek query, do calls.==
- Yahi tumhari entity ke changes track karta hai (dirty checking) — sirf "cache" nahi hai

### L2: optional aur shared

| | L1 | L2 |
|---|---|---|
| Scope | ek transaction | saari sessions (shared) |
| Default | ON | nahi — per entity opt-in |
| Provider | built-in (context hi) | Ehcache, Infinispan, Hazelcast |
| Best data | jis pe kaam kar rahe ho | read-heavy, rarely badalta hai |

- Per entity enable: ~@Cacheable~ + ~@Cache(usage = READ_ONLY)~ jaisi strategy
- Countries, product categories ke liye perfect — hazaar baar padha jaata hai, mahine mein ek baar badalta hai

### Kahan fayda, kahan daant

- Fayda: reference-data endpoints DB pe martey nahi
- Daant: clustered apps mein **stale reads** — jab tak provider distributed invalidation na kare
- Modern take: kai teams L2 chhod kar service layer pe Redis/Caffeine ka ~@Cacheable~ use karti hain — control zyada explicit

> INTERVIEW: Pooch sakte hain "findById do baar chalaya, ek hi query kyun?" — jawab: first-level cache (persistence context) mein managed entity pehle se hai. Sirf "cache" ki jagah "persistence context" bolo — extra points.`,
        diagram: ` Transaction A            Transaction B
 +-------------+          +-------------+
 |  L1 cache   |          |  L1 cache   |
 |  (private)  |          |  (private)  |
 +------+------+          +------+------+
        | miss?                  | miss?
        +----------+------------+
                   v
          +--------------------+
          | L2 cache           |
          | shared, optional   |
          | (Ehcache etc.)     |
          +---------+----------+
                    | miss?
                    v
               +---------+
               |   DB    |
               +---------+`,
        memoryHook: `L1 = your pocket (per transaction, always). L2 = the office fridge (shared, optional).`,
        hint: `Why does calling findById twice in one transaction run one query?`,
        tags: `jpa, caching`,
        difficulty: `HARD`,
      },
      {
        question: `How do you implement auditing (createdAt, updatedAt, createdBy) in Spring Data JPA?`,
        answer: `Four pieces:

1. ~@EnableJpaAuditing~ on a config class
2. ~@EntityListeners(AuditingEntityListener.class)~ on the entity
3. Fields: ~@CreatedDate~ / ~@LastModifiedDate~ (Instant), ~@CreatedBy~ / ~@LastModifiedBy~
4. An ~AuditorAware<T>~ bean — reads the current user from ~SecurityContext~

Simpler alternative: DB defaults (~DEFAULT CURRENT_TIMESTAMP~) or Hibernate ~@CreationTimestamp / @UpdateTimestamp~ — but those cannot tell you *who*.`,
        answerHi: `Chaar pieces:

1. Config class pe ~@EnableJpaAuditing~
2. Entity pe ~@EntityListeners(AuditingEntityListener.class)~
3. Fields: ~@CreatedDate~ / ~@LastModifiedDate~ (Instant), ~@CreatedBy~ / ~@LastModifiedBy~
4. Ek ~AuditorAware<T>~ bean — ~SecurityContext~ se current user padhta hai

Simple option: DB defaults (~DEFAULT CURRENT_TIMESTAMP~) ya Hibernate ~@CreationTimestamp / @UpdateTimestamp~ — par *kisne* badla, ye nahi batate.`,
        explanation: `### Think of it like the office register

Every visitor signs the reception register: name, time in, time out. Auditing = Spring holding that pen for you. ==You never write createdAt yourself — the framework signs the register on every save.== No teammate can forget, because nobody has to remember.

### The four pieces, in order

~~~
1. @EnableJpaAuditing            (on a @Configuration class)
        |
2. @EntityListeners(             (on each audited entity)
       AuditingEntityListener.class)
        |
3. @CreatedDate      Instant createdAt;
   @LastModifiedDate Instant updatedAt;
   @CreatedBy        String createdBy;
   @LastModifiedBy   String updatedBy;
        |
4. AuditorAware<String> bean     (answers "who am I?")
   -> reads SecurityContextHolder
~~~

### The AuditorAware bean

~@CreatedBy~ needs to know the current user. You provide a tiny bean that returns it:

- Read ~SecurityContextHolder.getContext().getAuthentication()~
- Filter: is it authenticated? Map to the username
- Return ~Optional<String>~ — anonymous requests get empty

### The alternatives (know them for interviews)

| Approach | Sets when | Sets who | Needs |
|---|---|---|---|
| Spring Data auditing | yes | yes | config + listener |
| DB column defaults (~DEFAULT CURRENT_TIMESTAMP~ / ~ON UPDATE~) | yes | no | nothing |
| Hibernate ~@CreationTimestamp / @UpdateTimestamp~ | yes | no | one annotation |

> WARNING: Bulk JPQL updates (~update ... set ...~) **bypass entity listeners** — ~updatedAt~ silently goes stale. For audited entities, update via managed entities or set the audit fields explicitly in the bulk query.`,
        explanationHi: `### Office register ki tarah socho

Har visitor reception register pe sign karta hai: naam, aane ka time, jaane ka time. Auditing = Spring tumhare liye woh pen pakadta hai. ==createdAt tum khud kabhi nahi likhte — framework har save pe register sign karta hai.== Koi teammate bhool nahi sakta, kyunki yaad rakhna hi nahi padta.

### Chaar pieces, order mein

~~~
1. @EnableJpaAuditing            (ek @Configuration class pe)
        |
2. @EntityListeners(             (har audited entity pe)
       AuditingEntityListener.class)
        |
3. @CreatedDate      Instant createdAt;
   @LastModifiedDate Instant updatedAt;
   @CreatedBy        String createdBy;
   @LastModifiedBy   String updatedBy;
        |
4. AuditorAware<String> bean     ("main kaun hoon?" ka jawab)
   -> SecurityContextHolder padhta hai
~~~

### AuditorAware bean

~@CreatedBy~ ko current user jaanna hota hai. Tum chhota sa bean dete ho:

- ~SecurityContextHolder.getContext().getAuthentication()~ padho
- Filter karo: authenticated hai? Username map karo
- ~Optional<String>~ return karo — anonymous request pe empty

### Alternatives (interview ke liye jaan lo)

| Approach | Kab set karta hai | Kaun | Kya chahiye |
|---|---|---|---|
| Spring Data auditing | haan | haan | config + listener |
| DB column defaults (~DEFAULT CURRENT_TIMESTAMP~ / ~ON UPDATE~) | haan | nahi | kuch nahi |
| Hibernate ~@CreationTimestamp / @UpdateTimestamp~ | haan | nahi | ek annotation |

> WARNING: Bulk JPQL updates (~update ... set ...~) entity listeners ko **bypass karte hain** — ~updatedAt~ chupke se stale ho jaata hai. Audited entities pe managed entities se update karo, ya bulk query mein audit fields khud set karo.`,
        diagram: `A SAVE HAPPENS
     |
     v
AuditingEntityListener wakes up
     |
     |- new row?  --> @CreatedDate  = now
     |               @CreatedBy   = "riya@app"
     |
     |- update?   --> @LastModifiedDate = now
                     @LastModifiedBy   = "riya@app"
                              |
                    AuditorAware bean -> who?
                    (reads SecurityContext)`,
        memoryHook: `Enable auditing + listener on entity + @CreatedDate fields. AuditorAware = who am I.`,
        hint: `Which interface supplies the current user for @CreatedBy?`,
        tags: `jpa`,
        difficulty: `MEDIUM`,
        codeExample: '@Configuration\n@EnableJpaAuditing\npublic class AuditConfig {\n  @Bean\n  AuditorAware<String> auditor() {\n    return () -> Optional.ofNullable(SecurityContextHolder.getContext().getAuthentication())\n        .filter(Authentication::isAuthenticated)\n        .map(Authentication::getName);\n  }\n}\n@EntityListeners(AuditingEntityListener.class)\nclass Order {\n  @CreatedDate Instant createdAt;\n  @LastModifiedDate Instant updatedAt;\n}',
      },
      {
        question: `What is the difference between flush() and commit()? What is FlushModeType.COMMIT vs AUTO?`,
        answer: `- ~flush()~ pushes pending SQL to the DB — but the transaction is still open, ==rollback still undoes everything==. Use it before native queries or to get generated ids early
- ~commit()~ = flush **plus** the actual transaction commit. Permanent
- ~FlushModeType.AUTO~ (default): flushes before queries that could see stale data + at commit
- ~FlushModeType.COMMIT~: flush only at commit — faster, but mid-transaction queries may miss your pending changes`,
        answerHi: `- ~flush()~ pending SQL DB tak bhejta hai — par transaction abhi bhi khuli hai, ==rollback sab wapas kar sakta hai==. Native queries se pehle ya generated ids jaldi chahiye to use karo
- ~commit()~ = flush **plus** asli transaction commit. Permanent
- ~FlushModeType.AUTO~ (default): un queries se pehle flush jo stale data dekh sakti hain + commit pe
- ~FlushModeType.COMMIT~: sirf commit pe flush — fast, par transaction ke beech ki queries tumhare pending changes miss kar sakti hain`,
        explanation: `### Think of it like posting a letter

- ~flush()~ = the letter leaves your house and reaches the post office (SQL is sent to the DB).
- ~commit()~ = delivery is confirmed — the letter is legally theirs now.
- ==A flushed letter can still be recalled; a committed one cannot.== Rollback after flush works — the post office returns everything.

### Side by side

| | flush() | commit() |
|---|---|---|
| SQL sent to DB | yes | yes (it flushes first) |
| Transaction state | still open | finished, permanent |
| Rollback undoes it? | ==yes== | no |
| Who calls it | you, rarely, on purpose | the framework, at method end |

### The flush modes

- **AUTO** (default): Hibernate flushes (a) before any query whose results could be affected by your pending changes, and (b) at commit. The safe default.
- **COMMIT**: flush only at commit. Fewer flushes, faster — but a query mid-transaction may not see your own unsaved changes unless you flush by hand.

### The classic bug (remember this one)

~~~
@Transactional
void demo() {
    repo.save(newOrder);        // pending in memory
    jdbc.query("select * from orders ...");
    // row NOT found?! Because the INSERT was
    // never flushed to the DB yet!
}
~~~

Native queries are invisible to Hibernate's AUTO logic — it does not know which tables they touch, so it may not flush. Fix: call ~entityManager.flush()~ before the native query (or use ~FlushModeType.ALWAYS~).

> INTERVIEW: "Can a flushed-but-not-committed row be rolled back?" — yes. flush only sends SQL inside the still-open transaction; ==until COMMIT, nothing is permanent.==`,
        explanationHi: `### Chithi bhejne ki tarah socho

- ~flush()~ = chithi ghar se nikli, post office pahunch gayi (SQL DB tak gayi).
- ~commit()~ = delivery confirm — ab chithi kanuni taur pe unki hai.
- ==Flushed chithi wapas bulayi ja sakti hai; committed nahi.== Flush ke baad rollback chalta hai — post office sab wapas kar deta hai.

### Side by side

| | flush() | commit() |
|---|---|---|
| SQL DB tak gayi | haan | haan (pehle flush hota hai) |
| Transaction | abhi bhi khuli | khatam, permanent |
| Rollback wapas karega? | ==haan== | nahi |
| Kaun bulata hai | tum, kabhi-kabhi, jaan-boojh kar | framework, method ke end pe |

### Flush modes

- **AUTO** (default): Hibernate flush karta hai (a) un queries se pehle jinke results tumhare pending changes se affect ho sakte hain, aur (b) commit pe. Safe default.
- **COMMIT**: sirf commit pe flush. Kam flush, fast — par transaction ke beech ki query tumhare apne unsaved changes miss kar sakti hai, jab tak tum khud flush na karo.

### Classic bug (yaad rakho)

~~~
@Transactional
void demo() {
    repo.save(newOrder);        // memory mein pending
    jdbc.query("select * from orders ...");
    // row NAHI mili?! Kyunki INSERT abhi tak
    // DB mein flush hi nahi hua tha!
}
~~~

Native queries Hibernate ke AUTO logic ke liye invisible hain — use nahi pata woh kaunsi tables chhoote hain, isliye flush nahi karta. Fix: native query se pehle ~entityManager.flush()~ (ya ~FlushModeType.ALWAYS~).

> INTERVIEW: "Flushed-but-not-committed row rollback ho sakti hai?" — haan. flush sirf khuli transaction ke andar SQL bhejta hai; ==COMMIT hone tak kuch bhi permanent nahi hota.==`,
        diagram: `BEGIN -- save -- save -- flush -------- COMMIT
          |        |       |             |
      SQL sits  SQL sits  SQL sent   permanent,
      in memory in memory to the DB   rollback gone
                            |
                            |
          rollback STILL works here
          (flush is NOT commit!)`,
        memoryHook: `flush = send the letter. commit = delivery confirmed. Native query mid-transaction = flush yourself.`,
        hint: `Can a flushed-but-not-committed row still be rolled back?`,
        tags: `jpa, transactions`,
        difficulty: `HARD`,
      },
      {
        question: `Why do query parameters and entity IDs use Wrapper types/Optionals — and what NULL pitfalls exist in JPQL and databases?`,
        answer: `- A primitive ~int~ can never be null — an unset value silently becomes **0**, corrupting your data. Use ~Long~ / ~Integer~ / ~Optional~ so "no value" stays *no value*
- SQL: ~column = NULL~ is **never true** — always use ~IS NULL~
- ~NOT IN~ with a NULL in the list/subquery returns an **empty result** — classic trap
- Handle defaults with ~COALESCE~ / ~NVL~; remember SQL has three-valued logic (true / false / unknown)`,
        answerHi: `- Primitive ~int~ kabhi null nahi ho sakta — unset value chupke se **0** ban jaati hai, data kharab. ~Long~ / ~Integer~ / ~Optional~ use karo taaki "value nahi" wahi rahe
- SQL mein ~column = NULL~ **kabhi true nahi hota** — hamesha ~IS NULL~ likho
- List/subquery mein NULL ke saath ~NOT IN~ **empty result** deta hai — classic trap
- Defaults ke liye ~COALESCE~ / ~NVL~; SQL ki three-valued logic (true / false / unknown) yaad rakho`,
        explanation: `### Think of it like an empty glass

- A primitive ~int~ is a glass that must always show *something* — even when nobody poured anything, it displays "0". You lose the ability to say "empty".
- ~Integer~ / ~Long~ can be **null**: the glass can genuinely be empty. Databases have nullable columns everywhere, so your Java must be able to say "no value".

### Why wrappers, concretely

- Entity id ~Long~ vs ~long~: a new entity has no id yet — a primitive would claim ~0~
- ~@RequestParam(required = false) Integer status~: filter not sent → null → your derived query skips it. With ~int~ you get a fake 0 filter
- On entities, primitives also defeat dirty checking's "was this ever set?" logic

### NULL behaves like a liar (the SQL rules)

| Expression | Result |
|---|---|
| ~deletedAt = NULL~ | ==UNKNOWN — never true, matches nothing== |
| ~deletedAt IS NULL~ | true / false (works) |
| ~x NOT IN (1, 2, NULL)~ | empty — every row vanishes |
| ~x = y~ when either is NULL | unknown, no match |

That third row is the famous trap: a ~NOT IN~ subquery returning even one NULL kills the whole result set. Fix: ~NOT IN (select ... where col is not null)~ or use ~NOT EXISTS~.

### Where it matters

- Optional filters on endpoints — null means "skip this filter"
- Reporting queries: ~COALESCE(discount, 0)~ so NULL does not poison sums
- JPQL has the same rules as SQL: ~u.deletedAt = null~ compiles but never matches; ~IS NULL~ is the truth

> TIP: Say this line in interviews: "==In SQL, NULL is not a value — it is the absence of one, so equality with it is unknown, and NOT IN collapses when it sneaks in.==" Then show the COALESCE / NOT EXISTS fixes.`,
        explanationHi: `### Khaali glass ki tarah socho

- Primitive ~int~ aisa glass hai jisme hamesha *kuch* dikhna zaroori hai — kisi ne kuch daala hi nahi, phir bhi "0" dikhta hai. "Khaali" bolne ki ability chali gayi.
- ~Integer~ / ~Long~ **null** ho sakte hain: glass sach mein khaali reh sakta hai. Databases mein har jagah nullable columns hain, to Java mein bhi "value nahi" bolna zaroori hai.

### Wrappers kyun, saaf-saaf

- Entity id ~Long~ vs ~long~: nayi entity ka id abhi nahi hai — primitive fake ~0~ bol dega
- ~@RequestParam(required = false) Integer status~: filter nahi aaya → null → derived query skip karti hai. ~int~ hota to fake 0 filter lagta
- Entities pe primitives dirty checking ke "kabhi set hua tha?" logic ko bhi todte hain

### NULL jhooth bolta hai (SQL ke rules)

| Expression | Result |
|---|---|
| ~deletedAt = NULL~ | ==UNKNOWN — kabhi true nahi, kuch match nahi== |
| ~deletedAt IS NULL~ | true / false (kaam karta hai) |
| ~x NOT IN (1, 2, NULL)~ | khaali — saari rows gayab |
| ~x = y~ jab koi NULL ho | unknown, match nahi |

Teesri row famous trap hai: ~NOT IN~ subquery ek bhi NULL laaye to poora result set mar jaata hai. Fix: ~NOT IN (select ... where col is not null)~ ya ~NOT EXISTS~.

### Kahan matter karta hai

- Endpoints ke optional filters — null ka matlab "ye filter skip karo"
- Reporting queries: ~COALESCE(discount, 0)~ taaki NULL sums ko zeher na de
- JPQL ke rules SQL jaise hi hain: ~u.deletedAt = null~ compile ho jaata hai par kabhi match nahi karta; ~IS NULL~ hi sach hai

> TIP: Interview mein yeh line bolo: "==SQL mein NULL koi value nahi — value ka gayab hona hai; isliye equality unknown hoti hai, aur NOT IN mein ghus gaya to collapse.==" Phir COALESCE / NOT EXISTS fixes dikhao.`,
        diagram: ` (deletedAt = NULL)  ->  UNKNOWN   never true
 (deletedAt IS NULL) ->  TRUE/FALSE works

 x NOT IN (1, 2, NULL)
   even x = 1 -> UNKNOWN -> row dropped!
   one NULL inside = whole result empty

 primitive int:  no value -> shows 0 (a lie)
 Integer / Long: no value -> null    (the truth)`,
        memoryHook: `Wrappers for nullability. = NULL lies, IS NULL tells the truth. NOT IN + NULL = empty.`,
        hint: `What does (column = NULL) evaluate to in SQL?`,
        tags: `jpa, sql`,
        difficulty: `MEDIUM`,
      },
      {
        question: `How do you map enums and JSON columns in JPA properly?`,
        answer: `- Enums: ~@Enumerated(EnumType.STRING)~ — **always**. ==ORDINAL stores the position number== — insert a new constant in the middle and every existing row silently points to the wrong value
- Stable DB codes instead of names: a ~@Converter (AttributeConverter<Status, String>)~
- JSON (Postgres ~jsonb~): Hibernate 6 ~@JdbcTypeCode(SqlTypes.JSON)~ maps a POJO/Map via Jackson. Deep filtering: native queries or hypersistence-utils`,
        answerHi: `- Enums: ~@Enumerated(EnumType.STRING)~ — **hamesha**. ==ORDINAL position number store karta hai== — beech mein naya constant daalo aur har existing row chupke se galat value pe point karegi
- Naam ki jagah stable DB codes: ~@Converter (AttributeConverter<Status, String>)~
- JSON (Postgres ~jsonb~): Hibernate 6 ~@JdbcTypeCode(SqlTypes.JSON)~ POJO/Map ko Jackson se map karta hai. Deep filtering: native queries ya hypersistence-utils`,
        explanation: `### Think of it like saving phone contacts

- Saving a contact by **position** ("5th in my list"): you add one new friend at position 2, and now every saved position points to the wrong person. That is ~EnumType.ORDINAL~.
- Saving by **name** ("Priya"): the list can change however it wants — the contact stays correct. That is ~EnumType.STRING~.

### The ORDINAL disaster, step by step

~~~
enum OrderStatus { NEW, PAID, CANCELLED }
saved with ORDINAL -> DB rows hold 0, 1, 2

refactor: { NEW, SHIPPED, PAID, CANCELLED }
                 ^ new constant inserted here

DB now reads:
  0 -> NEW       (still ok)
  1 -> SHIPPED   (was PAID!)
  2 -> PAID      (was CANCELLED!)
~~~

- ~@Enumerated(EnumType.STRING)~ + ~@Column(length = 20)~ is the default safe choice
- Legacy DBs with fixed codes (~"A"~, ~"P"~): a ~@Converter~ mapping both ways explicitly

### JSON columns (Postgres jsonb)

- Hibernate 6: ~@JdbcTypeCode(SqlTypes.JSON)~ + ~@Column(columnDefinition = "jsonb")~ — the field can be a ~Map~ or a POJO; Jackson serializes it
- Need to *filter* inside the JSON? Native queries with ~jsonb~ operators (~meta ->> 'tag'~), or hypersistence-utils ~@Type(JsonType.class)~
- At scale: generated columns + GIN indexes — but often plain relational columns are still the better design

> INTERVIEW: The expected trap question is "why is ORDINAL dangerous?" — tell the middle-insert story with the numbers: a row saved as 1 (PAID) suddenly reads SHIPPED after one refactor. ==One enum reorder means silent data corruption.==`,
        explanationHi: `### Phone contacts save karne ki tarah socho

- Contact ko **position** se save karna ("list mein 5th"): position 2 pe ek naya friend daalo, aur ab har saved position galat insaan pe point karti hai. Wahi ~EnumType.ORDINAL~ hai.
- **Naam** se save karna ("Priya"): list jaise bhi badle, contact sahi rahega. Wahi ~EnumType.STRING~ hai.

### ORDINAL aafat, step by step

~~~
enum OrderStatus { NEW, PAID, CANCELLED }
ORDINAL se save -> DB rows mein 0, 1, 2

refactor: { NEW, SHIPPED, PAID, CANCELLED }
                 ^ naya constant yahan ghusa

DB ab padhti hai:
  0 -> NEW       (abhi bhi theek)
  1 -> SHIPPED   (PAID tha!)
  2 -> PAID      (CANCELLED tha!)
~~~

- ~@Enumerated(EnumType.STRING)~ + ~@Column(length = 20)~ — default safe choice
- Fixed codes wali legacy DBs (~"A"~, ~"P"~): ~@Converter~ se dono taraf explicit mapping

### JSON columns (Postgres jsonb)

- Hibernate 6: ~@JdbcTypeCode(SqlTypes.JSON)~ + ~@Column(columnDefinition = "jsonb")~ — field ~Map~ ya POJO ho sakti hai; Jackson serialize karta hai
- JSON ke *andar* filter karna hai? Native queries ~jsonb~ operators ke saath (~meta ->> 'tag'~), ya hypersistence-utils ~@Type(JsonType.class)~
- Scale pe: generated columns + GIN indexes — par aksar plain relational columns hi better design hote hain

> INTERVIEW: Expected trap sawaal — "ORDINAL kyun khatarnak hai?" — middle-insert wali kahani numbers ke saath bolo: 1 save kiya tha PAID ka, ek refactor ke baad wahi row SHIPPED bolne lagi. ==Ek enum reorder matlab chupchaap data corruption.==`,
        diagram: `enum { NEW, PAID, CANCELLED }   saved as ORDINAL:
DB rows: status = 0, 1, 2

refactor: { NEW, SHIPPED, PAID, CANCELLED }
                     ^ new constant here

DB now reads:
  0 -> NEW       (still ok)
  1 -> SHIPPED   (was PAID!)
  2 -> PAID      (was CANCELLED!)

STRING mode: "PAID" stays "PAID" forever.`,
        memoryHook: `STRING or converter — never ORDINAL. jsonb = @JdbcTypeCode(SqlTypes.JSON).`,
        hint: `What happens to ORDINAL data when a new enum constant is added at position 1?`,
        tags: `jpa, frequently-asked`,
        difficulty: `MEDIUM`,
        codeExample: '@Enumerated(EnumType.STRING)\n@Column(length = 20)\nprivate OrderStatus status;\n\n// Postgres jsonb\n@JdbcTypeCode(SqlTypes.JSON)\n@Column(columnDefinition = "jsonb")\nprivate Map<String, Object> metadata;',
      },
      {
        question: `What are the best practices for designing a JPA entity (the checklist)?`,
        answer: `The pilot's pre-flight check for entities:

- protected **no-arg constructor**; ids via **SEQUENCE** (or UUIDv7), not IDENTITY
- every relation explicitly **LAZY**; ~@Version~ on hot entities
- ~toString~ without lazy relations; ~equals/hashCode~ on id or business key — **never** lazy collections
- auditing fields; ~@Table(indexes = ...)~ matching real queries
- never serialize entities to clients — DTOs; schema owned by **Flyway**, not ~ddl-auto~`,
        answerHi: `Entity ka pre-flight check:

- protected **no-arg constructor**; ids **SEQUENCE** (ya UUIDv7) se, IDENTITY se nahi
- har relationship explicitly **LAZY**; hot entities pe ~@Version~
- ~toString~ mein lazy relations nahi; ~equals/hashCode~ id ya business key pe — lazy collections pe **kabhi nahi**
- auditing fields; ~@Table(indexes = ...)~ real queries ke hisaab se
- clients ko entities kabhi nahi — DTOs; schema **Flyway** ka, ~ddl-auto~ ka nahi`,
        explanation: `### Think of it like a pilot's checklist

Pilots do not rely on memory — they run the same printed checklist before every flight. Entities are the same: a short list of checks that stops most JPA bugs before takeoff.

### The checklist, with reasons

| # | Rule | Why it saves you |
|---|---|---|
| 1 | no-arg constructor (protected ok) | JPA needs to create the object |
| 2 | ~SEQUENCE~ ids (or UUIDv7) | IDENTITY kills insert batching |
| 3 | every relation ~LAZY~ | EAGER defaults = hidden join tax |
| 4 | ~@Version~ on hot entities | optimistic locking almost free |
| 5 | ~toString~ without relations | ==logging a lazy proxy means a surprise query or crash== |
| 6 | ~equals/hashCode~ on id / business key | lazy collections in ~Set~ break identity |
| 7 | auditing fields (~@CreatedDate~...) | who / when, for free |
| 8 | ~@Table(indexes = ...)~ | match the queries you actually run |
| 9 | entities never leave the API | DTOs — lazy traps and Jackson loops die |
| 10 | Flyway owns the schema | ~ddl-auto~ in prod = fear |

### The two sneaky ones explained

- **toString**: logging an entity that prints ~items=[...]~ triggers the lazy proxy — a query fires *from your log line* (N+1 in your logs), or ~LazyInitializationException~ outside a transaction.
- **equals/hashCode**: put entities in a ~HashSet~ before they have an id → after persist, ~hashCode~ changes and the set "loses" them. Use id-based equality carefully (null id = brand-new entity; compare class + id) or a natural business key.

### Where it matters

- Code review speed: this list *is* the review
- New joiners copy the pattern of the first entity they see — make it a good one
- Production surprises (batching off, lazy bombs, lost updates) all trace back to skipped lines here

> TIP: Run this table mentally before you write ~@Entity~. ==If you can justify breaking one of these rules out loud, you are allowed to break it== — silence means follow the checklist.`,
        explanationHi: `### Pilot ki checklist ki tarah socho

Pilot memory pe bharosa nahi karte — har flight se pehle wahi printed checklist chalate hain. Entities bhi waise hi hain: chhoti list jo zyada tar JPA bugs takeoff se pehle hi rok deti hai.

### Checklist, wajah ke saath

| # | Rule | Kaise bachaata hai |
|---|---|---|
| 1 | no-arg constructor (protected chalega) | JPA ko object banana hota hai |
| 2 | ~SEQUENCE~ ids (ya UUIDv7) | IDENTITY insert batching maarti hai |
| 3 | har relation ~LAZY~ | EAGER default = chhupa hua join tax |
| 4 | hot entities pe ~@Version~ | optimistic locking almost free |
| 5 | ~toString~ mein relations nahi | ==lazy proxy log karna matlab achanak query ya crash== |
| 6 | ~equals/hashCode~ id / business key pe | ~Set~ mein lazy collections identity todte hain |
| 7 | auditing fields (~@CreatedDate~...) | kaun / kab, free mein |
| 8 | ~@Table(indexes = ...)~ | jo queries sach mein chalti hain unse match |
| 9 | entities API se bahar kabhi nahi | DTOs — lazy traps aur Jackson loops khatam |
| 10 | schema Flyway ka | prod mein ~ddl-auto~ = darr |

### Do chhupi rustam, samjho

- **toString**: aisi entity log karna jo ~items=[...]~ print kare, lazy proxy ko jaga deta hai — tumhari *log line* se query chalti hai (logs mein N+1), ya transaction ke bahar ~LazyInitializationException~.
- **equals/hashCode**: id milne se pehle entities ~HashSet~ mein daalo → persist ke baad ~hashCode~ badal gaya aur set unhe "kho" deta hai. Id-based equality sanvdhan se use karo (null id = bilkul nayi entity; class + id compare) ya natural business key lo.

### Kahan matter karta hai

- Code review ki speed: yehi list review hai
- Naye joiners pehli dekhi entity ka pattern copy karte hain — achhi rakho
- Production surprises (batching off, lazy bombs, lost updates) sab isi list ki skipped lines se aate hain

> TIP: ~@Entity~ likhne se pehle ye table dimaag mein chalao. ==Koi rule todna ho to zor se wajah bolo — wajah ke bina checklist follow karo.==`,
        diagram: `A WELL-PACKED ENTITY
+-------------------------------+
| @Id: SEQUENCE (not IDENTITY)  |
| relations: ALL LAZY           |
| @Version Long version         |
| @CreatedDate/@LastModifiedDate|
| toString: NO relations        |
| equals/hashCode: id or key    |
| @Table(indexes = real queries)|
| protected no-arg constructor  |
+-------------------------------+
  schema: Flyway owns it
  API returns DTOs, never entities`,
        memoryHook: `Lazy relations, SEQUENCE ids, safe toString, version column, Flyway owns schema.`,
        hint: `What does a toString() that includes a lazy collection do when you log the entity?`,
        tags: `jpa, best-practices`,
        difficulty: `HARD`,
        codeExample: '@Entity\n@Table(indexes = @Index(name = "idx_order_status", columnList = "status, createdAt"))\nclass Order {\n  @Id @GeneratedValue(strategy = SEQUENCE) Long id;\n  @Enumerated(EnumType.STRING) OrderStatus status;\n  @OneToMany(mappedBy = "order", fetch = LAZY, cascade = PERSIST) List<OrderItem> items;\n  @Version Long version;\n  @Override public String toString() { return "Order[" + id + ", " + status + "]"; } // no relations!\n}',
      },
    ],
  },
]
