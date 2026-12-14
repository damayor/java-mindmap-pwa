window.CONCEPTS = window.CONCEPTS || {};

/* ================= 12. SPRING BOOT ================= */
CONCEPTS[12] = [
{ t: "Inyección de dependencias por constructor", g: "s",
  x: String.raw`@Service class A { private final B b;  A(B b) { this.b = b; } }`,
  d: "Spring crea los objetos (beans) y se los entrega a quien los necesita: eso es IoC/DI. La forma preferida es por CONSTRUCTOR: los campos quedan `final` (inmutables), las dependencias son obligatorias y puedes probar la clase sin Spring, pasando mocks. Si la clase tiene un solo constructor, Spring lo usa sin `@Autowired`. La inyección por campo (`@Autowired` sobre el atributo) esconde dependencias y complica los tests.",
  c: String.raw`@Service
class PagoService {
    private final PagoRepository repo;
    private final GatewayClient gateway;

    PagoService(PagoRepository repo, GatewayClient gateway) {   // un constructor: Spring inyecta solo
        this.repo = repo;
        this.gateway = gateway;
    }
}

// MAL: inyección por campo (no puede ser final, necesita Spring o reflexión para testear)
// @Autowired private PagoRepository repo;

// test sin levantar Spring:
var service = new PagoService(mock(PagoRepository.class), mock(GatewayClient.class));`,
  l: "java", w: "Si dos beans se piden entre sí por constructor tienes una dependencia circular: rediseña, no la parches." },

{ t: "Beans: @Component, @Configuration, @Bean y scopes", g: "n",
  x: String.raw`@Component | @Service | @Repository | @Controller     @Configuration + @Bean     @Scope`,
  d: "Los estereotipos (`@Component`, `@Service`, `@Repository`, `@Controller`) registran clases como beans al escanear el paquete. `@Configuration` con métodos `@Bean` crea beans a mano: ideal para clases de terceros (ObjectMapper, Clock). Por defecto un bean es singleton (UNA instancia compartida, así que no debe guardar estado mutable); `prototype` crea una nueva en cada inyección. `@PostConstruct` y `@PreDestroy` enganchan el ciclo de vida.",
  c: String.raw`@Configuration
class AppConfig {
    @Bean
    ObjectMapper objectMapper() {                  // clase de terceros: la registras tú
        return new ObjectMapper().registerModule(new JavaTimeModule());
    }
    @Bean
    Clock clock() { return Clock.systemUTC(); }

    @Bean
    @ConditionalOnProperty(name = "feature.pix", havingValue = "true")   // solo si está activada
    PixClient pixClient() { return new PixClient(); }
}

@Component
@Scope("prototype")                                // una instancia nueva por inyección
class GeneradorDeTicket { }

@Component
class Arranque {
    @PostConstruct void iniciar() { /* cargar caché */ }
    @PreDestroy   void cerrar()   { /* liberar recursos */ }
}`,
  l: "java" },

{ t: "Configuración: application.yml, profiles y @ConfigurationProperties", g: "s",
  x: String.raw`@ConfigurationProperties(prefix = "app.x")     spring.profiles.active     \${VARIABLE:default}`,
  d: "Externaliza la configuración (principio 12-factor): valores en `application.yml`, sobreescritos por variables de entorno y por perfiles (`local`, `prod`). `@ConfigurationProperties` mapea un bloque a un record tipado y validado, mucho mejor que regar `@Value` por todas partes. Los secretos NUNCA van en el repo: usa variables de entorno o un gestor (Vault, Secrets Manager).",
  c: String.raw`# application.yml
app:
  pagos:
    timeout: 2s
    reintentos: 3
spring:
  profiles:
    active: \${ENTORNO:local}            # variable de entorno, con valor por defecto
---
spring.config.activate.on-profile: prod
app.pagos.timeout: 800ms                # solo en el perfil prod

// ---- Java ----
@ConfigurationProperties(prefix = "app.pagos")
record PagosProps(Duration timeout, int reintentos) { }

@SpringBootApplication
@ConfigurationPropertiesScan            // registra los records anotados
class App { }

@Service class Cobros {
    Cobros(PagosProps props) { /* props.timeout() ya es Duration */ }
}`,
  l: "text" },

{ t: "Controller REST con validación", g: "n",
  x: String.raw`@RestController  @GetMapping  @PostMapping  @PathVariable  @RequestBody @Valid  ResponseEntity`,
  d: "El controller solo traduce HTTP a llamadas al servicio: nada de lógica de negocio. `@Valid` activa Bean Validation sobre el cuerpo (`@NotBlank`, `@Positive`, `@Size`) y devuelve 400 si falla. Devuelve el código correcto: 201 con `Location` al crear, 404 si no existe, 204 sin cuerpo. Usa DTOs (records) y no expongas tus entidades JPA.",
  c: String.raw`@RestController
@RequestMapping("/items")
class ItemController {
    private final ItemService service;
    ItemController(ItemService service) { this.service = service; }

    @GetMapping("/{id}")
    ResponseEntity<ItemDto> obtener(@PathVariable String id) {
        return service.buscar(id)
                .map(ResponseEntity::ok)                                  // 200
                .orElseGet(() -> ResponseEntity.notFound().build());      // 404
    }

    @PostMapping
    ResponseEntity<ItemDto> crear(@Valid @RequestBody CrearItem body) {   // 400 si no valida
        var creado = service.crear(body);
        return ResponseEntity.created(URI.create("/items/" + creado.id())).body(creado);   // 201 + Location
    }

    @DeleteMapping("/{id}")
    ResponseEntity<Void> borrar(@PathVariable String id) {
        service.borrar(id);
        return ResponseEntity.noContent().build();                        // 204
    }
}
record CrearItem(@NotBlank String titulo, @Positive BigDecimal precio) { }`,
  l: "java" },

{ t: "Errores consistentes: @RestControllerAdvice y ProblemDetail", g: "s",
  x: String.raw`@RestControllerAdvice   @ExceptionHandler(X.class)   ProblemDetail.forStatusAndDetail(...)`,
  d: "Un solo lugar traduce excepciones a respuestas HTTP homogéneas. `ProblemDetail` (RFC 9457, antes 7807) es el formato estándar de errores: `type`, `title`, `status`, `detail`. Así el cliente siempre recibe la misma forma, y tus controllers no se llenan de `try/catch`. Registra el error una sola vez aquí.",
  c: String.raw`@RestControllerAdvice
class ErroresHandler {

    @ExceptionHandler(NoEncontrado.class)
    ProblemDetail noEncontrado(NoEncontrado e) {
        var pd = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
        pd.setTitle("Recurso no encontrado");
        return pd;
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)       // falla @Valid
    ProblemDetail validacion(MethodArgumentNotValidException e) {
        var pd = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        pd.setTitle("Datos inválidos");
        pd.setProperty("campos", e.getFieldErrors().stream()
                .collect(Collectors.toMap(FieldError::getField, FieldError::getDefaultMessage, (a, b) -> a)));
        return pd;
    }

    @ExceptionHandler(Exception.class)                              // red de seguridad
    ProblemDetail inesperado(Exception e) {
        log.error("error inesperado", e);                           // se loguea UNA vez, aquí
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "error interno");
    }
}`,
  l: "java" },

{ t: "Spring Data JPA: entidad y repositorio", g: "s",
  x: String.raw`@Entity  @Id  @ManyToOne(fetch = LAZY)     interface R extends JpaRepository<E, ID>`,
  d: "Una `@Entity` mapea una tabla; JPA exige un constructor sin argumentos (puede ser `protected`). Spring Data genera el repositorio: `findById`, `save`, y consultas derivadas por NOMBRE del método (`findByVendedorIdAndPrecioLessThan`) o con `@Query` (JPQL). Cuidado: `@ManyToOne` es EAGER por defecto; ponlo en LAZY. No uses `equals/hashCode` con el id generado sin pensarlo.",
  c: String.raw`@Entity
@Table(name = "items")
class Item {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    @Column(nullable = false) String titulo;
    @Column(precision = 12, scale = 2) BigDecimal precio;

    @ManyToOne(fetch = FetchType.LAZY)                  // ToOne es EAGER por defecto: cámbialo
    @JoinColumn(name = "vendedor_id")
    Vendedor vendedor;

    protected Item() { }                                // JPA lo exige
}

interface ItemRepository extends JpaRepository<Item, Long> {
    List<Item> findByVendedorIdAndPrecioLessThan(Long vendedorId, BigDecimal max);   // derivada del nombre

    @Query("select i from Item i where lower(i.titulo) like lower(concat('%', :q, '%'))")
    List<Item> buscar(@Param("q") String q);

    boolean existsByTitulo(String titulo);
}`,
  l: "java" },

{ t: "El problema N+1 y cómo resolverlo", g: "s",
  x: String.raw`join fetch   |   @EntityGraph(attributePaths = ...)   |   @BatchSize   |   proyección a DTO`,
  d: "Cargas N órdenes (1 consulta) y al recorrer `orden.getItems()` JPA hace una consulta MÁS por cada orden: 1 + N consultas. Es el bug de rendimiento más común con JPA y se nota con datos reales, no en dev. Soluciones: traer la relación en la misma consulta (`join fetch` o `@EntityGraph`), cargar por lotes (`@BatchSize`) o proyectar solo lo necesario a un DTO. Actívalo en logs con `spring.jpa.show-sql` para verlo.",
  c: String.raw`// PROBLEMA: 1 consulta para las órdenes + 1 por cada orden para sus items
List<Orden> ordenes = repo.findByUsuarioId(7L);
for (Orden o : ordenes) System.out.println(o.getItems().size());   // N consultas extra

// SOLUCIÓN 1: join fetch (una sola consulta)
interface OrdenRepo extends JpaRepository<Orden, Long> {
    @Query("select distinct o from Orden o join fetch o.items where o.usuarioId = :uid")
    List<Orden> conItems(@Param("uid") long uid);

    // SOLUCIÓN 2: EntityGraph
    @EntityGraph(attributePaths = "items")
    List<Orden> findByUsuarioId(Long usuarioId);

    // SOLUCIÓN 3: solo lo que necesitas, sin cargar entidades
    @Query("select new com.meli.ResumenOrden(o.id, o.total) from Orden o where o.usuarioId = :uid")
    List<ResumenOrden> resumen(@Param("uid") long uid);
}`,
  l: "java", w: "join fetch de DOS colecciones a la vez produce un producto cartesiano. Máximo una colección por consulta." },

{ t: "@Transactional: propagación, rollback y la auto-invocación", g: "s",
  x: String.raw`@Transactional(readOnly = true | rollbackFor = ... | propagation = ... | isolation = ...)`,
  d: "`@Transactional` abre una transacción al entrar al método y hace commit al salir; si sale una `RuntimeException` hace rollback (las checked NO revierten por defecto: usa `rollbackFor`). Funciona mediante un proxy, así que NO se aplica si llamas el método desde la misma clase (auto-invocación) ni en métodos privados. `readOnly = true` optimiza lecturas. `REQUIRES_NEW` abre una transacción independiente (auditoría).",
  c: String.raw`@Service
class OrdenService {

    @Transactional                                  // commit al salir; rollback si hay RuntimeException
    public void crear(Orden o) {
        repo.save(o);
        inventario.descontar(o);                    // si esto falla, se revierte también el save
    }

    @Transactional(readOnly = true)                 // consultas
    public Orden buscar(Long id) { return repo.findById(id).orElseThrow(); }

    @Transactional(rollbackFor = Exception.class)   // para que también revierta las checked
    public void exportar() throws IOException { }

    @Transactional(propagation = Propagation.REQUIRES_NEW)   // transacción propia, independiente
    public void auditar(String evento) { }

    public void a() { b(); }                        // AUTO-INVOCACIÓN: no pasa por el proxy...
    @Transactional public void b() { }              // ...así que esta transacción NO se abre
}`,
  l: "java", w: "No pongas llamadas HTTP lentas dentro de una transacción: retienen la conexión de la BD." },

{ t: "Cliente HTTP con RestClient y timeouts", g: "s",
  x: String.raw`RestClient.builder().baseUrl(...).requestFactory(...)   .get().uri(...).retrieve().body(T.class)`,
  d: "`RestClient` (Spring 6.1) es el cliente síncrono moderno; `WebClient` es el reactivo y `OpenFeign` el declarativo. Define SIEMPRE timeouts de conexión y de lectura: sin ellos, un servicio lento agota tus hilos y se cae todo (fallo en cascada). Traduce los errores HTTP del downstream a excepciones de TU dominio.",
  c: String.raw`@Bean
RestClient pagosClient(RestClient.Builder builder) {
    var http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
    var factory = new JdkClientHttpRequestFactory(http);
    factory.setReadTimeout(Duration.ofSeconds(3));              // sin timeout = hilo colgado
    return builder.baseUrl("https://api.pagos.com")
                  .requestFactory(factory)
                  .defaultHeader("Accept", "application/json")
                  .build();
}

Pago obtener(String id) {
    return pagosClient.get()
            .uri("/pagos/{id}", id)
            .retrieve()
            .onStatus(HttpStatusCode::is4xxClientError,
                      (req, res) -> { throw new PagoNoEncontrado(id); })   // traduce a tu dominio
            .body(Pago.class);
}`,
  l: "java" },

{ t: "Caché, @Async, @Scheduled y @Retryable", g: "s",
  x: String.raw`@EnableCaching  @Cacheable  @CacheEvict  @Async  @Scheduled  @Retryable`,
  d: "Anotaciones que añaden comportamiento sin escribir infraestructura. `@Cacheable` guarda el resultado por clave (Caffeine en memoria o Redis distribuido) y `@CacheEvict` lo invalida al escribir. `@Async` ejecuta en otro hilo. `@Scheduled` corre tareas periódicas (en varias instancias se ejecuta en TODAS: necesitas un lock, p. ej. ShedLock). `@Retryable` reintenta con backoff. Todas funcionan por proxy: mismas limitaciones que `@Transactional`.",
  c: String.raw`@EnableCaching @EnableAsync @EnableScheduling @EnableRetry     // en una clase @Configuration

@Cacheable(value = "items", key = "#id")                 // 1ª vez va a la BD; luego sale del caché
public Item buscar(Long id) { return repo.findById(id).orElseThrow(); }

@CacheEvict(value = "items", key = "#item.id")            // al actualizar, se invalida
public void actualizar(Item item) { repo.save(item); }

@Async                                                    // corre en otro hilo
public CompletableFuture<Void> enviarCorreo(String a) { /* ... */ return CompletableFuture.completedFuture(null); }

@Scheduled(cron = "0 0 3 * * *")                          // todos los días a las 3:00
void limpieza() { /* ... */ }

@Retryable(retryFor = IOException.class, maxAttempts = 3,
           backoff = @Backoff(delay = 200, multiplier = 2))   // 200 ms, 400 ms
public String llamarExterno() throws IOException { /* ... */ return ""; }`,
  l: "java" },

{ t: "Seguridad básica: Spring Security con JWT", g: "s",
  x: String.raw`SecurityFilterChain  .oauth2ResourceServer(o -> o.jwt(...))  .authorizeHttpRequests(...)`,
  d: "En una API stateless el cliente manda un token JWT en `Authorization: Bearer ...` y el servicio lo valida con la clave pública del emisor (resource server). Defines qué rutas son públicas y cuáles exigen permisos. Sin cookies de sesión no necesitas protección CSRF. Nunca guardes secretos en el repositorio y valida `issuer`, `audience` y expiración.",
  c: String.raw`@Configuration
@EnableWebSecurity
class SecurityConfig {

    @Bean
    SecurityFilterChain chain(HttpSecurity http) throws Exception {
        return http
                .csrf(csrf -> csrf.disable())                            // API stateless con token, sin cookies
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(a -> a
                        .requestMatchers("/actuator/health/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/items/**").hasAuthority("SCOPE_items.read")
                        .requestMatchers(HttpMethod.POST, "/items/**").hasAuthority("SCOPE_items.write")
                        .anyRequest().authenticated())
                .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))   // valida el JWT
                .build();
    }
}
# application.yml
# spring.security.oauth2.resourceserver.jwt.issuer-uri: https://auth.empresa.com`,
  l: "java" },

{ t: "Paginación con Pageable", g: "n",
  x: String.raw`Page<T> findBy...(..., Pageable p)    @PageableDefault(size = 20)`,
  d: "Nunca devuelvas listas sin límite. Spring Data resuelve `?page=0&size=20&sort=precio,desc` a un `Pageable`. `Page` incluye el total de elementos (hace un `COUNT` extra), `Slice` no cuenta y es más barato si solo necesitas 'hay siguiente'. Limita el `size` máximo para que nadie pida un millón de filas. En tablas enormes usa paginación por keyset en vez de offset.",
  c: String.raw`interface ItemRepository extends JpaRepository<Item, Long> {
    Page<Item> findByVendedorId(Long vendedorId, Pageable pageable);
    Slice<Item> findByTituloContaining(String q, Pageable pageable);     // sin COUNT
}

@GetMapping
Page<ItemDto> listar(@RequestParam Long vendedor,
                     @PageableDefault(size = 20, sort = "id") Pageable pageable) {
    return repo.findByVendedorId(vendedor, pageable).map(ItemDto::desde);
}
// GET /items?vendedor=7&page=0&size=20&sort=precio,desc

// limitar el tamaño máximo:  spring.data.web.pageable.max-page-size=100`,
  l: "java" }
];

