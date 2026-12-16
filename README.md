# Hospedaje ZD

Landing bilingüe del hospedaje familiar de San Onofre, Sucre. Presenta las habitaciones y los servicios, permite estimar una estadía en COP y abre WhatsApp con un mensaje editable. No toma reservas en tiempo real ni almacena datos de huéspedes.

## Desarrollo local

Requisitos: Node.js ≥ 20.19 (se recomienda la rama 22 indicada en `.nvmrc`), npm y Git.

```sh
npm ci
npm run dev
```

Abre `http://localhost:3000`. `/` redirige a `/es`; la versión en inglés está en `/en`.

| Comando | Función |
| --- | --- |
| `npm run build` / `npm run start` | Compilar y servir la versión de producción localmente |
| `npm run lint` | Comprobar ESLint |
| `npm run typecheck` | Generar tipos de rutas y comprobar TypeScript |
| `npm test` | Verificar importes, fechas de Colombia y mensajes |
| `npm run test:browser` | Validar las dos rutas y sus interacciones en Chromium |

Para las pruebas de navegador, ejecuta `npx playwright install chromium` y deja el sitio en ejecución en otro terminal. `TEST_BASE_URL` permite cambiar el origen local; `TEST_CHROMIUM` admite un ejecutable Chromium existente y `TEST_SCREENSHOTS` una carpeta para capturas. Si la compilación de prueba tiene `NEXT_PUBLIC_SITE_URL`, pasa ese mismo origen a `TEST_SITE_ORIGIN`; de lo contrario, la prueba espera `noindex` y ausencia de canonical.

## Qué editar

| Dato | Ubicación |
| --- | --- |
| Teléfono, WhatsApp, línea alterna, mapa, dirección, restaurante, capacidad, salida y RNT | `config/site.ts`. `phoneDigits` es el número principal y el único usado por WhatsApp; `alternatePhoneDigits` solo recibe enlaces de llamada. Solo activa `checkOut.confirmed` cuando el horario sea definitivo. |
| Tarifa por habitación y ocupación, precios de comidas y composición de paquetes | `config/rates.ts`. Las tarifas base son por noche; los suplementos de los paquetes se derivan de las comidas incluidas. El cotizador multiplica por huéspedes y noches según corresponda. |
| Textos, características, FAQ y metadatos | `dictionaries/site.ts` y `dictionaries/booking.ts`; edita `es` y `en`. Los nombres comerciales de habitaciones y paquetes están en `config/rates.ts`. |
| Orden de habitaciones y selección de fotos | `config/editorial.ts`; visor de cada habitación en `components/room-photos.tsx`. |
| Archivos web, tamaños y textos alternativos | `public/images/`, `public/branding/` y `config/photos.ts`. Consulta [el inventario](docs/fotos.md) para regenerarlos. |
| Sistema visual | `app/globals.css` y `components/booking/booking.css`. |

### Variables de entorno

Copia `.env.example` a `.env.local` solo si necesitas configurar valores.

- `NEXT_PUBLIC_SITE_URL`: origen HTTPS definitivo, sin rutas. Activa canonicals, hreflang, las imágenes sociales absolutas y el sitemap con URLs. Sin origen válido, o en previews de Vercel, el HTML tiene `noindex`, no publica canonicals y el sitemap no enumera páginas.
- `NEXT_PUBLIC_GOOGLE_MAPS_URL`: reemplazo opcional del enlace público configurado. Si cambia la ficha, actualiza también `mapsEmbed` en `config/site.ts`.
- `NEXT_PUBLIC_GOOGLE_REVIEW_URL`: enlace directo que genera el Perfil de Empresa de Google en **Leer reseñas → Conseguir más reseñas**. Si no se configura, el botón abre la ficha en Maps y explica cómo escribir la reseña allí.
- `GOOGLE_SITE_VERIFICATION`: valor opcional de la meta etiqueta de Google Search Console.

## Arquitectura y optimización

- **Next.js App Router, React y TypeScript estricto**: ambas rutas se generan como HTML estático. El menú móvil, el visor de habitaciones, los paquetes y el cotizador añaden interacción desde el cliente. La lógica de tarifas y fechas está separada en funciones puras.
- **Tailwind CSS y CSS con tokens**, **Lucide React** para iconos y **Motion** para el cambio de fotos en el visor. Añade efectos como componentes pequeños y aislados; conserva el contenido inicial visible y respeta el movimiento reducido. Antes de integrar componentes externos revisa licencia, dependencias, accesibilidad y peso.
- **Next/Font** entrega Cormorant Garamond y Manrope en WOFF2 desde el propio sitio, sin peticiones a servicios de fuentes. **Next/Image y Sharp** sirven tamaños responsivos; solo se precarga la fotografía del hero y las imágenes restantes se cargan de forma diferida. Los originales se conservan en `imagenes/`, excluidos del repositorio; las copias WebP sí deben versionarse.
- **SEO local**: metadata localizada, canonical por idioma, `es-CO`, `en` y `x-default`, Open Graph, Twitter Cards, favicon, sitemap, robots y JSON-LD `LodgingBusiness` con las habitaciones y el rango de tarifas en COP. No se publican `Offer` con supuesta disponibilidad, coordenadas ni reseñas.
- **Privacidad**: no instalamos analítica propia. El mapa de Google se carga de forma diferida y realiza solicitudes a Google al mostrarse. Los datos de la cotización se comparten al elegir el enlace de WhatsApp; las reseñas se publican en Google.

## Preparar publicación

1. Verifica los requisitos legales aplicables al alojamiento antes de lanzar. Confirma el RNT y los datos de formalización, el horario de salida y los horarios del restaurante. De forma opcional, configura el enlace directo de reseñas. No hay fotos verificadas del restaurante; por ahora su sección es informativa.
2. Revisa `git status`, añade los archivos del proyecto y `package-lock.json`, crea el primer commit y publica el repositorio desde tu cuenta. Conserva un respaldo separado de `imagenes/`.
3. Importa el repositorio en Vercel con el preset de Next.js y configura el dominio. El plan contratado debe [permitir uso comercial](https://vercel.com/docs/limits/fair-use-guidelines).
4. Configura `NEXT_PUBLIC_SITE_URL` para **Production**, junto con los valores confirmados. Vuelve a compilar tras modificarlos. No uses una URL de preview como dominio canónico.
5. En el dominio final prueba WhatsApp, sitio bilingüe, sitemap y canonicals. Verifica la propiedad en Search Console, envía `/sitemap.xml` y enlaza el sitio desde Google Business Profile. Mide Lighthouse y Core Web Vitals con el sitio público y una conexión móvil representativa.
