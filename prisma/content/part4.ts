import type { SeedTopic } from './types'

export const part4: SeedTopic[] = [
  {
    name: '7. Spring Security',
    description: 'Filter chain, SecurityFilterChain config, JWT auth end-to-end, BCrypt, CSRF, method security, OAuth2.',
    color: 'fuchsia',
    icon: 'shield',
    order: 7,
    questions: [
      {
        question: 'How does Spring Security work internally — the filter chain?',
        answer:
          'Spring Security is a chain of servlet filters registered before DispatcherServlet (springSecurityFilterChain). A request passes: SecurityContextPersistenceFilter/SecurityContextHolderFilter (loads session or JWT context) → CorsFilter → CsrfFilter → authentication filters (UsernamePasswordAuthenticationFilter, BearerTokenAuthenticationFilter, your custom JwtAuthenticationFilter) → AuthorizationFilter (checks role rules) → finally the servlet. Each filter can pass, reject, or authenticate; the SecurityContextHolder (ThreadLocal) holds the current Authentication object once established.',
        explanation:
          'Why this matters: your controller never does auth — filters did it before. Custom auth = add your filter in the chain; authorization rules = AuthorizationFilter config. Filter order is fixed (FilterOrderRegistration); you insert custom filters with addFilterBefore/After.',
        memoryHook: 'Filters front-to-back: context → CORS → CSRF → authenticate → authorize → app.',
        hint: 'Where does the Authentication object live after login?',
        tags: 'security, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'Write the modern Spring Security 6 / Boot 3 configuration — SecurityFilterChain bean.',
        answer:
          'WebSecurityConfigurerAdapter was REMOVED in Boot 3. Now you declare @Bean SecurityFilterChain filterChain(HttpSecurity http) and chain the DSL: csrf disable for stateless APIs, cors wire-up, authorizeHttpRequests with requestMatchers permitAll/authenticated/hasRole, sessionManagement STATELESS, and optionally oauth2ResourceServer().jwt(). SecurityFilterChain is picked up automatically and replaces the default. Exceptions translated: 401 via authenticationEntryPoint, 403 via accessDeniedHandler.',
        explanation:
          'Common mistakes: forgetting sessionManagement().sessionCreationPolicy(STATELESS) with JWT (sessions still created → tokens optional → confused behavior); requestMatchers order matters (first match wins — put permitAll("/api/auth/**") BEFORE any /** rule); anyRequest() must come last.',
        memoryHook: 'Adapter is dead, bean is alive: csrf → cors → authorizeHttpRequests → sessionManagement.',
        hint: 'Which class replaced WebSecurityConfigurerAdapter?',
        tags: 'security, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Bean\nSecurityFilterChain chain(HttpSecurity http) throws Exception {\n  return http\n    .csrf(AbstractHttpConfigurer::disable)\n    .cors(Customizer.withDefaults())\n    .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n    .authorizeHttpRequests(auth -> auth\n        .requestMatchers("/api/auth/**", "/actuator/health").permitAll()\n        .requestMatchers("/api/admin/**").hasRole("ADMIN")\n        .anyRequest().authenticated())\n    .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)\n    .build();\n}',
      },
      {
        question: 'Authentication vs Authorization — and how does Spring Security model them?',
        answer:
          'Authentication = WHO you are (verify credentials → Authentication with principal + authorities, stored in SecurityContextHolder). Authorization = WHAT you may do (checks GrantedAuthorities against endpoint rules). In Spring: AuthenticationManager orchestrates; AuthenticationProvider implementations (e.g., DaoAuthenticationProvider) do the actual check via UserDetailsService (load user) + PasswordEncoder (verify hash). Authorities = GrantedAuthority strings; roles are authorities with the ROLE_ prefix (hasRole("ADMIN") checks authority ROLE_ADMIN).',
        explanation:
          'Interview detail: SecurityContextHolder strategy — ThreadLocal by default; in async/@Async threads the context does NOT propagate automatically (use DelegatingSecurityContextAsyncTaskExecutor). Anonymous authentication (AnonymousAuthenticationToken) exists for permitAll endpoints.',
        memoryHook: 'AuthN = identity check at the gate. AuthZ = VIP badge check inside. ROLE_ prefix hides behind hasRole.',
        hint: 'Does hasRole("ADMIN") match authority "ADMIN" or "ROLE_ADMIN"?',
        tags: 'security, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How do you plug a custom user store into Spring Security? (UserDetailsService flow)',
        answer:
          'Implement UserDetailsService with loadUserByUsername returning org.springframework.security.core.userdetails.User (or custom UserDetails) built from your repository record — email as username is common. Spring\u2019s DaoAuthenticationProvider calls it during login, then PasswordEncoder.matches(raw, stored). Define beans: UserDetailsService impl, PasswordEncoder (BCryptPasswordEncoder), and AuthenticationManager via AuthenticationConfiguration.getAuthenticationManager() (or build a ProviderManager directly). With JWT, your /auth/login endpoint calls authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, password)) and on success issues the token.',
        explanation:
          'Alternative: for pure JWT APIs some teams skip AuthenticationManager and do passwordEncoder.matches() manually in the login service — simpler but loses provider extensibility. Either way NEVER load the password into the response DTO and never log credentials.',
        memoryHook: 'loadUserByUsername finds you, PasswordEncoder checks you, AuthenticationManager conducts the orchestra.',
        hint: 'Which single method must a UserDetailsService implement?',
        tags: 'security, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@Service\nclass CustomUserDetailsService implements UserDetailsService {\n  private final UserRepo repo;\n  private final PasswordEncoder encoder; // also expose BCryptPasswordEncoder bean\n  public UserDetails loadUserByUsername(String email) {\n    var u = repo.findByEmail(email).orElseThrow(() ->\n        new UsernameNotFoundException("no user " + email));\n    return User.withUsername(u.getEmail())\n        .password(u.getPassword())\n        .roles(u.getRole().name())\n        .build();\n  }\n}',
      },
      {
        question: 'Explain the JWT authentication flow end-to-end. Pros and cons vs server sessions?',
        answer:
          'Login: client posts credentials → server verifies (BCrypt match) → server signs a JWT (header.payload.signature) containing sub, roles, iat, exp (HMAC-SHA256 secret or RSA keypair) → client stores token → every request sends Authorization: Bearer <token> → server filter parses, verifies signature + expiry, builds Authentication, sets SecurityContextHolder — no DB hit per request. Pros: stateless (horizontal scaling free), cross-service sharing (same signing key/RSA public key), mobile-friendly. Cons: cannot invalidate before expiry (need blacklist/short TTL), token size in headers, secret management, refresh token complexity.',
        explanation:
          'Balance: access token 5-15 min + refresh token rotation server-side stored (DB/Redis) = revocable sessions with mostly stateless request handling. Interview: "how do you log out a JWT user?" — the honest answer is short access TTL + refresh store deletion, or a denylist keyed by jti.',
        memoryHook: 'Sign at login, verify at every gate, no DB lookup. Logout = short TTL + kill the refresh.',
        hint: 'What can the server NOT do with a stolen valid JWT?',
        tags: 'security, jwt, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How do you write the JWT validation filter (OncePerRequestFilter) correctly?',
        answer:
          'Extend OncePerRequestFilter (guarantees one run per request even with forwards); inside doFilterInternal: extract Bearer token (skip if absent → chain continues, Security stays anonymous), parse+verify signature/expiration (jjwt or nimbus), load username → build UsernamePasswordAuthenticationToken with authorities → SecurityContextHolder.getContext().setAuthentication(...) → chain.doFilter. On bad token do NOT throw — just continue unauthenticated so the AuthorizationFilter answers 401. Clear the context after (setAuthentication(null) in finally) and skip the filter for public paths.',
        explanation:
          'Traps: never trust the token\u2019s role claim alone in prod (re-verify against DB or keep TTL tiny — role revoked today should not live until token expiry); clock skew between services; token parsing exceptions must be caught (ExpiredJwtException etc.) or you leak 500s instead of 401.',
        memoryHook: 'Extract → verify → authenticate → continue. Bad token = silent pass, chain decides 401.',
        hint: 'Should the JWT filter throw when the token is expired?',
        tags: 'security, jwt, frequently-asked',
        difficulty: 'HARD',
        codeExample:
          'protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)\n    throws ServletException, IOException {\n  String header = req.getHeader("Authorization");\n  if (header == null || !header.startsWith("Bearer ")) { chain.doFilter(req, res); return; }\n  try {\n    Claims claims = Jwts.parser().verifyWith(key).build()\n        .parseSignedClaims(header.substring(7)).getPayload();\n    var auth = new UsernamePasswordAuthenticationToken(\n        claims.getSubject(), null,\n        ((List<String>) claims.get("roles")).stream().map(SimpleGrantedAuthority::new).toList());\n    SecurityContextHolder.getContext().setAuthentication(auth);\n    chain.doFilter(req, res);\n  } catch (JwtException e) {\n    SecurityContextHolder.clearContext();\n    chain.doFilter(req, res); // authorization filter will 401\n  }\n}',
      },
      {
        question: 'Why BCrypt/Argon2 for passwords — why not MD5 or SHA-256?',
        answer:
          'Password hashes must be SLOW and SALTED because passwords have low entropy (dictionary/brute-force). MD5/SHA-256 are FAST general-purpose hashes — GPUs try billions/sec — and without per-user salt, equal passwords hash equally (rainbow tables). BCrypt has: built-in per-user random salt (embedded in the hash string), configurable cost factor (2^rounds — raise over time as hardware improves), deliberate slowness (~100-300ms). Argon2id (memory-hard) is the current gold standard; SCrypt also fine. PasswordEncoder.upgradeEncoding() lets you rehash on login when the algorithm gets stronger.',
        explanation:
          'Extra facts: BCrypt hash format $2a$10$<salt><hash> encodes algorithm+cost — self-describing, enabling algorithm migration. SHA-256 + pepper is better than raw SHA but still wrong vs Argon2. NEVER store passwords encrypted (reversible) — hash only.',
        memoryHook: 'Passwords need slow + salted. BCrypt = salt baked in + cost knob.',
        hint: 'What property of a hash function makes brute-force cheap?',
        tags: 'security, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'What is CSRF, when do you disable it, and why is it safe for JWT APIs?',
        answer:
          'CSRF tricks an authenticated BROWSER into sending a request to your site (evil page auto-submits form to /transfer) — the browser attaches cookies/session automatically, so the server cannot tell the click was fake. Defenses: CSRF token (random value the attacker cannot read, echoed per request — Spring\u2019s CsrfFilter + _csrf field/X-CSRF-TOKEN header), SameSite cookie attribute, checking Origin/Referer. JWT in Authorization header is immune because browsers do NOT attach it automatically — the attacker\u2019s JS cannot read your localStorage cross-origin — hence csrf().disable() is standard for stateless Bearer-token APIs. With cookie-based auth (session or cookie JWT), CSRF protection stays MANDATORY.',
        explanation:
          'Nuance interviewers like: "disable CSRF with JWT" is only safe if the token really travels via header, not cookie; a JWT in a HttpOnly cookie has XSS+safety benefits but reintroduces CSRF → keep CsrfToken or SameSite=Strict.',
        memoryHook: 'Cookie = auto-attach = CSRF risk. Header token = manual attach = CSRF-free.',
        hint: 'Why does the browser send the session cookie to a form posted from another site?',
        tags: 'security, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'How do CORS and Spring Security interact? Where does configuration actually go?',
        answer:
          'With Spring Security present, security\u2019s own CorsFilter runs FIRST — so configure CORS inside the security chain: http.cors(withDefaults()) + a CorsConfigurationSource bean (allowed origins, methods, headers, allowCredentials). A WebMvcConfigurer.addCorsMappings still exists but is by-passed/ignored for requests security rejects, causing the classic "CORS works without security, breaks with it" bug. Preflight OPTIONS requests must be permitted (Spring handles this automatically when cors() is enabled).',
        explanation:
          'Rules: allowCredentials(true) + explicit origins (never "*"); expose Authorization/Content-Type in allowedHeaders; expose custom response headers via exposedHeaders. For multiple environment origins, build the source from a @ConfigurationProperties list.',
        memoryHook: 'Security runs the show → configure CORS in the chain, not only in MVC.',
        hint: 'Why does adding spring-boot-starter-security suddenly break your frontend calls?',
        tags: 'security, cors',
        difficulty: 'MEDIUM',
        codeExample:
          'http.cors(Customizer.withDefaults()); // in the SecurityFilterChain\n@Bean\nCorsConfigurationSource corsSource() { /* origins/methods/headers as before */ }',
      },
      {
        question: 'Explain method security — @PreAuthorize, @PostAuthorize, hasRole vs hasAuthority, SpEL.',
        answer:
          'Enable with @EnableMethodSecurity (Boot 3; replaces @EnableGlobalMethodSecurity). @PreAuthorize("hasRole(\u0027ADMIN\u0027) or #id == authentication.principal.id") checks BEFORE invocation (SpEL can reference method args with #param, principal, @beanName.method()); @PostAuthorize can gate on the RETURN value (returnObject.owner == principal) — use for object-level checks after loading. hasRole("X") = hasAuthority("ROLE_X"); raw authorities from JWT usually have no prefix → use hasAuthority consistently. Use for service-level business rules ("only owner can cancel"); URL rules stay in the filter chain.',
        explanation:
          'Beyond annotations: custom PermissionEvaluator for fine-grained ACLs (prePostEnabled allows hasPermission(#id, "write")), and @PostFilter filtering collections. Keep expressions simple — complex logic goes to a custom bean referenced in SpEL (@authz.canEdit(#id)).',
        memoryHook: 'Pre = before the door. Post = after seeing the result. #param = argument in SpEL. ROLE_ matters.',
        hint: 'Which annotation can inspect the return value before it leaves the method?',
        tags: 'security, frequently-asked',
        difficulty: 'MEDIUM',
        codeExample:
          '@PreAuthorize("hasRole(\u0027ADMIN\u0027) or @authz.isOwner(#id, authentication)")\npublic Order cancel(Long id) { ... }\n\n@PostAuthorize("returnObject.customerEmail == authentication.name")\npublic Order get(Long id) { ... }',
      },
      {
        question: 'What breaks if you forget STATELESS session management with JWT?',
        answer:
          'Boot keeps the default IF_REQUIRED: security creates an HTTP session (JSESSIONID cookie) on first authenticated request. Consequences: your API is accidentally sticky — any load balancer without session affinity routes to an instance without the session → weird 401s; memory fills with sessions for API clients; CSRF session assumptions return; tokens effectively become optional after the first request (session carries auth). STATELESS policy = never create/use sessions, every request must present its token — the correct posture for token-based APIs.',
        explanation:
          'Also remember to disable rememberMe (default off anyway) and avoid SecurityContext persistence filters expecting sessions. Quick test: response headers should not contain Set-Cookie: JSESSIONID after login on a JWT API.',
        memoryHook: 'JWT + sessions = zombie auth. STATELESS = token only, no JSESSIONID.',
        hint: 'Which response header betrays accidental session creation?',
        tags: 'security, jwt, frequently-asked',
        difficulty: 'MEDIUM',
      },
      {
        question: 'Design the refresh-token flow. Where should tokens be stored on the client?',
        answer:
          'Design: access token (JWT, 5-15 min, holds roles) + refresh token (opaque random or signed JWT, 7-30 days, stored server-side in DB/Redis with user + device + expiry). Flow: access expires → client calls /auth/refresh with refresh token → server validates against store (not expired, not revoked, matches device fingerprint) → issues NEW access token, ideally ROTATES the refresh token (old one invalidated — replay of a stolen token is detectable → revoke the whole family). Client storage: browser = HttpOnly Secure SameSite cookie for refresh (XSS-proof) + memory or HttpOnly cookie for access; mobile = secure keystore. localStorage is XSS-readable — last resort.',
        explanation:
          'Revocation story: logout deletes the refresh row; access tokens die naturally within TTL (or maintain a short-lived jti denylist in Redis). Interview conclusion: refresh store gives you session-control with stateless requests — the standard production compromise.',
        memoryHook: 'Short access + long refresh + rotation + HttpOnly cookie. localStorage = XSS buffet.',
        hint: 'How does refresh-token rotation turn theft into detection?',
        tags: 'security, jwt, frequently-asked',
        difficulty: 'HARD',
      },
      {
        question: 'OAuth2 with Spring Security — login (client) vs resource server. How do you validate third-party JWTs?',
        answer:
          'Two roles: (1) OAuth2 CLIENT = "Login with Google/GitHub": spring-boot-starter-oauth2-client + registration properties (client-id/secret, redirect URI); Boot handles the authorization-code flow and maps the OIDC claims to a user (custom OAuth2UserService to provision local accounts). (2) RESOURCE SERVER = your API accepts tokens ISSUED elsewhere: spring-boot-starter-oauth2-resource-server + oauth2ResourceServer().jwt().issuer-uri("https://idp") — Boot fetches the JWKS public keys from the issuer\u2019s well-known endpoint and verifies signature+audience+expiry per request; authorities mapped from claims (JwtAuthenticationConverter, realm_access.roles for Keycloak).',
        explanation:
          'When to hand-roll JWT vs OAuth2: single service + own users → self-signed JWT is fine; multiple services/SSO/enterprise → real IdP (Keycloak/Auth0) + resource-server validation, because key rotation, consent, and federation are solved problems there.',
        memoryHook: 'Client = log in via Google. Resource server = verify someone else\u2019s tokens via JWKS + issuer-uri.',
        hint: 'Which URI tells Boot where to fetch public signing keys?',
        tags: 'security, oauth2',
        difficulty: 'HARD',
        codeExample:
          'spring:\n  security:\n    oauth2:\n      resourceserver:\n        jwt:\n          issuer-uri: https://idp.example.com/realms/app\n\nhttp.oauth2ResourceServer(o -> o.jwt(j ->\n    j.jwtAuthenticationConverter(roleConverter()))); // map claims → authorities',
      },
      {
        question: 'Name the security mistakes you see most in Spring Boot APIs and how to fix each.',
        answer:
          '1) Secrets (DB password, JWT secret) committed in application.yml → env vars/vault + jasypt not needed, just externalize. 2) Returning 500 for auth failures / leaking stack traces → advice + generic messages. 3) Permitting swagger/actuator publicly with env/heapdump exposed → guard roles. 4) JWT secret hardcoded or too short → 256-bit key from vault, rotate via kid. 5) No rate limiting on /auth/login → brute force → Bucket4j/gateway limiter + account lockout. 6) Logging passwords/tokens → never log headers with Authorization; mask in filters. 7) IDOR — /orders/{id} without owner check → scope every query by principal (@PreAuthorize or WHERE owner = :me). 8) Trusting client-side validation only → revalidate everything server-side. 9) CORS with "*" + credentials. 10) No input size limits (max-file-size, max-http-header-size) → DoS.',
        explanation:
          'IDOR (Insecure Direct Object Reference) is the favorite in senior interviews: an authenticated user fetching /api/orders/42 belonging to someone else. Fix pattern: every fetch/mutation filters by the authenticated principal, tested with two-user integration tests.',
        memoryHook: 'Secrets, 401/403 hygiene, IDOR scoping, rate limits, no token logs — audit your API against this list.',
        hint: 'What vulnerability lets user A read user B\u2019s order by changing the URL id?',
        tags: 'security, best-practices, frequently-asked',
        difficulty: 'HARD',
      },
    ],
  },
]
