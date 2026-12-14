# TASKS: publicar "Java para Senior" como PWA en GitHub Pages

Contexto: sitio estático (HTML, JS puro, sin build). Archivos en la raíz del repo: index.html, data.js, concepts-1.js a concepts-4.js, manifest.webmanifest, sw.js, icons/, .github/workflows/pages.yml, README.md. Todas las rutas son relativas, así que funciona en https://damayor.github.io/<repo>/.

## 1. Repositorio
- [x] Crear el repo en GitHub (propuesta de nombre: `java-mindmap`), público para usar Pages gratis
- [x] Copiar todos los archivos a la raíz del repo, incluida la carpeta oculta `.github`
- [x] `git init`, `git add .`, `git commit -m "Java para Senior: primera versión"`
- [x] `git branch -M main` y `git push -u origin main`

## 2. Despliegue
- [x] En el repo: Settings > Pages > Source: **GitHub Actions**
- [x] Esperar a que termine el workflow "Deploy a GitHub Pages" (pestaña Actions)
- [x] Abrir https://damayor.github.io/java-mindmap/ y comprobar que cargan las 9 pestañas

## 3. Verificar que es instalable (PWA)
- [x] Android, Chrome: menú de tres puntos > "Instalar app" (o "Añadir a pantalla de inicio")
- [ ] iPhone, Safari: Compartir > "Añadir a pantalla de inicio"
- [x] Abrir la app instalada, poner el celular en modo avión y recargar: debe seguir funcionando
- [x] En Chrome de escritorio: DevTools > Application > Manifest, sin errores; Service Workers activo

## 4. Cada vez que cambies contenido
- [ ] Editar los concepts-*.js o index.html
- [ ] Subir la versión en `sw.js` (`const VERSION = 'java-senior-v2'`), si no los usuarios siguen viendo el caché viejo
- [ ] `git commit` y `git push`: el workflow redespliega solo

## 5. Pendientes del contenido (opcional)
- [ ] Confirmar tipo de prueba (API para entregar o live coding), versión de Java y fecha, y ajustar el orden de estudio en data.js
- [ ] Revisar con start.spring.io la versión vigente de Spring Boot (las tarjetas dicen 3.x)
- [ ] Añadir más conceptos de Go si la prueba resulta ser en Go
- [ ] Respaldo del progreso: Ajustes > Generar respaldo, guardar el texto (el progreso vive en el navegador de cada dispositivo)

## Notas
- El progreso se guarda en localStorage con la clave `javamap-v3`: cambiar de navegador o instalar en otro dispositivo parte de cero salvo que importes el respaldo
- Si luego mueves el sitio a un dominio propio, no hay que tocar nada: las rutas son relativas
