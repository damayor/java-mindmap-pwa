window.CONCEPTS = window.CONCEPTS || {};

/* ================= 6. COLECCIONES ================= */
CONCEPTS[6] = [
{ t: "ArrayList, LinkedList y ArrayDeque", g: "r",
  x: String.raw`List<T> l = new ArrayList<>();   Deque<T> d = new ArrayDeque<>();`,
  d: "`ArrayList` guarda un arreglo: acceso por índice O(1) y agregar al final O(1) amortizado, pero insertar al inicio mueve todo (O(n)). `LinkedList` casi nunca gana en la práctica. Para pila (LIFO) o cola (FIFO) usa `ArrayDeque`: `Stack` y `Vector` son legado sincronizado y lento.",
  c: String.raw`List<Integer> lista = new ArrayList<>();
lista.add(10);                // al final: rápido
lista.add(0, 5);              // al inicio: mueve todo, O(n)
lista.get(1);                 // 10, por índice O(1)

Deque<Integer> pila = new ArrayDeque<>();      // pila LIFO
pila.push(1); pila.push(2);
pila.pop();                                    // 2
Deque<String> cola = new ArrayDeque<>();       // cola FIFO
cola.offer("a"); cola.offer("b");
cola.poll();                                   // "a"
cola.peek();                                   // "b" (mira sin sacar)`,
  l: "java", w: "ArrayDeque no acepta null. Stack y Vector ya no se usan." },

{ t: "HashMap por dentro", g: "s",
  x: String.raw`Map<K,V> m = new HashMap<>();   put · get · containsKey · remove`,
  d: "`HashMap` usa un arreglo de 'buckets'. `put` calcula el `hashCode` de la clave para elegir el bucket y usa `equals` para saber si ya existe. Con factor de carga 0.75, al llenarse el 75% duplica el arreglo y redistribuye todo. Si muchas claves caen en el mismo bucket forman una lista y, con 8 o más (y tabla suficientemente grande), se convierten en árbol rojo-negro O(log n). Por eso un buen `hashCode` y `equals` son críticos.",
  c: String.raw`Map<String, Integer> m = new HashMap<>(16, 0.75f);   // capacidad inicial, load factor
m.put("a", 1);       // 1) hashCode -> bucket  2) si hay colisión, compara con equals
// al pasar 12 entradas (16 * 0.75): resize a 32 buckets y redistribuye todo
// colisiones: lista enlazada; con >= 8 en el bucket pasa a árbol rojo-negro (O(log n))

// Clave MUTABLE = clave perdida:
List<String> clave = new ArrayList<>(List.of("x"));
Map<List<String>, Integer> mm = new HashMap<>();
mm.put(clave, 1);
clave.add("y");          // cambia su hashCode
mm.get(clave);           // null: quedó en el bucket equivocado

// hashCode malo: todos al mismo bucket
class Mala { public int hashCode() { return 1; } /* ... */ }`,
  l: "java", w: "Usa claves inmutables (String, Integer, records). HashMap no es thread-safe." },

{ t: "Sets: HashSet, LinkedHashSet y TreeSet", g: "r",
  x: String.raw`Set<T> s = new HashSet<>();   new LinkedHashSet<>();   new TreeSet<>();`,
  d: "Un `Set` no permite duplicados (según `equals` y `hashCode`). `HashSet` es lo más rápido (O(1)) y no garantiza orden. `LinkedHashSet` conserva el orden de inserción. `TreeSet` mantiene los elementos ordenados (O(log n)) y ofrece `first`, `last`, `floor`, `ceiling`. `add` devuelve `false` si ya estaba: sirve para detectar duplicados.",
  c: String.raw`Set<String> vistos = new HashSet<>();
for (String w : List.of("a", "b", "a")) {
    if (!vistos.add(w)) System.out.println("duplicado: " + w);   // add -> false si ya existe
}
Set<String> orden = new LinkedHashSet<>(List.of("z", "a", "m"));  // [z, a, m]
TreeSet<Integer> ts = new TreeSet<>(List.of(10, 5, 20));          // [5, 10, 20]
ts.first();          // 5
ts.ceiling(11);      // 20 (el menor >= 11)
ts.floor(11);        // 10 (el mayor <= 11)
ts.headSet(10);      // [5]  (menores que 10)

List<Integer> sinDup = new ArrayList<>(new LinkedHashSet<>(List.of(3, 1, 3, 2)));  // [3, 1, 2]`,
  l: "java" },

{ t: "LinkedHashMap y el caché LRU", g: "r",
  x: String.raw`new LinkedHashMap<>(cap, 0.75f, true)   removeEldestEntry(...)`,
  d: "`LinkedHashMap` recuerda el orden de inserción o, con el tercer parámetro en `true`, el de ACCESO. Si además sobreescribes `removeEldestEntry`, obtienes un caché LRU (Least Recently Used) en pocas líneas: cuando supera la capacidad elimina el que hace más tiempo no se usa. Es un clásico de live coding.",
  c: String.raw`class LRU<K, V> extends LinkedHashMap<K, V> {
    private final int capacidad;
    LRU(int capacidad) {
        super(16, 0.75f, true);                 // true = orden de acceso
        this.capacidad = capacidad;
    }
    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> masViejo) {
        return size() > capacidad;              // si se pasa, elimina el menos usado
    }
}
var cache = new LRU<String, Integer>(2);
cache.put("a", 1); cache.put("b", 2);
cache.get("a");                 // 'a' pasa a ser el más reciente
cache.put("c", 3);              // expulsa a 'b'
System.out.println(cache.keySet());   // [a, c]`,
  l: "java", w: "No es thread-safe. En producción usa Caffeine." },

{ t: "TreeMap: orden y búsquedas por rango", g: "r",
  x: String.raw`TreeMap<K,V> t = new TreeMap<>();   floorKey · ceilingKey · headMap · tailMap`,
  d: "`TreeMap` (árbol rojo-negro) mantiene las claves ordenadas y opera en O(log n). Su valor está en las consultas de vecindad: el mayor menor-o-igual (`floorKey`), el menor mayor-o-igual (`ceilingKey`) y sub-rangos. Sirve para rangos de precios, tablas de tarifas, 'ventanas' de tiempo y hash consistente.",
  c: String.raw`TreeMap<Integer, String> tarifas = new TreeMap<>();
tarifas.put(0, "gratis");
tarifas.put(100, "básica");
tarifas.put(1000, "pro");

tarifas.floorEntry(250).getValue();    // "básica": la mayor clave <= 250
tarifas.ceilingKey(250);               // 1000:    la menor clave >= 250
tarifas.headMap(1000);                 // {0=gratis, 100=básica}  (claves < 1000)
tarifas.firstKey();                    // 0
tarifas.descendingMap();               // recorrido inverso`,
  l: "java" },

{ t: "PriorityQueue (heap)", g: "r",
  x: String.raw`PriorityQueue<T> pq = new PriorityQueue<>(comparator);   offer · poll · peek`,
  d: "`PriorityQueue` es un heap binario: `offer` y `poll` en O(log n), `peek` en O(1). Siempre entrega primero el elemento 'menor' según el orden natural o el `Comparator` que le pases. Para un max-heap invierte el comparador. Recorrerla con for-each NO sale ordenado. Es la herramienta para top-K, planificadores y algoritmos de grafos.",
  c: String.raw`PriorityQueue<Integer> minHeap = new PriorityQueue<>();                      // menor primero
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Comparator.reverseOrder());  // mayor primero
minHeap.addAll(List.of(5, 1, 3));
minHeap.poll();      // 1
minHeap.peek();      // 3

record Tarea(String nombre, int prioridad) { }
var cola = new PriorityQueue<Tarea>(Comparator.comparingInt(Tarea::prioridad));
cola.offer(new Tarea("backup", 5));
cola.offer(new Tarea("alerta", 1));
cola.poll().nombre();   // "alerta"`,
  l: "java", w: "No restes enteros en el comparador (a - b puede desbordar). Usa Integer.compare." },

{ t: "Comparable vs Comparator", g: "r",
  x: String.raw`implements Comparable<T>      Comparator.comparing(...).thenComparing(...).reversed()`,
  d: "`Comparable` define el orden 'natural' de una clase (un solo orden, dentro de la clase). `Comparator` es un criterio externo y puedes tener varios. Desde Java 8 se construyen encadenando `comparing`, `thenComparing` y `reversed`. Si no hace falta, no implementes `Comparable`.",
  c: String.raw`record Persona(String ciudad, int edad, String nombre) { }

List<Persona> gente = new ArrayList<>(List.of(/* ... */));
gente.sort(Comparator
        .comparing(Persona::ciudad)                                 // 1) ciudad A-Z
        .thenComparing(Persona::edad, Comparator.reverseOrder())    // 2) edad de mayor a menor
        .thenComparing(Persona::nombre));                           // 3) nombre A-Z

// orden natural dentro de la clase:
class Version implements Comparable<Version> {
    int mayor, menor;
    @Override public int compareTo(Version o) {
        int c = Integer.compare(mayor, o.mayor);
        return c != 0 ? c : Integer.compare(menor, o.menor);
    }
}
list.sort(Comparator.nullsLast(Comparator.naturalOrder()));         // nulls al final`,
  l: "java" },

{ t: "Colecciones inmutables: List.of vs unmodifiable vs asList", g: "n", s: "Java 9 y 10",
  x: String.raw`List.of(...)   Set.of(...)   Map.of(...)   List.copyOf(c)   Collections.unmodifiableList(l)`,
  d: "`List.of`, `Set.of`, `Map.of` crean colecciones realmente inmutables que no aceptan `null`. `Collections.unmodifiableList` solo es una VISTA de solo lectura: si cambias la lista original, la vista cambia. `Arrays.asList` es de tamaño fijo (permite `set`, no `add`). `copyOf` hace una copia inmutable.",
  c: String.raw`List<String> a = List.of("x", "y");
// a.add("z");            // UnsupportedOperationException
// List.of("x", null);    // NullPointerException (no acepta null)

List<String> base = new ArrayList<>(List.of("x"));
List<String> vista = Collections.unmodifiableList(base);
base.add("y");
System.out.println(vista);        // [x, y]  <- la vista SÍ cambió

List<String> copia = List.copyOf(base);   // inmutable, desconectada de base
List<String> fija = Arrays.asList("a", "b");
fija.set(0, "z");                 // ok
// fija.add("c");                 // UnsupportedOperationException`,
  l: "java" },

{ t: "Métodos útiles de Map: merge, compute, computeIfAbsent", g: "n", s: "Java 8",
  x: String.raw`map.merge(k, v, fn)   computeIfAbsent(k, fn)   getOrDefault(k, d)   putIfAbsent(k, v)`,
  d: "Evitan el patrón 'pregunta, luego pon'. `merge` combina el valor existente con uno nuevo (contar, sumar). `computeIfAbsent` crea el valor si no existe (agrupar en listas). `getOrDefault` lee con respaldo y `putIfAbsent` no pisa. En `ConcurrentHashMap` estas operaciones son atómicas.",
  c: String.raw`Map<String, Integer> conteo = new HashMap<>();
for (String w : "a b a c a b".split(" ")) {
    conteo.merge(w, 1, Integer::sum);          // {a=3, b=2, c=1}
}
Map<String, List<String>> porLetra = new HashMap<>();
for (String p : List.of("ana", "alberto", "bea")) {
    porLetra.computeIfAbsent(p.substring(0, 1), k -> new ArrayList<>()).add(p);
}                                              // {a=[ana, alberto], b=[bea]}
conteo.getOrDefault("z", 0);                   // 0
conteo.putIfAbsent("a", 99);                   // no pisa: sigue en 3
conteo.compute("a", (k, v) -> v == null ? 1 : v + 10);   // 13
conteo.entrySet().removeIf(e -> e.getValue() < 2);       // quita c`,
  l: "java" },

{ t: "Iteradores fail-fast, Iterator.remove y removeIf", g: "r",
  x: String.raw`it.remove()   coleccion.removeIf(predicado)`,
  d: "Si modificas una colección mientras la recorres con for-each, el iterador lo detecta y lanza `ConcurrentModificationException` (fail-fast). Las formas correctas de borrar son `Iterator.remove()` o, más simple, `removeIf` (Java 8). Las colecciones concurrentes usan iteradores débilmente consistentes que no lanzan ese error.",
  c: String.raw`List<Integer> nums = new ArrayList<>(List.of(1, 2, 3, 4));

// for (Integer n : nums) if (n % 2 == 0) nums.remove(n);   // ConcurrentModificationException

Iterator<Integer> it = nums.iterator();
while (it.hasNext()) {
    if (it.next() % 2 == 0) it.remove();      // forma segura clásica
}
nums.removeIf(n -> n % 2 == 0);               // forma moderna y corta
nums.replaceAll(n -> n * 10);                 // transforma en sitio
nums.forEach(System.out::println);`,
  l: "java" },

{ t: "ConcurrentHashMap y colecciones thread-safe", g: "s",
  x: String.raw`ConcurrentHashMap · CopyOnWriteArrayList · ConcurrentLinkedQueue · BlockingQueue`,
  d: "`ConcurrentHashMap` permite lecturas y escrituras desde varios hilos sin bloquear todo el mapa (CAS y locks finos por bucket), no acepta `null` y ofrece operaciones atómicas (`merge`, `compute`). `Hashtable` y `synchronizedMap` bloquean todo. `CopyOnWriteArrayList` copia el arreglo en cada escritura: solo sirve si lees mucho y escribes poco (listeners).",
  c: String.raw`ConcurrentHashMap<String, LongAdder> visitas = new ConcurrentHashMap<>();
// seguro desde cualquier hilo:
visitas.computeIfAbsent("home", k -> new LongAdder()).increment();

ConcurrentHashMap<String, Integer> stock = new ConcurrentHashMap<>();
stock.merge("A1", 5, Integer::sum);                // atómico, sin synchronized

// MAL: dos pasos sueltos no son atómicos aunque el mapa sea concurrente
if (!stock.containsKey("B2")) stock.put("B2", 1);  // condición de carrera
// BIEN:
stock.putIfAbsent("B2", 1);

CopyOnWriteArrayList<Listener> listeners = new CopyOnWriteArrayList<>();  // pocas escrituras`,
  l: "java" },

{ t: "Complejidades Big-O de las estructuras", g: "s",
  x: String.raw`O(1) · O(log n) · O(n) · O(n log n)`,
  d: "En entrevista te preguntan por qué eliges una estructura. Memoriza la tabla: elegir mal convierte un O(n) en O(n²) y se nota con datos reales.",
  c: String.raw`//                  get/contains    add            remove        notas
// ArrayList        O(1) índice     O(1) final*    O(n)          * amortizado; insertar en medio O(n)
// LinkedList       O(n)            O(1) extremos  O(1) con iter. cache-unfriendly, casi nunca gana
// ArrayDeque       O(1) extremos   O(1)           O(1) extremos pila y cola recomendada
// HashMap/HashSet  O(1) prom.      O(1) prom.     O(1) prom.    peor caso O(log n) con árbol
// TreeMap/TreeSet  O(log n)        O(log n)       O(log n)      ordenado, rangos
// PriorityQueue    O(1) peek       O(log n)       O(log n)      contains/remove(x) es O(n)
// ConcurrentHashMap O(1) prom.     O(1) prom.     O(1) prom.    sin lock global

boolean estaEn = listaGrande.contains(x);   // O(n): si lo llamas en un bucle -> O(n²)
boolean estaEn2 = setGrande.contains(x);    // O(1): convierte a Set antes del bucle`,
  l: "text" }
];