/* ================= 13. BASES DE DATOS Y CACHÉ ================= */
CONCEPTS[13] = [
{ t: "SQL esencial: JOIN, GROUP BY y HAVING", g: "s",
  x: String.raw`SELECT ... FROM a JOIN b ON ... WHERE ... GROUP BY ... HAVING ... ORDER BY ... LIMIT`,
  d: "El orden LÓGICO de ejecución no es el de escritura: `FROM/JOIN` primero, luego `WHERE` (filtra filas), `GROUP BY`, `HAVING` (filtra grupos), `SELECT`, `ORDER BY` y `LIMIT`. `INNER JOIN` devuelve solo coincidencias; `LEFT JOIN` conserva todas las filas de la izquierda aunque no tengan pareja (con NULL). Saber esto resuelve la mayoría de preguntas de entrevista.",
  c: String.raw`SELECT v.nombre,
       COUNT(*)      AS ordenes,
       SUM(o.total)  AS ingresos
FROM ordenes o
JOIN vendedores v ON v.id = o.vendedor_id            -- INNER: solo las que tienen vendedor
LEFT JOIN devoluciones d ON d.orden_id = o.id        -- LEFT: conserva TODAS las órdenes
WHERE o.creado >= DATE '2026-01-01'                  -- filtra FILAS (antes de agrupar)
GROUP BY v.nombre
HAVING SUM(o.total) > 1000                           -- filtra GRUPOS (después de agrupar)
ORDER BY ingresos DESC
LIMIT 10;
-- órdenes SIN devolución:  ... LEFT JOIN devoluciones d ON d.orden_id = o.id WHERE d.id IS NULL`,
  l: "sql" },

{ t: "Índices: qué son, costos y EXPLAIN", g: "s",
  x: String.raw`CREATE INDEX nombre ON tabla (columna);    EXPLAIN ANALYZE <consulta>`,
  d: "Un índice (normalmente un árbol B) permite encontrar filas sin leer toda la tabla. VENTAJA: lecturas con filtros, joins y ordenamientos mucho más rápidos. COSTO: cada INSERT, UPDATE y DELETE también debe actualizar el índice (escrituras más lentas), ocupa disco y memoria. Por eso no se indexa todo. Con `EXPLAIN` ves si el motor hace un Index Scan o un Seq Scan (full table scan, que lee toda la tabla). El optimizador puede preferir el Seq Scan si el filtro devuelve gran parte de la tabla (baja selectividad).",
  c: String.raw`CREATE INDEX idx_ordenes_vendedor ON ordenes (vendedor_id);

EXPLAIN ANALYZE SELECT * FROM ordenes WHERE vendedor_id = 7;
-- Index Scan using idx_ordenes_vendedor   -> usa el índice, lee solo lo necesario
-- Seq Scan on ordenes                     -> FULL TABLE SCAN: lee todas las filas

-- Index Only Scan: el índice ya trae todas las columnas pedidas (covering index)
CREATE INDEX idx_cubre ON ordenes (vendedor_id) INCLUDE (total);
SELECT total FROM ordenes WHERE vendedor_id = 7;

-- columnas con pocos valores distintos (activo true/false) suelen NO servir de índice solo`,
  l: "sql" },

{ t: "Índices compuestos y cuándo NO se usan", g: "s",
  x: String.raw`CREATE INDEX i ON t (a, b)   -- sirve para a, y para a+b; NO solo para b`,
  d: "En un índice compuesto el ORDEN de las columnas importa: sirve para consultas que filtran por el prefijo izquierdo (`a`, o `a` y `b`), no solo por `b`. Pon primero las columnas de igualdad y luego las de rango u orden. Además hay consultas que 'rompen' el índice aunque exista: aplicar una función a la columna, comparar tipos distintos (conversión implícita) o un `LIKE` con comodín al inicio.",
  c: String.raw`CREATE INDEX idx_o_vendedor_fecha ON ordenes (vendedor_id, creado DESC);

-- USA el índice:
SELECT * FROM ordenes WHERE vendedor_id = 7;
SELECT * FROM ordenes WHERE vendedor_id = 7 ORDER BY creado DESC LIMIT 20;
-- NO lo usa bien (falta la primera columna):
SELECT * FROM ordenes WHERE creado > '2026-01-01';

-- consultas que ROMPEN el uso del índice:
WHERE LOWER(email) = 'a@b.com'      -- función sobre la columna (solución: índice sobre LOWER(email))
WHERE telefono = 3001234567         -- telefono es varchar: conversión implícita en cada fila
WHERE nombre LIKE '%ana'            -- comodín al inicio: no hay orden que aprovechar
WHERE a = 1 OR b = 2                -- OR puede forzar un escaneo completo`,
  l: "sql" },

{ t: "Transacciones, ACID y niveles de aislamiento", g: "s",
  x: String.raw`BEGIN ISOLATION LEVEL ...;   @Transactional(isolation = Isolation.SERIALIZABLE)`,
  d: "ACID: Atomicidad (todo o nada), Consistencia, Aislamiento y Durabilidad. El aislamiento define qué ven las transacciones concurrentes. `READ COMMITTED` (por defecto en Postgres) solo ve lo confirmado, pero dos lecturas seguidas pueden dar valores distintos. `REPEATABLE READ` (MySQL) da lecturas estables dentro de la transacción. `SERIALIZABLE` simula ejecución una tras otra pero puede abortar y debes reintentar. Anomalías: dirty read, non-repeatable read, phantom read y lost update.",
  c: String.raw`-- READ COMMITTED: lees solo lo confirmado, pero NO es repetible
-- T1: SELECT saldo ...  -> 100        T2: UPDATE saldo = 50; COMMIT
-- T1: SELECT saldo ...  -> 50         (non-repeatable read)

-- LOST UPDATE: dos transacciones leen 100 y cada una escribe su resultado
-- T1: lee 100, suma 10 -> escribe 110     T2: lee 100, suma 20 -> escribe 120  (se perdió el +10)

BEGIN ISOLATION LEVEL SERIALIZABLE;
-- ... si hay conflicto: ERROR de serialización -> REINTENTAR la transacción completa
COMMIT;

// Spring:
@Transactional(isolation = Isolation.REPEATABLE_READ)
public void transferir(...) { }`,
  l: "sql" },

{ t: "Concurrencia: bloqueo optimista, pesimista y UPDATE condicional", g: "s",
  x: String.raw`@Version     SELECT ... FOR UPDATE     UPDATE ... WHERE cantidad > 0`,
  d: "Dos usuarios compran el último producto a la vez: es el caso de entrevista. OPTIMISTA (`@Version`): no bloquea; al guardar JPA verifica que la versión no cambió y si cambió lanza excepción para que reintentes (bueno si los conflictos son raros). PESIMISTA (`SELECT ... FOR UPDATE`): bloquea la fila hasta terminar (bueno si hay mucho conflicto). La más simple y robusta: un `UPDATE` condicional atómico que mira el número de filas afectadas.",
  c: String.raw`// 1) Optimista: JPA agrega 'WHERE id = ? AND version = ?' al UPDATE
@Entity class Stock {
    @Id Long id;
    @Version long version;
    int cantidad;
}   // si otra tx lo cambió -> ObjectOptimisticLockingFailureException -> reintentar

// 2) Pesimista: bloquea la fila hasta el commit
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select s from Stock s where s.sku = :sku")
Optional<Stock> bloquear(@Param("sku") String sku);

// 3) UPDATE condicional atómico (casi siempre la mejor opción para inventario)
@Modifying
@Query("update Stock s set s.cantidad = s.cantidad - :n where s.sku = :sku and s.cantidad >= :n")
int descontar(@Param("sku") String sku, @Param("n") int n);   // 1 = ok, 0 = sin stock`,
  l: "java" },

{ t: "Paginación keyset (seek) vs OFFSET", g: "s",
  x: String.raw`WHERE (creado, id) < (:ultimo_creado, :ultimo_id) ORDER BY creado DESC, id DESC LIMIT n`,
  d: "`OFFSET 100000` obliga al motor a leer y descartar 100.000 filas: cada página es más lenta que la anterior. La paginación keyset usa el último elemento visto como punto de partida y siempre aprovecha el índice, con costo constante. Necesita un orden determinista (desempata con el id) y un índice que lo respalde. Contra: no puedes saltar a la página 50 directamente.",
  c: String.raw`-- lento en tablas grandes:
SELECT id, titulo FROM items ORDER BY creado DESC, id DESC LIMIT 20 OFFSET 100000;

-- keyset: la siguiente página parte del último elemento de la anterior
SELECT id, titulo, creado
FROM items
WHERE (creado, id) < (:ultimo_creado, :ultimo_id)       -- comparación de tupla
ORDER BY creado DESC, id DESC
LIMIT 20;

CREATE INDEX idx_items_keyset ON items (creado DESC, id DESC);
-- la API devuelve un cursor opaco con (creado, id) del último ítem: ?cursor=eyJ...`,
  l: "sql" },

{ t: "Pool de conexiones: HikariCP", g: "s",
  x: String.raw`spring.datasource.hikari.maximum-pool-size`,
  d: "Abrir una conexión a la BD es caro, así que se reutilizan con un pool. Un pool MÁS GRANDE no es más rápido: la BD tiene pocos núcleos y demasiadas conexiones solo generan contención. Un punto de partida razonable es pequeño (10 a 20) y ajustar con métricas. Configura el timeout de espera por una conexión y el detector de fugas, que avisa si alguien retiene una conexión demasiado tiempo (típico: llamada HTTP dentro de una transacción).",
  c: String.raw`spring:
  datasource:
    hikari:
      maximum-pool-size: 10          # empieza pequeño; mide antes de subirlo
      minimum-idle: 10
      connection-timeout: 2000       # ms que espera un hilo por una conexión libre (falla rápido)
      max-lifetime: 1800000          # menor que el timeout de la BD / del balanceador
      leak-detection-threshold: 20000   # loguea si una conexión se retiene > 20 s

# métricas útiles: hikaricp.connections.active, .pending, .timeout
# regla: pool * nº de instancias del servicio  <=  max_connections de la BD`,
  l: "text" },

{ t: "Caché: patrón cache-aside, TTL y stampede", g: "s",
  x: String.raw`leer caché -> si falla, leer BD -> escribir en caché     (al escribir: invalidar)`,
  d: "Cache-aside: la aplicación mira el caché primero, si no está (miss) va a la BD y lo guarda con un TTL. Al modificar el dato, se invalida la clave. Riesgos: datos desactualizados (usa TTL corto o invalida al escribir), y el cache stampede: una clave popular expira y mil peticiones golpean la BD a la vez. Mitigación: TTL con jitter (aleatorio), una sola petición recarga (single-flight, p. ej. `cache.get(key, loader)` de Caffeine) y servir el dato viejo mientras se recarga.",
  c: String.raw`public Item buscar(Long id) {
    String key = "item:" + id;
    Item cacheado = redis.opsForValue().get(key);
    if (cacheado != null) return cacheado;                    // HIT

    Item delaBd = repo.findById(id).orElseThrow();            // MISS: voy a la BD
    Duration ttl = Duration.ofMinutes(10).plusSeconds(ThreadLocalRandom.current().nextInt(60));  // jitter
    redis.opsForValue().set(key, delaBd, ttl);
    return delaBd;
}
public void actualizar(Item i) {
    repo.save(i);
    redis.delete("item:" + i.getId());                        // invalidar al escribir
}

// single-flight en memoria: solo UN hilo carga la clave, los demás esperan ese resultado
Cache<Long, Item> local = Caffeine.newBuilder().maximumSize(10_000).build();
Item it = local.get(id, k -> repo.findById(k).orElseThrow());`,
  l: "java" },

{ t: "Idempotencia en escrituras: Idempotency-Key", g: "s",
  x: String.raw`POST /pagos   Idempotency-Key: <uuid>   ->  misma respuesta en reintentos`,
  d: "Si un cliente reintenta un pago porque no recibió la respuesta, NO debes cobrar dos veces. El cliente manda un `Idempotency-Key` único por intención; el servidor guarda la clave con el resultado y, si llega de nuevo, devuelve el MISMO resultado sin repetir. La garantía real viene de una restricción UNIQUE en la clave (dos peticiones simultáneas: una gana, la otra falla y relee).",
  c: String.raw`CREATE TABLE idempotency_keys (
    clave        VARCHAR(64) PRIMARY KEY,           -- UNIQUE: la garantía real
    hash_request CHAR(64)    NOT NULL,              -- misma clave con otro cuerpo = error 422
    respuesta    JSONB,
    creada       TIMESTAMP   NOT NULL DEFAULT now()
);

// Java
@PostMapping("/pagos")
ResponseEntity<Pago> pagar(@RequestHeader("Idempotency-Key") String clave,
                           @RequestBody PagoReq req) {
    return store.buscar(clave)
            .map(ResponseEntity::ok)                                // reintento: devuelve lo mismo
            .orElseGet(() -> {
                Pago p = servicio.cobrar(req);
                store.guardar(clave, p);                            // INSERT con UNIQUE
                return ResponseEntity.status(HttpStatus.CREATED).body(p);
            });
}`,
  l: "java" },

{ t: "Migraciones con Flyway y cambios compatibles", g: "s",
  x: String.raw`src/main/resources/db/migration/V3__descripcion.sql`,
  d: "Los cambios de esquema se versionan como migraciones (Flyway o Liquibase) y corren al arrancar, igual en todos los entornos. NUNCA edites una migración ya aplicada. Como en producción conviven versiones viejas y nuevas del servicio durante el despliegue, los cambios deben ser compatibles hacia atrás: se hacen en pasos (expand/contract). Agregar una columna nullable es seguro; renombrar o borrar directamente rompe la versión anterior.",
  c: String.raw`-- V3__agregar_estado_a_ordenes.sql        (despliegue 1: la versión vieja del código sigue funcionando)
ALTER TABLE ordenes ADD COLUMN estado VARCHAR(20);                 -- nullable

-- V4__rellenar_estado.sql                  (despliegue 2: el código nuevo ya escribe 'estado')
UPDATE ordenes SET estado = 'CREADA' WHERE estado IS NULL;         -- en lotes si es una tabla enorme

-- V5__estado_obligatorio.sql               (despliegue 3: ya nadie escribe sin estado)
ALTER TABLE ordenes ALTER COLUMN estado SET NOT NULL;

-- Para renombrar: agregar la nueva columna, copiar, migrar el código, y RECIÉN después borrar la vieja
-- Índices en tablas grandes: CREATE INDEX CONCURRENTLY (Postgres) para no bloquear escrituras`,
  l: "sql" },

{ t: "Window functions", g: "s",
  x: String.raw`funcion() OVER (PARTITION BY col ORDER BY col)`,
  d: "Calculan sobre un 'marco' de filas relacionadas SIN colapsarlas como hace `GROUP BY`. `ROW_NUMBER` numera dentro de cada grupo (el clásico 'último por vendedor'), `SUM() OVER` da acumulados, y `LAG`/`LEAD` miran la fila anterior o siguiente. Aparecen mucho en entrevistas de SQL.",
  c: String.raw`SELECT vendedor_id, creado, total,
       ROW_NUMBER() OVER (PARTITION BY vendedor_id ORDER BY creado DESC) AS rn,        -- 1 = la más reciente
       SUM(total)   OVER (PARTITION BY vendedor_id ORDER BY creado)      AS acumulado,
       LAG(total)   OVER (PARTITION BY vendedor_id ORDER BY creado)      AS anterior
FROM ordenes;

-- la última orden de cada vendedor:
SELECT * FROM (
    SELECT o.*, ROW_NUMBER() OVER (PARTITION BY vendedor_id ORDER BY creado DESC) AS rn
    FROM ordenes o
) t
WHERE rn = 1;`,
  l: "sql" },

{ t: "NoSQL y Redis: estructuras, TTL y trade-offs", g: "s",
  x: String.raw`SET k v EX 1800    HINCRBY    ZADD / ZREVRANGE    SET k v NX PX 5000`,
  d: "NoSQL no es 'mejor', es otro compromiso: clave-valor (Redis, DynamoDB) para acceso por clave ultra rápido y escalado horizontal; documentos (MongoDB) para datos con forma flexible; columnar (Cassandra) para escrituras masivas. Muchos sacrifican joins y transacciones por escala y ofrecen consistencia eventual (teorema CAP: ante una partición de red eliges consistencia o disponibilidad). Redis guarda en memoria y ofrece estructuras (hash, sorted set) con TTL.",
  c: String.raw`SET sesion:abc "{...}" EX 1800            # string con expiración de 30 min
HINCRBY contadores home 1                 # hash: contador atómico
ZADD ranking 1500 "ana"                   # sorted set: puntaje por miembro
ZREVRANGE ranking 0 9 WITHSCORES          # top 10 (leaderboard)
SET lock:orden:42 token123 NX PX 5000     # lock distribuido básico: solo si no existe, expira en 5 s
INCR rate:usuario:7                       # contador para rate limiting
EXPIRE rate:usuario:7 60

# regla práctica: BD relacional por defecto; NoSQL cuando el patrón de acceso lo pide
# (alto volumen por clave, esquema flexible, latencia de milisegundos) y aceptas sus límites`,
  l: "bash" }
];

