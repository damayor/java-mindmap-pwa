window.CONCEPTS = window.CONCEPTS || {};

/* ================= 1. FUNDAMENTOS ================= */
CONCEPTS[1] = [
{ t: "Tipos primitivos y overflow", g: "r",
  x: String.raw`byte | short | int | long | float | double | char | boolean`,
  d: "Java tiene 8 tipos primitivos que guardan el valor directamente (no son objetos). `int` (32 bits) es el entero por defecto y `long` (64 bits) necesita el sufijo `L`. `double` es el decimal por defecto; para `float` necesitas el sufijo `f`. Cuando una cuenta se sale del rango Java NO avisa: da la vuelta (overflow).",
  c: String.raw`int max = Integer.MAX_VALUE;            // 2147483647
System.out.println(max + 1);            // -2147483648  (overflow silencioso)

long grande = 3_000_000_000L;           // sufijo L; el _ ayuda a leer
float f = 3.14f;                        // sin la f no compila
char letra = 'A';                       // 16 bits (UTF-16)
System.out.println(letra + 1);          // 66  (char + int = int)

System.out.println(Math.addExact(max, 1)); // lanza ArithmeticException`,
  l: "java", w: "Para contadores o dinero que no pueden fallar en silencio usa Math.addExact o long." },

{ t: "Wrappers, autoboxing y el caché de Integer", g: "r",
  x: String.raw`Integer x = 5;   int y = x;   // boxing / unboxing automático`,
  d: "Cada primitivo tiene su wrapper (`Integer`, `Long`, `Double`...), necesario para genéricos y colecciones como `List<Integer>`. Java convierte solo entre ambos (autoboxing). `Integer.valueOf` cachea los valores de -128 a 127, por eso `==` parece funcionar con números chicos y falla con grandes: compara referencias, no valores. Unboxear un `null` lanza NullPointerException.",
  c: String.raw`Integer a = 127, b = 127;
System.out.println(a == b);        // true  (mismo objeto del caché)
Integer c = 128, d = 128;
System.out.println(c == d);        // false (dos objetos distintos)
System.out.println(c.equals(d));   // true  <- compara SIEMPRE con equals

Integer nulo = null;
int n = nulo;                      // NullPointerException al unboxear`,
  l: "java", w: "Nunca compares wrappers con ==. Y en bucles calientes prefiere int a Integer: el boxing crea basura." },

{ t: "String: inmutable, pool y comparación", g: "r",
  x: String.raw`s.equals(otro)    s.equalsIgnoreCase(otro)    new StringBuilder()`,
  d: "Un `String` es inmutable: cada 'modificación' crea uno nuevo. Los literales viven en el String pool, así que dos literales iguales son el mismo objeto, pero `new String(...)` crea otro aparte. Para comparar contenido usa `equals`. Si vas a armar texto dentro de un bucle usa `StringBuilder`, porque cada `+` crearía un objeto nuevo.",
  c: String.raw`String a = "java";
String b = "java";
String c = new String("java");
System.out.println(a == b);        // true  (el pool reutiliza el literal)
System.out.println(a == c);        // false (objeto aparte)
System.out.println(a.equals(c));   // true

var sb = new StringBuilder();
for (int i = 0; i < 5; i++) sb.append(i).append(',');
sb.setLength(sb.length() - 1);     // quita la coma final
System.out.println(sb);            // 0,1,2,3,4`,
  l: "java", w: "s += x dentro de un bucle grande es O(n²). Usa StringBuilder o String.join." },

{ t: "Métodos modernos de String", g: "n", s: "Java 11 a 15",
  x: String.raw`isBlank()  strip()  lines()  repeat(n)  formatted(args)  chars()`,
  d: "Desde Java 11 `String` ganó métodos muy usados: `isBlank` detecta vacío o solo espacios, `strip` quita espacios entendiendo Unicode (mejor que `trim`), `lines` parte por saltos de línea y `repeat` repite. `formatted` es `String.format` en forma de método.",
  c: String.raw`"   ".isBlank();                                 // true
"  hola ".strip();                              // "hola"
"ab".repeat(3);                                 // "ababab"
"a\nb\nc".lines().count();                      // 3
"%s tiene %d años".formatted("Ana", 30);        // "Ana tiene 30 años"
"hola".chars().filter(ch -> ch == 'o').count(); // 1
String.join("-", "a", "b", "c");                // "a-b-c"
"Java".contains("av");                          // true`,
  l: "java" },

{ t: "Operadores y trampas numéricas", g: "r",
  x: String.raw`/  %  ++  --  +=  &&  ||  cond ? a : b`,
  d: "La división entre enteros trunca hacia cero (`7 / 2` es 3). El `%` conserva el signo del dividendo (`-7 % 3` es -1); para un módulo siempre positivo usa `Math.floorMod`. `&&` y `||` hacen cortocircuito: si ya saben el resultado no evalúan el lado derecho, y eso te protege de un NullPointerException. Mezclar `int` con `double` promueve todo a `double`.",
  c: String.raw`System.out.println(7 / 2);                // 3
System.out.println(7 / 2.0);              // 3.5
System.out.println(-7 % 3);               // -1
System.out.println(Math.floorMod(-7, 3)); // 2

String s = null;
if (s != null && s.length() > 3) { }      // seguro: no evalúa s.length()

int mid = lo + (hi - lo) / 2;             // evita overflow de (lo + hi) / 2`,
  l: "java" },

{ t: "Control de flujo: for, for-each, while y etiquetas", g: "r",
  x: String.raw`for (init; cond; paso) {}   for (T x : coleccion) {}   etiqueta: for (...)`,
  d: "El `for` clásico da control del índice; el `for-each` recorre arreglos y colecciones sin índice. `break` sale del bucle y `continue` salta a la siguiente vuelta; con una etiqueta (`outer:`) puedes salir de bucles anidados. `do-while` ejecuta el cuerpo al menos una vez.",
  c: String.raw`int[] nums = {4, 8, 15, 16};
for (int n : nums) System.out.println(n);         // for-each

outer:
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 3; j++) {
        if (i * j == 2) break outer;               // sale de los DOS bucles
        if (j == 1) continue;                      // salta solo esta vuelta
        System.out.println(i + "," + j);
    }
}
int k = 0;
do { k++; } while (k < 3);                         // corre al menos una vez`,
  l: "java", w: "No modifiques una colección dentro de un for-each: lanza ConcurrentModificationException. Usa removeIf o un Iterator." },

{ t: "switch como expresión", g: "n", s: "Java 14",
  x: String.raw`switch (x) { case A, B -> valor;  default -> { ...; yield v; } }`,
  d: "El `switch` moderno devuelve un valor, usa flecha `->`, acepta varios valores por `case` y NO tiene fall-through, así que no necesitas `break`. Cuando un caso necesita varias líneas abres un bloque y devuelves con `yield`. Si el `switch` es expresión, el compilador exige cubrir todos los casos (con `default` o con enum/sealed completo).",
  c: String.raw`String dia = "SAB";
int tipo = switch (dia) {
    case "LUN", "MAR", "MIE", "JUE", "VIE" -> 1;
    case "SAB", "DOM"                      -> 2;
    default -> {
        System.out.println("día raro: " + dia);
        yield -1;                       // valor del bloque
    }
};
System.out.println(tipo);               // 2`,
  l: "java", w: "El switch clásico con ':' sí tiene fall-through: olvidar un break ejecuta el siguiente caso." },

{ t: "var: inferencia de tipo local", g: "n", s: "Java 10",
  x: String.raw`var nombre = expresion;`,
  d: "`var` le pide al compilador que deduzca el tipo a partir del lado derecho. El tipo sigue siendo estático: no es como `any` de otros lenguajes. Solo funciona en variables locales (no en campos, parámetros ni retornos) y requiere inicializador. Úsalo cuando el tipo ya es obvio al leer la línea.",
  c: String.raw`var lista = new ArrayList<String>();      // ArrayList<String>
var total = 0L;                            // long
for (var e : mapa.entrySet()) {            // Map.Entry<String, Integer>
    System.out.println(e.getKey() + "=" + e.getValue());
}
// var x;                  // NO compila: sin inicializador
// var n = null;           // NO compila: no se puede deducir
// var l = List.of();      // List<Object>: cuidado con lo que deduce`,
  l: "java", w: "No lo uses si oculta el tipo y obliga a adivinar: var r = service.process(x) deja al lector sin pista." },

{ t: "Text blocks", g: "n", s: "Java 15",
  x: String.raw`String s = """
    texto multilínea
    """;`,
  d: "Un text block usa triple comilla y respeta los saltos de línea sin `\\n` ni concatenaciones. Java recorta la indentación común (según la posición del cierre `\"\"\"`). Es ideal para JSON, SQL y HTML dentro del código. Combínalo con `formatted()` para meter valores.",
  c: String.raw`String sql = """
    SELECT id, titulo
    FROM items
    WHERE vendedor_id = ?
      AND activo = true
    ORDER BY creado DESC
    """;

String json = """
    {"id": %d, "estado": "%s"}
    """.formatted(42, "PAID");`,
  l: "java" },

{ t: "Arreglos, utilidades de Arrays y varargs", g: "r",
  x: String.raw`int[] a = new int[n];   int[] b = {1, 2, 3};   static int suma(int... xs)`,
  d: "Un arreglo tiene tamaño fijo y vive en el heap. `Arrays` trae lo esencial: `sort`, `binarySearch` (solo en ordenados), `copyOf`, `fill`, `equals` y `toString`. Imprimir un arreglo directo muestra una referencia rara, así que usa `Arrays.toString` o `deepToString` para matrices. `varargs` (`int... xs`) permite llamar con cualquier cantidad de argumentos y dentro llega como arreglo.",
  c: String.raw`int[] a = {5, 2, 9, 1};
Arrays.sort(a);                          // [1, 2, 5, 9]
int pos = Arrays.binarySearch(a, 5);     // 2
int[] copia = Arrays.copyOf(a, 6);       // [1, 2, 5, 9, 0, 0]
System.out.println(Arrays.toString(a));  // println(a) imprimiría [I@1b6d3586
int[][] grid = new int[3][4];            // matriz 3x4
System.out.println(Arrays.deepToString(grid));

static int suma(int... xs) { int s = 0; for (int x : xs) s += x; return s; }
suma();          // 0
suma(1, 2, 3);   // 6`,
  l: "java", w: "a == b en arreglos compara referencias. Para contenido usa Arrays.equals(a, b)." },

{ t: "Dinero y decimales: BigDecimal", g: "s",
  x: String.raw`new BigDecimal("0.10")   a.add(b)   a.compareTo(b)   setScale(2, RoundingMode.HALF_UP)`,
  d: "`double` no representa exacto 0.1, por eso nunca se usa para dinero. `BigDecimal` guarda el valor exacto con su escala. Créalo SIEMPRE desde un `String` (o con `valueOf`), nunca desde un `double`. Compara con `compareTo`, porque `equals` también compara la escala (`2.0` no es igual a `2.00`). Define el redondeo explícito al dividir o escalar.",
  c: String.raw`System.out.println(0.1 + 0.2);                              // 0.30000000000000004
BigDecimal a = new BigDecimal("0.10");
BigDecimal b = new BigDecimal("0.20");
System.out.println(a.add(b));                               // 0.30

new BigDecimal("2.0").equals(new BigDecimal("2.00"));       // false (escala)
new BigDecimal("2.0").compareTo(new BigDecimal("2.00"));    // 0 (mismo valor)

BigDecimal precio = new BigDecimal("19.99");
BigDecimal total = precio.multiply(BigDecimal.valueOf(3))
        .setScale(2, RoundingMode.HALF_UP);                 // 59.97
BigDecimal tercio = BigDecimal.ONE.divide(BigDecimal.valueOf(3), 4, RoundingMode.HALF_UP); // 0.3333`,
  l: "java", w: "new BigDecimal(0.1) arrastra el error del double. Y dividir sin RoundingMode lanza ArithmeticException si el resultado no termina." }
];

