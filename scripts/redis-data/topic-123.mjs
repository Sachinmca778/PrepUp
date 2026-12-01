export const topic123 = {
  meta: {
    name: '123. Redis: Spring Boot Integration & Best Practices',
    description: 'Lettuce vs Jedis, Serializers (Jdk vs GenericJackson2Json), @Cacheable & SpEL, Custom CacheManager with per-cache TTL, Lettuce pool sizing, Redis ACLs, Prometheus metrics aur Graceful Fallback.',
    color: 'violet',
    icon: 'database',
    order: 123,
    category: 'SQL & Database',
  },
  questions: [
    {
      question: 'Lettuce vs Jedis: Modern Spring Boot applications mein Lettuce default kyun hai?',
      answer: `Spring Boot 1.x me Jedis default tha, lekin Spring Boot 2.x & 3.x me **Lettuce** ko default client banaya gaya.

| Feature | Lettuce (Default) | Jedis |
|---|---|---|
| **Underlying Architecture** | Netty-based (Asynchronous, Non-blocking, Event-driven) | Standard Java Sockets (Synchronous & Blocking) |
| **Thread Safety** | **Single connection is thread-safe!** Hundreds of threads single connection ko multiplex kar sakte hain | Single connection is NOT thread-safe. Har thread ke liye connection pool se connection lena aur wapas return karna padta hai |
| **Connection Overhead** | Minimal connections me high throughput handle kar leta hai | Heavy connection pool management (\`JedisPool\`) needed |
| **Reactive Programming** | Full reactive support (\`ReactiveRedisTemplate\`) | Reactive support available nahi hai |

**Recommendation:** Modern Spring Boot microservices ke liye **Lettuce** use karein Commons-Pool2 ke sath.`,
      tags: 'lettuce-vs-jedis, spring-data-redis, netty',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Spring Data Redis ka Default Serializer (JdkSerializationRedisSerializer) disaster kyun hai?',
      answer: `Default roop se Spring Boot ka \`RedisTemplate\` **\`JdkSerializationRedisSerializer\`** use karta hai.

### The 3 Disasters:

1. **Unreadable Garbage in Redis CLI:**
Jab aap \`redisTemplate.opsForValue().set("user:101", user)\` run karte hain:
\`\`\`bash
127.0.0.1:6379> KEYS *
1) "\\xac\\xed\\x00\\x05t\\x00\\x08user:101"    <=== Hex garbage in key names!

127.0.0.1:6379> GET "\\xac\\xed\\x00\\x05t\\x00\\x08user:101"
"\\xac\\xed\\x00\\x05sr\\x00\\x1a..."           <=== Completely unreadable Java binary blob!
\`\`\`
CLI se debugging aur inspection impossible ho jati hai.

2. **Severe Memory Bloat (RAM Wastage):**
Java serialization object ki class signature, package structure aur metadata bhi saath me store karta hai $\\to$ Actual data se **3x se 5x extra RAM** waste hoti hai!

3. **Remote Code Execution (RCE) Vulnerability:**
Java native deserialization attacks (Apache Commons Collections exploit) ka sabse bada attack vector hai! Agar hacker cache payload tamper kar de, toh server compromise ho sakta hai.

> [!IMPORTANT]
> Hamesha keys ke liye **\`StringRedisSerializer\`** aur values ke liye **\`GenericJackson2JsonRedisSerializer\`** configure karein!`,
      tags: 'serialization, jdk-serializer, rce-vulnerability, json-serializer',
      difficulty: 'HARD',
    },
    {
      question: 'Production-Grade RedisTemplate Configuration: GenericJackson2JsonRedisSerializer aur StringRedisSerializer kaise setup karein?',
      answer: `Production-ready \`RedisConfig.java\` jo clean UTF-8 keys aur polymorphic JSON serialization provide karti hai:

\`\`\`java
package com.example.config;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.PropertyAccessor;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.jsontype.impl.LaissezFaireSubTypeValidator;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

@Configuration
public class RedisConfig {

    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);

        ObjectMapper om = new ObjectMapper();
        om.setVisibility(PropertyAccessor.ALL, JsonAutoDetect.Visibility.ANY);
        // Type info enable taaki JSON deserialize hoke domain object ban sake
        om.activateDefaultTyping(
            LaissezFaireSubTypeValidator.instance,
            ObjectMapper.DefaultTyping.NON_FINAL
        );

        GenericJackson2JsonRedisSerializer jsonSerializer = new GenericJackson2JsonRedisSerializer(om);
        StringRedisSerializer stringSerializer = new StringRedisSerializer();

        // Key Serializers -> Clean String (No \\xac\\xed characters!)
        template.setKeySerializer(stringSerializer);
        template.setHashKeySerializer(stringSerializer);

        // Value Serializers -> Clean JSON
        template.setValueSerializer(jsonSerializer);
        template.setHashValueSerializer(jsonSerializer);

        template.afterPropertiesSet();
        return template;
    }
}
\`\`\``,
      tags: 'redis-config, redistemplate, jackson, spring-boot',
      difficulty: 'MEDIUM',
    },
    {
      question: 'RedisTemplate vs StringRedisTemplate: Kaunsa kab use karna chahiye?',
      answer: `| Feature | \`StringRedisTemplate\` | \`RedisTemplate<String, Object>\` |
|---|---|---|
| **Key & Value Type** | Strictly \`String\` (both key & value) | Key is \`String\`, Value can be any Java \`Object\` |
| **Serialization** | Always \`StringRedisSerializer\` (UTF-8 plain text) | Configurable (\`GenericJackson2Json\`, etc.) |
| **Custom Bean Needed?**| **No!** Auto-configured by Spring Boot out-of-the-box | Requires custom \`@Bean\` definition for clean JSON |
| **Best Use Case** | Manual JSON handling (\`objectMapper.writeValueAsString\`), Counters, Tokens, Locks | Direct entity caching without manual stringification |

> [!TIP]
> Agar aap distributed lock, simple string cache, ya manual Jackson parsing karte ho, toh hamesha **\`StringRedisTemplate\`** use karein! Yeh lightweight aur ultra-clean hai.`,
      tags: 'stringredistemplate, redistemplate, spring-data',
      difficulty: 'EASY',
    },
    {
      question: 'Spring Cache Abstraction Annotations: @Cacheable, @CachePut, @CacheEvict aur @Caching kaise kaam karte hain?',
      answer: `Spring Cache abstraction method execution par AOP proxy ke through caching apply karti hai:

### 1. \`@Cacheable\` (Read / Cache-Aside):
Method result ko cache karta hai. Agar key cache me mil jaye, method body execute nahi hoti!
\`\`\`java
@Cacheable(value = "users", key = "#id", unless = "#result == null")
public UserDTO getUserById(Long id) {
    return userRepository.findById(id).map(UserDTO::from).orElse(null);
}
\`\`\`

### 2. \`@CachePut\` (Update Cache):
Method ko **hamesha execute karta hai** aur return value se cache update kar deta hai.
\`\`\`java
@CachePut(value = "users", key = "#dto.id")
public UserDTO updateUser(UserDTO dto) {
    return userRepository.save(dto);
}
\`\`\`

### 3. \`@CacheEvict\` (Delete Cache):
Database se row delete hone par cache key remove karta hai:
\`\`\`java
@CacheEvict(value = "users", key = "#id")
public void deleteUser(Long id) {
    userRepository.deleteById(id);
}
\`\`\`

### 4. \`@Caching\` (Multiple Cache Invalidation):
\`\`\`java
@Caching(
    evict = {
        @CacheEvict(value = "users", key = "#user.id"),
        @CacheEvict(value = "activeUserList", allEntries = true)
    }
)
public void deactivate(User user) { ... }
\`\`\``,
      tags: 'spring-cache, cacheable, cacheevict, cacheput',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Default Spring Cache ki fatal flaw: No TTL (Forever Expiry) problem ko Custom RedisCacheManager se kaise fix karein?',
      answer: `### The Default Spring Cache Disaster:
Default roop se Spring Boot ka cache manager Redis keys par **koi expiry (TTL) set nahi karta** (\`TTL = -1\`).
Iska matlab saal bhar purana stale data memory me bharta rahega jab tak Redis OOM ho kar crash na ho jaye!

### The Solution: Custom \`RedisCacheManager\` with Per-Cache TTLs

\`\`\`java
package com.example.config;

import org.springframework.boot.autoconfigure.cache.RedisCacheManagerBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import java.time.Duration;

@Configuration
public class CacheConfig {

    @Bean
    public RedisCacheConfiguration defaultCacheConfiguration() {
        return RedisCacheConfiguration.defaultCacheConfig()
            .entryTtl(Duration.ofHours(1)) // Global Default TTL: 1 Hour
            .serializeKeysWith(RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer()))
            .serializeValuesWith(RedisSerializationContext.SerializationPair.fromSerializer(new GenericJackson2JsonRedisSerializer()))
            .disableCachingNullValues();
    }

    @Bean
    public RedisCacheManagerBuilderCustomizer redisCacheManagerBuilderCustomizer() {
        return (builder) -> builder
            // Specific Cache Names ke liye custom TTLs:
            .withCacheConfiguration("otpCache",
                RedisCacheConfiguration.defaultCacheConfig().entryTtl(Duration.ofMinutes(5)))
            .withCacheConfiguration("userProfileCache",
                RedisCacheConfiguration.defaultCacheConfig().entryTtl(Duration.ofHours(2)))
            .withCacheConfiguration("productCatalogCache",
                RedisCacheConfiguration.defaultCacheConfig().entryTtl(Duration.ofDays(1)));
    }
}
\`\`\``,
      tags: 'rediscachemanager, per-cache-ttl, spring-cache-config',
      difficulty: 'HARD',
    },
    {
      question: 'Redis Security Hardening: protected-mode, requirepass, renaming dangerous commands aur Redis 6+ ACLs kaise configure karein?',
      answer: `Production Redis server ko internet malware aur cryptominers se bachane ke liye hardening checklist:

\`\`\`properties
# 1. Bind to private internal VPC subnet only (Never 0.0.0.0!)
bind 10.0.1.15 127.0.0.1
protected-mode yes

# 2. Strong Password (At least 32 characters)
requirepass s3cur3P@ssw0rd!R3d1s#99482

# 3. Rename or Disable Catastrophic Commands
rename-command FLUSHALL ""
rename-command FLUSHDB  ""
rename-command KEYS     ""
rename-command CONFIG   "SECRET_ADMIN_CONFIG_OP"
rename-command DEBUG    ""
\`\`\`

### Redis 6.0+ ACL (Role-Based Access Control):
Har microservice ke liye dedicated restricted user banayein:
\`\`\`bash
# Create user for Order Service:
# - Allowed key prefix: '~order:*'
# - Allowed categories: '+@read +@write -@dangerous'
127.0.0.1:6379> ACL SETUSER order-service on >SecretPass123 ~order:* +@read +@write -@dangerous
\`\`\`
Isse agar Order Service compromise ho jaye, toh hacker User profile ya Payment keys ko touch bhi nahi kar sakta!`,
      tags: 'security, acls, hardening, requirepass',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Lettuce Connection Pool Tuning: High-concurrency production environments ke liye optimal pool formula kya hai?',
      answer: `\`\`\`yaml
# application.yml
spring:
  data:
    redis:
      timeout: 1000ms          # Command timeout (fail fast)
      connect-timeout: 2000ms  # Socket connect timeout
      lettuce:
        pool:
          max-active: 32       # Max concurrent active connections in pool
          max-idle: 16         # Max idle connections kept alive
          min-idle: 8          # Minimum idle connections pre-warmed
          max-wait: 500ms      # Max wait time for connection before throwing exception
        shutdown-timeout: 100ms
\`\`\`

### Common Sizing Misconception:
Traditional JDBC pool (HikariCP) me har query ek connection leti hai, isliye log Redis pool ko 500 connections de dete hain.
**Lettuce Netty-based single-connection multiplexer hai!** Ek hi single connection hazaron queries share kar leta hai. Isliye:
- **8 se 32 connections 10,000+ QPS handle karne ke liye kaafi hote hain.**
- Pool size bina zaroorat ke bada karne se Redis server par file descriptor overhead badhta hai!`,
      tags: 'connection-pool, lettuce, performance-tuning',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Production Live Monitoring: Slow queries, Bigkeys, Hotkeys aur Prometheus/Grafana metrics kaise track karein?',
      answer: `### 1. Prometheus / Grafana Vital Metrics:
- **Memory Fragmentation Ratio (\`mem_fragmentation_ratio\`):** Agar $> 1.5$ ho jaye toh alert lagayein aur \`activedefrag yes\` enable karein.
- **Cache Hit Ratio:** $\\frac{\\text{keyspace\\_hits}}{\\text{keyspace\\_hits} + \\text{keyspace\\_misses}}$. Agar $< 80\\%$ ho jaye, toh cache TTLs aur hotkeys review karein.
- **Evicted Keys:** Agar sudden spike aaye, matlab RAM shortage ho rahi hai.

### 2. Slowlog (Slow Query Inspection):
\`\`\`bash
# 10ms se lambi queries log karo:
CONFIG SET slowlog-log-slower-than 10000

# Top 10 slowest queries dekhein:
SLOWLOG GET 10
\`\`\`

### 3. Finding Memory Hogs & Traffic Magnets:
\`\`\`bash
# Bigkeys inspect karna (Without freezing server):
$ redis-cli --bigkeys

# Hotkeys inspect karna (LFU mode):
$ redis-cli --hotkeys
\`\`\``,
      tags: 'monitoring, prometheus, slowlog, bigkeys, hotkeys',
      difficulty: 'MEDIUM',
    },
    {
      question: 'Resilience & Graceful Degradation: Agar Redis server crash ho jaye toh application 500 throw na kare, custom CacheErrorHandler kaise banayein?',
      answer: `Spring Boot ka default behavior yeh hai ki agar Redis server down ho jaye, toh \`@Cacheable\` annotation \`RedisConnectionFailureException\` throw karti hai aur **end-user ko 500 Internal Server Error mil jata hai!**

### The Graceful Fallback Pattern:
Custom **\`CacheErrorHandler\`** register karein taaki Redis fail hone par application crash hone ke bajaye direct Database se fresh data fetch karke user ko smooth response return kare:

\`\`\`java
package com.example.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.Cache;
import org.springframework.cache.annotation.CachingConfigurerSupport;
import org.springframework.cache.interceptor.CacheErrorHandler;
import org.springframework.context.annotation.Configuration;

@Configuration
@Slf4j
public class RedisResilienceConfig extends CachingConfigurerSupport {

    @Override
    public CacheErrorHandler errorHandler() {
        return new CacheErrorHandler() {
            @Override
            public void handleCacheGetError(RuntimeException exception, Cache cache, Object key) {
                // Log warning and FALL THROUGH to Database! User gets seamless response!
                log.warn("Redis GET failed for key {}. Falling back to DB! Error: {}", key, exception.getMessage());
            }

            @Override
            public void handleCachePutError(RuntimeException exception, Cache cache, Object key, Object value) {
                log.warn("Redis PUT failed for key {}. Data still updated in DB.", key);
            }

            @Override
            public void handleCacheEvictError(RuntimeException exception, Cache cache, Object key) {
                log.error("Redis EVICT failed for key {}! Stale cache risk!", key);
            }

            @Override
            public void handleCacheClearError(RuntimeException exception, Cache cache) {
                log.error("Redis CLEAR failed! Error: {}", exception.getMessage());
            }
        };
    }
}
\`\`\`

**Outcome:** Agar Redis down bhi ho jaye, end-users ko **Zero Downtime** milega!`,
      tags: 'resilience, graceful-degradation, fallback, cache-error-handler',
      difficulty: 'HARD',
    },
  ],
}