/* ================= 14. ARQUITECTURA Y PATRONES ================= */
CONCEPTS[14] = [
{ t: "SOLID y la inversión de dependencias (puertos y adaptadores)", g: "s",
  x: String.raw`S única responsabilidad · O abierto/cerrado · L Liskov · I segregación de interfaces · D inversión de dependencias`,
  d: "S: una clase, una razón para cambiar. O: extiendes sin modificar lo existente. L: un hijo debe poder reemplazar a su padre sin romper nada. I: interfaces pequeñas y específicas. D: el código de alto nivel (negocio) depende de ABSTRACCIONES, no de detalles (BD, HTTP). En la práctica: el dominio define una interface (puerto) y la infraestructura la implementa (adaptador); así cambiar JPA por DynamoDB no toca el negocio ni sus tests.",
  c: String.raw`// DOMINIO: define el PUERTO (lo que necesita), no sabe nada de JPA ni de HTTP
public interface OrdenRepositorio {
    Optional<Orden> buscar(OrdenId id);
    void guardar(Orden orden);
}

// APLICACIÓN: el caso de uso depende de la abstracción
public class CancelarOrden {
    private final OrdenRepositorio repo;
    public CancelarOrden(OrdenRepositorio repo) { this.repo = repo; }
    public void ejecutar(OrdenId id) {
        Orden o = repo.buscar(id).orElseThrow(() -> new NoEncontrado(id));
        o.cancelar();                                  // regla de negocio dentro del dominio
        repo.guardar(o);
    }
}

// INFRAESTRUCTURA: ADAPTADOR que implementa el puerto
@Repository
class OrdenRepositorioJpa implements OrdenRepositorio { /* usa JpaRepository por dentro */ }
// en tests: new CancelarOrden(new OrdenRepositorioEnMemoria())`,
  l: "java" },

{ t: "Strategy y Factory", g: "s",
  x: String.raw`Map<Clave, Estrategia>  /  interface Estrategia { resultado aplicar(...); }`,
  d: "STRATEGY encapsula algoritmos intercambiables detrás de una interface, para eliminar cadenas de `if/else` o `switch` que crecen con cada caso nuevo. Con lambdas basta un `Map` de clave a función. FACTORY centraliza cómo se crea la estrategia correcta. Aplica el principio abierto/cerrado: agregar un caso es agregar una entrada, no modificar el algoritmo.",
  c: String.raw`interface Descuento { BigDecimal aplicar(BigDecimal subtotal); }

class Descuentos {
    private static final Map<String, Descuento> POR_CODIGO = Map.of(
            "NINGUNO", s -> s,
            "BLACK",   s -> s.multiply(new BigDecimal("0.90")),
            "STAFF",   s -> s.multiply(new BigDecimal("0.80")));

    static Descuento para(String codigo) {                              // FACTORY
        return POR_CODIGO.getOrDefault(codigo, POR_CODIGO.get("NINGUNO"));
    }
}
BigDecimal total = Descuentos.para(codigo).aplicar(subtotal);

// en vez de:
// if (codigo.equals("BLACK")) {...} else if (codigo.equals("STAFF")) {...} else if ...   // crece sin parar`,
  l: "java" },

{ t: "Builder", g: "s",
  x: String.raw`Clase.builder().campo(v).campo(v).build()`,
  d: "Cuando un objeto tiene muchos parámetros, varios opcionales o requiere validación al armarse, un constructor con 8 argumentos es ilegible y fácil de confundir. El Builder arma el objeto paso a paso con nombres claros y valida todo en `build()`. Para objetos inmutables es la herramienta clásica (Lombok lo genera con `@Builder`, pero entender el manual es lo que preguntan).",
  c: String.raw`public final class Busqueda {
    private final String texto;
    private final BigDecimal minimo, maximo;
    private final int pagina;

    private Busqueda(Builder b) {
        this.texto = b.texto; this.minimo = b.minimo; this.maximo = b.maximo; this.pagina = b.pagina;
    }
    public static Builder builder() { return new Builder(); }

    public static final class Builder {
        private String texto = "";
        private BigDecimal minimo = BigDecimal.ZERO, maximo;
        private int pagina = 0;

        public Builder texto(String t)       { this.texto = t; return this; }
        public Builder minimo(BigDecimal m)  { this.minimo = m; return this; }
        public Builder maximo(BigDecimal m)  { this.maximo = m; return this; }
        public Builder pagina(int p)         { this.pagina = p; return this; }
        public Busqueda build() {
            if (maximo != null && maximo.compareTo(minimo) < 0) throw new IllegalStateException("max < min");
            return new Busqueda(this);
        }
    }
}
var b = Busqueda.builder().texto("zapatos").minimo(new BigDecimal("50")).pagina(2).build();`,
  l: "java" },

{ t: "Decorator", g: "s",
  x: String.raw`class ConExtra implements Interfaz { private final Interfaz delegado; ... }`,
  d: "Un Decorator envuelve un objeto con la MISMA interface y le agrega comportamiento (caché, logging, métricas, reintentos) sin modificar la clase original ni usar herencia. Se pueden apilar. Es la base de muchos proxies de Spring y de cualquier cliente con caché encima.",
  c: String.raw`interface Precios { BigDecimal precio(String sku); }

class PreciosHttp implements Precios {                       // la implementación real
    public BigDecimal precio(String sku) { return /* llamada HTTP */ BigDecimal.TEN; }
}
class PreciosConCache implements Precios {                   // decorator 1: caché
    private final Precios delegado;
    private final Map<String, BigDecimal> cache = new ConcurrentHashMap<>();
    PreciosConCache(Precios delegado) { this.delegado = delegado; }
    public BigDecimal precio(String sku) { return cache.computeIfAbsent(sku, delegado::precio); }
}
class PreciosConLog implements Precios {                     // decorator 2: logging
    private final Precios delegado;
    PreciosConLog(Precios delegado) { this.delegado = delegado; }
    public BigDecimal precio(String sku) {
        long t0 = System.nanoTime();
        try { return delegado.precio(sku); }
        finally { log.info("precio({}) tardó {} ms", sku, (System.nanoTime() - t0) / 1_000_000); }
    }
}
Precios precios = new PreciosConLog(new PreciosConCache(new PreciosHttp()));   // se apilan`,
  l: "java" },

{ t: "Observer: eventos de dominio en Spring", g: "s",
  x: String.raw`publisher.publishEvent(evento)    @EventListener    @TransactionalEventListener`,
  d: "Observer desacopla quien produce un hecho de quienes reaccionan a él. En Spring: publicas un evento y varios listeners lo reciben sin que el emisor los conozca (enviar correo, actualizar métricas). Con `@TransactionalEventListener(AFTER_COMMIT)` reaccionas solo si la transacción confirmó, evitando correos de una orden que luego se revirtió. Para desacoplar ENTRE servicios se usa el mismo concepto con una cola (Kafka).",
  c: String.raw`record OrdenCreada(String ordenId, String usuarioId) { }

@Service
class OrdenService {
    private final ApplicationEventPublisher publisher;
    OrdenService(ApplicationEventPublisher publisher) { this.publisher = publisher; }

    @Transactional
    public void crear(Orden o) {
        repo.save(o);
        publisher.publishEvent(new OrdenCreada(o.id(), o.usuarioId()));   // no sabe quién escucha
    }
}

@Component
class NotificadorCorreo {
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)    // solo si hizo commit
    void alCrear(OrdenCreada e) { correo.enviarConfirmacion(e.usuarioId()); }
}`,
  l: "java" },

{ t: "Arquitectura hexagonal: estructura de paquetes", g: "s",
  x: String.raw`domain  ·  application  ·  infrastructure   (las dependencias apuntan hacia adentro)`,
  d: "El dominio (reglas del negocio) va en el centro y no depende de nada externo: ni Spring, ni JPA, ni HTTP. La capa de aplicación orquesta los casos de uso. La infraestructura contiene los 'adaptadores': controllers REST (entrada), repositorios JPA y clientes Kafka (salida). Las dependencias siempre apuntan hacia el dominio. Resultado: negocio testeable sin framework y fácil de cambiar de tecnología. Es lo que esperan ver en una prueba técnica de senior.",
  c: String.raw`com.meli.ordenes
├── domain                      entidades, value objects, reglas, PUERTOS (interfaces)
│   ├── Orden.java
│   ├── OrdenId.java
│   └── OrdenRepositorio.java   <- puerto de salida
├── application                 casos de uso
│   ├── CrearOrden.java
│   └── CancelarOrden.java
└── infrastructure              adaptadores (aquí SÍ hay Spring, JPA, Kafka)
    ├── web
    │   └── OrdenController.java        adaptador de entrada (REST)
    ├── persistence
    │   └── OrdenRepositorioJpa.java    adaptador de salida (JPA)
    └── messaging
        └── OrdenEventosKafka.java      adaptador de salida (Kafka)

Regla de oro: domain NO importa org.springframework ni jakarta.persistence.
Prueba rápida: los tests de domain y application corren sin levantar Spring.`,
  l: "text" },

{ t: "Diseño de APIs REST: verbos, códigos y errores", g: "s",
  x: String.raw`recursos en plural · verbos HTTP con significado · códigos de estado correctos`,
  d: "Los recursos son sustantivos en plural (`/ordenes/42`), el verbo expresa la acción. `GET` no modifica; `PUT` y `DELETE` son idempotentes (repetirlos deja el mismo estado), `POST` no lo es (por eso existe el Idempotency-Key). Filtros y paginación van en el query string. Usa códigos precisos: 201 al crear, 204 sin cuerpo, 409 para conflictos, 422 para reglas de negocio, 429 para rate limit. Versiona por URL o por header y mantén un formato de error único.",
  c: String.raw`POST    /ordenes                       201 Created + Location: /ordenes/42     crear
GET     /ordenes/42                    200 | 404                              leer
PUT     /ordenes/42                    200 | 204    idempotente: reemplaza todo el recurso
PATCH   /ordenes/42                    200          cambio parcial
DELETE  /ordenes/42                    204          idempotente
GET     /ordenes?estado=PAGADA&page=0&size=20&sort=creada,desc     filtros + paginación
POST    /ordenes/42/cancelacion        202 | 200    acción que no es un CRUD puro

400 petición mal formada / validación     401 sin autenticar          403 sin permiso
404 no existe                             409 conflicto (versión, duplicado)
422 viola una regla de negocio            429 demasiadas peticiones (+ Retry-After)
500 bug nuestro                           503 dependencia caída o sobrecarga`,
  l: "text" },

{ t: "Retry con backoff exponencial y jitter", g: "s",
  x: String.raw`espera = min(tope, base * 2^(intento-1))  +  aleatorio (jitter)`,
  d: "Reintentar sin cuidado agrava una caída: si mil clientes reintentan al mismo tiempo cada 100 ms, tumban al servicio que intenta recuperarse (retry storm). Buenas prácticas: reintentar SOLO errores transitorios (timeouts, 503), con backoff exponencial para espaciar los intentos, jitter aleatorio para desincronizar a los clientes, un máximo de intentos y que la operación sea idempotente.",
  c: String.raw`static <T> T conReintentos(Callable<T> operacion, int maxIntentos) throws Exception {
    long base = 100, tope = 5_000;
    for (int intento = 1; ; intento++) {
        try {
            return operacion.call();
        } catch (IOException | TimeoutException e) {                  // solo errores transitorios
            if (intento >= maxIntentos) throw e;
            long espera = Math.min(tope, base * (1L << (intento - 1)));            // 100, 200, 400, 800...
            long conJitter = ThreadLocalRandom.current().nextLong(espera / 2, espera + 1);
            Thread.sleep(conJitter);                                  // jitter: no todos a la vez
        }
    }
}
// un 400 o un 404 NO se reintentan: volverán a fallar igual`,
  l: "java" },

{ t: "Circuit breaker con Resilience4j", g: "s",
  x: String.raw`@CircuitBreaker(name = "...", fallbackMethod = "...")   @TimeLimiter   @Bulkhead   @RateLimiter`,
  d: "Si un servicio del que dependes está caído, seguir llamándolo solo acumula hilos esperando. El circuit breaker tiene tres estados: CERRADO (normal), ABIERTO (falla rápido sin llamar, durante un tiempo) y SEMIABIERTO (deja pasar unas pocas llamadas de prueba). Se combina con timeouts, bulkhead (limita concurrencia hacia una dependencia) y un fallback con respuesta degradada. Evita los fallos en cascada.",
  c: String.raw`# application.yml
resilience4j:
  circuitbreaker:
    instances:
      pricing:
        slidingWindowSize: 20                    # evalúa las últimas 20 llamadas
        failureRateThreshold: 50                 # abre si fallan >= 50%
        waitDurationInOpenState: 10s             # abierto 10 s y luego prueba (semiabierto)
        permittedNumberOfCallsInHalfOpenState: 3
  timelimiter:
    instances:
      pricing: { timeoutDuration: 800ms }

// Java
@CircuitBreaker(name = "pricing", fallbackMethod = "precioEnCache")
@Retry(name = "pricing")
public Precio precio(String sku) { return cliente.obtener(sku); }

Precio precioEnCache(String sku, Throwable t) {      // respuesta degradada pero útil
    return cache.getOrDefault(sku, Precio.DESCONOCIDO);
}`,
  l: "text" },

{ t: "Outbox: publicar eventos sin perderlos", g: "s",
  x: String.raw`guardar entidad + evento en la MISMA transacción; otro proceso publica el evento`,
  d: "Problema: guardas la orden en la BD y luego publicas el evento en Kafka; si el proceso muere entre ambos pasos, o pierdes el evento o lo publicas sin orden guardada (no existe una transacción entre BD y broker). Outbox lo resuelve: en la MISMA transacción de BD guardas la orden y una fila en la tabla `outbox`. Un proceso aparte (poller o CDC como Debezium) lee las filas pendientes, las publica y las marca. Da entrega at-least-once, así que los consumidores deben ser idempotentes.",
  c: String.raw`@Transactional
public void crearOrden(Orden o) {
    ordenRepo.save(o);
    outboxRepo.save(new OutboxEvento("OrdenCreada", o.id(), json(o)));   // MISMA transacción
}

// proceso aparte: lee lo pendiente, publica y marca
@Scheduled(fixedDelay = 500)
@Transactional
void publicar() {
    for (OutboxEvento e : outboxRepo.pendientes(100)) {
        kafka.send("ordenes", e.clave(), e.payload()).join();      // si falla, no se marca y se reintenta
        e.marcarPublicado();
    }
}
// puede publicar un evento dos veces (at-least-once) -> el consumidor deduplica por eventId`,
  l: "java" }
];

