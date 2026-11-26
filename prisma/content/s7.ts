import type { SeedTopic } from './types'

export const s7: SeedTopic[] = [
  {
    name: '7. Spring Security',
    description: 'Filter chain, SecurityFilterChain config, JWT auth end-to-end, BCrypt, CSRF, method security, OAuth2.',
    color: 'fuchsia',
    icon: 'shield',
    order: 7,
    questions: [
      {
        question: `How does Spring Security work internally — the filter chain?`,
        answer: `Spring Security = a **chain of servlet filters** that runs *before* the DispatcherServlet.

- Flow: context → CORS → CSRF → auth filters (login, your JWT filter) → ~AuthorizationFilter~ → controller
- Each filter can **pass, reject, or authenticate** the request
- The verified identity (~Authentication~) lives in ~SecurityContextHolder~ — a **ThreadLocal**
- Controllers never do auth — the filters did it already

==Custom auth = add your own filter into the chain.==`,
        answerHi: `Spring Security = **servlet filters ki chain** jo DispatcherServlet se *pehle* chalti hai.

- Flow: context → CORS → CSRF → auth filters (login filter, tumhara JWT filter) → ~AuthorizationFilter~ → controller
- Har filter request ko **pass, reject ya authenticate** kar sakta hai
- Verified identity (~Authentication~) ~SecurityContextHolder~ mein rehti hai — ek **ThreadLocal**
- Controller mein auth ka kaam hi nahi; filters ne pehle hi kar diya

==Custom auth chahiye to apna filter chain mein daal do.==`,
        explanation: `### Think of an airport

Before you board a plane, you walk through a series of **security gates**.
ID check, baggage scan, metal detector — one gate, one job.

- Each gate can wave you through to the **next gate**
- Or stop you right there and send you back
- Only after the last gate do you reach the plane (your controller)

Spring Security works exactly like this. The gates are **filters**, and the
walkway between them is the **filter chain**.

### What actually happens

- Spring registers one big filter (named ~springSecurityFilterChain~) **in front of** the DispatcherServlet
- Inside it, roughly a dozen small filters run in a **fixed order** (managed by FilterOrderRegistration)
- Each filter has one job: CORS, CSRF, login, JWT check, role rules...
- A filter hands the request over with ~chain.doFilter(request, response)~
- Once a filter verifies you, it stores your identity in ~SecurityContextHolder~ — a **ThreadLocal**, so the current thread always knows "who is logged in"

### The chain, front to back

~~~
 request
   |
   v
 [1] SecurityContextHolderFilter  load/save auth context
 [2] CorsFilter                  this origin allowed?
 [3] CsrfFilter                  form token valid?
 [4] UsernamePasswordAuthFilter  login: user + password?
 [5] BearerTokenAuthFilter /     your custom JwtFilter
 [6] AuthorizationFilter         URL + role rules
   |
   v
 DispatcherServlet -> Controller
~~~

Stop at any gate and the request **dies there**.
==Rejected requests never even reach your controller.==

### Where it matters

- Your controller never checks auth — the filters did it before
- Want custom JWT auth? Insert a filter with ~addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)~ (or ~addFilterAfter~)
- URL rules like ~permitAll("/api/auth/**")~ live in the ~AuthorizationFilter~ config

> INTERVIEW: "Where does the Authentication object live after login?" — in the
> **SecurityContextHolder**, which uses a **ThreadLocal** by default.
> ==Bonus point: with @Async the context does NOT hop threads automatically — you need a DelegatingSecurityContextAsyncTaskExecutor.==`,
        explanationHi: `### Airport ki tarah socho

Plane mein chadhne se pehle tum kai **security gates** se guzarte ho.
ID check, baggage scan, metal detector — ek gate, ek kaam.

- Har gate tumhe **agle gate** tak jaane de sakta hai
- Ya wahin rok ke wapas bhej sakta hai
- Aakhri gate ke baad hi plane (tumhara controller) milta hai

Spring Security bilkul aise hi kaam karta hai. Gates hain **filters**, aur
unke beech ka raasta hai **filter chain**.

### Asal mein kya hota hai

- Spring ek bada filter register karta hai (~springSecurityFilterChain~) jo DispatcherServlet ke **saamne** khada hota hai
- Uske andar lagbhag a dozen chhote filters **fixed order** mein chalte hain (FilterOrderRegistration sambhalta hai)
- Har filter ka ek kaam: CORS, CSRF, login, JWT check, role rules...
- Filter request aage ~chain.doFilter(request, response)~ se pahunchata hai
- Filter tumhe verify kar le to identity ~SecurityContextHolder~ mein daal deta hai — ek **ThreadLocal**, isliye current thread ko pata rehta hai "login kaun hai"

### Chain, aage se peeche

~~~
 request
   |
   v
 [1] SecurityContextHolderFilter  auth context load/save
 [2] CorsFilter                  origin allowed?
 [3] CsrfFilter                  form token valid?
 [4] UsernamePasswordAuthFilter  login: user + password?
 [5] BearerTokenAuthFilter /     tumhara custom JwtFilter
 [6] AuthorizationFilter         URL + role rules
   |
   v
 DispatcherServlet -> Controller
~~~

Kisi bhi gate par ruka, to request **wahi mar jaati hai**.
==Reject hui request controller tak pahunchti hi nahi.==

### Kahan matter karta hai

- Tumhara controller auth check nahi karta — filters ne pehle hi kar diya
- Custom JWT auth chahiye? ~addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)~ se filter daalo (~addFilterAfter~ bhi hai)
- URL rules jaise ~permitAll("/api/auth/**")~ ~AuthorizationFilter~ ke config mein rehte hain

> INTERVIEW: "Login ke baad Authentication object kahan rehta hai?" —
> **SecurityContextHolder** mein, jo by default **ThreadLocal** use karta hai.
> ==Bonus: @Async ke saath context apne aap thread nahi badalta — DelegatingSecurityContextAsyncTaskExecutor chahiye.==`,
        diagram: ` request (the passenger)
   |
   v
 [Gate 1] Context : load saved identity
 [Gate 2] CORS    : origin allowed?
 [Gate 3] CSRF    : form token ok?
 [Gate 4] AuthN   : login / JWT check
 [Gate 5] AuthZ   : role rules ok?
   |
   v
 DispatcherServlet -> your Controller

 reject at ANY gate -> request dies,
 controller never runs`,
        memoryHook: `Filters front to back: context → CORS → CSRF → authenticate → authorize → app.`,
        hint: `Where does the Authentication object live after login?`,
        tags: 'security, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: `Write the modern Spring Security 6 / Boot 3 configuration — SecurityFilterChain bean.`,
        answer: `~WebSecurityConfigurerAdapter~ is **dead in Boot 3** — you now declare a **bean**:

- ~@Bean SecurityFilterChain chain(HttpSecurity http)~ — build the chain yourself
- DSL order: csrf off → cors → sessions **STATELESS** → ~authorizeHttpRequests~ (matchers + roles) → your JWT filter via ~addFilterBefore~
- Matchers run **first-match-wins**; ~anyRequest()~ always goes last
- 401 via ~authenticationEntryPoint~, 403 via ~accessDeniedHandler~

==One bean replaces the whole adapter-era setup.==`,
        answerHi: `~WebSecurityConfigurerAdapter~ Boot 3 mein **khatam** — ab ek **bean** banate hain:

- ~@Bean SecurityFilterChain chain(HttpSecurity http)~ — chain khud banao
- DSL order: csrf off → cors → sessions **STATELESS** → ~authorizeHttpRequests~ (matchers + roles) → ~addFilterBefore(jwtFilter)~
- Matchers **first-match-wins**; ~anyRequest()~ hamesha last
- 401 ~authenticationEntryPoint~ se, 403 ~accessDeniedHandler~ se

==Ek bean purane adapter setup ki jagah le leta hai.==`,
        explanation: `### Think of a Subway order

Old style: one fixed thali — extend ~WebSecurityConfigurerAdapter~ and override
its methods.

New style: **assemble your own bowl** — pick bread, sauces, extras one by one.

Boot 3 removed the adapter completely. You now hand Spring a
~SecurityFilterChain~ **bean** and tell it, line by line, exactly what your
security setup is.

### The DSL, read like a story

- ~csrf(AbstractHttpConfigurer::disable)~ — stateless API, no forms → CSRF off
- ~cors(Customizer.withDefaults())~ — plug in your ~CorsConfigurationSource~ bean
- ~sessionManagement(... STATELESS)~ — never create HTTP sessions
- ~authorizeHttpRequests(...)~ — the URL rules (who can call what)
- ~addFilterBefore(jwtFilter, ...)~ — your JWT filter before the login filter
- ~build()~ — done; this bean **replaces** the default chain

### Match order is a queue, not a set

Rules are checked **top to bottom; the FIRST match wins**.

| Rule | Effect |
|---|---|
| ~requestMatchers("/api/auth/**").permitAll()~ | login/signup open |
| ~requestMatchers("/api/admin/**").hasRole("ADMIN")~ | admins only |
| ~anyRequest().authenticated()~ | everything else: just log in |

If ~anyRequest()~ came first, everything becomes "everything else" —
your ~permitAll~ lines would never run.

### Where it matters

- Forgot STATELESS with JWT? Sessions get created silently — that bug has its own question in this set
- Exceptions: Spring translates auth failures to **401** and permission failures to **403** for you

> WARNING: The #1 Boot 3 mistake — matcher rules in the wrong order.
> ==Specific rules first, anyRequest() always last — first match wins.==
> Wrong order = wrong security, with no error to warn you.`,
        explanationHi: `### Subway order ki tarah socho

Purana style: ek fixed thali — ~WebSecurityConfigurerAdapter~ extend karo aur
uske methods override karo.

Naya style: **apna bowl khud banao** — bread, sauce, extras ek-ek karke chuno.

Boot 3 ne adapter poori tarah hata diya. Ab tum Spring ko ek
~SecurityFilterChain~ **bean** dete ho aur line by line batate ho ki tumhara
security setup kya hai.

### DSL ko story ki tarah padho

- ~csrf(AbstractHttpConfigurer::disable)~ — stateless API, forms nahi → CSRF off
- ~cors(Customizer.withDefaults())~ — apna ~CorsConfigurationSource~ bean plug karo
- ~sessionManagement(... STATELESS)~ — HTTP session kabhi mat banao
- ~authorizeHttpRequests(...)~ — URL rules (kaun kya call kar sakta hai)
- ~addFilterBefore(jwtFilter, ...)~ — apna JWT filter login filter se pehle
- ~build()~ — done; yeh bean default chain ko **replace** kar deta hai

### Matchers ek queue hain, set nahi

Rules **upar se neeche** check hote hain; **pehla match jeet jaata hai**.

| Rule | Effect |
|---|---|
| ~requestMatchers("/api/auth/**").permitAll()~ | login/signup open |
| ~requestMatchers("/api/admin/**").hasRole("ADMIN")~ | sirf admins |
| ~anyRequest().authenticated()~ | baaki sab: bas login karo |

Agar ~anyRequest()~ pehle aa gaya, to sab "baaki sab" ban gaya —
tumhare ~permitAll~ lines kabhi chalengi hi nahi.

### Kahan galti hoti hai

- JWT ke saath STATELESS bhool gaye? Chupke se sessions ban ne lagti hain — is bug ka is set mein apna alag question hai
- Exceptions: Spring auth failures ko **401** aur permission failures ko **403** mein translate kar deta hai

> WARNING: Boot 3 ki #1 galti — matchers galat order mein likhna.
> ==Specific rules pehle, anyRequest() hamesha last — pehla match jeet-ta hai.==
> Galat order = galat security, aur koi error bhi nahi dikhega.`,
        diagram: `      http  (the HttpSecurity builder)
        |
        +-- 1. csrf ............ OFF (stateless API)
        +-- 2. cors ............ plug in CORS source
        +-- 3. sessions ........ STATELESS (never create)
        +-- 4. URL rules ....... permitAll / hasRole
        +-- 5. my JWT filter ... before the login filter
        |
        v
     build()
        |
        v
 SecurityFilterChain bean (replaces the default)`,
        memoryHook: `Adapter is dead, bean is alive: csrf → cors → authorizeHttpRequests → sessionManagement.`,
        hint: `Which bean replaced WebSecurityConfigurerAdapter?`,
        tags: 'security, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample: '@Bean\nSecurityFilterChain chain(HttpSecurity http) throws Exception {\n  return http\n    .csrf(AbstractHttpConfigurer::disable)\n    .cors(Customizer.withDefaults())\n    .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n    .authorizeHttpRequests(auth -> auth\n        .requestMatchers("/api/auth/**", "/actuator/health").permitAll()\n        .requestMatchers("/api/admin/**").hasRole("ADMIN")\n        .anyRequest().authenticated())\n    .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)\n    .build();\n}',
      },
      {
        question: `Authentication vs Authorization — and how does Spring Security model them?`,
        answer: `- **Authentication (AuthN)** = *WHO* you are — verify credentials → ~Authentication~ (principal + authorities) into ~SecurityContextHolder~
- **Authorization (AuthZ)** = *WHAT* you may do — authorities checked against endpoint/method rules
- ~AuthenticationManager~ conducts; ~DaoAuthenticationProvider~ checks via ~UserDetailsService~ + ~PasswordEncoder~
- A role is an authority with a **ROLE_** prefix: ~hasRole("ADMIN")~ matches ~ROLE_ADMIN~

==AuthN fails → 401. AuthZ fails → 403.==`,
        answerHi: `- **Authentication (AuthN)** = *KAUN* ho tum — credentials verify karo → ~Authentication~ (principal + authorities) ~SecurityContextHolder~ mein daalo
- **Authorization (AuthZ)** = *KYA* kar sakte ho — authorities ko endpoint/method rules se check karo
- ~AuthenticationManager~ conductor hai; ~DaoAuthenticationProvider~ check karta hai — ~UserDetailsService~ user laata hai, ~PasswordEncoder~ hash
- Role = **ROLE_** prefix wali authority: ~hasRole("ADMIN")~ maangta hai ~ROLE_ADMIN~

==AuthN fail = 401. AuthZ fail = 403.==`,
        explanation: `### Think of an office building

- **Authentication** is the reception desk: *"Who are you? Show me your ID."*
- **Authorization** is your key card: it opens door 4B, but not the CEO cabin

You can be fully authenticated (reception knows you) and still be
unauthorized for the server room (your card doesn't open it).

### How Spring models it

- ~AuthenticationManager~ — the conductor; takes credentials, returns a verified ~Authentication~
- ~AuthenticationProvider~ — the worker; ~DaoAuthenticationProvider~ is the common one
- ~UserDetailsService~ — loads the user from YOUR database (~loadUserByUsername~)
- ~PasswordEncoder~ — checks the raw password against the stored hash
- ~GrantedAuthority~ — one permission string; your ~Authentication~ carries a list of them
- ~SecurityContextHolder~ — where the verified identity lives (ThreadLocal)

### Side by side

| | Authentication | Authorization |
|---|---|---|
| Question | WHO are you? | WHAT may you do? |
| Input | credentials | identity + rules |
| Spring piece | AuthenticationManager | AuthorizationFilter, @PreAuthorize |
| Fails with | **401 Unauthorized** | **403 Forbidden** |

### The ROLE_ trap

Authorities are plain strings. A "role" is just an authority with a prefix:

| You write | Spring actually checks |
|---|---|
| ~hasRole("ADMIN")~ | ~ROLE_ADMIN~ |
| ~hasAuthority("ROLE_ADMIN")~ | ~ROLE_ADMIN~ (same thing) |
| ~hasAuthority("ADMIN")~ | ~ADMIN~ (no prefix!) |

==hasRole("ADMIN") and hasAuthority("ROLE_ADMIN") are the same check in disguise.==
JWT claims usually carry raw names like ~ADMIN~ — so use ~hasAuthority~
there, or add the ~ROLE_~ prefix when building the token.

> INTERVIEW: "Does the SecurityContext propagate to @Async threads?" — **No**.
> It's a ThreadLocal. Use ~DelegatingSecurityContextAsyncTaskExecutor~ to copy it.
> Also know: ~permitAll~ endpoints still get an ~AnonymousAuthenticationToken~.`,
        explanationHi: `### Office building ki tarah socho

- **Authentication** reception desk hai: *"Tum kaun ho? ID dikhao."*
- **Authorization** tumhari key card hai: woh door 4B kholti hai, CEO cabin nahi

Ho sakta hai reception tumhe achhe se pehchane (authenticated) par server
room ke liye tum unauthorized ho (card nahi kholta).

### Spring ise kaise model karta hai

- ~AuthenticationManager~ — conductor; credentials leta hai, verified ~Authentication~ return karta hai
- ~AuthenticationProvider~ — worker; ~DaoAuthenticationProvider~ sabse common hai
- ~UserDetailsService~ — user ko TUMHARI database se laata hai (~loadUserByUsername~)
- ~PasswordEncoder~ — raw password ko stored hash se match karta hai
- ~GrantedAuthority~ — ek permission string; ~Authentication~ inki list carry karta hai
- ~SecurityContextHolder~ — verified identity yahan rehti hai (ThreadLocal)

### Side by side

| | Authentication | Authorization |
|---|---|---|
| Sawaal | WHO are you? | WHAT kar sakte ho? |
| Input | credentials | identity + rules |
| Spring piece | AuthenticationManager | AuthorizationFilter, @PreAuthorize |
| Fail hua to | **401 Unauthorized** | **403 Forbidden** |

### ROLE_ wala trap

Authorities plain strings hain. "Role" bas prefix wali authority hai:

| Tum likhte ho | Spring check karta hai |
|---|---|
| ~hasRole("ADMIN")~ | ~ROLE_ADMIN~ |
| ~hasAuthority("ROLE_ADMIN")~ | ~ROLE_ADMIN~ (same cheez) |
| ~hasAuthority("ADMIN")~ | ~ADMIN~ (bina prefix!) |

==hasRole("ADMIN") aur hasAuthority("ROLE_ADMIN") — dono same check hain, alag libaas mein.==
JWT claims aam taur par raw naam rakhte hain jaise ~ADMIN~ — to wahan
~hasAuthority~ use karo, ya token banate waqt ~ROLE_~ prefix add karo.

> INTERVIEW: "Kya SecurityContext @Async threads mein jaata hai?" — **Nahi**.
> Woh ThreadLocal hai. Copy karne ke liye ~DelegatingSecurityContextAsyncTaskExecutor~ use karo.
> Ye bhi jaano: ~permitAll~ endpoints ko bhi ~AnonymousAuthenticationToken~ milta hai.`,
        diagram: ` AUTHENTICATION             AUTHORIZATION
 "WHO are you?"             "WHAT may you do?"
      |                           |
 ID at reception             keycard: opens 4B,
      |                       not the CEO cabin
      v                           |
 Authentication               authorities vs
 object saved                  the URL rules
      |                           |
      v                           v
 SecurityContextHolder        200 OK  or  403

 fail here = 401            fail here = 403`,
        memoryHook: `AuthN = identity check at the gate. AuthZ = VIP badge check inside. ROLE_ prefix hides behind hasRole.`,
        hint: `Does hasRole("ADMIN") match the authority "ADMIN" or "ROLE_ADMIN"?`,
        tags: 'security, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: `How do you plug a custom user store into Spring Security? (UserDetailsService flow)`,
        answer: `Implement ~UserDetailsService~ — one method: ~loadUserByUsername(email)~

- Load the user from **your** repository → map to ~UserDetails~ (username, stored hash, roles)
- Beans to define: your ~UserDetailsService~, ~BCryptPasswordEncoder~, ~AuthenticationManager~ via ~AuthenticationConfiguration~
- Login: ~DaoAuthenticationProvider~ calls your loader → ~PasswordEncoder.matches(raw, stored)~
- JWT apps: call ~authenticationManager.authenticate(...)~ in ~POST /auth/login~ → issue token on success

==Spring never asks WHERE users live — only "give me UserDetails for this name".==`,
        answerHi: `~UserDetailsService~ implement karo — bas ek method: ~loadUserByUsername(email)~

- User **apni** repository se lo → ~UserDetails~ mein map karo (username, stored hash, roles)
- Beans: tumhara ~UserDetailsService~, ~BCryptPasswordEncoder~, ~AuthenticationManager~ (~AuthenticationConfiguration~ se)
- Login par ~DaoAuthenticationProvider~ tumhara loader call karta hai → ~PasswordEncoder.matches(raw, stored)~
- JWT apps: ~POST /auth/login~ mein ~authenticationManager.authenticate(...)~ phir token issue karo

==Spring users kahan rehte hain nahi poochta — sirf "is naam ka UserDetails do".==`,
        explanation: `### Think of a bouncer with no memory

Imagine a bouncer who has never seen your guest list. He doesn't care where
the list lives — a diary, a phone, a register. He asks one question:
**"Tell me about this person."**

That is ~UserDetailsService~. Spring Security doesn't know or care about
your ~users~ table, MongoDB, or LDAP. It asks your class exactly one thing:
~loadUserByUsername(username)~ — and you fetch whoever it is.

### The one-method contract

- Implement ~UserDetailsService~ with ~UserDetails loadUserByUsername(String email)~
- Return Spring's ~User~ builder (or your own ~UserDetails~ class) with:
  - username — email is the common choice
  - the **stored password hash**
  - the user's roles
- Throw ~UsernameNotFoundException~ when the user doesn't exist
- ==The raw password never enters this method — only the stored hash goes in.==

### How a login flows through it

~~~
POST /auth/login (email, rawPassword)
   |
   v
AuthenticationManager.authenticate(token)
   |
   v
DaoAuthenticationProvider
   |-- loadUserByUsername(email)   <- YOUR code hits the DB
   |-- passwordEncoder.matches(raw, storedHash)
   |
   +-- ok  -> Authentication with authorities
   +-- no  -> BadCredentialsException -> 401
~~~

### Where it matters

- This is THE plug point for custom user stores: your DB, a legacy app, an external API
- Pure JWT APIs sometimes skip the manager and call ~passwordEncoder.matches()~ directly in the login service — simpler, but you lose provider extensibility

> WARNING: Never return the password inside response DTOs, and never log
> credentials. The hash goes in, the hash stays silent.`,
        explanationHi: `### Bouncer ki tarah socho jo kuch yaad nahi rakhta

Ek bouncer socho jisne tumhari guest list kabhi dekhi hi nahi. Use farak
nahi padta list kahan hai — diary, phone, register. Woh ek sawaal poochta
hai: **"Is bande ke baare mein batao."**

Wahi hai ~UserDetailsService~. Spring Security ko farak nahi padta tumhara
~users~ table hai, MongoDB hai ya LDAP. Woh tumhare class se sirf ek cheez
mangta hai: ~loadUserByUsername(username)~ — aur tum jisko laana hai laa do.

### One-method contract

- ~UserDetailsService~ implement karo: ~UserDetails loadUserByUsername(String email)~
- Spring ka ~User~ builder return karo (ya apni ~UserDetails~ class) with:
  - username — email common choice hai
  - **stored password hash**
  - user ki roles
- User na mile to ~UsernameNotFoundException~ throw karo
- ==Raw password is method mein kabhi nahi aata — sirf stored hash andar jaata hai.==

### Login kaise flow karta hai

~~~
POST /auth/login (email, rawPassword)
   |
   v
AuthenticationManager.authenticate(token)
   |
   v
DaoAuthenticationProvider
   |-- loadUserByUsername(email)   <- TUMHARA code DB maarta hai
   |-- passwordEncoder.matches(raw, storedHash)
   |
   +-- ok  -> Authentication with authorities
   +-- no  -> BadCredentialsException -> 401
~~~

### Kahan kaam aata hai

- Custom user stores ka plug point: apni DB, legacy app, external API
- Pure JWT APIs kabhi-kabhi manager skip karke login service mein seedha ~passwordEncoder.matches()~ call karti hain — simple, par provider extensibility chali jaati hai

> WARNING: Password kabhi response DTO mein return mat karo aur credentials
> kabhi log mat karo. Hash andar gaya, hash chup rehta hai.`,
        diagram: ` POST /auth/login {email, password}
        |
        v
 AuthenticationManager.authenticate()
        |
        v
 DaoAuthenticationProvider
   |                     |
   v                     v
 loadUserByUsername()   matches(raw, hash)
   |                     |
 YOUR repo query         BCrypt check
   |                     |
   v                     v
 UserDetails            ok?  -> Authentication
 (stored hash + roles)  no?  -> 401`,
        memoryHook: `loadUserByUsername finds you, PasswordEncoder checks you, AuthenticationManager conducts the orchestra.`,
        hint: `Which single method must a UserDetailsService implement?`,
        tags: 'security, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample: '@Service\nclass CustomUserDetailsService implements UserDetailsService {\n  private final UserRepo repo;\n  private final PasswordEncoder encoder; // also expose BCryptPasswordEncoder bean\n  public UserDetails loadUserByUsername(String email) {\n    var u = repo.findByEmail(email).orElseThrow(() ->\n        new UsernameNotFoundException("no user " + email));\n    return User.withUsername(u.getEmail())\n        .password(u.getPassword())\n        .roles(u.getRole().name())\n        .build();\n  }\n}',
      },
      {
        question: `Explain the JWT authentication flow end-to-end. Pros and cons vs server sessions?`,
        answer: `**Login:** verify credentials → sign a JWT (header.payload.signature) with ~sub~, roles, ~iat~, ~exp~ → client stores it.
**Every request:** ~Authorization: Bearer <token>~ → filter verifies signature + expiry → sets ~SecurityContextHolder~ → **no DB hit**.

- **Pros:** stateless (scale freely), shareable across services, mobile-friendly
- **Cons:** can't invalidate before expiry, bigger headers, secret management, refresh complexity

==Fix for logout: short access TTL + refresh tokens you can revoke.==`,
        answerHi: `**Login:** credentials verify karo → JWT sign karo (header.payload.signature, ~sub~, roles, ~iat~, ~exp~) → client store kare.
**Har request:** ~Authorization: Bearer <token>~ → filter signature + expiry verify kare → ~SecurityContextHolder~ set → **DB hit zero**.

- **Pros:** stateless (scaling free), services ke beech share, mobile-friendly
- **Cons:** expiry se pehle invalidate nahi, bade headers, secret management, refresh complexity

==Logout ka fix: chhota access TTL + refresh token jo revoke ho sake.==`,
        explanation: `### Think of a club wristband

- A **session** is a cloakroom: the club *remembers* you by token number (server memory)
- A **JWT** is a *signed wristband*: the club remembers nothing — the band itself carries your name and expiry, and nobody can fake the stamp

The stamp is the **signature**. Only the club (server) has the stamp (secret key).

### What a JWT actually is

Three Base64URL parts joined by dots:

~~~
eyJhbGciOiJIUzI1NiJ9 . eyJzdWIiOiJy... . SflKxwRJSMeK...
|                      |                |
HEADER                 PAYLOAD          SIGNATURE
{"alg":"HS256"}        {"sub":"rik",    HMAC(header+"."+
                        "roles":["USER"], payload, secret)
                        "exp":1735689600}
~~~

- Header = which algorithm signed it
- Payload = claims (facts): ~sub~ (who), ~iat~ (issued at), ~exp~ (expires), plus custom roles
- Signature = proof nobody tampered — change one letter and it breaks
- ==Not encrypted! Anyone can READ the payload. The signature only proves it wasn't changed.==

### The flow end-to-end

1. Client posts credentials to ~POST /auth/login~
2. Server verifies (BCrypt match) and signs a JWT (HMAC secret or RSA keypair)
3. Client stores the token (memory / cookie / keystore)
4. Every request: ~Authorization: Bearer <token>~
5. Server's filter verifies signature + expiry, builds ~Authentication~, sets the context — no DB call

### JWT vs server session

| | Session (cookie) | JWT |
|---|---|---|
| State lives | server memory/DB | inside the token |
| Scaling | sticky sessions or shared store | any instance verifies |
| Cross-service | painful | share the secret / public key |
| Logout | delete session — instant | wait for expiry (or denylist) |
| Size | tiny cookie | 300+ bytes per request |

> INTERVIEW: "How do you log out a JWT user?" — you can't un-issue a token.
> ==Honest answer: short access TTL (5–15 min) + delete the refresh token on the server.== A ~jti~ denylist in Redis is the belt-and-suspenders version.`,
        explanationHi: `### Club wristband ki tarah socho

- **Session** cloakroom jaisa hai: club tumhe token number se *yaad* rakhta hai (server memory)
- **JWT** *signed wristband* hai: club kuch yaad nahi rakhta — band mein hi tumhara naam aur expiry likha hai, aur stamp koi fake nahi kar sakta

Stamp hi **signature** hai. Stamp (secret key) sirf club (server) ke paas hai.

### JWT asal mein kya hai

Teens Base64URL parts, dots se jud hue:

~~~
eyJhbGciOiJIUzI1NiJ9 . eyJzdWIiOiJy... . SflKxwRJSMeK...
|                      |                |
HEADER                 PAYLOAD          SIGNATURE
{"alg":"HS256"}        {"sub":"rik",    HMAC(header+"."+
                        "roles":["USER"], payload, secret)
                        "exp":1735689600}
~~~

- Header = kis algorithm se sign hua
- Payload = claims (facts): ~sub~ (kaun), ~iat~ (kab bana), ~exp~ (kab khatam), plus custom roles
- Signature = proof ki koi ched-chaad nahi ki — ek letter badlo, sign tut jaata hai
- ==Encrypted nahi hai! Payload koi bhi padh sakta hai. Signature sirf prove karta hai ki change nahi hua.==

### End-to-end flow

1. Client ~POST /auth/login~ pe credentials bhejta hai
2. Server verify karta hai (BCrypt match) aur JWT sign karta hai (HMAC secret ya RSA keypair)
3. Client token store karta hai (memory / cookie / keystore)
4. Har request: ~Authorization: Bearer <token>~
5. Server ka filter signature + expiry verify karta hai, ~Authentication~ banata hai, context set — **DB call zero**

### JWT vs server session

| | Session (cookie) | JWT |
|---|---|---|
| State kahan | server memory/DB | token ke andar |
| Scaling | sticky sessions ya shared store | koi bhi instance verify kare |
| Cross-service | painful | secret / public key share karo |
| Logout | session delete — instant | expiry ka wait (ya denylist) |
| Size | chhota cookie | 300+ bytes per request |

> INTERVIEW: "JWT user ko logout kaise karoge?" — token un-issue nahi hota.
> ==Sach jawaab: chhota access TTL (5–15 min) + server pe refresh token delete karo.== Redis mein ~jti~ denylist belt-and-suspenders version hai.`,
        diagram: ` LOGIN (once):
   email + password -> server checks (BCrypt)
                             |
                             v
                    signs JWT:
                    header.payload.signature
                             |
                             v
                    client keeps the token

 EVERY REQUEST:
   Authorization: Bearer x.y.z
                             |
   verify signature + exp (no DB hit!)
                             |
                             v
   SecurityContextHolder set -> controller`,
        memoryHook: `Sign at login, verify at every gate, no DB lookup. Logout = short TTL + kill the refresh.`,
        hint: `Once a valid JWT is stolen, what can the server NOT do about it?`,
        tags: 'security, jwt, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: `How do you write the JWT validation filter (OncePerRequestFilter) correctly?`,
        answer: `Extend ~OncePerRequestFilter~ (runs exactly once per request, even with forwards):

1. No ~Bearer~ header → just ~chain.doFilter~ (stay anonymous)
2. Parse + verify signature/expiry (jjwt / nimbus)
3. Build ~UsernamePasswordAuthenticationToken~ with authorities → ~setAuthentication~
4. Continue the chain; clear the context in a ~finally~ block

==Bad token = silent pass, NOT a throw — the AuthorizationFilter answers 401 later.==`,
        answerHi: `~OncePerRequestFilter~ extend karo (forward ho tab bhi ek hi baar chalta hai):

1. ~Bearer~ header nahi → bas ~chain.doFilter~ (anonymous rehne do)
2. Signature/expiry parse + verify karo (jjwt / nimbus)
3. Authorities ke saath ~UsernamePasswordAuthenticationToken~ banao → ~setAuthentication~
4. Chain continue karo; ~finally~ block mein context clear karo

==Bad token = chup-chaap pass, throw nahi — 401 baad mein AuthorizationFilter deta hai.==`,
        explanation: `### Think of a badge checker at the gate

A guard checks visitor badges at the building gate. If your badge is missing
or expired, he doesn't shout and call the police (a 500 error). He just
notes "no valid badge" and lets reception decide (401/403).

Your JWT filter is that guard. ==Its job is to TRY to authenticate — not to judge.==
Judging (allow/deny) belongs to the ~AuthorizationFilter~ later in the chain.

### Why OncePerRequestFilter

- A request can be **forwarded** internally (e.g. an error dispatch) — a plain filter would then run twice
- ~OncePerRequestFilter~ guarantees **exactly one execution** per request
- You override ~doFilterInternal~ and put your logic there

### The four steps

1. **Extract** — read the ~Authorization~ header; it must start with the word **Bearer**. No header? Continue the chain; the request stays anonymous
2. **Verify** — parse claims, check signature and expiry (~Jwts.parser().verifyWith(key)~)
3. **Authenticate** — build ~UsernamePasswordAuthenticationToken~ (subject + mapped ~SimpleGrantedAuthority~ list) and set it on ~SecurityContextHolder~
4. **Continue** — ~chain.doFilter(req, res)~; in a ~finally~ block call ~setAuthentication(null)~ so nothing leaks to the next request on a pooled thread

~~~
header "Authorization: Bearer ..."?
  no  -> chain.doFilter (stay anonymous)
  yes -> parse + verify signature, exp
         ok  -> build Authentication, set context, continue
         bad -> clearContext, continue (401 comes later)
~~~

### Traps that leak 500s

- ~ExpiredJwtException~ and friends must be **caught** — an uncaught one becomes a 500, not a 401
- Don't trust the token's roles forever: a role revoked today rides along until ~exp~ — keep the TTL tiny or re-check critical roles against the DB
- Clock skew between services: allow a minute of leeway if you see random "expired" errors

> WARNING: Skip this filter for public paths (~shouldNotFilter~). And after a
> bad token: ~clearContext()~ then continue — never set a half-built Authentication.`,
        explanationHi: `### Gate pe badge checker ki tarah socho

Ek guard building gate pe visitor badges check karta hai. Badge nahi hai ya
expired hai to woh chillata nahi, police nahi bulata (500 error). Woh bas
note karta hai "valid badge nahi" aur reception ko faisla karne deta hai
(401/403).

Tumhara JWT filter wahi guard hai. ==Uska kaam hai authenticate karne ki KOSHISH karna — judge banna nahi.== Judge (allow/deny) kaam baad mein chain
ke ~AuthorizationFilter~ ka hai.

### OncePerRequestFilter kyun

- Request internally **forward** ho sakti hai (jaise error dispatch) — plain filter do baar chal jaata
- ~OncePerRequestFilter~ guarantee deta hai: per request **exactly ek baar**
- ~doFilterInternal~ override karo aur logic wahan likho

### Chaar steps

1. **Extract** — ~Authorization~ header padho; **Bearer** word se shuru hona chahiye. Header nahi? Chain continue karo; request anonymous rahegi
2. **Verify** — claims parse karo, signature + expiry check karo (~Jwts.parser().verifyWith(key)~)
3. **Authenticate** — ~UsernamePasswordAuthenticationToken~ banao (subject + mapped ~SimpleGrantedAuthority~ list) aur ~SecurityContextHolder~ pe set karo
4. **Continue** — ~chain.doFilter(req, res)~; ~finally~ block mein ~setAuthentication(null)~ taaki pooled thread pe agli request mein kuch leak na ho

~~~
header "Authorization: Bearer ..."?
  no  -> chain.doFilter (anonymous raho)
  yes -> parse + verify signature, exp
         ok  -> Authentication banao, context set, continue
         bad -> clearContext, continue (401 baad mein)
~~~

### Jin traps se 500 leak hota hai

- ~ExpiredJwtException~ wagairah **catch** karna zaroori hai — uncaught 500 ban jaata hai, 401 nahi
- Token ki roles pe hamesha bharosa mat karo: aaj revoke kiya role ~exp~ tak saath chalta hai — TTL chhota rakho ya critical roles DB se re-check karo
- Services ke beech clock skew: random "expired" errors dikhen to ek minute ka leeway do

> WARNING: Public paths ke liye filter skip karo (~shouldNotFilter~). Aur
> bad token ke baad: ~clearContext()~ phir continue — kabhi half-built
> Authentication set mat karo.`,
        diagram: ` request in
    |
 header starts "Bearer"? --no--> continue
    |yes                        (anonymous)
 parse + verify signature, exp
    |
 valid? --no--> clearContext(), continue
    |yes         (AuthZ filter 401s later)
 build Authentication (sub + roles)
    |
 set SecurityContextHolder
    |
 chain.doFilter -> next filter`,
        memoryHook: `Extract → verify → authenticate → continue. Bad token = silent pass, chain decides 401.`,
        hint: `Should the JWT filter throw when the token is expired?`,
        tags: 'security, jwt, frequently-asked',
        difficulty: 'HARD',
        codeExample: 'protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)\n    throws ServletException, IOException {\n  String header = req.getHeader("Authorization");\n  if (header == null || !header.startsWith("Bearer ")) { chain.doFilter(req, res); return; }\n  try {\n    Claims claims = Jwts.parser().verifyWith(key).build()\n        .parseSignedClaims(header.substring(7)).getPayload();\n    var auth = new UsernamePasswordAuthenticationToken(\n        claims.getSubject(), null,\n        ((List<String>) claims.get("roles")).stream().map(SimpleGrantedAuthority::new).toList());\n    SecurityContextHolder.getContext().setAuthentication(auth);\n    chain.doFilter(req, res);\n  } catch (JwtException e) {\n    SecurityContextHolder.clearContext();\n    chain.doFilter(req, res); // authorization filter will 401\n  }\n}',
      },
      {
        question: `Why BCrypt/Argon2 for passwords — why not MD5 or SHA-256?`,
        answer: `Passwords have low entropy — attackers brute-force them. So the hash must be **slow and salted**:

- MD5/SHA-256 are **fast** — GPUs try billions per second → cracked in hours
- Without per-user salt, equal passwords hash equally → **rainbow tables** finish the job
- **BCrypt**: built-in random salt (inside the hash string) + cost factor (~2^rounds~) + deliberate ~100-300ms~ slowness
- **Argon2id** (memory-hard) is today's gold standard; ~upgradeEncoding()~ rehashes on login

==Fast hashes are for files. Slow hashes are for passwords.==`,
        answerHi: `Passwords ki entropy kam hai — attackers brute-force karte hain. Isliye hash **slow + salted** hona chahiye:

- MD5/SHA-256 **fast** hain — GPU per second billions try karta hai → ghanton mein crack
- Per-user salt nahi hai to same password = same hash → **rainbow tables** instant lookup
- **BCrypt**: random salt hash string ke andar hi + cost factor (~2^rounds~) + jaan-boojh ke ~100-300ms~ slow
- **Argon2id** (memory-hard) aaj ka gold standard; ~upgradeEncoding()~ login pe rehash karta hai

==Fast hash files ke liye. Slow hash passwords ke liye.==`,
        explanation: `### Think of a turnstile vs a bouncer

- A **turnstile** lets one person through every millisecond — perfect for a metro gate, terrible for ID checks
- A **bouncer** takes 200ms per ID — invisible for one real user, a lifetime for a million fake IDs

MD5/SHA-256 are turnstiles. **BCrypt is the bouncer.** The slowness is not a
bug — ==it is the whole security feature.== As hardware gets faster, you just
turn the knob (the cost factor).

### Why fast hashes fail for passwords

- Passwords have **low entropy** — people pick ~pass123~, not random 20-char strings
- A modern GPU tries **billions** of SHA-256 hashes per second → dictionary attacks finish in hours
- Without a per-user salt, equal passwords hash equally → precomputed **rainbow tables** look them up instantly

### What BCrypt gives you

- **Salt baked in**: a per-user random salt, embedded in the output — same password, totally different hash
- **Cost factor**: ~2^rounds~ iterations; rounds = 10 means about 100ms; raise it over time as hardware improves
- **Self-describing hash**: the string itself records algorithm + cost, so you can migrate algorithms later

### Read a BCrypt hash

~~~
$2a$10$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW
 |  |  |
 |  |  +-- 22-char salt + 31-char hash (per user!)
 |  +----- cost 10 -> 2^10 = 1024 rounds
 +-------- BCrypt algorithm version
~~~

Two users with ~pass123~ get two completely different strings —
that is the salt at work.

### Where it matters

- ~BCryptPasswordEncoder~ is a one-line bean — but in the interview, say *why* slow is good
- Never store passwords **encrypted** (reversible) — hashed only
- Ranking: Argon2id > scrypt > bcrypt > SHA-256+pepper > plain SHA (worst)

> TIP: A ~100ms~ login feels instant to a real user. For an attacker needing
> 10 billion guesses, that same ~100ms~ turns hours into centuries.`,
        explanationHi: `### Turnstile vs bouncer

- **Turnstile** har millisecond ek aadmi andar karta hai — metro gate ke liye perfect, ID check ke liye zehar
- **Bouncer** har ID pe 200ms leta hai — ek asli user ko farak nahi padta; ek million fake IDs ke liye poori zindagi

MD5/SHA-256 turnstile hain. **BCrypt bouncer hai.** Yeh slowness bug nahi —
==yehi pura security feature hai.== Hardware fast hota jaye to bas knob
(cost factor) badha do.

### Fast hashes passwords ke liye kyun fail hote hain

- Passwords mein **entropy kam hoti hai** — log ~pass123~ chunte hain, 20-char random nahi
- Aaj ka GPU per second SHA-256 ke **billions** hashes try karta hai → dictionary attack ghanton mein khatam
- Per-user salt nahi hai to same password = same hash → precomputed **rainbow tables** instant lookup

### BCrypt kya deta hai

- **Salt andar baked**: per-user random salt output ke andar hi — same password, bilkul alag hash
- **Cost factor**: ~2^rounds~ iterations; rounds = 10 matlab lagbhag 100ms; hardware improve ho to time ke saath badhao
- **Self-describing hash**: string mein hi algorithm + cost likha hai, isliye baad mein algorithm migrate kar sakte ho

### BCrypt hash padho

~~~
$2a$10$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW
 |  |  |
 |  |  +-- 22-char salt + 31-char hash (per user!)
 |  +----- cost 10 -> 2^10 = 1024 rounds
 +-------- BCrypt algorithm version
~~~

Dono users ka ~pass123~ bilkul alag strings dega —
yehi salt ka kamaal hai.

### Kahan matter karta hai

- ~BCryptPasswordEncoder~ ek line ka bean hai — par interview mein *kyun* slow achha hai, woh bolo
- Passwords **encrypted** (reversible) kabhi store mat karo — sirf hashed
- Ranking: Argon2id > scrypt > bcrypt > SHA-256+pepper > plain SHA (worst)

> TIP: ~100ms~ wala login asli user ko instant lagta hai. Attacker ke liye
> wahi ~100ms~ 10 billion guesses ko ghanton se centuries mein badal deta hai.`,
        diagram: ` MD5 / SHA-256 (fast):
   GPU: billions of guesses per second
   -> dictionary attack: hours

 BCrypt (cost 10, slow):
   GPU: roughly 10 guesses per second
   -> same attack: centuries

 Same password, different users:
   "pass123" -> $2a$10$R9h...UW   (Anita)
   "pass123" -> $2a$10$Kvm...3Q   (Rahul)
   (the salt makes them different)`,
        memoryHook: `Passwords need slow + salted. BCrypt = salt baked in + cost knob.`,
        hint: `Which property of a fast hash makes brute-force cheap?`,
        tags: 'security, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: `What is CSRF, when do you disable it, and why is it safe for JWT APIs?`,
        answer: `**CSRF** = an evil site makes your **browser** send a request to your site — the browser auto-attaches the session cookie, so the server can't tell the click was fake.

- Defenses: CSRF token (a random value evil JS can't read, echoed per request), ~SameSite~ cookies, Origin/Referer checks
- **JWT in the Authorization header is immune** — browsers don't auto-attach headers
- So ~csrf().disable()~ is standard for stateless Bearer APIs

==Token in a cookie (even a JWT cookie)? CSRF protection stays MANDATORY.==`,
        answerHi: `**CSRF** = evil site tumhare **browser** se tumhari site pe request bhejwata hai — browser session cookie auto-attach kar deta hai, server ko pata hi nahi chalta click fake tha.

- Defenses: CSRF token (random value jo evil JS padh nahi sakta, har request pe echo), ~SameSite~ cookies, Origin/Referer check
- **Authorization header wala JWT immune hai** — browser headers auto-attach nahi karta
- Isliye stateless Bearer APIs mein ~csrf().disable()~ standard hai

==Cookie mein token (JWT cookie bhi)? To CSRF protection MANDATORY hai.==`,
        explanation: `### Think of a forged letter

Someone drops a letter in the post box with your name on it. The postman
(browser) sees a trusted sender and delivers it with your usual stamp
attached — the bank trusts the stamp, not the writer.

With CSRF, the attacker never reads your mail. They just make your
**browser** send a request you never approved.

### The attack, step by step

1. You log into ~bank.com~ — the browser stores the ~SESSION~ cookie
2. In another tab, you open ~evil.com~ (a "free recharge" page)
3. That page hides a form that POSTs to ~bank.com/transfer~
4. ==Your browser AUTO-attaches the bank's cookie to that request== — that's what cookies do, same-site or not
5. The bank sees a perfectly authenticated request → transfer happens. You never clicked anything.

### The defenses

- **CSRF token**: the server gives a random value evil JS cannot read (same-origin policy blocks it); your app echoes it back (hidden ~_csrf~ field or ~X-CSRF-TOKEN~ header); the server compares
- **SameSite cookies**: ~SameSite=Strict/Lax~ tells the browser "don't send this cookie on cross-site requests"
- **Origin/Referer check**: reject requests from unexpected origins

~~~
GET /transfer-form   -> server embeds token T9x
POST /transfer
     cookie: SESSION=abc        (attacker CAN trigger this)
     header: X-CSRF-TOKEN: T9x  (attacker CANNOT read or set this)
     -> both match? ok : 403
~~~

### Why JWT APIs disable it

- With JWT in the ~Authorization~ **header**, the browser attaches *nothing* automatically
- Evil JS also can't read your ~localStorage~ from another origin
- No auto-attach + no cross-origin read = ==nothing for CSRF to ride on==
- Hence ~csrf(AbstractHttpConfigurer::disable)~ is standard for stateless APIs

> WARNING: "JWT = safe from CSRF" is only true while the token travels in a
> **header**. Put the JWT in an ~HttpOnly~ cookie (nice against XSS) and CSRF
> is back — keep ~SameSite=Strict~ or the CsrfToken.`,
        explanationHi: `### Forged letter ki tarah socho

Koi post box mein tumhare naam ki chitthi daal deta hai. Postman (browser)
trusted sender samajh ke apna usual stamp laga ke deliver kar deta hai —
bank stamp pe bharosa karta hai, likhne wale pe nahi.

CSRF mein attacker tumhari mail padhta nahi. Woh bas tumhare **browser** se
ek request bhehwata hai jo tumne approve ki hi nahi.

### Attack, step by step

1. Tum ~bank.com~ pe login karte ho — browser ~SESSION~ cookie save karta hai
2. Doosre tab mein tum ~evil.com~ kholte ho ("free recharge" wala page)
3. Us page mein hidden form hai jo ~bank.com/transfer~ pe POST karta hai
4. ==Tumhara browser bank ka cookie us request ke saath AUTO attach kar deta hai== — cookies ka kaam yahi hai, site dekhe bina
5. Bank ko perfectly authenticated request dikhti hai → transfer ho jaata hai. Tumne kuch click kiya hi nahi.

### Defenses

- **CSRF token**: server ek random value deta hai jo evil JS padh nahi sakta (same-origin policy rok deta hai); tumhara app use wapas bhejta hai (hidden ~_csrf~ field ya ~X-CSRF-TOKEN~ header); server compare karta hai
- **SameSite cookies**: ~SameSite=Strict/Lax~ browser ko bolta hai "cross-site request pe yeh cookie mat bhejo"
- **Origin/Referer check**: unexpected origin se aayi request reject

~~~
GET /transfer-form   -> server token T9x embed karta hai
POST /transfer
     cookie: SESSION=abc        (attacker ye TRIGGER kar sakta hai)
     header: X-CSRF-TOKEN: T9x  (attacker ye PADH/SET nahi kar sakta)
     -> dono match? ok : 403
~~~

### JWT APIs ise kyun disable karte hain

- JWT ~Authorization~ **header** mein hota hai to browser automatically *kuch* attach nahi karta
- Evil JS doosre origin se tumhari ~localStorage~ bhi padh nahi sakta
- No auto-attach + no cross-origin read = ==CSRF ke paas sawari hai hi nahi==
- Isliye stateless APIs mein ~csrf(AbstractHttpConfigurer::disable)~ standard hai

> WARNING: "JWT = CSRF safe" sirf tab true hai jab token **header** mein
> jaye. JWT ko ~HttpOnly~ cookie mein daala (XSS ke against achha) to CSRF
> wapas aa gaya — ~SameSite=Strict~ ya CsrfToken rakho.`,
        diagram: ` 1. You login -> browser saves cookie:
    bank.com  [SESSION=abc]

 2. Other tab: you visit evil.com

 3. evil.com auto-POSTs a hidden form
    to bank.com/transfer

 4. Browser attaches the cookie itself:
    POST /transfer  Cookie: SESSION=abc  (!!)

 5. Bank: "valid session!" -> money moves.
    You never clicked a thing.

 Defense: X-CSRF-TOKEN header --
 evil.com can post, but can NEVER read T9x.`,
        memoryHook: `Cookie = auto-attach = CSRF risk. Header token = manual attach = CSRF-free.`,
        hint: `Why does the browser attach the session cookie to a form posted from another site?`,
        tags: 'security, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: `How do CORS and Spring Security interact? Where does configuration actually go?`,
        answer: `With Spring Security on the classpath, **its** ~CorsFilter~ runs first — so CORS config must live **in the security chain**:

- ~http.cors(withDefaults())~ + a ~CorsConfigurationSource~ **bean** (origins, methods, headers, ~allowCredentials~)
- ~WebMvcConfigurer#addCorsMappings~ still exists but is **bypassed** for requests security rejects — the classic "worked without security, broke with it" bug
- Preflight ~OPTIONS~ requests are handled automatically once ~cors()~ is enabled
- ~allowCredentials(true)~ → **explicit origins only**, never ~*~

==Security runs the show; configure CORS in the chain.==`,
        answerHi: `Spring Security classpath pe hai to **uska** ~CorsFilter~ pehle chalta hai — CORS config **security chain ke andar** hona chahiye:

- ~http.cors(withDefaults())~ + ~CorsConfigurationSource~ **bean** (origins, methods, headers, ~allowCredentials~)
- ~addCorsMappings~ ab bhi hai, par security jo request reject kare uske liye **bypass** hota hai — wahi "security ke bina chalta tha, security ne tod diya" bug
- ~cors()~ on hote hi preflight ~OPTIONS~ automatically handle ho jaata hai
- ~allowCredentials(true)~ → **sirf explicit origins**, kabhi ~*~ nahi

==Security show chalata hai; CORS chain mein configure karo.==`,
        explanation: `### Think of a preflight phone call

Before a browser sends a "risky" cross-origin request (custom header, JSON
body), it **calls ahead**: an ~OPTIONS~ request asking "is this origin,
method and header combination allowed?" That is the **preflight**.

Only when the server answers "yes" does the real request fly. The browser
enforces this — the server can only answer politely.

### The bug everyone hits

Scene: your React app on ~localhost:5173~ calls the API. CORS fine.
You add ~spring-boot-starter-security~ → suddenly every call fails with a
CORS error. Why?

- Security's filter chain runs **before** MVC's CORS handling
- The request gets a 401/403 from security, and the CORS headers never get added
- The browser sees a failed preflight and reports... a CORS error (misleading!)

==Configure CORS inside the security chain, or security will veto it.==

### The right setup

1. ~http.cors(Customizer.withDefaults())~ — in the chain
2. Declare a ~CorsConfigurationSource~ bean: allowed origins, methods, headers
3. ~allowCredentials(true)~ → list origins explicitly — browsers reject ~*~ with credentials

| Setting | Good | Bad |
|---|---|---|
| ~allowedOrigins~ | ~https://app.example.com~ | ~*~ with credentials |
| ~allowedHeaders~ | ~Authorization~, ~Content-Type~ | forgetting ~Authorization~ |
| ~allowedMethods~ | ~GET,POST,PUT,DELETE~ | ~*~ "just to make it work" |

### Where it matters

- Multiple environments → build the origin list from a ~@ConfigurationProperties~ list
- Custom response headers (e.g. ~X-Total-Count~) → expose them via ~exposedHeaders~ or the frontend can't read them

> TIP: When CORS "suddenly breaks", ask first: *did security just get added?*
> Check the failing response — a 401/403 during preflight is the fingerprint.`,
        explanationHi: `### Preflight phone call ki tarah socho

Browser koi "risky" cross-origin request (custom header, JSON body) bhejne
se pehle **pehle call karta hai**: ek ~OPTIONS~ request — "yeh origin, method
aur header allowed hai?" Yehi **preflight** hai.

Server "haan" bole tabhi asli request udti hai. Yeh rule browser enforce
karta hai — server sirf politely jawab de sakta hai.

### Woh bug jo sabko hota hai

Scene: React app ~localhost:5173~ pe hai, API call kar rahi hai. CORS theek.
Tumne ~spring-boot-starter-security~ add kiya → sudden har call CORS error
ke saath fail. Kyun?

- Security ka filter chain MVC ke CORS handling se **pehle** chalta hai
- Request security se 401/403 kha jaati hai, CORS headers add hi nahi hote
- Browser failed preflight dekh ke... CORS error dikhata hai (misleading!)

==CORS ko security chain ke andar configure karo, warna security use veto kar degi.==

### Sahi setup

1. ~http.cors(Customizer.withDefaults())~ — chain mein
2. ~CorsConfigurationSource~ bean declare karo: allowed origins, methods, headers
3. ~allowCredentials(true)~ → origins explicitly likho — ~*~ ke saath browsers reject karte hain

| Setting | Achha | Bura |
|---|---|---|
| ~allowedOrigins~ | ~https://app.example.com~ | credentials ke saath ~*~ |
| ~allowedHeaders~ | ~Authorization~, ~Content-Type~ | ~Authorization~ bhoolna |
| ~allowedMethods~ | ~GET,POST,PUT,DELETE~ | "bas chal jaye" ke liye ~*~ |

### Kahan matter karta hai

- Multiple environments → ~@ConfigurationProperties~ list se origin list banao
- Custom response headers (jaise ~X-Total-Count~) → ~exposedHeaders~ mein do, warna frontend padh hi nahi payega

> TIP: CORS "achanak toota" to pehla sawaal: *security add hui kya?*
> Failing response check karo — preflight ke time 401/403 hi uski fingerprint hai.`,
        diagram: ` Browser (app.example.com)      Server
    |                             |
    |  OPTIONS /api/orders        |
    |  (preflight)                |
    |---------------------------->|
    |  "origin allowed?"          |
    |<---- CORS headers: ok ------|
    |                             |
    |  real GET /api/orders       |
    |  Authorization: Bearer x.y.z|
    |---------------------------->|
    |<---------- 200 JSON --------|

 Preflight blocked by security?
 -> browser shows a CORS error`,
        memoryHook: `Security runs the show → configure CORS in the chain, not only in MVC.`,
        hint: `Why does adding spring-boot-starter-security suddenly break your frontend calls?`,
        tags: 'security, cors',
        difficulty: 'MEDIUM',
        codeExample: 'http.cors(Customizer.withDefaults()); // in the SecurityFilterChain\n@Bean\nCorsConfigurationSource corsSource() { /* origins/methods/headers as before */ }',
      },
      {
        question: `Explain method security — @PreAuthorize, @PostAuthorize, hasRole vs hasAuthority, SpEL.`,
        answer: `Turn it on with ~@EnableMethodSecurity~ (Boot 3; old ~@EnableGlobalMethodSecurity~ is gone).

- ~@PreAuthorize("hasRole('ADMIN') or #id == principal.id")~ — check **before** the method runs (SpEL: ~#param~, ~principal~, ~@bean.method()~)
- ~@PostAuthorize("returnObject.owner == principal")~ — gate on the **return value** (object-level checks after loading)
- ~hasRole("X")~ = ~hasAuthority("ROLE_X")~ — JWT authorities usually have no prefix, so use ~hasAuthority~ consistently
- URL rules stay in the filter chain; business rules ("only the owner cancels") go on methods

==Pre = at the door. Post = on the way out with the result.==`,
        answerHi: `~@EnableMethodSecurity~ se on karo (Boot 3; purana ~@EnableGlobalMethodSecurity~ gaya).

- ~@PreAuthorize("hasRole('ADMIN') or #id == principal.id")~ — method chalne se **pehle** check (SpEL: ~#param~, ~principal~, ~@bean.method()~)
- ~@PostAuthorize("returnObject.owner == principal")~ — **return value** pe check (load ke baad object-level check)
- ~hasRole("X")~ = ~hasAuthority("ROLE_X")~ — JWT authorities aam taur par bina prefix, to ~hasAuthority~ consistently use karo
- URL rules chain mein; business rules ("sirf owner cancel kare") methods pe

==Pre = darwaze pe. Post = result lekar nikalte waqt.==`,
        explanation: `### Think of door rules vs room rules

- The **filter chain** is the building entrance: "only employees past this point" — URL-level rules
- **Method security** is the rule *inside a room*: "only the machine's owner may press this button"

Some rules can't be expressed by URLs. ~POST /api/orders/42/cancel~ is one
URL for everyone — whether it's allowed depends on *whose* order 42 is.
That's a job for ~@PreAuthorize~.

### The annotations, one by one

- ~@EnableMethodSecurity~ — the on switch (replaces ~@EnableGlobalMethodSecurity~ in Boot 3)
- ~@PreAuthorize("...")~ — SpEL checked **before** the method runs
- ~@PostAuthorize("...")~ — SpEL checked **after**; can inspect ~returnObject~ — use for object-level checks after a DB load
- SpEL powers you'll actually use: ~#id~ (a method argument), ~authentication~, ~principal~, ~@authz.isOwner(#id, authentication)~ (call your own bean)

### hasRole vs hasAuthority

| You write | Spring checks | Typical authority stored |
|---|---|---|
| ~hasRole("ADMIN")~ | ~ROLE_ADMIN~ | ~ROLE_ADMIN~ |
| ~hasAuthority("ROLE_ADMIN")~ | ~ROLE_ADMIN~ | same as above |
| ~hasAuthority("ADMIN")~ | exactly ~ADMIN~ | what JWT claims usually hold |

==Pick ONE style and stay consistent — mixing prefixes is a classic 403 mystery.==

### An RBAC mini-matrix

| Endpoint / method | USER | ADMIN |
|---|---|---|
| ~GET /api/orders~ | own orders only | all orders |
| ~cancel(#id)~ | owner (~#id == principal.id~) | anyone |
| ~DELETE /api/users/{id}~ | 403 | allowed |

### Where it matters

- ~@PreAuthorize~ for "before" rules; ~@PostAuthorize~ when the decision needs the loaded object
- Logic getting complex? Don't grow the SpEL — move it into a bean and call ~@authz.canEdit(#id)~
- ~@PostFilter~ can filter collections; ~PermissionEvaluator~ powers ~hasPermission(#id, 'write')~ ACLs

> INTERVIEW: "Your 403s are random and weird — where do you look first?"
> The ROLE_ prefix mismatch. Log the actual authorities once; you'll spot it
> in a minute.`,
        explanationHi: `### Door rules vs room rules

- **Filter chain** building ka entrance hai: "iss point ke aage sirf employees" — URL-level rules
- **Method security** room ke andar ka rule hai: "sirf machine ke owner ko button dabane ka haq hai"

Kuch rules URL se express nahi hote. ~POST /api/orders/42/cancel~ sabke liye
ek hi URL hai — allow ya not, woh *kiska* order 42 hai us pe depend karta
hai. Woh kaam ~@PreAuthorize~ ka hai.

### Annotations, ek-ek karke

- ~@EnableMethodSecurity~ — on switch (Boot 3 mein ~@EnableGlobalMethodSecurity~ ki jagah)
- ~@PreAuthorize("...")~ — SpEL check **method chalne se pehle**
- ~@PostAuthorize("...")~ — SpEL check **baad mein**; ~returnObject~ dekh sakta hai — DB load ke baad object-level check ke liye
- SpEL jo actually use hoga: ~#id~ (method argument), ~authentication~, ~principal~, ~@authz.isOwner(#id, authentication)~ (apna bean call)

### hasRole vs hasAuthority

| Tum likhte ho | Spring check karta hai | Typical stored authority |
|---|---|---|
| ~hasRole("ADMIN")~ | ~ROLE_ADMIN~ | ~ROLE_ADMIN~ |
| ~hasAuthority("ROLE_ADMIN")~ | ~ROLE_ADMIN~ | same |
| ~hasAuthority("ADMIN")~ | exactly ~ADMIN~ | JWT claims aise hi rakhte hain |

==Ek style pakdo aur usi mein raho — prefix mix karna classic 403 mystery hai.==

### RBAC mini-matrix

| Endpoint / method | USER | ADMIN |
|---|---|---|
| ~GET /api/orders~ | sirf apne orders | sab orders |
| ~cancel(#id)~ | owner (~#id == principal.id~) | koi bhi |
| ~DELETE /api/users/{id}~ | 403 | allowed |

### Kahan matter karta hai

- "Before" rules ke liye ~@PreAuthorize~; decision ke liye loaded object chahiye to ~@PostAuthorize~
- Logic complex ho raha hai? Bada SpEL mat likho — bean mein daalo aur ~@authz.canEdit(#id)~ call karo
- ~@PostFilter~ collections filter karta hai; ~PermissionEvaluator~ se ~hasPermission(#id, 'write')~ ACLs banti hain

> INTERVIEW: "403 random aur weird aa rahe hain — pehle kahan dekhoge?"
> ROLE_ prefix mismatch. Actual authorities ek baar log karo; minute mein
> dikh jayega.`,
        diagram: `   request
     |
     v
 URL rule (chain):
   /api/orders/** authenticated?     [door]
     |
     v
 @PreAuthorize:
   ADMIN or owner of #id?            [room entry]
     |
     v
 method runs ... returns Order
     |
     v
 @PostAuthorize:
   returnObject.owner == me?         [exit check]
     |
     v
 200 OK  (either check fails -> 403)`,
        memoryHook: `Pre = before the door. Post = after seeing the result. #param = argument in SpEL. ROLE_ matters.`,
        hint: `Which annotation can inspect the return value before it leaves the method?`,
        tags: 'security, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample: '@PreAuthorize("hasRole(\u0027ADMIN\u0027) or @authz.isOwner(#id, authentication)")\npublic Order cancel(Long id) { ... }\n\n@PostAuthorize("returnObject.customerEmail == authentication.name")\npublic Order get(Long id) { ... }',
      },
      {
        question: `What breaks if you forget STATELESS session management with JWT?`,
        answer: `Boot's default (~IF_REQUIRED~) **creates an HTTP session** (~JSESSIONID~) on the first authenticated request — even with JWT:

- The API becomes accidentally **sticky**: a load balancer without session affinity → random 401s on other instances
- Session memory fills with API clients; session/CSRF assumptions come back
- After request 1, the token becomes **optional** — the session carries you

Fix: ~sessionManagement(s -> s.sessionCreationPolicy(STATELESS))~ — every request must present its token.

==Quick test: no Set-Cookie: JSESSIONID in the login response.==`,
        answerHi: `Boot ka default (~IF_REQUIRED~) pehli authenticated request pe **HTTP session** (~JSESSIONID~) bana deta hai — JWT ke bawajood:

- API accidental **sticky** ho jaati hai — session affinity ke bina LB doosre instance pe bhejega → random 401s
- Memory API clients ke sessions se bharti; session/CSRF assumptions wapas
- Request 1 ke baad token **optional** ho jaata hai — session le ke chalti hai

Fix: ~sessionManagement(s -> s.sessionCreationPolicy(STATELESS))~ — har request token laaye.

==10-second test: login response mein Set-Cookie: JSESSIONID nahi hona chahiye.==`,
        explanation: `### Think of two locks on one door

You installed a fancy smart lock (JWT) — but the old chain lock (HTTP
session) is still hanging on the door. Nobody told the server to stop
using it.

Spring's default session policy is ~IF_REQUIRED~: the security filters will
happily **create a session** and store your ~SecurityContext~ in it. Your
JWT keeps working... and so does a cookie you never asked for.

### What actually goes wrong

- First authenticated request → server creates a session, ~Set-Cookie: JSESSIONID~
- From then on, the **session** can carry the auth — the token in the header becomes optional
- Load balancer routes request #5 to a different instance → ==no session there → random 401== ("works on my machine!")
- Memory fills with sessions for API clients that never send cookies back
- All the session-based assumptions (CSRF tying, session fixation guards) sneak back in

### With vs without STATELESS

| | Default (IF_REQUIRED) | STATELESS |
|---|---|---|
| ~JSESSIONID~ cookie | created silently | never |
| Token optional? | after request 1, yes | every request needs it |
| Multi-instance LB | random 401s | fine |
| Server memory | sessions pile up | nothing stored |

### The fix + the 10-second test

- ~sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))~ in the chain
- Test: log in, inspect response headers — ==no Set-Cookie: JSESSIONID should appear, ever==
- Also: no ~rememberMe~ (it's off by default anyway)

> TIP: A ~JSESSIONID~ on a JWT API is a code smell interviewers probe.
> Name it, explain the sticky-session 401s, and show the one-line fix.`,
        explanationHi: `### Ek darwaze pe do taale

Tumne fancy smart lock lagaya (JWT) — par purani chain lock (HTTP session)
abhi bhi darwaze pe latki hai. Server ko koi nahi bola use karna band kare.

Spring ka default session policy ~IF_REQUIRED~ hai: security filters khushi
khushi **session bana lenge** aur tumhara ~SecurityContext~ usme store kar
denge. Tumhara JWT chalta rahega... aur ek cookie bhi jo tumne manga hi nahi.

### Asal mein kya kharab hota hai

- Pehli authenticated request → server session banata hai, ~Set-Cookie: JSESSIONID~
- Uske baad **session** auth le ke chal sakti hai — header wala token optional ho jaata hai
- Load balancer request #5 doosre instance pe bhejta hai → ==wahan session nahi → random 401== ("mere pe to chalta hai!")
- Memory sessions se bhar jaati hai — API clients cookie wapas bhejte hi nahi
- Session wale saare assumptions (CSRF tying, session fixation guards) chupke se wapas aa jaate hain

### STATELESS ke saath vs bina

| | Default (IF_REQUIRED) | STATELESS |
|---|---|---|
| ~JSESSIONID~ cookie | chupke se banta hai | kabhi nahi |
| Token optional? | request 1 ke baad, haan | har request pe chahiye |
| Multi-instance LB | random 401 | no issue |
| Server memory | sessions jama | kuch store nahi |

### Fix + 10-second test

- Chain mein ~sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))~
- Test: login karo, response headers dekho — ==Set-Cookie: JSESSIONID kabhi nahi aana chahiye==
- Aur: koi ~rememberMe~ nahi (woh by default off hi hai)

> TIP: JWT API pe ~JSESSIONID~ dikhe to woh code smell hai jo interviewer
> probe karta hai. Naam lo, sticky-session 401 samjhao, one-line fix dikhao.`,
        diagram: ` Default (IF_REQUIRED) + JWT:

 login -> server creates a session anyway
          Set-Cookie: JSESSIONID=xyz

 request 2 (token missing!) -> session
          found -> 200 (token now optional)

 request 3 --LB--> instance B:
          no session there -> 401
          (random 401s everywhere)

 STATELESS: every request carries its
 token -> any instance can verify`,
        memoryHook: `JWT + sessions = zombie auth. STATELESS = token only, no JSESSIONID.`,
        hint: `Which response header betrays accidental session creation?`,
        tags: 'security, jwt, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: `Design the refresh-token flow. Where should tokens be stored on the client?`,
        answer: `Two tokens: **access** (JWT, 5–15 min, carries roles) + **refresh** (opaque or JWT, 7–30 days, stored server-side in DB/Redis with user + device + expiry).

- Access expires → client calls ~POST /auth/refresh~ → server checks the store (valid? revoked? right device?) → issues a new access token and **rotates** the refresh (old one dies)
- A replayed rotated token = theft detected → revoke the whole family
- Storage: browser → refresh in an **HttpOnly Secure SameSite cookie** (XSS-proof), access in memory; mobile → secure keystore

==localStorage is an XSS buffet — last resort only.==`,
        answerHi: `Do tokens: **access** (JWT, 5–15 min, roles laata hai) + **refresh** (opaque ya JWT, 7–30 din, server-side DB/Redis mein user + device + expiry ke saath).

- Access expire → client ~POST /auth/refresh~ → server store check karta hai (valid? revoked? sahi device?) → naya access token + refresh **rotate** (purana mar gaya)
- Rotate hue token ka replay = chori pakdi gayi → poora family revoke
- Storage: browser → refresh **HttpOnly Secure SameSite cookie** mein (XSS-proof), access memory mein; mobile → secure keystore

==localStorage XSS buffet hai — last resort.==`,
        explanation: `### Think of a metro pass

- **Access token** = single-journey ticket: tiny, expires in 15 minutes, flashed at every gate
- **Refresh token** = your monthly pass kept safe at home: long life, but you only show it at the counter to buy new tickets

If someone pickpockets one ticket, the damage is 15 minutes. If someone
steals the monthly pass, rotation notices — the real owner and the thief
can't both use it — and the pass gets cancelled.

### The two tokens

| | Access token | Refresh token |
|---|---|---|
| Lifetime | 5–15 min | 7–30 days |
| Content | sub, roles, exp | random id (or JWT) |
| Verified | by signature, no store | against the DB/Redis store |
| Storage (browser) | memory | HttpOnly Secure cookie |

### The flow, with rotation

~~~
1. login ok -> access(15m) + refresh(7d, stored server-side)
2. access expires
3. client -> POST /auth/refresh  {refresh}
4. server checks the store: exists? not expired? not revoked?
5. ok -> new access + NEW refresh (the old one is invalidated)
6. later, the OLD refresh shows up again?
   -> someone replayed a stolen token
   -> revoke the WHOLE token family
~~~

==Rotation turns theft into a detection system.==

### Where each token lives on the client

- **Browser**: refresh → **HttpOnly**, **Secure**, **SameSite** cookie (JavaScript can't read it — XSS can't steal it); access → memory (a JS variable), so a page refresh just re-refreshes
- **Mobile**: both in the secure keystore / keychain
- **localStorage**: readable by any injected script — last resort only

### Where it matters

- Logout = delete the refresh row; the access token dies naturally within minutes
- This combo gives you session-control (revocation) with stateless request handling — the standard production compromise

> INTERVIEW: "Why not just make the JWT long-lived?" — because you cannot
> revoke a JWT. ==The refresh store is what gives stateless tokens an off switch.==`,
        explanationHi: `### Metro pass ki tarah socho

- **Access token** = single-journey ticket: chhota, 15 minute mein expire, har gate pe dikhao
- **Refresh token** = ghar pe safely rakha monthly pass: lambi life, par counter pe hi dikhaate ho naye tickets lene

Koi ek ticket pickpocket kar le to damage 15 minute ka hai. Monthly pass chori
ho jaye to rotation pakad leta hai — asli owner aur chor dono use nahi kar
sakte — aur pass cancel ho jaata hai.

### Dono tokens

| | Access token | Refresh token |
|---|---|---|
| Lifetime | 5–15 min | 7–30 din |
| Content | sub, roles, exp | random id (ya JWT) |
| Verify kaise | signature se, store nahi | DB/Redis store se |
| Storage (browser) | memory | HttpOnly Secure cookie |

### Flow, rotation ke saath

~~~
1. login ok -> access(15m) + refresh(7d, server-side store)
2. access expire
3. client -> POST /auth/refresh  {refresh}
4. server store check karta hai: hai? expire nahi? revoke nahi?
5. ok -> naya access + NAYA refresh (purana invalid)
6. baad mein PURANA refresh phir aa jaye?
   -> kisi ne chori ka token replay kiya
   -> poora token family revoke
~~~

==Rotation chori ko detection system bana deta hai.==

### Client pe kahan store karein

- **Browser**: refresh → **HttpOnly**, **Secure**, **SameSite** cookie (JavaScript padh nahi sakta — XSS chura nahi sakta); access → memory (JS variable), page refresh pe bas re-refresh ho jaata hai
- **Mobile**: dono secure keystore / keychain mein
- **localStorage**: koi bhi injected script padh sakta hai — last resort only

### Kahan matter karta hai

- Logout = refresh row delete; access token apne aap minutes mein mar jaata hai
- Yeh combo deta hai session-control (revocation) + stateless requests — production ka standard compromise

> INTERVIEW: "JWT lamba kyun nahi kar dete?" — kyunki JWT revoke nahi hota.
> ==Refresh store hi stateless token ko off switch deta hai.==`,
        diagram: ` access (15 min)          refresh (7 days)
      |                        |
      | expires                | stored server-side
      v                        v
 client: POST /auth/refresh ---+
                              |
       validate vs store      v
       + ROTATE: old refresh dies,
       new refresh issued
                              |
       new access token <-----+
                              |
 stolen old refresh replayed?
 -> revoke the whole family!`,
        memoryHook: `Short access + long refresh + rotation + HttpOnly cookie. localStorage = XSS buffet.`,
        hint: `How does refresh-token rotation turn theft into detection?`,
        tags: 'security, jwt, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: `OAuth2 with Spring Security — login (client) vs resource server. How do you validate third-party JWTs?`,
        answer: `Two different jobs:

- **OAuth2 client** — "Login with Google": ~oauth2-client~ starter + registration props; Boot runs the authorization-code flow and maps OIDC claims to a local user (~OAuth2UserService~ to provision accounts)
- **Resource server** — your API trusts tokens issued *elsewhere*: ~oauth2ResourceServer().jwt().issuer-uri("https://idp")~; Boot fetches the issuer's **JWKS public keys** and verifies signature + audience + expiry per request
- Claims → authorities via ~JwtAuthenticationConverter~ (Keycloak: ~realm_access.roles~)

==Client = log people in via Google. Resource server = verify Google's tokens yourself.==`,
        answerHi: `Do alag jobs:

- **OAuth2 client** — "Login with Google": ~oauth2-client~ starter + registration props; Boot authorization-code flow chalata hai aur OIDC claims ko local user mein map karta hai (~OAuth2UserService~ se account banao)
- **Resource server** — tumhari API *doosri jagah* issue hue tokens maanti hai: ~oauth2ResourceServer().jwt().issuer-uri("https://idp")~; Boot issuer ke **JWKS public keys** laata hai aur har request pe signature + audience + expiry verify karta hai
- Claims → authorities: ~JwtAuthenticationConverter~ (Keycloak: ~realm_access.roles~)

==Client = Google se login karwao. Resource server = doosre ke tokens khud verify karo.==`,
        explanation: `### Think of two different jobs

- A **hotel** offers "sign in with your passport" — it *initiates* a login with an external authority (OAuth2 **client**)
- A **bar** accepts ID cards issued by the government — it never issues IDs, it only **checks** them (resource server)

Same ecosystem, opposite jobs. Mixing them up is the classic confusion.

### Role 1: OAuth2 client ("Login with Google")

- Add ~spring-boot-starter-oauth2-client~ + registration properties (~client-id~, ~client-secret~, redirect URI)
- Boot runs the **authorization-code flow** for you: redirect → code → token → userinfo
- Claims get mapped to a user — implement a custom ~OAuth2UserService~ to provision local accounts on first login

### Role 2: Resource server (verify someone else's JWTs)

- Add ~spring-boot-starter-oauth2-resource-server~
- Configure ~oauth2ResourceServer().jwt().issuer-uri("https://idp/realms/app")~
- At startup Boot calls the issuer's ~/.well-known/openid-configuration~ and downloads the **JWKS** — the public keys
- Every request: verify **signature** (with the JWKS keys) + **expiry** + **audience** — no shared secret, no call to the IdP
- Map claims → authorities: ~JwtAuthenticationConverter~ (Keycloak: ~realm_access.roles~)

~~~
request: Authorization: Bearer eyJ...
   |
   v
JWKS public keys (cached) -> verify signature
   |
   v
check exp + audience -> JwtAuthenticationConverter
   |
   v
Authentication with authorities -> controller
~~~

### Which one do you need?

| Situation | Choice |
|---|---|
| One service, your own users | self-signed JWT (~jjwt~) is fine |
| Many services / SSO / enterprise | real IdP (Keycloak, Auth0) + resource server |
| You need Google/GitHub login buttons | OAuth2 client (often *plus* resource server) |

Why a real IdP at scale? **Key rotation, consent screens, federation** —
solved problems there.

> TIP: Interviewers love "how do you validate a third-party JWT?" —
> ==never share secrets; verify with the issuer's PUBLIC keys via JWKS, pinned to the issuer-uri.==`,
        explanationHi: `### Do alag jobs ki tarah socho

- Ek **hotel** kehta hai "passport se sign in karo" — woh external authority se login *shuru* karwata hai (OAuth2 **client**)
- Ek **bar** government ke ID cards accept karta hai — woh ID issue nahi karta, sirf **check** karta hai (resource server)

Same ecosystem, ulte jobs. Inko mix karna classic confusion hai.

### Role 1: OAuth2 client ("Login with Google")

- ~spring-boot-starter-oauth2-client~ add karo + registration properties (~client-id~, ~client-secret~, redirect URI)
- Boot tumhare liye **authorization-code flow** chalata hai: redirect → code → token → userinfo
- Claims user mein map hote hain — pehle login pe local account banane ke liye custom ~OAuth2UserService~ likho

### Role 2: Resource server (doosre ke JWT verify karna)

- ~spring-boot-starter-oauth2-resource-server~ add karo
- ~oauth2ResourceServer().jwt().issuer-uri("https://idp/realms/app")~ configure karo
- Startup pe Boot issuer ka ~/.well-known/openid-configuration~ call karke **JWKS** — public keys — download karta hai
- Har request pe: **signature** (JWKS keys se) + **expiry** + **audience** verify — koi shared secret nahi, IdP ko call bhi nahi
- Claims → authorities: ~JwtAuthenticationConverter~ (Keycloak: ~realm_access.roles~)

~~~
request: Authorization: Bearer eyJ...
   |
   v
JWKS public keys (cached) -> signature verify
   |
   v
exp + audience check -> JwtAuthenticationConverter
   |
   v
Authentication with authorities -> controller
~~~

### Tumhe kaunsa chahiye?

| Situation | Choice |
|---|---|
| Ek service, apne users | self-signed JWT (~jjwt~) kaafi hai |
| Kai services / SSO / enterprise | real IdP (Keycloak, Auth0) + resource server |
| Google/GitHub login buttons chahiye | OAuth2 client (aksar *plus* resource server) |

Scale pe real IdP kyun? **Key rotation, consent screens, federation** —
wahan solved problems hain.

> TIP: Interviewers poochte hain "third-party JWT validate kaise karte ho?" —
> ==kabhi secret share mat karo; issuer ke PUBLIC keys se JWKS ke through verify karo, issuer-uri se pinned.==`,
        diagram: ` CLIENT role (login):
   your app <--authorization-code--> Google
   "Login with Google" -> local user

 RESOURCE SERVER role (verify):
   token issued by Keycloak / Auth0
   issuer-uri
     -> /.well-known/openid-config
     -> jwks_uri -> PUBLIC keys (cached)
   each request:
     signature ok? exp ok? aud ok?
     -> claims -> authorities -> controller`,
        memoryHook: `Client = log in via Google. Resource server = verify someone else's tokens via JWKS + issuer-uri.`,
        hint: `Which URI tells Boot where to fetch the issuer's public signing keys?`,
        tags: 'security, oauth2',
        difficulty: 'HARD',
        codeExample: 'spring:\n  security:\n    oauth2:\n      resourceserver:\n        jwt:\n          issuer-uri: https://idp.example.com/realms/app\n\nhttp.oauth2ResourceServer(o -> o.jwt(j ->\n    j.jwtAuthenticationConverter(roleConverter()))); // map claims → authorities',
      },
      {
        question: `Name the security mistakes you see most in Spring Boot APIs and how to fix each.`,
        answer: `The repeat offenders:

- **Secrets in application.yml** (DB, JWT) → env vars / vault; 256-bit JWT key, rotate via ~kid~
- **500 + stack trace** on auth failures → advice + generic 401/403 messages
- Public **swagger/actuator** (~heapdump~ exposed!) → lock behind roles
- No **rate limit** on ~auth/login~ → Bucket4j / gateway + account lockout
- **Logging passwords/tokens** → never log ~Authorization~ headers
- **IDOR**: ~GET /orders/42~ with no owner check → scope every query by principal
- CORS ~*~ + credentials; no input size limits → explicit origins + limits

==Audit your API against this list before the interviewer does.==`,
        answerHi: `Baar-baar wahi culprits:

- **application.yml mein secrets** (DB, JWT) → env vars / vault; 256-bit JWT key, ~kid~ se rotate
- Auth fail pe **500 + stack trace** → advice + generic 401/403 messages
- Public **swagger/actuator** (~heapdump~ khula!) → roles ke peeche lock karo
- ~auth/login~ pe **rate limit nahi** → Bucket4j / gateway + account lockout
- **Passwords/tokens log karna** → ~Authorization~ headers kabhi log nahi
- **IDOR**: ~GET /orders/42~ bina owner check → har query principal se scope karo
- CORS ~*~ + credentials; input size limits nahi → explicit origins + limits

==Interviewer se pehle khud apni API is list pe audit karo.==`,
        explanation: `### Think of a pilot's checklist

Pilots don't rely on memory — they run the **same checklist** on every
flight, even after 20 years. Most crashes come from skipping a boring line.

Same here. These mistakes are not exotic; they are the boring lines teams
skip under deadline pressure. Memorize the list, and you can audit any API
live in an interview.

### The dirty dozen (mistake → fix)

| # | Mistake | Fix |
|---|---|---|
| 1 | Secrets in ~application.yml~ | env vars / vault, never git |
| 2 | 500s leaking stack traces | advice + generic messages |
| 3 | Public swagger / actuator | roles, esp. ~heapdump~, ~env~ |
| 4 | Weak hardcoded JWT secret | 256-bit from vault, rotate via ~kid~ |
| 5 | No rate limit on login | Bucket4j / gateway + lockout |
| 6 | Logging passwords / tokens | mask ~Authorization~ in filters |
| 7 | IDOR on ~/{id}~ endpoints | scope queries by principal |
| 8 | Trusting client validation | revalidate server-side, always |
| 9 | CORS ~*~ + credentials | explicit origins, ~allowCredentials~ |
| 10 | No input size limits | ~max-http-header-size~, file limits |

### The favorite: IDOR

**IDOR** (Insecure Direct Object Reference) — an *authenticated* user reads
someone else's data just by changing the URL id.

~~~
User A (logged in, own order = 17)
  GET /api/orders/42      <- order 42 belongs to B
  no owner check -> 200 + B's data   (IDOR!)

Fix: WHERE o.owner = :principal
  -> 403 for anyone but the owner
~~~

==Every fetch and mutation must be scoped to the authenticated user.==
Prove it with a **two-user integration test**: A must never see B's order.

### Where it matters

- Senior interviews: they want the list + the fix *pattern* for each item
- Real audits: run this list against your own API — something will light up

> INTERVIEW: "What do you check first?" — IDOR. It is silent (no errors, no
> logs — just someone else's 200), and authorization bugs are OWASP's #1
> category.`,
        explanationHi: `### Pilot ki checklist ki tarah socho

Pilot memory pe bharosa nahi karte — 20 saal ke baad bhi har flight pe
**wahi checklist** chalate hain. Zyada accidents boring lines skip karne se
hote hain.

Yahan bhi wahi. Ye mistakes exotic nahi hain; deadline ke pressure mein
teams se chhuti hui boring lines hain. List yaad karo, aur interview mein
kisi bhi API ka live audit kar sakte ho.

### Dirty dozen (galti → fix)

| # | Galti | Fix |
|---|---|---|
| 1 | Secrets ~application.yml~ mein | env vars / vault, git mein kabhi nahi |
| 2 | 500 + stack trace leak | advice + generic messages |
| 3 | Public swagger / actuator | roles, khaas kar ~heapdump~, ~env~ |
| 4 | Weak hardcoded JWT secret | vault se 256-bit, ~kid~ se rotate |
| 5 | Login pe rate limit nahi | Bucket4j / gateway + lockout |
| 6 | Passwords / tokens log karna | filters mein ~Authorization~ mask |
| 7 | ~/{id}~ endpoints pe IDOR | queries principal se scope karo |
| 8 | Client validation pe bharosa | server-side hamesha revalidate |
| 9 | CORS ~*~ + credentials | explicit origins, ~allowCredentials~ |
| 10 | Input size limits nahi | ~max-http-header-size~, file limits |

### Favorite: IDOR

**IDOR** (Insecure Direct Object Reference) — ek *authenticated* user URL ka
id badal ke doosre ka data padh leta hai.

~~~
User A (logged in, apna order = 17)
  GET /api/orders/42      <- order 42 B ka hai
  owner check nahi -> 200 + B ka data   (IDOR!)

Fix: WHERE o.owner = :principal
  -> owner ke alawa sabko 403
~~~

==Har fetch aur mutation authenticated user se scoped honi chahiye.==
Proof: **two-user integration test** — A ko B ka order kabhi nahi dikhna chahiye.

### Kahan matter karta hai

- Senior interviews: list + har item ka fix *pattern* chahiye
- Real audits: apni API pe list chalao — kuch na kuch light ho jayega

> INTERVIEW: "Pehle kya check karoge?" — IDOR. Woh silent hai (koi error nahi,
> koi log nahi — bas doosre ka 200), aur authorization bugs OWASP ka #1
> category hain.`,
        diagram: ` IDOR in one picture:

 User A (logged in)     User B's order #42
       |                       |
       +--> GET /api/orders/42 +
                   |
   owner check? none -> 200 + B's data
                   |     (IDOR!)
   fix: WHERE owner = :principal
                   |
   A asks for 42 -> 403 Forbidden`,
        memoryHook: `Secrets, 401/403 hygiene, IDOR scoping, rate limits, no token logs — audit your API against this list.`,
        hint: `What vulnerability lets user A read user B's order by changing the URL id?`,
        tags: 'security, best-practices, frequently-asked',
        difficulty: 'HARD',
      },
    ],
  },
]