/* ================= 7. STREAMS ================= */
CONCEPTS[7] = [
{ t: "Interfaces funcionales", g: "r", s: "Java 8",
  x: String.raw`Function<T,R>  BiFunction  Predicate<T>  Supplier<T>  Consumer<T>  UnaryOperator<T>  BinaryOperator<T>`,
  d: "Una interface funcional tiene UN solo método abstracto y por eso se puede implementar con una lambda. Las cinco básicas: `Function` (transforma T a R), `Predicate` (T a boolean), `Supplier` (no recibe, devuelve), `Consumer` (recibe, no devuelve) y `UnaryOperator` (T a T). Puedes encadenarlas con `andThen`, `compose`, `and`, `or` y `negate`.",
  c: String.raw`Function<String, Integer> largo = String::length;
Predicate<String> larga = s -> s.length() > 5;
Supplier<List<String>> fabrica = ArrayList::new;
Consumer<String> imprimir = System.out::println;
UnaryOperator<String> mayus = String::toUpperCase;
BinaryOperator<Integer> suma = Integer::sum;

largo.apply("hola");                     // 4
larga.negate().test("hola");             // true
Function<String, String> f = mayus.andThen(s -> s + "!");
f.apply("hola");                         // "HOLA!"
Predicate<String> larguisima = larga.and(s -> s.startsWith("j"));

@FunctionalInterface
interface Validador<T> { boolean validar(T t); }     // la tuya`,
  l: "java" },

{ t: "Lambdas y los 4 tipos de method reference", g: "r", s: "Java 8",
  x: String.raw`(a, b) -> expresion      Clase::metodoEstatico    obj::metodo    Clase::metodoInstancia    Clase::new`,
  d: "Una lambda es una función anónima: `(parámetros) -> cuerpo`. Cuando la lambda solo llama a un método existe una forma corta, la referencia a método, de cuatro tipos: a un método estático, a un método de un objeto concreto, a un método de instancia de un tipo (el primer argumento es el receptor) y a un constructor. Una lambda solo captura variables efectivamente finales.",
  c: String.raw`Function<String, Integer> a = s -> Integer.parseInt(s);
Function<String, Integer> b = Integer::parseInt;      // 1) método estático

String prefijo = "ID-";
Function<String, String> c = prefijo::concat;         // 2) método de un objeto concreto

Function<String, String> d = String::toUpperCase;     // 3) método de instancia de un tipo
                                                      //    (el argumento es el receptor)
Supplier<List<String>> e = ArrayList::new;            // 4) constructor
Function<String, Persona> f = Persona::new;           //    constructor con 1 argumento

Comparator<String> cmp = (x, y) -> x.length() - y.length();
Runnable r = () -> System.out.println("sin parámetros");`,
  l: "java" },

{ t: "El pipeline: fuente, intermedias y terminal", g: "r", s: "Java 8",
  x: String.raw`coleccion.stream().operacionIntermedia(...).operacionTerminal()`,
  d: "Un stream es una tubería: una FUENTE, cero o más operaciones INTERMEDIAS (`filter`, `map`...) que son perezosas, y una TERMINAL (`collect`, `forEach`, `count`...) que dispara todo. Sin terminal no se ejecuta nada. Procesa elemento por elemento y un stream solo se puede consumir UNA vez. No modifica la fuente.",
  c: String.raw`List<String> nombres = List.of("ana", "luis", "bea", "carlos");

List<String> resultado = nombres.stream()          // fuente
        .filter(n -> n.length() > 3)              // intermedia (perezosa)
        .map(String::toUpperCase)                 // intermedia
        .sorted()                                 // intermedia
        .toList();                                // TERMINAL: aquí se ejecuta todo
// [CARLOS, LUIS]

Stream<String> s = nombres.stream().filter(n -> { System.out.println("evalúo " + n); return true; });
// hasta aquí no imprimió nada: falta la terminal
s.count();                                        // ahora sí
// s.count();   // IllegalStateException: el stream ya fue consumido`,
  l: "java" },

{ t: "Operaciones intermedias: map, filter, flatMap, distinct, sorted, limit", g: "r", s: "Java 8",
  x: String.raw`map · filter · flatMap · distinct · sorted · limit · skip · peek`,
  d: "`map` transforma cada elemento, `filter` conserva los que cumplen, `flatMap` convierte cada elemento en un stream y los aplana (listas de listas), `distinct` quita repetidos (usa `equals`), `sorted` ordena, `limit` y `skip` recortan. `peek` es solo para depurar, no para lógica de negocio.",
  c: String.raw`record Orden(String id, List<String> items) { }
List<Orden> ordenes = List.of(
    new Orden("1", List.of("pan", "leche")),
    new Orden("2", List.of("pan", "huevos")));

List<String> productos = ordenes.stream()
        .flatMap(o -> o.items().stream())        // List<List<String>> -> Stream<String>
        .distinct()                              // [pan, leche, huevos]
        .sorted(Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder()))
        .limit(2)
        .toList();                               // [pan, leche]

List<Integer> pares = Stream.of(5, 2, 8, 3, 4).filter(n -> n % 2 == 0).skip(1).toList();   // [8, 4]`,
  l: "java" },

{ t: "Terminales y Collectors básicos", g: "r", s: "Java 8",
  x: String.raw`collect(Collectors.toList() | toSet() | toMap(k, v, merge) | joining(sep))   reduce · anyMatch · findFirst`,
  d: "Las terminales más usadas: `collect` con un `Collector`, `reduce` para combinar, `count`, `anyMatch`/`allMatch`/`noneMatch` (con cortocircuito), `findFirst`/`findAny` (devuelven `Optional`). En `toMap` si hay claves repetidas lanza `IllegalStateException`, así que pasa una función de combinación.",
  c: String.raw`record Persona(String nombre, String ciudad, int edad) { }
List<Persona> gente = List.of(new Persona("Ana", "BOG", 30), new Persona("Luis", "MED", 25), new Persona("Bea", "BOG", 41));

String nombres = gente.stream().map(Persona::nombre).collect(Collectors.joining(", ", "[", "]"));   // [Ana, Luis, Bea]
Set<String> ciudades = gente.stream().map(Persona::ciudad).collect(Collectors.toSet());
Map<String, Integer> edadPorNombre = gente.stream()
        .collect(Collectors.toMap(Persona::nombre, Persona::edad));
Map<String, Integer> sumaPorCiudad = gente.stream()
        .collect(Collectors.toMap(Persona::ciudad, Persona::edad, Integer::sum));   // merge si se repite

int total = gente.stream().mapToInt(Persona::edad).sum();               // 96
Optional<Persona> mayor = gente.stream().max(Comparator.comparingInt(Persona::edad));
boolean hayMenor = gente.stream().anyMatch(p -> p.edad() < 18);        // false`,
  l: "java" },

{ t: "groupingBy con downstream collectors", g: "r", s: "Java 8",
  x: String.raw`Collectors.groupingBy(clasificador, downstream)`,
  d: "`groupingBy` agrupa por una clave y devuelve un `Map<Clave, List<T>>`. El segundo parámetro (downstream) decide qué hacer con cada grupo: contar (`counting`), sumar (`summingInt`), transformar (`mapping`), tomar el máximo (`maxBy`)... Es el equivalente de `GROUP BY` en SQL y sale en casi todas las pruebas.",
  c: String.raw`record Venta(String vendedor, String pais, BigDecimal total) { }

Map<String, List<Venta>> porPais = ventas.stream()
        .collect(Collectors.groupingBy(Venta::pais));                       // pais -> lista

Map<String, Long> cuantasPorPais = ventas.stream()
        .collect(Collectors.groupingBy(Venta::pais, Collectors.counting())); // pais -> cantidad

Map<String, BigDecimal> totalPorPais = ventas.stream()
        .collect(Collectors.groupingBy(Venta::pais,
                 Collectors.mapping(Venta::total,
                 Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))));    // pais -> suma

Map<String, Optional<Venta>> mejorPorPais = ventas.stream()
        .collect(Collectors.groupingBy(Venta::pais,
                 Collectors.maxBy(Comparator.comparing(Venta::total))));`,
  l: "java" },

{ t: "partitioningBy, teeing y estadísticas", g: "n", s: "Java 8 y 12",
  x: String.raw`partitioningBy(pred, downstream)   teeing(c1, c2, fusion)   summarizingInt(...)`,
  d: "`partitioningBy` divide en dos grupos (`true` y `false`) según un predicado. `teeing` (Java 12) ejecuta DOS collectors sobre el mismo stream y combina sus resultados en una sola pasada. `summarizingInt` devuelve cantidad, suma, mínimo, máximo y promedio de un golpe.",
  c: String.raw`Map<Boolean, Long> grandesVsChicas = ventas.stream().collect(
        Collectors.partitioningBy(v -> v.total().compareTo(BigDecimal.valueOf(1000)) > 0,
                                  Collectors.counting()));       // {false=7, true=3}

record Rango(int min, int max) { }
Rango r = Stream.of(5, 3, 9, 1).collect(Collectors.teeing(
        Collectors.minBy(Integer::compare),
        Collectors.maxBy(Integer::compare),
        (mn, mx) -> new Rango(mn.get(), mx.get())));              // Rango[min=1, max=9]

IntSummaryStatistics st = gente.stream().collect(Collectors.summarizingInt(Persona::edad));
st.getAverage(); st.getMax(); st.getCount();`,
  l: "java" },

{ t: "Stream.toList, takeWhile, dropWhile, iterate y mapMulti", g: "n", s: "Java 9 a 16",
  x: String.raw`stream.toList()   takeWhile(p)   dropWhile(p)   Stream.iterate(seed, hasNext, next)`,
  d: "`Stream.toList()` (16) devuelve una lista INMUTABLE y reemplaza el `collect(Collectors.toList())`. `takeWhile` y `dropWhile` (9) cortan según un predicado sobre datos ordenados. `Stream.iterate` con tres parámetros es un `for` hecho stream. `mapMulti` (16) emite cero, uno o varios elementos por entrada.",
  c: String.raw`List<Integer> l = Stream.of(1, 2, 3).toList();
// l.add(4);                    // UnsupportedOperationException (es inmutable)

Stream.of(1, 2, 3, 10, 4).takeWhile(n -> n < 5).toList();   // [1, 2, 3]  (corta en el 10)
Stream.of(1, 2, 3, 10, 4).dropWhile(n -> n < 5).toList();   // [10, 4]

Stream.iterate(1, n -> n <= 100, n -> n * 2).toList();      // [1, 2, 4, 8, 16, 32, 64]
Stream.generate(UUID::randomUUID).limit(3).toList();

Stream.of("a,b", "c").<String>mapMulti((s, sink) -> {
    for (String p : s.split(",")) sink.accept(p);
}).toList();                                                // [a, b, c]`,
  l: "java" },

{ t: "Streams primitivos: IntStream, LongStream", g: "r", s: "Java 8",
  x: String.raw`IntStream.range(0, n)   rangeClosed   mapToInt   boxed()   sum() average() max()`,
  d: "`IntStream`, `LongStream` y `DoubleStream` evitan el boxing y traen `sum`, `average`, `max`, `range`. Pasas de objetos a primitivo con `mapToInt` y de vuelta con `boxed()`. `range(0, n)` es un `for` expresado como stream.",
  c: String.raw`IntStream.range(0, 5).sum();                 // 0+1+2+3+4 = 10
IntStream.rangeClosed(1, 5).sum();            // 15  (incluye el 5)
IntStream.rangeClosed(1, 5).reduce(1, (a, b) -> a * b);   // 120 (factorial)

double prom = gente.stream().mapToInt(Persona::edad).average().orElse(0);
int[] arr = {3, 1, 2};
Arrays.stream(arr).max().getAsInt();          // 3
List<Integer> lista = Arrays.stream(arr).boxed().toList();   // int -> Integer

"hola mundo".chars().filter(c -> c == 'o').count();           // 2
String.valueOf(IntStream.rangeClosed(1, 3).mapToObj(Integer::toString).toList());`,
  l: "java" },

{ t: "Streams paralelos: cuándo NO usarlos", g: "s",
  x: String.raw`coleccion.parallelStream()   stream.parallel()`,
  d: "`parallelStream` reparte el trabajo en el `ForkJoinPool.commonPool()`, compartido por toda la JVM. Solo conviene con muchísimos datos, trabajo de CPU puro y sin estado compartido. NO sirve para I/O (bloquea los hilos comunes), con listas pequeñas ni con operaciones dependientes del orden. Mide antes de usarlo.",
  c: String.raw`long primos = IntStream.rangeClosed(1, 2_000_000)
        .parallel()                                  // CPU puro, datos grandes: puede ayudar
        .filter(n -> esPrimo(n))
        .count();

// MAL: estado compartido mutable -> condición de carrera
List<Integer> mal = new ArrayList<>();
IntStream.range(0, 1000).parallel().forEach(mal::add);      // resultado impredecible

// BIEN: deja que el collector junte los resultados
List<Integer> bien = IntStream.range(0, 1000).parallel().boxed().toList();

// MAL: I/O dentro de un parallel stream satura el commonPool de TODA la aplicación
urls.parallelStream().map(u -> http.get(u)).toList();`,
  l: "java", w: "Regla de oro: mide con y sin parallel. Muchas veces es más lento." },

{ t: "Optional bien usado", g: "r", s: "Java 8",
  x: String.raw`Optional.ofNullable(x)   map · flatMap · orElse · orElseGet · orElseThrow · ifPresent`,
  d: "`Optional` representa 'puede no haber valor' en el TIPO DE RETORNO, para obligar a quien llama a pensar en el caso vacío. No lo uses en campos, parámetros ni colecciones. Evita `get()` sin comprobar. `orElse(x)` evalúa `x` SIEMPRE; `orElseGet(() -> x)` solo si hace falta, así que usa este para valores costosos.",
  c: String.raw`Optional<Usuario> u = repo.buscar(id);

String nombre = u.map(Usuario::nombre).orElse("anónimo");
Usuario usuario = u.orElseThrow(() -> new NoEncontrado("usuario " + id));   // lo más común
u.ifPresent(x -> log.info("encontrado {}", x));
u.ifPresentOrElse(x -> activar(x), () -> log.warn("no existe"));

Usuario costoso = u.orElse(crearPorDefecto());              // crea SIEMPRE (aunque exista)
Usuario perezoso = u.orElseGet(() -> crearPorDefecto());    // crea solo si está vacío

String ciudad = Optional.ofNullable(pedido)
        .map(Pedido::cliente).map(Cliente::direccion).map(Direccion::ciudad)
        .orElse("N/A");`,
  l: "java", w: "Optional.get() sin isPresent es un NPE disfrazado. Usa orElseThrow()." },

{ t: "Stream Gatherers", g: "n", s: "Java 24",
  x: String.raw`stream.gather(Gatherers.windowFixed(n) | windowSliding(n) | scan(...) | fold(...))`,
  d: "Los Gatherers (final en Java 24) son operaciones INTERMEDIAS personalizadas. Resuelven lo que antes obligaba a salir del stream: ventanas fijas o deslizantes, acumulados corridos (`scan`), agrupar en lotes. Puedes escribir los tuyos con `Gatherer.ofSequential`.",
  c: String.raw`Stream.of(1, 2, 3, 4, 5).gather(Gatherers.windowFixed(2)).toList();
// [[1, 2], [3, 4], [5]]   -> lotes (útil para insertar en BD por tandas)

Stream.of(1, 2, 3, 4, 5).gather(Gatherers.windowSliding(3)).toList();
// [[1, 2, 3], [2, 3, 4], [3, 4, 5]]   -> medias móviles

Stream.of(1, 2, 3, 4).gather(Gatherers.scan(() -> 0, (acum, x) -> acum + x)).toList();
// [1, 3, 6, 10]   -> suma acumulada

Stream.of(1, 2, 3).gather(Gatherers.mapConcurrent(4, n -> llamarApi(n))).toList();
// ejecuta llamadas I/O concurrentes con límite de 4`,
  l: "java" }
];