/* ================= 2. POO ================= */
CONCEPTS[2] = [
{ t: "Clases, constructores y orden de inicialización", g: "r",
  x: String.raw`class Nombre { campos; Nombre(params) { this.campo = ...; } }   this(...)   super(...)`,
  d: "Un constructor inicializa el objeto. `this(...)` llama a otro constructor de la misma clase y `super(...)` al del padre; el padre SIEMPRE se construye primero. El orden al hacer `new` es: static de la clase (una sola vez), campos de instancia y bloques de inicialización, y por último el cuerpo del constructor. Este orden es pregunta clásica de entrevista.",
  c: String.raw`class Persona {
    static int total = 0;                      // 1) static: una vez al cargar la clase
    private final String nombre;               // 2) campos de instancia
    { System.out.println("bloque init"); }     // 3) bloque de instancia

    Persona(String nombre) {                   // 4) constructor
        this.nombre = nombre;
        total++;
    }
    Persona() { this("anónimo"); }             // this(...) encadena constructores
}
class Estudiante extends Persona {
    Estudiante(String n) { super(n); }         // el padre se construye ANTES
}`,
  l: "java" },

{ t: "Herencia, override y polimorfismo", g: "r",
  x: String.raw`class Hijo extends Padre {  @Override tipo metodo() { ... }  }`,
  d: "Con `extends` una clase hereda campos y métodos. `@Override` reemplaza un método del padre y el compilador verifica que de verdad lo sobreescribas. El polimorfismo hace que la versión que se ejecuta dependa del objeto real, no del tipo de la variable (binding dinámico). Los métodos `static` y los campos NO se sobreescriben, se ocultan.",
  c: String.raw`abstract class Animal {
    abstract String sonido();                      // cada hijo debe implementarlo
    String presentar() { return "Hace " + sonido(); }
}
class Perro extends Animal { @Override String sonido() { return "guau"; } }
class Gato  extends Animal { @Override String sonido() { return "miau"; } }

Animal a = new Perro();             // tipo de la variable: Animal; objeto real: Perro
System.out.println(a.presentar());  // Hace guau   (decide el objeto real)
List<Animal> zoo = List.of(new Perro(), new Gato());
zoo.forEach(x -> System.out.println(x.sonido()));   // guau, miau`,
  l: "java", w: "Sobrecarga (mismo nombre, otros parámetros) se decide al compilar; sobreescritura al ejecutar." },

{ t: "Interfaces: default, static y private", g: "n", s: "Java 8 y 9",
  x: String.raw`interface X { void m();  default void d() {}  static X f() {}  private void p() {} }`,
  d: "Una interface define un contrato; una clase puede implementar varias. Desde Java 8 puede traer métodos `default` (con cuerpo), que permiten evolucionar una API sin romper a quien la implementa, y `static`. Desde Java 9 también `private` para compartir código entre defaults. Úsala cuando importa el contrato; usa clase abstracta cuando necesitas estado compartido.",
  c: String.raw`interface Notificador {
    void enviar(String msg);                              // abstracto: obligatorio

    default void enviarUrgente(String msg) {              // con cuerpo (Java 8)
        enviar("[URGENTE] " + limpiar(msg));
    }
    private String limpiar(String m) { return m.strip(); } // helper privado (Java 9)
    static Notificador consola() { return System.out::println; }  // static (Java 8)
}

Notificador n = Notificador.consola();
n.enviarUrgente("  se cayó el servicio ");   // [URGENTE] se cayó el servicio`,
  l: "java", w: "Si dos interfaces traen el mismo default, la clase debe resolverlo con X.super.metodo()." },

{ t: "Modificadores de acceso y final", g: "r",
  x: String.raw`private | (package) | protected | public     final (variable, método, clase)`,
  d: "`private` solo la clase; sin modificador, solo el paquete; `protected` paquete y subclases; `public` todos. Por defecto expón lo mínimo. `final` en una variable impide reasignarla, en un método impide sobreescribirlo y en una clase impide heredarla (como `String`). Ojo: una variable `final` que apunta a un objeto no vuelve inmutable al objeto.",
  c: String.raw`public class Cuenta {
    private double saldo;                       // solo esta clase
    protected String titular;                   // paquete + subclases
    public static final int MAX = 1000;         // constante

    public final void depositar(double m) {     // las subclases no pueden cambiarlo
        if (m <= 0) throw new IllegalArgumentException("monto inválido");
        saldo += m;
    }
}
final List<String> nombres = new ArrayList<>();
nombres.add("Ana");          // permitido: el objeto sí cambia
// nombres = new ArrayList<>();   // NO compila: no se puede reasignar la variable`,
  l: "java" },

{ t: "Clases anidadas y captura de variables", g: "r",
  x: String.raw`static class Nested {}   class Inner {}   new Interfaz() { ... }   () -> ...`,
  d: "Una clase `static` anidada es independiente de la externa. Una clase `inner` (sin static) guarda una referencia oculta a su instancia externa, y eso puede causar fugas de memoria. Las clases anónimas y las lambdas pueden usar variables locales solo si son `final` o 'efectivamente final' (nunca se reasignan).",
  c: String.raw`class Servidor {
    private int puerto = 8080;

    static class Config {                         // no depende de Servidor
        String host = "localhost";
    }
    class Conexion {                              // inner: ve 'puerto' del Servidor
        String url() { return "http://x:" + puerto; }
    }
}
var s = new Servidor();
Servidor.Config cfg = new Servidor.Config();
Servidor.Conexion con = s.new Conexion();

int contador = 0;
Runnable r = () -> System.out.println(contador);  // ok mientras no la reasignes
// contador++;   // si descomentas, la lambda deja de compilar`,
  l: "java" },

{ t: "Contrato de Object: equals, hashCode y toString", g: "r",
  x: String.raw`@Override boolean equals(Object o)   @Override int hashCode()   @Override String toString()`,
  d: "Si dos objetos son `equals`, DEBEN devolver el mismo `hashCode`; si no, `HashMap` y `HashSet` no los encuentran. `equals` debe ser reflexivo, simétrico, transitivo y consistente. Los campos que usas en `equals` son los mismos que van en `hashCode`. Si usas un objeto mutable como clave y lo cambias después, queda 'perdido' en el mapa.",
  c: String.raw`public final class Money {
    private final BigDecimal amount;
    private final String currency;
    public Money(BigDecimal amount, String currency) {
        this.amount = Objects.requireNonNull(amount);
        this.currency = Objects.requireNonNull(currency);
    }
    @Override public boolean equals(Object o) {
        return o instanceof Money m
            && amount.compareTo(m.amount) == 0
            && currency.equals(m.currency);
    }
    @Override public int hashCode() {
        return Objects.hash(amount.stripTrailingZeros(), currency);   // coherente con compareTo
    }
    @Override public String toString() { return amount + " " + currency; }
}`,
  l: "java", w: "Sobreescribir equals sin hashCode es un bug clásico: el HashSet termina con duplicados." },

{ t: "Inmutabilidad y copias defensivas", g: "s",
  x: String.raw`final class + campos final + List.copyOf(...)`,
  d: "Un objeto inmutable nunca cambia después de crearse: es seguro entre hilos, fácil de razonar y seguro como clave de mapa. Reglas: clase `final`, campos `final`, sin setters, y copiar las colecciones que recibes y las que entregas. 'Modificar' significa crear otro objeto con el cambio.",
  c: String.raw`public final class Pedido {
    private final String id;
    private final List<String> items;

    public Pedido(String id, List<String> items) {
        this.id = id;
        this.items = List.copyOf(items);       // copia defensiva e inmutable
    }
    public List<String> items() { return items; }   // seguro de exponer
    public Pedido conItem(String nuevo) {
        var copia = new ArrayList<>(items);
        copia.add(nuevo);
        return new Pedido(id, copia);              // devuelve OTRO pedido
    }
}`,
  l: "java" },

{ t: "Enums con campos y comportamiento", g: "r",
  x: String.raw`enum Nombre { A(args), B(args); campos; constructor; métodos }`,
  d: "Un enum es una clase con un conjunto fijo de instancias. Puede tener campos, constructor y métodos, incluso uno abstracto que cada constante implementa (Strategy ligero). `values()` devuelve todas, `valueOf` parsea un nombre y `EnumMap`/`EnumSet` son colecciones muy eficientes para claves enum.",
  c: String.raw`enum Comision {
    ESTANDAR("0.05"), PREMIUM("0.02");

    private final BigDecimal tasa;
    Comision(String tasa) { this.tasa = new BigDecimal(tasa); }
    BigDecimal sobre(BigDecimal monto) { return monto.multiply(tasa); }
}
Comision.PREMIUM.sobre(new BigDecimal("100"));     // 2.00
Comision c = Comision.valueOf("ESTANDAR");          // IllegalArgumentException si no existe
for (Comision x : Comision.values()) System.out.println(x + " " + x.ordinal());

Map<Comision, Integer> usos = new EnumMap<>(Comision.class);
usos.merge(Comision.PREMIUM, 1, Integer::sum);`,
  l: "java" },

{ t: "Composición sobre herencia", g: "s",
  x: String.raw`class A { private final B b;  A(B b) { this.b = b; } }`,
  d: "Heredar acopla fuerte: el hijo depende de los detalles del padre y rompe el principio de sustitución si no es un 'es-un' real. Con composición una clase TIENE otra y le delega, y puedes cambiarla por otra implementación (o un mock en tests). Es la base de la inyección de dependencias.",
  c: String.raw`interface Cobrador { void cobrar(BigDecimal monto); }
class CobradorStripe implements Cobrador { public void cobrar(BigDecimal m) { /* ... */ } }
class CobradorMock   implements Cobrador { public void cobrar(BigDecimal m) { /* nada */ } }

class Checkout {
    private final Cobrador cobrador;              // TIENE un cobrador (composición)
    Checkout(Cobrador cobrador) { this.cobrador = cobrador; }   // inyectado
    void pagar(BigDecimal total) { cobrador.cobrar(total); }
}
new Checkout(new CobradorStripe()).pagar(new BigDecimal("50"));
new Checkout(new CobradorMock());      // en tests, sin tocar Checkout`,
  l: "java", w: "Pregunta de entrevista: ¿por qué Stack extends Vector es un error de diseño?" }
];