/* ================= 15. MENSAJERÍA Y PROTOCOLOS ================= */
CONCEPTS[15] = [
{ t: "Kafka: topics, particiones y productor", g: "s",
  x: String.raw`kafka.send(topic, clave, valor)     acks=all     enable.idempotence=true`,
  d: "Un TOPIC se divide en PARTICIONES; cada mensaje tiene un offset dentro de su partición. El orden solo está garantizado DENTRO de una partición, y la clave del mensaje decide la partición (misma clave, misma partición, mismo orden). Por eso usas el id de usuario o de orden como clave. Para no perder mensajes: `acks=all` (esperar a las réplicas) y productor idempotente (evita duplicados por reintentos internos).",
  c: String.raw`# application.yml
spring:
  kafka:
    bootstrap-servers: kafka:9092
    producer:
      acks: all                                  # espera a todas las réplicas sincronizadas
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer
      properties:
        enable.idempotence: true                 # sin duplicados por reintentos del productor
        retries: 2147483647
        delivery.timeout.ms: 30000

// Java
kafka.send("pagos.aprobados", pago.usuarioId(), evento);
// misma clave (usuarioId) -> misma partición -> los eventos de un usuario llegan EN ORDEN
// sin clave: se reparten y el orden global no existe`,
  l: "text" },

{ t: "Consumer groups, offsets y lag", g: "s",
  x: String.raw`@KafkaListener(topics = "...", groupId = "...", concurrency = "3")`,
  d: "Los consumidores de un mismo grupo se REPARTEN las particiones: cada partición la lee solo uno del grupo. Más consumidores que particiones significa que los sobrantes quedan ociosos. Distintos grupos reciben todos los mensajes (cada servicio tiene su grupo). El 'offset' marca hasta dónde leyó el grupo; confirmarlo (commit) DESPUÉS de procesar da entrega at-least-once. El 'lag' (mensajes pendientes) es la métrica clave para saber si el consumidor se queda atrás.",
  c: String.raw`# application.yml
spring.kafka:
  consumer:
    group-id: facturacion
    enable-auto-commit: false                # nosotros confirmamos
    auto-offset-reset: earliest              # sin offset previo: desde el inicio
    max-poll-records: 100
  listener:
    ack-mode: manual

// Java
@KafkaListener(topics = "pagos.aprobados", concurrency = "3")    // 3 hilos (<= nº de particiones)
void alAprobar(ConsumerRecord<String, PagoAprobado> rec, Acknowledgment ack) {
    facturar(rec.value());
    ack.acknowledge();                        // commit DESPUÉS de procesar
}
// si el proceso muere antes del commit, el mensaje se re-entrega: at-least-once
// vigilar el lag:  kafka-consumer-groups.sh --describe --group facturacion`,
  l: "text" },

{ t: "Consumidor idempotente", g: "s",
  x: String.raw`si ya procesé eventId -> ignorar;  si no -> procesar y marcar en la MISMA transacción`,
  d: "Con at-least-once el mismo mensaje puede llegar dos veces (reintento, rebalanceo, caída antes del commit). La defensa es que procesar dos veces dé el mismo resultado: deduplicas por `eventId` guardando los ya procesados en la misma transacción que aplica el efecto. Así el efecto y la marca se confirman juntos o ninguno. Es el complemento obligado de outbox.",
  c: String.raw`@KafkaListener(topics = "pagos.aprobados", groupId = "facturacion")
@Transactional
void alAprobar(PagoAprobado evento, Acknowledgment ack) {
    if (procesados.existsById(evento.eventId())) {       // ya lo hice: ignorar
        ack.acknowledge();
        return;
    }
    facturacion.emitir(evento);                          // efecto
    procesados.save(new EventoProcesado(evento.eventId()));   // marca, MISMA transacción
    ack.acknowledge();                                   // commit del offset al final
}
// la tabla 'procesados' tiene PK en eventId: si dos hilos compiten, uno falla y reintenta`,
  l: "java" },

{ t: "Reintentos y Dead Letter Queue", g: "s",
  x: String.raw`DefaultErrorHandler + DeadLetterPublishingRecoverer  ->  topic.DLT`,
  d: "Un mensaje 'venenoso' (JSON inválido, dato imposible de procesar) puede bloquear la partición para siempre si lo reintentas sin fin. Estrategia: reintentar unas veces con backoff por si el fallo es transitorio y, si sigue fallando, enviarlo a una Dead Letter Queue (DLQ) para revisarlo después, y seguir con el siguiente. Los errores de deserialización o validación NO se reintentan (siempre fallarían).",
  c: String.raw`@Bean
DefaultErrorHandler errorHandler(KafkaTemplate<Object, Object> template) {
    var recoverer = new DeadLetterPublishingRecoverer(template);    // envía a <topic>.DLT

    var backoff = new ExponentialBackOffWithMaxRetries(3);          // 3 reintentos
    backoff.setInitialInterval(500);
    backoff.setMultiplier(2.0);                                     // 500 ms, 1 s, 2 s

    var handler = new DefaultErrorHandler(recoverer, backoff);
    handler.addNotRetryableExceptions(JsonProcessingException.class,
                                      IllegalArgumentException.class);   // venenos: directo a DLT
    return handler;
}
// alerta si la DLT recibe mensajes; y ten un proceso para revisar y re-publicar`,
  l: "java" },

{ t: "HTTP/1.1, HTTP/2 y HTTP/3 en la práctica", g: "s",
  x: String.raw`curl --http1.1 | --http2 | --http3     TCP + TLS  vs  QUIC (UDP)`,
  d: "HTTP/1.1 es texto y maneja una petición a la vez por conexión (otras esperan: head-of-line blocking), por eso se abren varias conexiones. HTTP/2 es binario y MULTIPLEXA muchas peticiones en una sola conexión TCP, con compresión de cabeceras. HTTP/3 corre sobre QUIC (UDP) y evita que un paquete perdido frene todas las peticiones. Todo va sobre TLS: el handshake cuesta, por eso se reutilizan conexiones (keep-alive). WebSocket es bidireccional; SSE es un canal servidor a cliente; gRPC usa HTTP/2 con Protobuf y streaming.",
  c: String.raw`curl -sI --http1.1 https://example.com | head -1     # HTTP/1.1 200
curl -sI --http2   https://example.com | head -1     # HTTP/2 200
curl -sI --http3   https://example.com | head -1     # HTTP/3 200  (si tu curl lo soporta)

# dónde se va el tiempo de una petición:
curl -s -o /dev/null -w "dns:%{time_namelookup} tcp:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer} total:%{time_total}\n" https://example.com

# cuándo cada uno:
#  REST sobre HTTP/2    -> APIs públicas, simple y universal
#  gRPC (HTTP/2)        -> servicio a servicio, contrato fuerte, streaming, baja latencia
#  WebSocket            -> chat, tiempo real en ambas direcciones
#  SSE                  -> el servidor empuja eventos (notificaciones, progreso)`,
  l: "bash" },

{ t: "Back-pressure y Reactive Streams (Flow API)", g: "n", s: "Java 9",
  x: String.raw`Flow.Publisher · Flow.Subscriber · Subscription.request(n)`,
  d: "Back-pressure: que el consumidor lento controle el ritmo del productor para no desbordarse. Reactive Streams lo logra con `request(n)`: el suscriptor PIDE cuántos elementos quiere y el publicador no envía más. Java lo incluye en `java.util.concurrent.Flow` (9); Project Reactor (WebFlux) y RxJava lo implementan. También lo consigues con colas acotadas (`put` bloquea) o con Kafka (el consumidor lee a su ritmo).",
  c: String.raw`class Suscriptor implements Flow.Subscriber<Integer> {
    private Flow.Subscription subscripcion;

    @Override public void onSubscribe(Flow.Subscription s) {
        this.subscripcion = s;
        s.request(1);                              // pido SOLO 1 elemento
    }
    @Override public void onNext(Integer x) {
        procesar(x);                               // trabajo lento
        subscripcion.request(1);                   // pido el siguiente cuando termino
    }
    @Override public void onError(Throwable t) { t.printStackTrace(); }
    @Override public void onComplete() { System.out.println("fin"); }
}

try (var publicador = new SubmissionPublisher<Integer>()) {
    publicador.subscribe(new Suscriptor());
    IntStream.range(0, 100).forEach(publicador::submit);   // bloquea/controla si el suscriptor se atrasa
}`,
  l: "java" },

{ t: "Esquemas y evolución compatible (Avro, Schema Registry)", g: "s",
  x: String.raw`compatibilidad BACKWARD: los consumidores nuevos leen datos viejos`,
  d: "Productores y consumidores se despliegan por separado, así que el formato del mensaje debe evolucionar sin romperlos. Con Avro o Protobuf y un Schema Registry defines reglas de compatibilidad. Cambios seguros: agregar un campo NUEVO con valor por defecto. Cambios que rompen: renombrar o borrar un campo obligatorio, o cambiar su tipo. Con JSON sin esquema pasa lo mismo, solo que lo descubres en producción.",
  c: String.raw`// v1
{"type": "record", "name": "PagoAprobado", "fields": [
  {"name": "eventId", "type": "string"},
  {"name": "monto",   "type": "string"}
]}

// v2 COMPATIBLE: campo nuevo CON default (los consumidores viejos lo ignoran, los nuevos leen datos viejos)
{"type": "record", "name": "PagoAprobado", "fields": [
  {"name": "eventId", "type": "string"},
  {"name": "monto",   "type": "string"},
  {"name": "moneda",  "type": "string", "default": "COP"}
]}

// NO compatible: renombrar 'monto' a 'importe', quitar 'eventId', cambiar 'monto' a int
// buenas prácticas: eventId único, timestamp, versión del esquema, y nunca reutilizar un campo con otro significado`,
  l: "text" }
];