/* ================= 8. CONCURRENCIA ================= */
CONCEPTS[8] = [
{ t: "Thread, Runnable, join e interrupción", g: "r",
  x: String.raw`new Thread(runnable).start()   t.join()   t.interrupt()   Thread.sleep(ms)`,
  d: "`start()` crea un hilo nuevo y ejecuta `run()` en él; llamar `run()` directo lo ejecuta en el hilo actual (error típico). `join()` espera a que termine. La interrupción es cooperativa: `interrupt()` solo levanta una bandera, y tu código debe revisarla o atrapar `InterruptedException`. Al atraparla, restaura la bandera con `Thread.currentThread().interrupt()` y termina.",
  c: String.raw`Thread t = new Thread(() -> {
    try {
        while (!Thread.currentThread().isInterrupted()) {
            procesar();
            Thread.sleep(100);                      // lanza InterruptedException si lo interrumpen
        }
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();         // restaura la bandera y sale limpio
    }
}, "worker-1");
t.start();            // hilo nuevo (run() directo correría en el hilo actual)
Thread.sleep(500);
t.interrupt();        // pide parar (cooperativo)
t.join();             // espera a que termine`,
  l: "java", w: "Tragarte InterruptedException sin restaurar la bandera hace que el hilo no se pueda detener." },

{ t: "synchronized y monitores", g: "r",
  x: String.raw`synchronized (objetoLock) { ... }     synchronized void metodo()`,
  d: "`synchronized` da exclusión mutua: un solo hilo a la vez entra al bloque que comparte el mismo lock, y además garantiza visibilidad de los cambios. `n++` NO es atómico (lee, suma, escribe): sin sincronizar, dos hilos pierden incrementos. Usa un lock privado y `final` en vez de `this`, para que nadie más pueda bloquearlo.",
  c: String.raw`class Contador {
    private int n;
    private final Object lock = new Object();      // lock privado y final

    void incrementar() { synchronized (lock) { n++; } }
    int valor()        { synchronized (lock) { return n; } }
}
// equivalente más corto: marcar los métodos como 'synchronized' (usa el lock del propio objeto)

class MalContador {
    int n;
    void inc() { n++; }      // lee, suma, escribe: con 2 hilos se pierden incrementos
}`,
  l: "java", w: "Sincroniza SIEMPRE sobre el mismo lock para el mismo dato. Nunca sobre un String literal ni un Integer." },

{ t: "volatile y el modelo de memoria (happens-before)", g: "s",
  x: String.raw`private volatile boolean activo;`,
  d: "Cada hilo puede cachear variables en su CPU. `volatile` obliga a leer y escribir en memoria principal y establece 'happens-before': lo escrito antes de la escritura volatile es visible para quien lea después. Da VISIBILIDAD y orden, pero NO atomicidad: `hits++` sigue siendo una condición de carrera aunque sea volatile. Sirve para banderas de estado y para el double-checked locking.",
  c: String.raw`class Servicio {
    private volatile boolean activo = true;          // sin volatile, el otro hilo podría no ver el cambio
    void detener() { activo = false; }
    void correr()  { while (activo) { trabajo(); } }  // con volatile, termina

    private volatile int hits;
    void mal() { hits++; }                           // NO atómico: usa AtomicInteger
}

class Singleton {                                    // double-checked locking
    private static volatile Singleton instancia;     // volatile es OBLIGATORIO aquí
    static Singleton get() {
        if (instancia == null) {
            synchronized (Singleton.class) {
                if (instancia == null) instancia = new Singleton();
            }
        }
        return instancia;
    }
}`,
  l: "java" },

{ t: "Atómicos: AtomicInteger, AtomicReference y LongAdder", g: "r",
  x: String.raw`AtomicInteger · AtomicLong · AtomicReference<T> · LongAdder`,
  d: "Los atómicos usan CAS (compare-and-set) del procesador: operan sin locks y siempre terminan. `incrementAndGet`, `compareAndSet` y `updateAndGet` son atómicos. `LongAdder` reparte el contador en celdas y rinde mucho mejor que `AtomicLong` cuando MUCHOS hilos escriben a la vez (métricas, contadores).",
  c: String.raw`AtomicInteger visitas = new AtomicInteger();
visitas.incrementAndGet();                 // atómico, sin synchronized
visitas.compareAndSet(5, 10);              // solo cambia si valía 5
visitas.updateAndGet(v -> Math.min(v + 1, 100));   // actualiza con función

AtomicReference<Config> ref = new AtomicReference<>(Config.inicial());
ref.updateAndGet(c -> c.conTimeout(500));  // si otro hilo cambió, reintenta solo

LongAdder peticiones = new LongAdder();    // mejor con alta contención
peticiones.increment();
long total = peticiones.sum();             // la suma es aproximada mientras hay escrituras`,
  l: "java" },

{ t: "Locks explícitos: ReentrantLock y ReadWriteLock", g: "s",
  x: String.raw`lock.lock(); try { ... } finally { lock.unlock(); }     tryLock(timeout)`,
  d: "`ReentrantLock` da más control que `synchronized`: `tryLock` con tiempo (evita esperar eternamente), interrumpible y con condiciones. Debes liberar SIEMPRE en `finally`. `ReadWriteLock` permite MUCHOS lectores a la vez pero un solo escritor: útil cuando lees mucho más de lo que escribes.",
  c: String.raw`private final ReentrantLock lock = new ReentrantLock();

void transferir() {
    lock.lock();
    try {
        /* sección crítica */
    } finally {
        lock.unlock();                                  // SIEMPRE en finally
    }
}
void intentar() throws InterruptedException {
    if (lock.tryLock(200, TimeUnit.MILLISECONDS)) {     // no espera para siempre
        try { /* ... */ } finally { lock.unlock(); }
    } else {
        /* plan B: reintentar, devolver error, encolar */
    }
}
private final ReadWriteLock rw = new ReentrantReadWriteLock();
String leer()   { rw.readLock().lock();  try { return datos; } finally { rw.readLock().unlock(); } }
void escribir() { rw.writeLock().lock(); try { datos = "x"; } finally { rw.writeLock().unlock(); } }`,
  l: "java" },

{ t: "ExecutorService y ThreadPoolExecutor", g: "s",
  x: String.raw`new ThreadPoolExecutor(core, max, keepAlive, unit, cola, rechazo)`,
  d: "Un pool reutiliza hilos. Funciona así: crea hasta `core` hilos; cuando están ocupados, encola; solo si la COLA se llena crea hasta `max`; si también se llena, aplica la política de rechazo. Por eso `Executors.newFixedThreadPool` es peligroso: su cola no tiene límite, así que bajo carga acumula tareas hasta agotar la memoria. Define cola acotada y `CallerRunsPolicy` para tener back-pressure.",
  c: String.raw`var pool = new ThreadPoolExecutor(
        4, 16,                                       // core y máximo
        60, TimeUnit.SECONDS,                        // hilos extra mueren tras 60 s sin trabajo
        new ArrayBlockingQueue<>(100),               // cola ACOTADA
        new ThreadPoolExecutor.CallerRunsPolicy());  // si todo está lleno, corre quien llamó

Future<Integer> f = pool.submit(() -> calcular());
Integer r = f.get(2, TimeUnit.SECONDS);              // espera con timeout (lanza TimeoutException)

pool.shutdown();                                     // no acepta más y termina lo pendiente
if (!pool.awaitTermination(10, TimeUnit.SECONDS)) pool.shutdownNow();`,
  l: "java", w: "Pools CPU-bound: tamaño = nº de núcleos. Pools I/O-bound: más grande, o mejor usa virtual threads." },

{ t: "CountDownLatch y Semaphore", g: "r",
  x: String.raw`new CountDownLatch(n)  countDown()  await()      new Semaphore(permisos)  acquire()  release()`,
  d: "`CountDownLatch` hace esperar a un hilo hasta que otros N terminen (un solo uso). `Semaphore` limita cuántos hilos usan un recurso a la vez, por ejemplo 'máximo 5 llamadas simultáneas a esta API'. `CyclicBarrier` es como el latch pero reutilizable y para que todos se esperen entre sí.",
  c: String.raw`var latch = new CountDownLatch(3);
for (int i = 0; i < 3; i++) {
    pool.submit(() -> { cargarDatos(); latch.countDown(); });
}
latch.await();                    // el hilo principal espera a que las 3 terminen

var limite = new Semaphore(5);    // máximo 5 llamadas simultáneas
void llamarApi() throws InterruptedException {
    limite.acquire();
    try { cliente.llamar(); }
    finally { limite.release(); }
}`,
  l: "java" },

{ t: "CompletableFuture", g: "n", s: "Java 8 y 9",
  x: String.raw`supplyAsync · thenApply · thenCompose · thenCombine · allOf · exceptionally · orTimeout`,
  d: "Encadena trabajo asíncrono sin bloquear. `thenApply` transforma el resultado, `thenCompose` encadena otra llamada asíncrona (como flatMap), `thenCombine` junta dos independientes y `allOf` espera a varios. `exceptionally`/`handle` manejan errores y `orTimeout` (9) impone un plazo. Pásale SIEMPRE tu propio executor: el común (ForkJoin) es compartido.",
  c: String.raw`CompletableFuture<Precio> precio = CompletableFuture.supplyAsync(() -> apiPrecio.get(id), pool);
CompletableFuture<Stock> stock   = CompletableFuture.supplyAsync(() -> apiStock.get(id), pool);

CompletableFuture<Oferta> oferta = precio.thenCombine(stock, Oferta::new)   // dos llamadas en paralelo
        .orTimeout(500, TimeUnit.MILLISECONDS)                              // plazo máximo
        .exceptionally(ex -> Oferta.respaldo(id));                          // plan B si falla

CompletableFuture<String> encadenado = buscarUsuarioAsync(id)
        .thenCompose(u -> buscarPedidosAsync(u))                            // async que depende de otro
        .thenApply(pedidos -> "pedidos: " + pedidos.size());

CompletableFuture.allOf(f1, f2, f3).join();                                 // espera a los tres
Oferta o = oferta.join();                                                   // bloquea (úsalo solo en el borde)`,
  l: "java", w: "Una excepción dentro de un CompletableFuture queda 'escondida' hasta que alguien llame join o get." },

{ t: "BlockingQueue: productor y consumidor", g: "r",
  x: String.raw`BlockingQueue<T> cola = new LinkedBlockingQueue<>(capacidad);   put() · take()`,
  d: "`put` bloquea si la cola está llena y `take` bloquea si está vacía, así el productor y el consumidor se coordinan solos y la cola acotada da back-pressure natural. Para apagar ordenadamente se usa una 'pastilla venenosa': un mensaje especial que le dice al consumidor que termine.",
  c: String.raw`BlockingQueue<String> cola = new LinkedBlockingQueue<>(1000);   // acotada
final String FIN = "__FIN__";

Thread productor = new Thread(() -> {
    try {
        for (String linea : lineas) cola.put(linea);     // bloquea si está llena
        cola.put(FIN);                                    // señal de cierre
    } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
});
Thread consumidor = new Thread(() -> {
    try {
        for (String l = cola.take(); !l.equals(FIN); l = cola.take()) {   // bloquea si está vacía
            procesar(l);
        }
    } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
});
productor.start(); consumidor.start();`,
  l: "java" },

{ t: "Deadlock: cómo se produce y cómo evitarlo", g: "s",
  x: String.raw`Hilo 1: lock(A) luego lock(B)   |   Hilo 2: lock(B) luego lock(A)`,
  d: "Un deadlock ocurre cuando dos hilos se esperan mutuamente para siempre. Se evita imponiendo un ORDEN GLOBAL de adquisición de locks, usando `tryLock` con timeout o reduciendo el tamaño de las secciones críticas. Lo detectas con un thread dump: `jcmd <pid> Thread.print` dice 'Found one Java-level deadlock'.",
  c: String.raw`// PELIGRO: transferir(a, b) en un hilo y transferir(b, a) en otro
void transferirMal(Cuenta a, Cuenta b, BigDecimal m) {
    synchronized (a) { synchronized (b) { /* mover */ } }
}
// SOLUCIÓN: siempre bloquear en el mismo orden (por id)
void transferir(Cuenta a, Cuenta b, BigDecimal m) {
    Cuenta primero = a.id() < b.id() ? a : b;
    Cuenta segundo = (primero == a) ? b : a;
    synchronized (primero) {
        synchronized (segundo) { /* mover */ }
    }
}
// detectar en producción:  jcmd <pid> Thread.print   ->  "Found one Java-level deadlock"`,
  l: "java" },

{ t: "ThreadLocal y sus fugas", g: "s",
  x: String.raw`ThreadLocal<T> tl = new ThreadLocal<>();   set · get · remove`,
  d: "`ThreadLocal` guarda un valor por hilo, útil para contexto de la petición (usuario, trace id). El riesgo: los hilos de un pool se REUTILIZAN, así que si no llamas a `remove()` el valor queda para la siguiente petición (datos de otro usuario) o produce una fuga de memoria. Con virtual threads y Scoped Values se prefiere evitarlo.",
  c: String.raw`private static final ThreadLocal<String> USUARIO = new ThreadLocal<>();

void filtro(Request req, Chain chain) {
    USUARIO.set(req.usuario());
    try {
        chain.next();                    // en cualquier punto: USUARIO.get()
    } finally {
        USUARIO.remove();                // SIEMPRE: el hilo vuelve al pool y se reusa
    }
}`,
  l: "java" },

{ t: "Virtual threads", g: "n", s: "Java 21",
  x: String.raw`Executors.newVirtualThreadPerTaskExecutor()    Thread.startVirtualThread(r)`,
  d: "Los virtual threads son hilos baratísimos gestionados por la JVM (millones posibles). Cuando uno se bloquea en I/O, la JVM lo 'desmonta' del hilo del sistema y deja correr a otro. Escribes código síncrono simple y escala como el asíncrono. NO se agrupan en pools (crea uno por tarea) y no aceleran trabajo CPU-bound. En Java 24 se arregló el 'pinning' con `synchronized`.",
  c: String.raw`Thread.startVirtualThread(() -> System.out.println("hola desde virtual"));

try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {     // 1 virtual thread por tarea
    List<Future<String>> futuros = urls.stream()
            .map(u -> exec.submit(() -> descargar(u)))             // 10.000 tareas bloqueantes: OK
            .toList();
    for (var f : futuros) System.out.println(f.get());
}
// Spring Boot 3.2+:  spring.threads.virtual.enabled=true   (Tomcat y @Async usan virtual threads)`,
  l: "java", w: "No uses pools de virtual threads ni ThreadLocal pesados. Para limitar concurrencia usa Semaphore." },

{ t: "Scoped Values y Structured Concurrency", g: "n", s: "Java 25",
  x: String.raw`ScopedValue.where(KEY, v).run(...)     StructuredTaskScope.open()  (preview)`,
  d: "`ScopedValue` (final en Java 25) pasa datos inmutables a todo lo que se ejecute dentro de un bloque, y se limpia solo: la alternativa moderna a `ThreadLocal`. `StructuredTaskScope` trata varias subtareas como una unidad: si una falla se cancelan las demás y ninguna queda 'huérfana'. Sigue en PREVIEW en 25 (requiere `--enable-preview`).",
  c: String.raw`static final ScopedValue<String> USUARIO = ScopedValue.newInstance();

ScopedValue.where(USUARIO, "ana").run(() -> {
    servicio.procesar();               // dentro (incluso en subtareas): USUARIO.get() == "ana"
});                                    // al salir, el valor desaparece solo

// PREVIEW (java --enable-preview): subtareas con ciclo de vida acotado
Vista cargar() throws Exception {
    try (var scope = StructuredTaskScope.open()) {
        var usuario = scope.fork(() -> buscarUsuario());    // corren en paralelo
        var pedidos = scope.fork(() -> buscarPedidos());
        scope.join();                                       // espera; si una falla, cancela la otra
        return new Vista(usuario.get(), pedidos.get());
    }
}`,
  l: "java" }
];