/* ================= 3. JAVA MODERNO ================= */
CONCEPTS[3] = [
{ t: "Records", g: "n", s: "Java 16",
  x: String.raw`record Nombre(Tipo campo1, Tipo campo2) { }`,
  d: "Un `record` declara una clase de datos inmutable en una línea: Java genera constructor, accesores (`p.x()`, sin 'get'), `equals`, `hashCode` y `toString`. Los campos son `final` y el record no puede heredar (sí implementar interfaces). Es ideal para DTOs, valores y claves de mapa.",
  c: String.raw`record Punto(int x, int y) { }

var p = new Punto(3, 4);
System.out.println(p.x());                    // 3  (accesor, no getX)
System.out.println(p);                        // Punto[x=3, y=4]
System.out.println(p.equals(new Punto(3, 4))); // true (compara campos)

Map<Punto, String> mapa = new HashMap<>();
mapa.put(p, "A");
mapa.get(new Punto(3, 4));                    // "A": hashCode ya está bien hecho`,
  l: "java", w: "Un record con un campo array: equals compara la referencia del arreglo, no su contenido." },

{ t: "Records: constructor compacto y métodos", g: "n", s: "Java 16",
  x: String.raw`record R(T a) { R { validar(a); }   static R de(...) {...}   metodo() {...} }`,
  d: "El constructor compacto no repite los parámetros: corre al inicio y sirve para validar o normalizar antes de asignar los campos. Un record puede tener métodos de instancia, estáticos y fábricas. Como son inmutables, 'modificar' es crear una copia con el cambio (un `with` manual).",
  c: String.raw`record Item(String id, BigDecimal precio) {
    Item {                                           // constructor compacto
        Objects.requireNonNull(id);
        if (precio.signum() < 0) throw new IllegalArgumentException("precio < 0");
        precio = precio.setScale(2, RoundingMode.HALF_UP);   // normaliza antes de asignar
    }
    static Item gratis(String id) { return new Item(id, BigDecimal.ZERO); }   // fábrica
    Item conPrecio(BigDecimal p) { return new Item(id, p); }                  // 'with' manual
    boolean esCaro() { return precio.compareTo(BigDecimal.valueOf(1000)) > 0; }
}`,
  l: "java" },

{ t: "Sealed classes e interfaces", g: "n", s: "Java 17",
  x: String.raw`sealed interface X permits A, B, C {}     final class A implements X {}`,
  d: "Una jerarquía `sealed` declara con `permits` quiénes pueden implementarla. Las subclases deben ser `final`, `sealed` o `non-sealed`. Con eso el compilador conoce TODOS los casos posibles, y un `switch` sobre el tipo no necesita `default`: si agregas una variante nueva, el código que no la maneja deja de compilar.",
  c: String.raw`sealed interface Pago permits Tarjeta, Pix, Efectivo { }
record Tarjeta(String ultimos4, int cuotas) implements Pago { }
record Pix(String clave)                    implements Pago { }
record Efectivo()                           implements Pago { }

static BigDecimal comision(Pago p) {
    return switch (p) {                 // sin default: el compilador verifica la exhaustividad
        case Tarjeta t  -> new BigDecimal("0.03");
        case Pix x      -> BigDecimal.ZERO;
        case Efectivo e -> new BigDecimal("0.01");
    };
}`,
  l: "java", w: "Agrega un nuevo record a permits y el switch deja de compilar hasta que lo manejes: esa es la gracia." },

{ t: "Pattern matching para instanceof", g: "n", s: "Java 16",
  x: String.raw`if (obj instanceof Tipo variable && condicion) { ...variable... }`,
  d: "Antes de Java 16 hacías `instanceof` y luego un cast manual. Ahora el patrón declara la variable ya tipada y solo existe donde el compilador sabe que el `instanceof` fue verdadero, incluso con `&&` en la misma condición o después de un `return` si lo niegas.",
  c: String.raw`Object o = obtener();

if (o instanceof String s && s.length() > 3) {     // s ya es String aquí
    System.out.println(s.toUpperCase());
}
if (!(o instanceof Integer n)) {
    return;                                         // si no es Integer salimos
}
System.out.println(n + 1);                          // n existe porque llegamos aquí

// antes (Java 8):
// if (o instanceof String) { String s2 = (String) o; ... }`,
  l: "java" },

{ t: "Pattern matching en switch", g: "n", s: "Java 21",
  x: String.raw`switch (o) { case Tipo t when cond -> ...;  case null -> ...;  default -> ... }`,
  d: "El `switch` ahora acepta patrones de tipo. Con `when` agregas una guarda, puedes manejar `null` con `case null` (si no, lanza NPE) y el orden importa: un caso más general antes de uno específico no compila porque lo 'domina'. Combinado con `sealed` da exhaustividad sin `default`.",
  c: String.raw`static String describir(Object o) {
    return switch (o) {
        case null                    -> "nulo";
        case Integer i when i > 100  -> "entero grande";   // guarda con when
        case Integer i               -> "entero " + i;     // después del caso con guarda
        case String s                -> "texto de " + s.length();
        case int[] arr               -> "arreglo de " + arr.length;
        default                      -> "otro: " + o.getClass().getSimpleName();
    };
}`,
  l: "java", w: "Si pones 'case Integer i' antes de 'case Integer i when i > 100', el segundo no compila (dominancia)." },

{ t: "Record patterns (deconstrucción)", g: "n", s: "Java 21",
  x: String.raw`case Record(var a, var b) ->     if (o instanceof R(Tipo a, Tipo b))`,
  d: "Un record pattern 'abre' el record y extrae sus componentes en variables en una sola línea, y se puede anidar a cualquier profundidad. Funciona en `instanceof` y en `switch`. Evita llamar los accesores uno por uno.",
  c: String.raw`record Punto(int x, int y) { }
record Linea(Punto a, Punto b) { }

static int largoHorizontal(Object o) {
    if (o instanceof Linea(Punto(var x1, var y1), Punto(var x2, var y2)) && y1 == y2) {
        return Math.abs(x2 - x1);          // x1, y1, x2, y2 ya extraídos
    }
    return -1;
}
largoHorizontal(new Linea(new Punto(1, 5), new Punto(9, 5)));   // 8

String s = switch (new Punto(0, 0)) {
    case Punto(var x, var y) when x == 0 && y == 0 -> "origen";
    case Punto p -> "otro";
};`,
  l: "java" },

{ t: "Variables y patrones sin nombre (_)", g: "n", s: "Java 22",
  x: String.raw`catch (X _)    (k, _) -> ...    case R(var a, _)    for (var _ : coleccion)`,
  d: "El guion bajo `_` marca una variable que no te interesa. Deja claro que se ignora a propósito y evita warnings. Sirve en `catch`, parámetros de lambda, bucles y patrones.",
  c: String.raw`try {
    Integer.parseInt(texto);
    return true;
} catch (NumberFormatException _) {        // no uso la excepción
    return false;
}

mapa.forEach((clave, _) -> System.out.println(clave));   // ignoro el valor

int total = 0;
for (var _ : lista) total++;                              // solo cuento

if (obj instanceof Punto(var x, _)) { /* solo me importa x */ }`,
  l: "java" },

{ t: "Sequenced collections", g: "n", s: "Java 21",
  x: String.raw`getFirst()  getLast()  addFirst()  removeLast()  reversed()`,
  d: "Antes no había una forma uniforme de pedir el primer o el último elemento: en `List` era `get(size()-1)`, en `LinkedHashSet` había que iterar. Java 21 agregó las interfaces `SequencedCollection`, `SequencedSet` y `SequencedMap` con `getFirst`, `getLast`, `addFirst`, `removeLast` y `reversed()` (una vista).",
  c: String.raw`List<Integer> l = new ArrayList<>(List.of(1, 2, 3));
l.getFirst();            // 1
l.getLast();             // 3   (antes: l.get(l.size() - 1))
l.addFirst(0);           // [0, 1, 2, 3]
l.reversed();            // vista invertida: [3, 2, 1, 0]

var m = new LinkedHashMap<String, Integer>();
m.put("a", 1); m.put("b", 2);
m.firstEntry();          // a=1
m.pollLastEntry();       // quita y devuelve b=2
m.putFirst("z", 0);      // lo pone de primero`,
  l: "java" },

{ t: "NPE con mensajes útiles", g: "n", s: "Java 14",
  x: String.raw`Cannot invoke "Clase.metodo()" because "x" is null`,
  d: "Desde Java 14 el NullPointerException dice exactamente qué era null: la variable, el campo o el valor que devolvió un método. Te ahorra horas de depuración en cadenas largas de llamadas.",
  c: String.raw`String ciudad = pedido.getCliente().getDireccion().getCiudad();

// Java 8:  java.lang.NullPointerException            (¿cuál era null?)
// Java 14+: Cannot invoke "Direccion.getCiudad()" because the return value
//           of "Cliente.getDireccion()" is null

// buenas prácticas para evitarlo:
Objects.requireNonNull(cliente, "cliente es obligatorio");
String c = Optional.ofNullable(cliente)
        .map(Cliente::getDireccion)
        .map(Direccion::getCiudad)
        .orElse("desconocida");`,
  l: "java" },

{ t: "Java 25: main simple, constructores flexibles e imports de módulo", g: "n", s: "Java 25",
  x: String.raw`void main() { }     statements antes de super(...)     import module java.base;`,
  d: "Java 25 (LTS) finaliza tres cosas: archivos 'compactos' con `void main()` sin clase ni `static` (útil para scripts y para aprender); cuerpos de constructor flexibles, donde puedes validar ANTES de llamar a `super(...)` siempre que no uses `this`; y `import module`, que importa todos los paquetes públicos de un módulo de una vez.",
  c: String.raw`// Hola.java  ->  java Hola.java
import module java.base;              // List, Map, Stream... sin imports sueltos

void main() {                         // sin clase, sin static, sin String[] args
    var nombres = List.of("Ana", "Luis");
    System.out.println(nombres);
}

// constructor flexible:
class Positivo extends Numero {
    Positivo(int valor) {
        if (valor <= 0) throw new IllegalArgumentException("debe ser > 0");  // antes de super
        super(valor);
    }
}`,
  l: "java", w: "Los preview features requieren --enable-preview y pueden cambiar entre versiones: no los uses en producción." }
];