/* ================= 16. OBSERVABILIDAD, CLOUD, DEVOPS ================= */
CONCEPTS[16] = [
{ t: "Logs estructurados con correlation id (MDC)", g: "s",
  x: String.raw`MDC.put("requestId", id)    log.info("texto {}", valor)`,
  d: "Un log útil es estructurado (JSON), tiene un identificador de correlación que viaja con toda la petición y SIN datos sensibles. `MDC` guarda ese contexto por hilo y el formato JSON lo incluye en cada línea, así filtras toda la historia de una petición en un solo query. Usa parámetros `{}` en vez de concatenar (no se construye el texto si el nivel está apagado) y el nivel adecuado: ERROR solo si alguien debe actuar.",
  c: String.raw`@Component
class CorrelationFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String id = Optional.ofNullable(req.getHeader("X-Request-Id")).orElse(UUID.randomUUID().toString());
        MDC.put("requestId", id);                 // aparece en TODOS los logs de esta petición
        res.setHeader("X-Request-Id", id);
        try { chain.doFilter(req, res); }
        finally { MDC.clear(); }                  // el hilo se reutiliza
    }
}

log.info("pago aprobado orderId={} monto={}", orderId, monto);    // parámetros, no concatenación
log.error("falló el cobro orderId={}", orderId, exception);       // excepción como ÚLTIMO argumento
// Spring Boot 3.4+:  logging.structured.format.console: ecs     -> JSON sin configurar Logback
// NUNCA loguear tarjetas, tokens ni contraseñas`,
  l: "java" },

{ t: "Métricas con Micrometer: contadores, timers y método RED", g: "s",
  x: String.raw`Counter · Timer · Gauge · DistributionSummary   (/actuator/prometheus)`,
  d: "Micrometer es la fachada de métricas de Spring (hacia Prometheus, Datadog, etc.). `Counter` solo sube (eventos), `Timer` mide duración y cantidad, `Gauge` un valor que sube y baja (tamaño de cola). El método RED resume un servicio: Rate (peticiones por segundo), Errors (porcentaje de fallos) y Duration (latencia en p50, p95, p99; el promedio engaña). Cuidado con las etiquetas (tags) de alta cardinalidad (user id): revientan el almacén de métricas.",
  c: String.raw`@Component
class PagoMetricas {
    private final Counter aprobados;
    private final Timer latencia;

    PagoMetricas(MeterRegistry registry) {
        aprobados = Counter.builder("pagos.aprobados").tag("pais", "CO").register(registry);
        latencia  = Timer.builder("pagos.latencia")
                .publishPercentiles(0.5, 0.95, 0.99)          // p50, p95, p99
                .register(registry);
    }
    <T> T medir(Supplier<T> operacion) { return latencia.record(operacion); }
    void contarAprobado() { aprobados.increment(); }
}
// RED:  Rate = peticiones/s    Errors = % de 5xx    Duration = p95 y p99
// tags BAJOS: pais, metodo, status.   NUNCA userId, orderId, email (cardinalidad infinita)`,
  l: "java" },

{ t: "Health checks: liveness, readiness y cierre ordenado", g: "s",
  x: String.raw`/actuator/health/liveness   /actuator/health/readiness   server.shutdown=graceful`,
  d: "LIVENESS responde '¿el proceso está vivo?': si falla, Kubernetes REINICIA el pod. READINESS responde '¿puedo recibir tráfico?': si falla, lo SACA del balanceo sin reiniciarlo (arrancando, o con una dependencia caída). Confundirlos es un clásico: meter la BD en liveness puede reiniciar todos los pods cuando la BD se cae. El cierre ordenado (graceful shutdown) termina las peticiones en curso antes de apagar, para no perderlas en un despliegue.",
  c: String.raw`# application.yml
management:
  endpoints.web.exposure.include: health,info,prometheus
  endpoint.health.probes.enabled: true         # expone /liveness y /readiness
server.shutdown: graceful                      # termina las peticiones en curso
spring.lifecycle.timeout-per-shutdown-phase: 20s

# deployment.yaml (Kubernetes)
livenessProbe:
  httpGet: { path: /actuator/health/liveness, port: 8080 }
  periodSeconds: 10          # si falla varias veces: REINICIA el pod
readinessProbe:
  httpGet: { path: /actuator/health/readiness, port: 8080 }
  periodSeconds: 5           # si falla: lo saca del balanceo, no lo reinicia
terminationGracePeriodSeconds: 30`,
  l: "text" },

{ t: "Trazas distribuidas con OpenTelemetry", g: "s",
  x: String.raw`java -javaagent:opentelemetry-javaagent.jar -Dotel.service.name=mi-servicio -jar app.jar`,
  d: "Una traza sigue UNA petición a través de varios servicios: cada paso es un 'span' con duración y atributos, unidos por un trace id que viaja en cabeceras (`traceparent`). Te dice dónde se pierde el tiempo en un flujo de 6 microservicios. El agente de OpenTelemetry instrumenta Spring, JDBC, HTTP y Kafka sin tocar el código; puedes agregar spans manuales para lógica propia. Se exporta a un collector (Jaeger, Tempo, Datadog).",
  c: String.raw`# instrumentación automática: sin cambiar el código
java -javaagent:opentelemetry-javaagent.jar \
     -Dotel.service.name=pagos-api \
     -Dotel.exporter.otlp.endpoint=http://collector:4317 \
     -jar app.jar

// span manual para un tramo de negocio
Span span = tracer.spanBuilder("calcular-comision").startSpan();
try (Scope scope = span.makeCurrent()) {
    span.setAttribute("pais", "CO");               // atributos de baja cardinalidad
    return calcular(orden);
} catch (Exception e) {
    span.recordException(e);
    throw e;
} finally {
    span.end();
}`,
  l: "text" },

{ t: "SLI, SLO y alertas útiles", g: "s",
  x: String.raw`SLI = lo que mides   SLO = el objetivo   error budget = lo que puedes fallar`,
  d: "SLI (indicador): disponibilidad, latencia, tasa de errores. SLO (objetivo): 'el 99,9% de las peticiones responde bien y en menos de 500 ms'. El error budget es lo que te permites fallar (99,9% equivale a unos 43 minutos al mes): si lo agotas, frenas funcionalidades y arreglas estabilidad. Alerta por SÍNTOMAS que sienten los usuarios (errores, latencia) y no por causas (CPU alta), con un runbook que diga qué hacer.",
  c: String.raw`# tasa de errores 5xx en los últimos 5 min (Prometheus)
sum(rate(http_server_requests_seconds_count{status=~"5.."}[5m]))
  /
sum(rate(http_server_requests_seconds_count[5m]))

# latencia p99
histogram_quantile(0.99, sum by (le) (rate(http_server_requests_seconds_bucket[5m])))

# alerta: más de 1% de errores durante 5 minutos
#   expr: error_ratio > 0.01      for: 5m      severity: page
# SLO 99.9% mensual => error budget = 0.1% de 30 días = ~43 minutos`,
  l: "bash" },

{ t: "Kubernetes: requests, limits y autoescalado", g: "s",
  x: String.raw`resources.requests / limits     HorizontalPodAutoscaler     -XX:MaxRAMPercentage=75`,
  d: "`requests` es lo que el scheduler RESERVA para tu pod; `limits` es el tope. Si pasas el límite de memoria te matan (OOMKilled). En Java, fija el heap como porcentaje de la memoria del contenedor para que la JVM respete el límite (deja margen: además del heap hay metaspace, hilos y buffers). El HPA agrega o quita réplicas según CPU o métricas propias; el servicio debe ser stateless para escalar horizontalmente.",
  c: String.raw`# deployment.yaml
containers:
  - name: pagos-api
    image: registry/pagos-api:1.4.2
    env:
      - name: JAVA_TOOL_OPTIONS
        value: "-XX:MaxRAMPercentage=75"       # heap = 75% de la memoria del contenedor
    resources:
      requests: { cpu: "500m", memory: "768Mi" }   # lo que se reserva
      limits:   { memory: "1Gi" }                  # si se pasa: OOMKilled

# hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
spec:
  minReplicas: 3                                   # nunca menos de 3 (alta disponibilidad)
  maxReplicas: 20
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 70 } }`,
  l: "text" }
];

