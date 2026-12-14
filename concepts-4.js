window.CONCEPTS = window.CONCEPTS || {};

/* ================= 18. ALGORITMOS Y LIVE CODING ================= */
CONCEPTS[18] = [
{ t: "Dos punteros", g: "s",
  x: String.raw`int i = 0, j = arr.length - 1;  while (i < j) { ... i++ o j-- ... }`,
  d: "Dos índices que recorren el arreglo desde los extremos (o a distinta velocidad) evitan un doble bucle O(n²) y lo dejan en O(n). Sirve en arreglos ORDENADOS (par con suma objetivo), para invertir, para detectar palíndromos y para quitar duplicados en sitio. Pregúntate: ¿puedo descartar un lado según una comparación?",
  c: String.raw`// ¿hay dos números que sumen 'objetivo'? (arreglo ordenado)
static boolean haySuma(int[] a, int objetivo) {
    int i = 0, j = a.length - 1;
    while (i < j) {
        int suma = a[i] + a[j];
        if (suma == objetivo) return true;
        if (suma < objetivo) i++;      // necesito más: avanzo el menor
        else j--;                      // me pasé: retrocedo el mayor
    }
    return false;
}
// palíndromo ignorando mayúsculas y símbolos
static boolean esPalindromo(String s) {
    int i = 0, j = s.length() - 1;
    while (i < j) {
        while (i < j && !Character.isLetterOrDigit(s.charAt(i))) i++;
        while (i < j && !Character.isLetterOrDigit(s.charAt(j))) j--;
        if (Character.toLowerCase(s.charAt(i++)) != Character.toLowerCase(s.charAt(j--))) return false;
    }
    return true;
}`,
  l: "java" },

{ t: "Ventana deslizante", g: "s",
  x: String.raw`for (int fin = 0; fin < n; fin++) { agregar(fin); while (invalida) quitar(inicio++); }`,
  d: "Mantienes una ventana [inicio, fin] que crece por la derecha y se encoge por la izquierda cuando deja de cumplir la condición. Cada elemento entra y sale una sola vez: O(n). Úsalo para 'subcadena más larga sin repetidos', 'suma máxima de k elementos consecutivos' o 'subarreglo más corto con suma >= S'.",
  c: String.raw`// longitud de la subcadena más larga SIN caracteres repetidos
static int sinRepetidos(String s) {
    Map<Character, Integer> ultimo = new HashMap<>();   // char -> última posición
    int mejor = 0, inicio = 0;
    for (int fin = 0; fin < s.length(); fin++) {
        char c = s.charAt(fin);
        if (ultimo.containsKey(c) && ultimo.get(c) >= inicio) {
            inicio = ultimo.get(c) + 1;                 // salta pasado el repetido
        }
        ultimo.put(c, fin);
        mejor = Math.max(mejor, fin - inicio + 1);
    }
    return mejor;
}
// suma máxima de k elementos consecutivos (ventana de tamaño fijo)
static int maxSuma(int[] a, int k) {
    int suma = 0, mejor;
    for (int i = 0; i < k; i++) suma += a[i];
    mejor = suma;
    for (int i = k; i < a.length; i++) { suma += a[i] - a[i - k]; mejor = Math.max(mejor, suma); }
    return mejor;
}`,
  l: "java" },

{ t: "Two Sum con HashMap", g: "s",
  x: String.raw`Map<Integer,Integer> visto = new HashMap<>();   visto.get(objetivo - x)`,
  d: "El problema más preguntado. La solución ingenua con dos bucles es O(n²). Con un mapa de 'valor a índice' lo resuelves en UNA pasada O(n): para cada número buscas si ya viste su complemento. Es la plantilla de todo problema de 'encontrar un par' o 'contar ocurrencias previas'. Explica la complejidad en tiempo y en memoria (O(n) extra).",
  c: String.raw`static int[] dosSuma(int[] nums, int objetivo) {
    Map<Integer, Integer> visto = new HashMap<>();       // valor -> índice
    for (int i = 0; i < nums.length; i++) {
        int complemento = objetivo - nums[i];
        Integer j = visto.get(complemento);
        if (j != null) return new int[] { j, i };         // ya vi el que me completa
        visto.put(nums[i], i);                            // guardo DESPUÉS de buscar (no usar el mismo dos veces)
    }
    return new int[0];
}
// variante: contar subarreglos con suma K (prefijos)
static int subarreglosConSuma(int[] a, int k) {
    Map<Integer, Integer> prefijos = new HashMap<>();
    prefijos.put(0, 1);
    int suma = 0, total = 0;
    for (int x : a) {
        suma += x;
        total += prefijos.getOrDefault(suma - k, 0);
        prefijos.merge(suma, 1, Integer::sum);
    }
    return total;
}`,
  l: "java" },

{ t: "BFS en una cuadrícula", g: "s",
  x: String.raw`Deque<int[]> cola = new ArrayDeque<>();  cola.offer(inicio);  while (!cola.isEmpty()) { ... }`,
  d: "La búsqueda en anchura explora por 'capas' y por eso encuentra el CAMINO MÁS CORTO cuando todos los pasos cuestan lo mismo. Usa una cola (`ArrayDeque`) y un conjunto de visitados, que marcas AL ENCOLAR (no al sacar) para no encolar dos veces. En una cuadrícula los vecinos son los cuatro movimientos. Complejidad O(filas * columnas). DFS (pila o recursión) sirve para recorrer o contar componentes, no para el camino más corto.",
  c: String.raw`static int caminoMasCorto(char[][] mapa, int[] inicio, int[] meta) {
    int filas = mapa.length, cols = mapa[0].length;
    int[][] dirs = { {1,0}, {-1,0}, {0,1}, {0,-1} };
    boolean[][] visto = new boolean[filas][cols];
    Deque<int[]> cola = new ArrayDeque<>();
    cola.offer(new int[] { inicio[0], inicio[1], 0 });          // fila, columna, pasos
    visto[inicio[0]][inicio[1]] = true;                         // marcar AL ENCOLAR

    while (!cola.isEmpty()) {
        int[] cur = cola.poll();
        if (cur[0] == meta[0] && cur[1] == meta[1]) return cur[2];
        for (int[] d : dirs) {
            int f = cur[0] + d[0], c = cur[1] + d[1];
            if (f < 0 || c < 0 || f >= filas || c >= cols) continue;   // fuera del mapa
            if (visto[f][c] || mapa[f][c] == '#') continue;            // visitado o pared
            visto[f][c] = true;
            cola.offer(new int[] { f, c, cur[2] + 1 });
        }
    }
    return -1;                                                  // sin camino
}`,
  l: "java" },

{ t: "Búsqueda binaria", g: "s",
  x: String.raw`int lo = 0, hi = n - 1;  while (lo <= hi) { int mid = lo + (hi - lo) / 2; ... }`,
  d: "Sobre datos ORDENADOS descartas la mitad en cada paso: O(log n). Los errores típicos: calcular `(lo + hi) / 2` (puede desbordar: usa `lo + (hi - lo) / 2`), confundir `<` con `<=`, y no avanzar `lo` o `hi` (bucle infinito). Más allá del arreglo, sirve para 'buscar la respuesta mínima que cumple una condición' (capacidad mínima, velocidad mínima). La biblioteca ya trae `Arrays.binarySearch` y `Collections.binarySearch`.",
  c: String.raw`static int buscar(int[] a, int x) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;           // evita el desbordamiento de (lo + hi)
        if (a[mid] == x) return mid;
        if (a[mid] < x) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
// "búsqueda binaria sobre la respuesta": menor capacidad que permite enviar todo en 'dias' días
static int capacidadMinima(int[] pesos, int dias) {
    int lo = Arrays.stream(pesos).max().getAsInt();      // al menos el paquete más pesado
    int hi = Arrays.stream(pesos).sum();                 // a lo sumo todo en un día
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (alcanza(pesos, dias, mid)) hi = mid;         // sirve: busco una menor
        else lo = mid + 1;                               // no sirve: necesito más
    }
    return lo;
}`,
  l: "java" },

{ t: "Top-K con un heap", g: "s",
  x: String.raw`PriorityQueue<T> heap = new PriorityQueue<>(k + 1);   offer(x); if (size() > k) poll();`,
  d: "Para los K mayores de N elementos NO ordenes todo (O(n log n)): mantén un min-heap de tamaño K y expulsa el menor cuando se pase. Cuesta O(n log k) y memoria O(k), además sirve para flujos infinitos. Se invierte la lógica: para los K MAYORES usas un heap de MENORES. Pregunta típica: las K palabras más frecuentes (primero cuentas con un mapa).",
  c: String.raw`// los K números mayores
static List<Integer> topK(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();          // min-heap
    for (int n : nums) {
        heap.offer(n);
        if (heap.size() > k) heap.poll();                         // saca el menor: quedan los K mayores
    }
    return new ArrayList<>(heap);
}
// las K palabras más frecuentes
static List<String> masFrecuentes(List<String> palabras, int k) {
    Map<String, Integer> conteo = new HashMap<>();
    palabras.forEach(w -> conteo.merge(w, 1, Integer::sum));
    PriorityQueue<Map.Entry<String, Integer>> heap =
            new PriorityQueue<>(Map.Entry.comparingByValue());     // menor frecuencia arriba
    for (var e : conteo.entrySet()) {
        heap.offer(e);
        if (heap.size() > k) heap.poll();
    }
    return heap.stream().sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
               .map(Map.Entry::getKey).toList();
}`,
  l: "java" },

{ t: "Programación dinámica: cambio de monedas", g: "s",
  x: String.raw`dp[i] = mejor respuesta para el subproblema i, construida con subproblemas más pequeños`,
  d: "DP aplica cuando el problema tiene subproblemas que se REPITEN y una solución óptima construida con soluciones óptimas de partes (subestructura). Pasos para explicarlo en una entrevista: 1) define qué significa `dp[i]`, 2) escribe la recurrencia, 3) el caso base, 4) el orden de llenado, 5) la complejidad. Alternativa: recursión con memoización (`Map`). Aquí: el mínimo de monedas para llegar a un monto.",
  c: String.raw`// dp[m] = mínimo de monedas para sumar m   (si es imposible: infinito)
static int minMonedas(int[] monedas, int monto) {
    int[] dp = new int[monto + 1];
    Arrays.fill(dp, monto + 1);          // "infinito" (nunca se necesitan más de 'monto' monedas)
    dp[0] = 0;                           // caso base: 0 monedas para sumar 0
    for (int m = 1; m <= monto; m++) {
        for (int moneda : monedas) {
            if (moneda <= m) dp[m] = Math.min(dp[m], dp[m - moneda] + 1);   // recurrencia
        }
    }
    return dp[monto] > monto ? -1 : dp[monto];
}
// Tiempo O(monto * monedas), memoria O(monto)
minMonedas(new int[] {1, 5, 10}, 27);    // 5  (10 + 10 + 5 + 1 + 1)

// Fibonacci con memoización
static long fib(int n, Map<Integer, Long> memo) {
    if (n < 2) return n;
    return memo.computeIfAbsent(n, k -> fib(k - 1, memo) + fib(k - 2, memo));   // ojo: ConcurrentModification en HashMap
}`,
  l: "java", w: "computeIfAbsent recursivo sobre HashMap lanza ConcurrentModificationException. Usa un arreglo o un if con get/put." },

{ t: "Pila: paréntesis balanceados e intervalos", g: "s",
  x: String.raw`Deque<Character> pila = new ArrayDeque<>();  push · pop · peek`,
  d: "La pila resuelve todo lo que tiene estructura 'lo último que abrí es lo primero que cierro': paréntesis, evaluación de expresiones, deshacer. Se usa `ArrayDeque`, no `Stack`. Verifica que no esté vacía antes de `pop`. Parentesis es una pregunta clásica que prueba también casos borde: cadena vacía, solo cierres, sobran aperturas.",
  c: String.raw`static boolean balanceado(String s) {
    Deque<Character> pila = new ArrayDeque<>();
    Map<Character, Character> pares = Map.of(')', '(', ']', '[', '}', '{');
    for (char c : s.toCharArray()) {
        if (pares.containsValue(c)) {
            pila.push(c);                                     // apertura
        } else if (pares.containsKey(c)) {
            if (pila.isEmpty() || pila.pop() != pares.get(c)) return false;   // cierre sin pareja
        }
    }
    return pila.isEmpty();                                    // no deben sobrar aperturas
}
balanceado("{[()]}");    // true
balanceado("([)]");      // false
balanceado("((");        // false

// unir intervalos solapados: ordenar y recorrer
static List<int[]> unir(int[][] intervalos) {
    Arrays.sort(intervalos, Comparator.comparingInt(i -> i[0]));
    List<int[]> res = new ArrayList<>();
    for (int[] cur : intervalos) {
        if (res.isEmpty() || res.get(res.size() - 1)[1] < cur[0]) res.add(cur);
        else res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], cur[1]);
    }
    return res;
}`,
  l: "java" },

{ t: "Diseñar una clase en vivo: LRU Cache", g: "s",
  x: String.raw`get(k) O(1)  ·  put(k, v) O(1)  ·  expulsa el menos usado al pasar la capacidad`,
  d: "Es el ejercicio de 'diseña una estructura' más repetido. Hay dos soluciones: la corta con `LinkedHashMap` (la de la tarjeta de colecciones) y la 'de cero', que combina un `HashMap` (acceso O(1)) con una lista doblemente enlazada (orden de uso, mover y quitar en O(1)). Muestra la corta primero y, si lo piden, la completa. Aclara si debe ser thread-safe.",
  c: String.raw`class LRUCache<K, V> {
    private class Nodo { K k; V v; Nodo prev, next; Nodo(K k, V v) { this.k = k; this.v = v; } }

    private final int capacidad;
    private final Map<K, Nodo> indice = new HashMap<>();
    private final Nodo cabeza = new Nodo(null, null), cola = new Nodo(null, null);   // centinelas

    LRUCache(int capacidad) {
        this.capacidad = capacidad;
        cabeza.next = cola; cola.prev = cabeza;
    }
    V get(K k) {
        Nodo n = indice.get(k);
        if (n == null) return null;
        sacar(n); alFrente(n);                       // lo marco como el más reciente
        return n.v;
    }
    void put(K k, V v) {
        Nodo n = indice.get(k);
        if (n != null) { n.v = v; sacar(n); alFrente(n); return; }
        if (indice.size() == capacidad) {            // expulsar el menos usado (antes de la cola)
            Nodo viejo = cola.prev;
            sacar(viejo); indice.remove(viejo.k);
        }
        n = new Nodo(k, v);
        indice.put(k, n); alFrente(n);
    }
    private void sacar(Nodo n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void alFrente(Nodo n) { n.next = cabeza.next; n.prev = cabeza; cabeza.next.prev = n; cabeza.next = n; }
}`,
  l: "java" },

{ t: "Cómo resolver un problema en voz alta (guion de 5 pasos)", g: "s",
  x: String.raw`aclarar · ejemplo · fuerza bruta · optimizar · probar casos borde`,
  d: "Lo que evalúan en una sesión en vivo es tu proceso, no solo el resultado. 1) ACLARA el enunciado y las restricciones (tamaño, duplicados, vacío, negativos). 2) Haz un ejemplo pequeño a mano. 3) Di la solución de fuerza bruta y su costo. 4) Optimiza explicando qué estructura usas y por qué. 5) Codifica con nombres claros y PRUEBA con casos borde. Comunica la complejidad en tiempo y espacio al final. Si te atascas, piensa en voz alta: te ayudarán.",
  c: String.raw`// Plantilla mental (di esto en voz alta):
// 1. "¿El arreglo puede venir vacío o con negativos? ¿Hay duplicados? ¿Tamaño máximo?"
// 2. "Con [2, 7, 11, 15] y objetivo 9 la respuesta sería los índices 0 y 1."
// 3. "Fuerza bruta: dos bucles, O(n²) tiempo, O(1) memoria."
// 4. "Mejoro con un HashMap de complemento: O(n) tiempo, O(n) memoria. Cambio memoria por tiempo."
// 5. Escribo el código y pruebo: []  [5]  [3, 3] con objetivo 6  y sin solución.

// Casos borde que SIEMPRE revisar:
//  - entrada vacía o null          - un solo elemento
//  - todos iguales / duplicados    - números negativos y cero
//  - desbordamiento (int vs long)  - entrada enorme (¿cabe en memoria? ¿tiempo?)
// Con IA permitida: úsala para generar casos de prueba, pero EXPLICA cada línea que aceptes.`,
  l: "java" }
];

