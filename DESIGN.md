# Arquitectura y sistema de diseño · Julio Mariano Campuzano

Documentación técnica del portfolio publicado en <https://juliomarianocampuzano-git.github.io/Portfolio-Julio-Mariano-Campuzano/>.

## Estructura general

- `index.html`: página principal multilingüe (ES / EN / IT) con acceso rápido para reclutadores, perfil y CV, código abierto en GitHub, casos reales filtrables (33 proyectos), galería de 31 sitios de muestra, catálogo de 62 proyectos y servicios de automatización e IA.
- `portfolio/`: catálogo navegable de 62 proyectos en español (`/portfolio/`) e inglés (`/portfolio/en/`), cada uno con ficha y demo interactiva en el navegador, además de los 20 sitios web por rubro (`portfolio/sitios/`), el panel de gestión (`portfolio/sitios/panel-alba/`) y 11 sitios cinematográficos (`portfolio/cinematicos/`).
- `assets/`: estilos (`css/site.css`), tipografías locales SIL OFL (`Bricolage Grotesque` + `Schibsted Grotesk`), scripts (`app.js`, `fx.js`, `i18n.js`, `topo.js`, `botdemo.js`, `ahorro.js`) y librerías locales (`GSAP`, `Lenis`, `three.js`, `canvas-confetti`).

## Sistema visual

- **Paleta:** crema `#FFF8EF` de base, tinta `#1C1433`, acentos mango `#FF6B2C`, sol `#FFC53D`, rosa `#FF3E8A`, menta `#14C89A`, cielo `#2F7BFF` y uva `#6A3DF0`. Bloque oscuro `#0B0816` para la sección de código abierto en GitHub (`#codigo`).
- **Tipografía:** `Bricolage Grotesque` (títulos, peso variable) y `Schibsted Grotesk` (cuerpo), servidas localmente en `assets/fonts/` sin llamadas a terceros.
- **Accesibilidad y rendimiento:** contraste verificado ≥ 4.5:1, navegación por teclado, soporte completo para `prefers-reduced-motion` y `?nofx`, funcionamiento progresivo sin JavaScript y política de seguridad estricta (`_headers`).

## Seguridad y privacidad

- Sin cookies, sin rastreadores de terceros y sin scripts ni estilos en línea (`script-src 'self'`, `style-src 'self'`).
- Las demos interactivas corren 100 % en el navegador con datos ficticios de ejemplo.
- Todos los formularios abren WhatsApp directamente con el mensaje armado del lado del cliente.

## Licencias de terceros

- GSAP (ScrollTrigger, Flip, SplitText), Lenis (MIT), three.js (MIT), canvas-confetti (ISC), Bricolage Grotesque & Schibsted Grotesk (SIL OFL). Créditos adicionales en `portfolio/licenses/` y `portfolio/sitios/CREDITOS.txt`.