/* ================= 9. JVM ================= */
CONCEPTS[9] = [
{ t: "Memoria: stack, heap y metaspace", g: "r",
  x: String.raw`-Xms · -Xmx · -Xss · -XX:MaxMetaspaceSize`,
  d: "El STACK es por hilo y guarda las llamadas a métodos, variables locales y referencias: se agota con recursión infinita (`StackOverflowError`). El HEAP es compartido y guarda todos los objetos; ahí actúa el GC y se agota con `OutOfMemoryError: Java heap space`. El METASPACE guarda metadatos de clases y está fuera del heap. Los tipos primitivos locales van en el stack; los objetos, en el heap.",
  c: String.raw`void a() {
    int x = 1;                    // x vive en el stack de este hilo
    Persona p = new Persona();    // la referencia p: stack; el objeto Persona: heap
    b();
}
static int f(int n) { return f(n + 1); }             // StackOverflowError (stack agotado)

List<byte[]> l = new ArrayList<>();
while (true) l.add(new byte[1_000_000]);             // OutOfMemoryError: Java heap space

// tamaños:   java -Xms512m -Xmx2g -Xss1m -XX:MaxMetaspaceSize=256m -jar app.jar`,
  l: "java" },

{ t: "Recolectores de basura (GC)", g: "n", s: "Java 9 a 25",
  x: String.raw`-XX:+UseG1GC | -XX:+UseZGC | -XX:+UseShenandoahGC | -XX:+UseParallelGC`,
  d: "El GC libera los objetos que ya nadie referencia. La mayoría de los objetos mueren jóvenes, por eso el heap tiene generación joven y vieja. G1 es el predeterminado (equilibrio). ZGC (generacional por defecto desde Java 23) y Shenandoah apuntan a pausas de milisegundos con heaps enormes. Parallel maximiza el throughput en procesos batch. Elige por latencia (pausas) vs throughput (trabajo total).",
  c: String.raw`# G1 (por defecto): buen equilibrio
java -XX:+UseG1GC -XX:MaxGCPauseMillis=200 -jar app.jar
# ZGC: pausas muy cortas, heaps grandes (generacional por defecto desde Java 23)
java -XX:+UseZGC -Xmx8g -jar app.jar
# Parallel: máximo throughput en batch
java -XX:+UseParallelGC -jar batch.jar

# ver qué hace el GC:
java -Xlog:gc*:file=gc.log -jar app.jar
jcmd <pid> GC.heap_info`,
  l: "bash" },

{ t: "JIT y calentamiento: medir bien con JMH", g: "s",
  x: String.raw`@Benchmark  @Warmup  @Measurement  @Fork`,
  d: "La JVM empieza interpretando el bytecode y, para el código caliente, compila a nativo con C1 y luego con C2 (tiered compilation), aplicando optimizaciones como inlining y escape analysis. Por eso medir con `System.nanoTime` en un `main` miente: falta el calentamiento. Para benchmarks reales usa JMH, que se encarga del warmup, los forks y evita que el JIT elimine el código muerto.",
  c: String.raw`@State(Scope.Thread)
@BenchmarkMode(Mode.AverageTime)
@OutputTimeUnit(TimeUnit.NANOSECONDS)
@Warmup(iterations = 5)
@Measurement(iterations = 5)
@Fork(1)
public class SumaBench {
    int[] datos = IntStream.range(0, 1000).toArray();

    @Benchmark
    public int sumaFor() {                  // devolver el resultado evita que el JIT lo elimine
        int s = 0;
        for (int d : datos) s += d;
        return s;
    }
    @Benchmark
    public int sumaStream() { return Arrays.stream(datos).sum(); }
}`,
  l: "java" },

{ t: "Fugas de memoria típicas y cómo arreglarlas", g: "s",
  x: String.raw`colección static que solo crece · listener sin quitar · ThreadLocal · caché sin límite`,
  d: "En Java hay fuga cuando mantienes referencias a objetos que ya no necesitas, así el GC no puede liberarlos. Causas típicas: colecciones `static` que solo crecen (cachés caseros), listeners que nunca se desregistran, `ThreadLocal` sin `remove`, clases anónimas o lambdas que capturan `this`, y conexiones no cerradas. La solución habitual: límite de tamaño y expiración (Caffeine) o referencias débiles.",
  c: String.raw`class CacheMalo {
    static final Map<String, byte[]> DATOS = new HashMap<>();     // nunca se limpia: FUGA
    static void guardar(String k, byte[] v) { DATOS.put(k, v); }
}

// BIEN: con límite y expiración (Caffeine)
Cache<String, byte[]> cache = Caffeine.newBuilder()
        .maximumSize(10_000)                       // máximo de entradas
        .expireAfterWrite(Duration.ofMinutes(10))  // y caducidad
        .build();
cache.put("k", datos);
byte[] v = cache.getIfPresent("k");

// otro caso: listener que nunca se quita
boton.addListener(miListener);   // si 'boton' vive para siempre, miListener (y todo lo que referencia) también`,
  l: "java" },

{ t: "Diagnóstico en producción: jcmd, JFR, heap dump", g: "s",
  x: String.raw`jcmd <pid> Thread.print · GC.heap_info · JFR.start · GC.heap_dump`,
  d: "Cuando algo va mal en producción: un THREAD DUMP (`jcmd Thread.print`) muestra qué hace cada hilo y detecta deadlocks. Un HEAP DUMP (`GC.heap_dump`) se abre en Eclipse MAT para ver qué objetos ocupan la memoria (dominator tree). JFR (Flight Recorder) graba CPU, GC, locks y asignaciones con muy poco overhead y se abre en JDK Mission Control.",
  c: String.raw`jcmd                              # lista los procesos Java y sus pid
jcmd 4242 Thread.print            # thread dump: hilos bloqueados, deadlocks
jcmd 4242 GC.heap_info            # resumen del heap
jcmd 4242 GC.heap_dump /tmp/heap.hprof   # volcado para Eclipse MAT
jcmd 4242 JFR.start duration=60s filename=/tmp/app.jfr   # grabar 60 s sin reiniciar

# automático al morir por memoria:
java -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp -jar app.jar
# Java 25 suma perfilado por CPU y método en JFR (CPU-time profiling, method timing)`,
  l: "bash" },

{ t: "Java pasa todo por valor", g: "r",
  x: String.raw`void metodo(Persona p) { p.nombre = "x";  p = new Persona(); }`,
  d: "Java SIEMPRE pasa por valor. Con objetos lo que se copia es la REFERENCIA: dentro del método puedes modificar el objeto al que apunta (el llamador lo ve), pero si reasignas el parámetro solo cambias tu copia local. Es pregunta clásica de entrevista porque muchos creen que Java pasa objetos 'por referencia'.",
  c: String.raw`class Persona { String nombre; Persona(String n) { nombre = n; } }

static void cambiar(Persona p) {
    p.nombre = "Luis";            // modifica el objeto compartido: el llamador lo VE
    p = new Persona("Otro");      // reasigna solo la copia local de la referencia: no se ve
}
var ana = new Persona("Ana");
cambiar(ana);
System.out.println(ana.nombre);   // "Luis"  (no "Otro", y no "Ana")

static void cambiaInt(int x) { x = 99; }
int n = 1; cambiaInt(n);
System.out.println(n);            // 1  (se copió el valor)`,
  l: "java" }
];