/* ================= 4. GENERICS ================= */
CONCEPTS[4] = [
{ t: "Clases genéricas y el diamante", g: "r",
  x: String.raw`class Caja<T> { T valor; }     Caja<String> c = new Caja<>("hola");`,
  d: "Un genérico es un tipo con parámetros: `Caja<T>` sirve para cualquier tipo y el compilador verifica los usos, así evitas casts y errores en ejecución. El diamante `<>` (Java 7) deja que el compilador infiera el tipo del lado derecho. Los genéricos solo aceptan referencias: `Caja<int>` no existe, usa `Caja<Integer>`.",
  c: String.raw`class Caja<T> {
    private T valor;
    Caja(T valor) { this.valor = valor; }
    T get() { return valor; }
    void set(T v) { this.valor = v; }
}
Caja<String> c = new Caja<>("hola");    // <> infiere String
String s = c.get();                     // sin cast
// c.set(42);                           // NO compila: seguridad de tipos
// Caja<int> x;                         // NO compila: usa Caja<Integer>

Map<String, List<Integer>> m = new HashMap<>();   // genéricos anidados`,
  l: "java" },

{ t: "Métodos genéricos y bounded types", g: "r",
  x: String.raw`static <T extends Comparable<T>> T mayor(T a, T b)`,
  d: "Un método puede declarar su propio parámetro de tipo antes del tipo de retorno. Con `extends` pones un límite (bound): `T extends Comparable<T>` acepta solo tipos que se pueden comparar, y por eso puedes llamar `compareTo` dentro. Si no pones límite, `T` solo se trata como `Object`.",
  c: String.raw`static <T extends Comparable<T>> T mayor(T a, T b) {
    return a.compareTo(b) >= 0 ? a : b;
}
mayor(3, 7);              // 7
mayor("ana", "bob");      // "bob"
// mayor(new Object(), new Object());   // NO compila: Object no es Comparable

// varios límites: T debe ser Number Y Comparable
static <T extends Number & Comparable<T>> T maxNum(List<T> xs) {
    T best = xs.get(0);
    for (T x : xs) if (x.compareTo(best) > 0) best = x;
    return best;
}`,
  l: "java" },

{ t: "Wildcards y la regla PECS", g: "s",
  x: String.raw`List<? extends T> (lees)     List<? super T> (escribes)     List<?>`,
  d: "PECS: Producer Extends, Consumer Super. Si una colección te PRODUCE valores (solo lees) usa `? extends T`; si te CONSUME valores (solo escribes) usa `? super T`. Con `extends` no puedes agregar (no sabes el tipo exacto); con `super` puedes agregar `T` pero al leer solo obtienes `Object`. Ahí se entiende `Collections.copy`.",
  c: String.raw`static double sumar(Collection<? extends Number> xs) {    // PRODUCTOR: solo leo
    double t = 0;
    for (Number n : xs) t += n.doubleValue();
    return t;
    // xs.add(1);   // NO compila dentro de esta función
}
static void llenar(List<? super Integer> destino) {          // CONSUMIDOR: solo escribo
    for (int i = 0; i < 3; i++) destino.add(i);
}
sumar(List.of(1, 2.5, 3L));                // acepta Integer, Double, Long...
List<Object> objs = new ArrayList<>();
llenar(objs);                              // List<Object> sirve como destino de Integer

static <T> void copiar(List<? extends T> src, List<? super T> dst) { dst.addAll(src); }`,
  l: "java" },

{ t: "Type erasure: lo que NO puedes hacer", g: "s",
  x: String.raw`new T()   T[]   instanceof List<String>   // NO compilan`,
  d: "Los genéricos existen solo en compilación: en ejecución `List<String>` y `List<Integer>` son el mismo `List` (erasure). Por eso no puedes hacer `new T()`, crear un arreglo `T[]`, ni usar `instanceof List<String>`. La salida habitual es recibir un `Class<T>` o una fábrica (`Supplier<T>`, `IntFunction<T[]>`).",
  c: String.raw`List<String> a = new ArrayList<>();
List<Integer> b = new ArrayList<>();
System.out.println(a.getClass() == b.getClass());   // true: ambos son ArrayList

// if (obj instanceof List<String>) { }   // NO compila
// T[] arr = new T[10];                   // NO compila
// T x = new T();                         // NO compila

static <T> T crear(Supplier<T> fabrica) { return fabrica.get(); }   // solución: Supplier
var sb = crear(StringBuilder::new);

static <T> T[] arreglo(IntFunction<T[]> f, int n) { return f.apply(n); }
String[] ss = arreglo(String[]::new, 3);                            // solución para arreglos`,
  l: "java" },

{ t: "Arreglos covariantes vs genéricos invariantes", g: "r",
  x: String.raw`String[] es un Object[]      List<String> NO es una List<Object>`,
  d: "Los arreglos son covariantes: un `String[]` se puede asignar a `Object[]`, pero si guardas otro tipo falla en EJECUCIÓN (`ArrayStoreException`). Los genéricos son invariantes: `List<String>` no es `List<Object>`, y el compilador te protege en COMPILACIÓN. Por eso se prefieren listas a arreglos genéricos.",
  c: String.raw`String[] ss = new String[1];
Object[] os = ss;            // compila: los arreglos son covariantes
os[0] = 42;                  // ArrayStoreException (explota al correr)

List<String> ls = new ArrayList<>();
// List<Object> lo = ls;     // NO compila: invariante, te protege antes
List<? extends Object> ok = ls;   // con wildcard sí, pero de solo lectura`,
  l: "java", w: "Los raw types (List sin <>) desactivan estas protecciones. Evítalos." }
];