/* ================= 17. TESTING ================= */
CONCEPTS[17] = [
{ t: "JUnit 5: estructura, Arrange-Act-Assert y @Nested", g: "n",
  x: String.raw`@Test  @BeforeEach  @DisplayName  assertEquals  assertThrows  assertAll  @Nested`,
  d: "Pirámide de tests: muchos unitarios (rápidos, sin I/O), algunos de integración y pocos end-to-end. Cada test sigue Arrange (preparar), Act (ejecutar), Assert (verificar), prueba UNA cosa y su nombre cuenta el comportamiento. `@BeforeEach` prepara el estado, `assertThrows` verifica excepciones y `@Nested` agrupa escenarios ('cuando el carrito está vacío').",
  c: String.raw`class CarritoTest {
    private Carrito carrito;

    @BeforeEach
    void preparar() { carrito = new Carrito(); }

    @Test
    @DisplayName("el total suma los precios de los items")
    void totalSumaLosItems() {
        // Arrange
        carrito.agregar(new Item("A", new BigDecimal("10.00")));
        carrito.agregar(new Item("B", new BigDecimal("5.50")));
        // Act
        BigDecimal total = carrito.total();
        // Assert
        assertEquals(new BigDecimal("15.50"), total);
    }

    @Test
    void rechazaPrecioNegativo() {
        var ex = assertThrows(IllegalArgumentException.class,
                () -> new Item("A", new BigDecimal("-1")));
        assertEquals("precio < 0", ex.getMessage());
    }

    @Nested
    class CuandoEstaVacio {
        @Test void totalEsCero() { assertEquals(0, BigDecimal.ZERO.compareTo(carrito.total())); }
    }
}`,
  l: "java" },

{ t: "Tests parametrizados", g: "n",
  x: String.raw`@ParameterizedTest  @CsvSource  @MethodSource  @ValueSource  @EnumSource`,
  d: "En vez de copiar un test con distintos datos, lo escribes una vez y le pasas una tabla de casos. `@CsvSource` para filas cortas, `@ValueSource` para un solo parámetro, `@MethodSource` para casos complejos y `@EnumSource` para todos los valores de un enum. Cada fila se reporta como un test separado, y así cubres los casos borde sin duplicar código.",
  c: String.raw`@ParameterizedTest(name = "{0} con {1} de descuento = {2}")
@CsvSource({
    "100, 0.10, 90.00",
    "200, 0.25, 150.00",
    "0,   0.50, 0.00"
})
void aplicaDescuento(BigDecimal precio, BigDecimal pct, BigDecimal esperado) {
    assertThat(calculadora.aplicar(precio, pct)).isEqualByComparingTo(esperado);
}

@ParameterizedTest
@ValueSource(strings = {"", " ", "   "})
void rechazaTitulosVacios(String titulo) {
    assertThrows(IllegalArgumentException.class, () -> new Item(titulo, BigDecimal.ONE));
}

@ParameterizedTest
@MethodSource("casosBorde")
void sumaCasosBorde(List<Integer> entrada, int esperado) { assertEquals(esperado, suma(entrada)); }
static Stream<Arguments> casosBorde() {
    return Stream.of(Arguments.of(List.of(), 0), Arguments.of(List.of(5), 5), Arguments.of(List.of(1, -1), 0));
}`,
  l: "java" },

{ t: "Mockito: when, verify y ArgumentCaptor", g: "n",
  x: String.raw`@Mock  @InjectMocks  when(...).thenReturn(...)  verify(mock).metodo(...)  ArgumentCaptor`,
  d: "Mockito reemplaza dependencias reales por dobles para probar una clase aislada. Mock: objeto falso del que verificas llamadas. Stub: devuelve respuestas fijas. Spy: objeto real parcialmente espiado. Fake: implementación simple de verdad (repositorio en memoria). Verifica COMPORTAMIENTO relevante (se guardó, no se llamó al gateway) y no cada detalle interno, o tus tests se rompen con cada refactor. No mockees lo que no es tuyo (cliente HTTP, JPA): usa Testcontainers.",
  c: String.raw`@ExtendWith(MockitoExtension.class)
class PagoServiceTest {
    @Mock PagoRepository repo;
    @Mock Gateway gateway;
    @InjectMocks PagoService service;

    @Test
    void guardaElPagoAprobado() {
        when(gateway.cobrar(any())).thenReturn(new Respuesta("OK"));       // stub

        service.pagar(new PagoReq("A1", BigDecimal.TEN));

        var captor = ArgumentCaptor.forClass(Pago.class);
        verify(repo).save(captor.capture());                                // se guardó una vez
        assertEquals("APROBADO", captor.getValue().estado());
    }

    @Test
    void noGuardaSiElGatewayFalla() {
        when(gateway.cobrar(any())).thenThrow(new GatewayException("timeout"));

        assertThrows(PagoRechazadoException.class, () -> service.pagar(new PagoReq("A1", BigDecimal.TEN)));
        verify(repo, never()).save(any());                                  // NO se guardó nada
    }
}`,
  l: "java" },

{ t: "AssertJ: aserciones legibles", g: "n",
  x: String.raw`assertThat(x).isEqualTo(...)  .contains(...)  .extracting(...)  assertThatThrownBy(...)`,
  d: "AssertJ ofrece aserciones fluidas con mensajes de error mucho más claros que `assertEquals`. Para listas (`hasSize`, `contains`, `containsExactly`, `filteredOn`, `extracting`), para `BigDecimal` (`isEqualByComparingTo`, que ignora la escala) y para excepciones. Cuando falla, te dice qué esperaba y qué obtuvo, sin descifrar nada.",
  c: String.raw`assertThat(nombres).hasSize(3).contains("ana").doesNotContain("x");
assertThat(nombres).containsExactlyInAnyOrder("luis", "ana", "bea");

assertThat(total).isEqualByComparingTo("15.50");             // ignora la escala (15.5 == 15.50)

assertThat(personas)
        .filteredOn(p -> p.edad() >= 18)
        .extracting(Persona::nombre)
        .containsExactly("Ana", "Luis");

assertThat(orden)
        .extracting(Orden::estado, Orden::total)
        .containsExactly("PAGADA", new BigDecimal("30.00"));

assertThatThrownBy(() -> service.reservar("A1", 99))
        .isInstanceOf(SinStockException.class)
        .hasMessageContaining("A1");

assertThat(optional).isPresent().get().extracting(Item::id).isEqualTo("1");`,
  l: "java" },

{ t: "@WebMvcTest: probar el controller aislado", g: "s",
  x: String.raw`@WebMvcTest(Controller.class)  MockMvc  @MockitoBean`,
  d: "Los 'slices' de Spring levantan solo una parte de la aplicación: `@WebMvcTest` carga únicamente la capa web (controllers, validación, serialización JSON) y reemplaza los servicios por mocks. Es rápido y prueba lo que importa del controller: rutas, códigos de estado, validación y forma del JSON. `@MockitoBean` (Spring 6.2 / Boot 3.4+) reemplaza al antiguo `@MockBean`. Elige siempre el slice más pequeño que pruebe lo que necesitas.",
  c: String.raw`@WebMvcTest(ItemController.class)
class ItemControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean ItemService service;               // Boot 3.4+ (antes @MockBean)

    @Test
    void devuelve404SiNoExiste() throws Exception {
        when(service.buscar("x")).thenReturn(Optional.empty());

        mvc.perform(get("/items/x"))
           .andExpect(status().isNotFound());
    }

    @Test
    void rechazaPrecioNegativo() throws Exception {
        mvc.perform(post("/items")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"titulo": "Zapatos", "precio": -5}
                        """))
           .andExpect(status().isBadRequest())
           .andExpect(jsonPath("$.campos.precio").exists());
    }
}`,
  l: "java" },

{ t: "Testcontainers: integración con la BD real", g: "n",
  x: String.raw`@Testcontainers  @Container  @ServiceConnection  PostgreSQLContainer`,
  d: "Probar con H2 en memoria miente: tiene otro SQL, otros tipos y otro comportamiento de índices y bloqueos. Testcontainers levanta Postgres, Kafka o Redis REALES en Docker durante el test y los destruye al terminar. Con `@ServiceConnection` (Boot 3.1+) Spring se conecta solo sin configurar URLs. Es la forma de probar consultas, migraciones y repositorios con la tecnología de producción.",
  c: String.raw`@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)   // no usar H2
@Testcontainers
class ItemRepositoryIT {

    @Container
    @ServiceConnection                                  // Spring toma la URL del contenedor
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16");

    @Autowired ItemRepository repo;

    @Test
    void buscaItemsDeUnVendedor() {
        repo.save(new Item("Zapatos", new BigDecimal("50.00"), 7L));
        repo.save(new Item("Gorra",   new BigDecimal("10.00"), 8L));

        var resultado = repo.findByVendedorId(7L);

        assertThat(resultado).extracting(Item::getTitulo).containsExactly("Zapatos");
    }
}`,
  l: "java" },

{ t: "Tests deterministas: Clock, Awaitility y datos controlados", g: "s",
  x: String.raw`Clock.fixed(...)   await().atMost(...).untilAsserted(...)`,
  d: "Un test flaky (a veces pasa, a veces falla) es peor que no tener test. Causas típicas: depender del reloj real (inyecta `Clock`), usar `Thread.sleep` para esperar procesos asíncronos (usa Awaitility, que reintenta hasta que se cumpla o se acabe el plazo), orden de ejecución entre tests y datos compartidos. Cada test crea sus datos y no depende de otro.",
  c: String.raw`// 1) Tiempo congelado
var reloj = Clock.fixed(Instant.parse("2026-12-14T10:00:00Z"), ZoneOffset.UTC);
var servicio = new CuponService(reloj);
assertFalse(servicio.vigente(cuponVencidoElDia13));

// 2) Asincronía: Awaitility en lugar de Thread.sleep
publicador.publicar(new PagoAprobado("e-1", "A1"));
await().atMost(5, TimeUnit.SECONDS)
       .pollInterval(100, TimeUnit.MILLISECONDS)
       .untilAsserted(() -> assertThat(facturaRepo.count()).isEqualTo(1));

// 3) Cada test crea sus datos y no depende del orden
@BeforeEach void limpiar() { repo.deleteAll(); }

// cobertura (JaCoCo) mide líneas ejecutadas, no calidad: un test sin asserts cubre 100%.
// mutation testing (PIT) cambia el código a propósito y comprueba que algún test falle.`,
  l: "java" }
];