/* ================= 10. I/O, FECHAS, UTILIDADES ================= */
CONCEPTS[10] = [
{ t: "NIO.2: Path y Files", g: "n", s: "Java 7 y 11",
  x: String.raw`Path.of("a", "b")   Files.readString · writeString · lines · walk · copy`,
  d: "`Path` y `Files` reemplazan casi todo `java.io.File`. Desde Java 11 leer o escribir un archivo de texto es una línea (`readString`, `writeString`). `Files.lines` y `Files.walk` devuelven streams que mantienen el archivo abierto, así que deben cerrarse con try-with-resources. UTF-8 es el charset por defecto desde Java 18, pero indicarlo explícito es buena práctica.",
  c: String.raw`Path p = Path.of("datos", "items.txt");
String todo = Files.readString(p);                         // Java 11
List<String> lineas = Files.readAllLines(p);
Files.writeString(p, "hola\n", StandardOpenOption.CREATE, StandardOpenOption.APPEND);

try (Stream<String> s = Files.lines(p)) {                  // cerrar el stream
    s.filter(l -> !l.isBlank()).forEach(System.out::println);
}
try (Stream<Path> arbol = Files.walk(Path.of("src"))) {
    arbol.filter(f -> f.toString().endsWith(".java")).forEach(System.out::println);
}
Files.createDirectories(Path.of("salida/2026"));
Files.copy(p, Path.of("salida/copia.txt"), StandardCopyOption.REPLACE_EXISTING);`,
  l: "java" },

{ t: "java.time: fechas y horas", g: "r", s: "Java 8",
  x: String.raw`Instant · LocalDate · LocalDateTime · ZonedDateTime · Duration · Period · DateTimeFormatter`,
  d: "Olvida `Date` y `Calendar`. `Instant` es un momento exacto en UTC (lo que se guarda); `LocalDate` y `LocalDateTime` son fecha/hora SIN zona (un cumpleaños, una hora de apertura); `ZonedDateTime` suma zona horaria. `Duration` mide tiempo (horas, segundos) y `Period` días, meses y años. Todas son inmutables y thread-safe.",
  c: String.raw`Instant ahora = Instant.now();                                  // momento exacto (UTC)
ZonedDateTime bogota = ahora.atZone(ZoneId.of("America/Bogota"));
LocalDate hoy = LocalDate.now();
LocalDate entrega = hoy.plusDays(10).withDayOfMonth(1);
long dias = ChronoUnit.DAYS.between(hoy, entrega);

Duration espera = Duration.between(inicio, ahora);
espera.toMillis();
Period edad = Period.between(LocalDate.of(1995, 3, 10), hoy);   // .getYears()

String iso = DateTimeFormatter.ISO_OFFSET_DATE_TIME.format(bogota);
LocalDate f = LocalDate.parse("2026-12-14");
String bonito = hoy.format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));`,
  l: "java", w: "Para guardar 'cuándo pasó algo' usa Instant, no LocalDateTime: este último no sabe de qué zona es." },

{ t: "Clock inyectable para tests deterministas", g: "s",
  x: String.raw`Instant.now(clock)   Clock.fixed(instante, zona)`,
  d: "Si tu código llama `Instant.now()` directamente, los tests dependen del reloj real y salen intermitentes. Inyecta un `Clock`: en producción `Clock.systemUTC()`, y en tests `Clock.fixed(...)`. Es un patrón simple y muy valorado en un code review.",
  c: String.raw`class GeneradorDeCupones {
    private final Clock reloj;
    GeneradorDeCupones(Clock reloj) { this.reloj = reloj; }       // inyectado

    boolean vigente(Cupon c) {
        return Instant.now(reloj).isBefore(c.vence());           // usa el reloj inyectado
    }
}
// producción:
new GeneradorDeCupones(Clock.systemUTC());

// test: el tiempo queda congelado
var fijo = Clock.fixed(Instant.parse("2026-12-14T10:00:00Z"), ZoneOffset.UTC);
var gen = new GeneradorDeCupones(fijo);
assertTrue(gen.vigente(new Cupon(Instant.parse("2026-12-31T00:00:00Z"))));`,
  l: "java" },

{ t: "HttpClient (Java 11)", g: "n", s: "Java 11",
  x: String.raw`HttpClient.newHttpClient()   HttpRequest.newBuilder(uri)   client.send / sendAsync`,
  d: "Cliente HTTP estándar con HTTP/2, modo síncrono (`send`) y asíncrono (`sendAsync`, devuelve `CompletableFuture`). Reemplaza `HttpURLConnection`. Configura SIEMPRE timeouts: una llamada sin timeout puede colgar un hilo para siempre. Reutiliza una sola instancia de `HttpClient` (es thread-safe y mantiene conexiones).",
  c: String.raw`HttpClient client = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(2))          // timeout de conexión
        .build();                                       // reusa esta instancia

HttpRequest req = HttpRequest.newBuilder(URI.create("https://api.example.com/items/1"))
        .timeout(Duration.ofSeconds(3))                 // timeout de la respuesta
        .header("Accept", "application/json")
        .GET()
        .build();

HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());
if (res.statusCode() == 200) System.out.println(res.body());

client.sendAsync(req, HttpResponse.BodyHandlers.ofString())      // no bloquea
      .thenApply(HttpResponse::body)
      .thenAccept(System.out::println);`,
  l: "java" },

{ t: "JSON con Jackson", g: "s",
  x: String.raw`ObjectMapper mapper = new ObjectMapper();   writeValueAsString · readValue`,
  d: "Jackson es el estándar para JSON en Java (Spring lo trae). Soporta records. Para `Instant` y fechas necesitas el módulo `JavaTimeModule` y desactivar escribir fechas como números. Para tolerar campos nuevos de otros servicios desactiva `FAIL_ON_UNKNOWN_PROPERTIES`. `ObjectMapper` es thread-safe: crea una instancia y reúsala.",
  c: String.raw`record Item(String id, @JsonProperty("titulo") String title, Instant creado) { }

ObjectMapper mapper = new ObjectMapper()
        .registerModule(new JavaTimeModule())
        .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS)         // ISO-8601 en vez de números
        .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES);     // tolera campos nuevos

String json = mapper.writeValueAsString(new Item("1", "Zapatos", Instant.now()));
Item item = mapper.readValue(json, Item.class);
List<Item> lista = mapper.readValue(jsonArray, new TypeReference<List<Item>>() { });
JsonNode arbol = mapper.readTree(json);
arbol.path("titulo").asText();`,
  l: "java" },

{ t: "Expresiones regulares", g: "r",
  x: String.raw`Pattern.compile(regex)   matcher.find() | matches()   (?<nombre>...)`,
  d: "Compila el `Pattern` UNA vez (es costoso) y reutilízalo; es thread-safe. `matches()` exige que coincida TODO el texto, `find()` busca una coincidencia dentro. Los grupos con nombre (`(?<anio>...)`) hacen el código legible. En Java escribes las barras invertidas dobles (`\\\\d`) porque van dentro de un String.",
  c: String.raw`private static final Pattern FECHA =
        Pattern.compile("(?<anio>\\d{4})-(?<mes>\\d{2})-(?<dia>\\d{2})");   // compilar una vez

Matcher m = FECHA.matcher("Pedido del 2026-12-14");
if (m.find()) {                                   // busca dentro del texto
    int anio = Integer.parseInt(m.group("anio")); // 2026
    String mes = m.group("mes");                  // "12"
}
"abc".matches("[a-c]+");                          // true: debe coincidir TODO
"a1b22c".replaceAll("\\d+", "#");                 // "a#b#c"
Arrays.toString("a, b;c".split("[,;]\\s*"));      // [a, b, c]`,
  l: "java" }
];