/* ================= 5. EXCEPCIONES ================= */
CONCEPTS[5] = [
{ t: "Jerarquía y checked vs unchecked", g: "r",
  x: String.raw`void m() throws IOException { }     throw new IllegalArgumentException("...")`,
  d: "Todo cuelga de `Throwable`. `Error` (OutOfMemoryError, StackOverflowError) son problemas de la JVM: no se atrapan. `Exception` son 'checked': el compilador te obliga a capturarlas o declararlas con `throws`. `RuntimeException` y sus hijas son 'unchecked': no obligan. En aplicaciones modernas se suele preferir unchecked con excepciones de dominio.",
  c: String.raw`// Throwable
//  ├─ Error                    OutOfMemoryError, StackOverflowError (no atrapar)
//  └─ Exception                CHECKED: IOException, SQLException
//      └─ RuntimeException     UNCHECKED: NPE, IllegalArgumentException, IllegalStateException

void leer(Path p) throws IOException {            // checked: declarar o capturar
    Files.readString(p);
}
void validar(int x) {                             // unchecked: no obliga a nada
    if (x < 0) throw new IllegalArgumentException("x debe ser >= 0, llegó " + x);
}`,
  l: "java" },

{ t: "try, catch, finally y multi-catch", g: "r",
  x: String.raw`try { } catch (A | B e) { } finally { }`,
  d: "`catch` atrapa por tipo y se evalúa de arriba hacia abajo: los específicos primero, los genéricos al final. Multi-catch (`A | B`) comparte el manejo. `finally` corre casi siempre (salvo `System.exit` o caída de la JVM) y sirve para limpiar. Un `return` dentro de `finally` esconde cualquier excepción: no lo hagas.",
  c: String.raw`try {
    int n = Integer.parseInt(texto);
    int r = 100 / n;
    System.out.println(r);
} catch (NumberFormatException | ArithmeticException e) {   // multi-catch
    log.warn("entrada inválida: {}", texto, e);
} catch (RuntimeException e) {                              // genérico después
    throw e;
} finally {
    limpiar();                                              // siempre corre
}`,
  l: "java", w: "Si pones catch (Exception e) arriba, los catch de abajo ya no compilan: están inalcanzables." },

{ t: "try-with-resources", g: "r", s: "Java 7",
  x: String.raw`try (var r = abrir(); var w = abrir2()) { ... }`,
  d: "Cualquier clase que implemente `AutoCloseable` se cierra sola al salir del bloque, en orden inverso al que las abriste, incluso si hubo excepción. Si el cierre también falla, esa excepción queda como 'suppressed' y no tapa la original. Reemplaza los `finally` con `close()` que antes ensuciaban el código.",
  c: String.raw`try (var in  = Files.newBufferedReader(origen);
     var out = Files.newBufferedWriter(destino)) {     // se cierran solos, out primero
    in.transferTo(out);
} catch (IOException e) {
    throw new UncheckedIOException("no pude copiar " + origen, e);
}

// tu propia clase:
class Conexion implements AutoCloseable {
    @Override public void close() { System.out.println("cerrada"); }
}
try (var c = new Conexion()) { /* usar */ }            // imprime "cerrada" al salir`,
  l: "java" },

{ t: "Excepciones propias y encadenar la causa", g: "r",
  x: String.raw`class MiEx extends RuntimeException { MiEx(String m, Throwable causa) { super(m, causa); } }`,
  d: "Crea excepciones de dominio con nombre claro y datos útiles (un código, un id). Al envolver otra excepción pasa SIEMPRE la causa original al constructor padre, para no perder el stack trace de lo que de verdad falló. En la capa web, una sola clase de manejo las traduce a códigos HTTP.",
  c: String.raw`public class PagoRechazadoException extends RuntimeException {
    private final String codigo;
    public PagoRechazadoException(String codigo, String msg, Throwable causa) {
        super(msg, causa);              // conserva la causa original
        this.codigo = codigo;
    }
    public String codigo() { return codigo; }
}

try {
    gateway.cobrar(request);
} catch (GatewayTimeoutException e) {
    throw new PagoRechazadoException("TIMEOUT", "el gateway no respondió", e);
}`,
  l: "java" },

{ t: "Anti-patrones de manejo de errores", g: "s",
  x: String.raw`catch vacío · log y relanzar · excepciones como flujo · catch (Exception)`,
  d: "Los cuatro clásicos: (1) `catch` vacío, que esconde fallos; (2) loguear Y relanzar, que duplica el error en los logs; (3) usar excepciones para controlar el flujo normal (es lento y confuso); (4) `catch (Exception)` a ciegas, que atrapa hasta bugs de programación. Maneja el error donde puedas hacer algo útil con él; si no, deja que suba.",
  c: String.raw`// MAL: se traga el error
try { cobrar(); } catch (Exception e) { }

// MAL: loguea y relanza (el mismo error sale 3 veces en los logs)
try { cobrar(); } catch (Exception e) { log.error("falló", e); throw e; }

// MAL: excepción como flujo normal
try { return Integer.parseInt(s); } catch (NumberFormatException e) { return 0; }

// BIEN: valida primero, o decide dónde manejarlo
if (s.matches("\\d+")) return Integer.parseInt(s);
// BIEN: captura específica, con contexto, una sola vez en el borde del sistema
try { cobrar(); } catch (GatewayException e) { throw new PagoRechazadoException("GW", "fallo del gateway", e); }`,
  l: "java" },

{ t: "Errores esperados como valores: Result sellado", g: "s", s: "Java 17+",
  x: String.raw`sealed interface Result<T> permits Ok, Err`,
  d: "Cuando el fallo es parte normal del negocio (stock agotado, tarjeta rechazada) devolver un `Result` es más claro que lanzar una excepción: el tipo obliga al llamador a manejar ambos casos y el `switch` sobre un sealed verifica que no te falte ninguno. Reserva las excepciones para lo verdaderamente excepcional.",
  c: String.raw`sealed interface Result<T> {
    record Ok<T>(T valor) implements Result<T> { }
    record Err<T>(String codigo, String mensaje) implements Result<T> { }
}

Result<Orden> reservar(String sku, int cantidad) {
    if (stock(sku) < cantidad) return new Result.Err<>("SIN_STOCK", "no hay " + sku);
    return new Result.Ok<>(crearOrden(sku, cantidad));
}

ResponseEntity<?> resp = switch (reservar("A1", 2)) {
    case Result.Ok<Orden> ok     -> ResponseEntity.ok(ok.valor());
    case Result.Err<Orden> err   -> ResponseEntity.unprocessableEntity().body(err.mensaje());
};`,
  l: "java" }
];