/* ================= 19. SYSTEM DESIGN ================= */
CONCEPTS[19] = [
{ t: "Estimaciones rápidas (back-of-envelope)", g: "s",
  x: String.raw`QPS = peticiones por día / 86.400     almacenamiento = registros * tamaño * retención`,
  d: "Antes de dibujar cajas, dimensiona. Un día tiene ~100.000 segundos (86.400), así que 100 millones de peticiones al día son unas 1.000 por segundo (QPS) en promedio; el pico suele ser 2 a 10 veces eso. Estima también escritura vs lectura, almacenamiento y ancho de banda. No busca precisión: busca saber si una sola BD aguanta o hay que particionar y cachear.",
  c: String.raw`// Acortador de URLs: 100 millones de URLs nuevas por mes, lectura 100x la escritura
escrituras/s = 100.000.000 / (30 * 86.400)     ~ 40/s   (pico ~ 400/s)
lecturas/s   = 40 * 100                          ~ 4.000/s (pico ~ 40.000/s)

almacenamiento (5 años) = 100M * 12 * 5 = 6.000M de URLs
                        * 500 bytes c/u         ~ 3 TB          -> cabe en una BD particionada

ancho de banda de lectura = 4.000/s * 500 B     ~ 2 MB/s        -> trivial

// conclusión para el diseño: lecturas >> escrituras => CACHÉ (Redis) delante de la BD,
// réplicas de lectura, y la clave primaria debe repartir bien (hash) al particionar.`,
  l: "text" },

{ t: "Acortador de URLs: generar el código corto (base62)", g: "s",
  x: String.raw`id numérico único -> base62 -> código corto (a-zA-Z0-9)`,
  d: "Una forma robusta es un id numérico único (secuencia de BD, o un generador distribuido tipo Snowflake) convertido a base62: 7 caracteres dan 62^7 = ~3,5 billones de combinaciones. Evita el hash aleatorio truncado (colisiones: hay que reintentar) y los ids secuenciales visibles si no quieres que adivinen enlaces (mezcla o cifra el id). Redirección: 301 (permanente, cacheable por el navegador, menos tráfico) o 302 (permite contar clics).",
  c: String.raw`private static final String ALFABETO = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

static String aBase62(long id) {
    if (id == 0) return "0";
    var sb = new StringBuilder();
    while (id > 0) {
        sb.append(ALFABETO.charAt((int) (id % 62)));
        id /= 62;
    }
    return sb.reverse().toString();
}
static long deBase62(String codigo) {
    long id = 0;
    for (char c : codigo.toCharArray()) id = id * 62 + ALFABETO.indexOf(c);
    return id;
}
aBase62(125L);          // "21"
deBase62("21");         // 125

// flujo: POST /urls {largo} -> id = secuencia.next() -> guarda (id, largo) -> responde base62(id)
//        GET /{codigo}      -> id = deBase62(codigo) -> caché -> BD -> 302 Location: largo`,
  l: "java" },

{ t: "Rate limiter: token bucket", g: "s",
  x: String.raw`tokens += (ahora - ultimo) * tasa;   if (tokens >= 1) { tokens--; permitir }`,
  d: "Limita cuántas peticiones por segundo acepta un cliente. El token bucket tiene una cubeta con capacidad N que se rellena a tasa constante; cada petición consume un token y sin tokens se rechaza (429). Permite ráfagas de hasta N. Alternativas: fixed window (simple pero deja pasar el doble en el borde), sliding window (más justo y más caro). En un sistema distribuido el estado vive en Redis con un script Lua atómico, y la clave es el usuario o la API key.",
  c: String.raw`class TokenBucket {
    private final long capacidad;
    private final double tokensPorSegundo;
    private double tokens;
    private long ultimoRelleno = System.nanoTime();

    TokenBucket(long capacidad, double tokensPorSegundo) {
        this.capacidad = capacidad;
        this.tokensPorSegundo = tokensPorSegundo;
        this.tokens = capacidad;
    }
    synchronized boolean permitir() {
        long ahora = System.nanoTime();
        double segundos = (ahora - ultimoRelleno) / 1_000_000_000.0;
        tokens = Math.min(capacidad, tokens + segundos * tokensPorSegundo);   // rellenar
        ultimoRelleno = ahora;
        if (tokens >= 1) { tokens -= 1; return true; }
        return false;                                  // responder 429 + Retry-After
    }
}
var limite = new TokenBucket(10, 5);        // ráfaga de 10, luego 5 por segundo
// distribuido: Redis + script Lua para leer y actualizar el bucket en UNA operación atómica`,
  l: "java" },

{ t: "Hash consistente", g: "s",
  x: String.raw`anillo ordenado de hashes (TreeMap) + nodos virtuales`,
  d: "Con `hash(clave) % N` al agregar o quitar un servidor se reubican casi TODAS las claves. El hash consistente coloca nodos y claves en un anillo: cada clave va al primer nodo que encuentra siguiendo el anillo, y al cambiar un nodo solo se mueve una fracción (1/N). Los nodos virtuales (varios puntos por servidor) reparten la carga de forma pareja. Se usa en cachés distribuidos, bases tipo Dynamo/Cassandra y balanceadores.",
  c: String.raw`class AnilloConsistente {
    private final TreeMap<Integer, String> anillo = new TreeMap<>();
    private final int virtuales;

    AnilloConsistente(int virtuales) { this.virtuales = virtuales; }

    void agregar(String nodo) {
        for (int i = 0; i < virtuales; i++) anillo.put(hash(nodo + "#" + i), nodo);
    }
    void quitar(String nodo) {
        for (int i = 0; i < virtuales; i++) anillo.remove(hash(nodo + "#" + i));
    }
    String nodoPara(String clave) {
        if (anillo.isEmpty()) throw new IllegalStateException("sin nodos");
        Map.Entry<Integer, String> e = anillo.ceilingEntry(hash(clave));   // el siguiente en el anillo
        return (e != null ? e : anillo.firstEntry()).getValue();           // si no hay, vuelve al inicio
    }
    private int hash(String s) { return s.hashCode() & 0x7fffffff; }       // en serio: MurmurHash o similar
}`,
  l: "java" },

{ t: "Plantilla de diseño de sistemas y trade-offs", g: "s",
  x: String.raw`requisitos -> estimaciones -> API -> modelo de datos -> diagrama -> cuellos de botella -> trade-offs`,
  d: "En 45 minutos no dibujes de inmediato. Orden recomendado: 1) requisitos funcionales y NO funcionales (latencia, disponibilidad, consistencia), 2) estimaciones, 3) API y modelo de datos, 4) diagrama simple (cliente, balanceador, servicios, caché, BD, cola), 5) profundiza en lo más difícil, 6) cuellos de botella, fallos y observabilidad. Cada decisión viene con su trade-off: consistencia vs disponibilidad (CAP), SQL vs NoSQL, síncrono vs por eventos, caché y su invalidación.",
  c: String.raw`1. Requisitos          ¿qué hace? ¿cuántos usuarios? ¿lectura o escritura? ¿consistencia estricta o eventual?
2. Estimaciones        QPS, almacenamiento, ancho de banda (¿cabe en una BD?)
3. API                 POST /ordenes   GET /ordenes/{id}   (idempotencia, paginación, versionado)
4. Datos               tablas/colecciones, claves, índices, cómo se particiona (shard key)
5. Diagrama            cliente -> LB -> servicio (stateless xN) -> caché -> BD (primaria + réplicas)
                                              \-> cola/Kafka -> workers -> notificaciones
6. Profundizar         el punto crítico: el stock, el pago, el ranking
7. Fallos              timeouts, reintentos con backoff, circuit breaker, DLQ, degradación elegante
8. Observabilidad      métricas RED, logs con correlation id, trazas, alertas por SLO
9. Trade-offs          di en voz alta qué sacrificas y por qué (siempre hay uno)

// Preguntas que conviene hacer al inicio: ¿picos de tráfico? ¿multi-región? ¿qué pasa si se duplica un evento?`,
  l: "text" }
];