/* ================= 11. BUILD ================= */
CONCEPTS[11] = [
{ t: "Maven: pom.xml, ciclo de vida y BOM", g: "r",
  x: String.raw`mvn clean verify   |   <dependencyManagement>   |   <scope>test</scope>`,
  d: "Maven declara el proyecto en `pom.xml`. El ciclo de vida es `validate`, `compile`, `test`, `package`, `verify`, `install`, `deploy`: pedir una fase ejecuta todas las anteriores. Las dependencias tienen scope (`compile`, `test`, `provided`, `runtime`). Un BOM (Bill of Materials) en `dependencyManagement` fija versiones compatibles de muchas librerías a la vez, para no resolver conflictos a mano.",
  c: String.raw`<project>
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.x.x</version>                 <!-- usa la última de start.spring.io -->
  </parent>
  <properties><java.version>21</java.version></properties>

  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>                    <!-- solo para tests -->
    </dependency>
  </dependencies>
</project>
<!-- mvn -q clean verify    |    mvn dependency:tree -Dincludes=com.fasterxml.jackson.core -->`,
  l: "text" },

{ t: "Gradle con Kotlin DSL", g: "n",
  x: String.raw`./gradlew build   |   build.gradle.kts   |   libs.versions.toml`,
  d: "Gradle es la alternativa a Maven: scripts en Kotlin (o Groovy), builds incrementales con caché y flexibilidad. Es muy común en proyectos Android, Kotlin y repos grandes. Los 'version catalogs' (`libs.versions.toml`) centralizan las versiones. Para Java 21, el 'toolchain' elige el JDK sin depender del instalado.",
  c: String.raw`// build.gradle.kts
plugins {
    java
    id("org.springframework.boot") version "3.x.x"
    id("io.spring.dependency-management") version "1.1.x"
}
java { toolchain { languageVersion = JavaLanguageVersion.of(21) } }   // elige el JDK

repositories { mavenCentral() }
dependencies {
    implementation("org.springframework.boot:spring-boot-starter-web")
    testImplementation("org.springframework.boot:spring-boot-starter-test")
}
tasks.test { useJUnitPlatform() }
// ./gradlew test --info      ./gradlew bootRun`,
  l: "text" },

{ t: "Docker para Java: imagen multi-stage", g: "s",
  x: String.raw`FROM ... AS build   |   COPY --from=build   |   USER no root`,
  d: "Una imagen multi-stage compila con el JDK completo en una etapa y copia solo el JAR a una imagen final con JRE: queda pequeña y sin herramientas de compilación. Corre como usuario NO root y limita el heap por porcentaje (`MaxRAMPercentage`), para que la JVM respete los límites del contenedor. Cachear `dependency:go-offline` acelera los builds.",
  c: String.raw`# etapa 1: compilar
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q dependency:go-offline          # capa cacheada mientras no cambie el pom
COPY src ./src
RUN mvn -q package -DskipTests

# etapa 2: imagen final, solo JRE
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd -r app
USER app                                  # no correr como root
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]`,
  l: "text" },

{ t: "Módulos (JPMS): module-info.java", g: "n", s: "Java 9",
  x: String.raw`module nombre { requires otro;  exports paquete; }`,
  d: "Un módulo declara explícitamente de qué depende (`requires`) y qué expone (`exports`); lo demás queda encapsulado, incluso lo `public`. Aporta encapsulación fuerte y permite crear runtimes mínimos con `jlink`. En apps Spring Boot normales casi no se usa (se corre en el classpath), pero hay que entenderlo porque el propio JDK está modularizado.",
  c: String.raw`// src/main/java/module-info.java
module com.meli.pagos {
    requires java.net.http;                // usa el HttpClient
    requires transitive java.sql;          // quien me use también ve java.sql
    exports com.meli.pagos.api;            // solo este paquete es público hacia afuera
    // com.meli.pagos.interno queda oculto aunque sus clases sean public
    opens com.meli.pagos.dto to com.fasterxml.jackson.databind;   // permite reflexión a Jackson
}
// jlink: runtime mínimo con solo los módulos usados
// jlink --add-modules java.base,java.net.http --output runtime-min`,
  l: "java" }
];