/* ================= 20. IA, MCP, SPRING AI ================= */
CONCEPTS[20] = [
{ t: "CLAUDE.md: contexto persistente del proyecto", g: "n",
  x: String.raw`CLAUDE.md en la raíz del repo  ->  comandos, convenciones, arquitectura, qué NO hacer`,
  d: "Un asistente de código rinde según el contexto que le des. `CLAUDE.md` (o `AGENTS.md`) es un archivo en la raíz que se carga siempre: cómo compilar y probar, convenciones, estructura de paquetes y reglas ('no uses field injection', 'toda consulta nueva lleva índice'). Mantenlo corto y concreto. En una prueba con IA permitida, tenerlo listo te ahorra explicar lo mismo en cada petición.",
  c: String.raw`# Proyecto: api-ordenes (Java 21, Spring Boot 3.x, Maven, Postgres)

## Comandos
- Compilar y probar: ./mvnw -q verify
- Un solo test: ./mvnw -q -Dtest=OrdenServiceTest test
- Levantar BD local: docker compose up -d postgres

## Arquitectura
- Hexagonal: domain (sin Spring), application (casos de uso), infrastructure (web, jpa, kafka)

## Convenciones
- Inyección por constructor; DTOs como records; errores con ProblemDetail
- BigDecimal para dinero; Instant para fechas; Clock inyectado (nunca Instant.now() suelto)
- Todo endpoint nuevo lleva test @WebMvcTest y validación

## No hacer
- No loguear datos personales ni tokens
- No agregar dependencias sin avisar`,
  l: "text" },

{ t: "Flujo de trabajo con IA: pedir, revisar, probar", g: "n",
  x: String.raw`contexto + objetivo + restricciones + criterio de aceptación  ->  revisar el diff  ->  tests`,
  d: "La IA acelera, pero la responsabilidad es tuya. Pide cambios pequeños y verificables, con criterios de aceptación claros ('este test debe pasar'). Pide primero un plan y apruébalo antes de que escriba código. Revisa SIEMPRE el diff completo: busca lógica inventada, librerías que no existen, manejo de errores ausente, seguridad. Que escriba los tests primero y luego la implementación. En una entrevista con IA permitida, evalúan cómo la dirigen y si entiendes lo que aceptas.",
  c: String.raw`Plantilla de petición:

  CONTEXTO:    Servicio de órdenes en Spring Boot (ver CLAUDE.md). Tabla ordenes(id, estado, total).
  OBJETIVO:    Agregar POST /ordenes/{id}/cancelacion.
  REGLAS:      Solo se cancela si el estado es CREADA o PAGADA; si es PAGADA publica el evento OrdenCancelada.
  RESTRICCIONES: Sin dependencias nuevas. Idempotente: cancelar dos veces devuelve 200 igual.
  ACEPTACIÓN:  Tests que cubran: cancelación OK, ya cancelada, estado inválido (409), no existe (404).
  PROCESO:     Primero muéstrame el plan en 5 puntos. No escribas código hasta que lo apruebe.

Después de que genere código:
  1. Leo el diff completo (no solo "compila").
  2. Ejecuto ./mvnw verify.
  3. Pregunto: ¿qué casos borde no cubriste? ¿qué pasa con dos cancelaciones simultáneas?`,
  l: "text" },

{ t: "MCP: servidores, herramientas y configuración", g: "n",
  x: String.raw`.mcp.json  ->  { "mcpServers": { nombre: { command | url, args, env } } }`,
  d: "MCP (Model Context Protocol) es un estándar abierto para conectar un asistente de IA con herramientas y datos externos (GitHub, bases de datos, Jira, tu propia API). Un servidor MCP expone HERRAMIENTAS (acciones que el modelo puede llamar), RECURSOS (datos de lectura) y PROMPTS. Transportes: `stdio` (proceso local) y HTTP (servidor remoto). Seguridad: da el mínimo permiso (solo lectura por defecto), no pongas secretos en el repo y trata el contenido que devuelven las herramientas como datos no confiables (prompt injection).",
  c: String.raw`// .mcp.json (en la raíz del proyecto)
{
  "mcpServers": {
    "postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres", "postgresql://readonly@localhost:5432/ordenes"]
    },
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": { "Authorization": "Bearer \${GITHUB_TOKEN}" }
    }
  }
}
// - usuario de BD de SOLO LECTURA: el modelo no debe poder borrar nada
// - el token viene de una variable de entorno, nunca escrito en el archivo
// - Claude Code:  claude mcp list   |   claude mcp add ...

// Un servidor MCP propio en Java: SDK oficial o Spring AI MCP Server (expone @Tool como herramientas MCP)`,
  l: "text" },

{ t: "Spring AI: ChatClient y llamada a herramientas", g: "n",
  x: String.raw`ChatClient.builder(model).build().prompt().user(...).tools(...).call().content()`,
  d: "Spring AI integra modelos de lenguaje en una app Spring con una API uniforme (cambiar de proveedor es configuración). `ChatClient` envía el prompt y recibe texto o un objeto tipado (`.entity(Clase.class)`). Con `@Tool` expones métodos tuyos para que el modelo los invoque (function calling): el modelo decide cuándo, TÚ validas los argumentos y decides los permisos. Puedes añadir RAG (búsqueda de documentos con embeddings y un vector store) para que responda con datos propios. La API cambia entre versiones: confirma en la documentación oficial.",
  c: String.raw`@Service
class AsistenteOrdenes {
    private final ChatClient chat;

    AsistenteOrdenes(ChatClient.Builder builder, OrdenTools tools) {
        this.chat = builder
                .defaultSystem("Eres un asistente de soporte. Responde en español y solo con datos de las herramientas.")
                .defaultTools(tools)                               // el modelo puede llamar estos métodos
                .build();
    }
    String consultar(String pregunta) {
        return chat.prompt().user(pregunta).call().content();
    }
    ResumenOrden resumir(String ordenId) {                          // respuesta tipada, no texto libre
        return chat.prompt().user("Resume la orden " + ordenId).call().entity(ResumenOrden.class);
    }
}
@Component
class OrdenTools {
    @Tool(description = "Obtiene el estado de una orden por su id")
    String estado(@ToolParam(description = "id de la orden") String ordenId) {
        return repo.findById(ordenId).map(o -> o.estado().name()).orElse("NO_EXISTE");
    }
}
record ResumenOrden(String id, String estado, BigDecimal total) { }`,
  l: "java", w: "Nunca des a una herramienta permisos de escritura sin confirmación humana ni validación de argumentos." },

{ t: "Revisar código generado por IA: checklist", g: "s",
  x: String.raw`¿correcto? ¿seguro? ¿eficiente? ¿mantenible? ¿probado?`,
  d: "El código de IA suele compilar y parecer razonable, pero falla en lo sutil. Revisa: lógica inventada o APIs que no existen; manejo de errores y de null; inyección SQL por concatenar strings; secretos en el código; N+1 y consultas sin índice; recursos sin cerrar; condiciones de carrera; dependencias nuevas innecesarias; y que los tests prueben comportamiento y no se limiten a repetir la implementación. Si no lo entiendes, no lo aceptes: pídele que lo explique o lo simplifique.",
  c: String.raw`// Ejemplo de lo que debes cazar en un diff generado:

// 1) Inyección SQL
String sql = "SELECT * FROM usuarios WHERE email = '" + email + "'";           // MAL
jdbc.query("SELECT * FROM usuarios WHERE email = ?", mapper, email);           // BIEN: parámetros

// 2) Dinero con double
double total = precio * cantidad;                                              // MAL
BigDecimal total2 = precio.multiply(BigDecimal.valueOf(cantidad));             // BIEN

// 3) Excepción tragada
try { cobrar(); } catch (Exception e) { }                                      // MAL: falla en silencio

// 4) Recurso sin cerrar
var in = new FileInputStream(f);                                               // MAL
try (var in2 = new FileInputStream(f)) { /* ... */ }                           // BIEN

// 5) Consulta en un bucle (N+1)
for (Orden o : ordenes) o.setCliente(clienteRepo.findById(o.clienteId()));     // MAL: una consulta por orden

// Checklist de 10 segundos:  null · errores · seguridad · rendimiento · concurrencia · tests · ¿lo entiendo?`,
  l: "java" }
];
