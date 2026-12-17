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
| `npm run test:analytics` | Validar consentimiento y eventos con SDKs simulados, sin enviarlos a los proveedores |

Para las pruebas de navegador, ejecuta `npx playwright install chromium` y deja el sitio en ejecución en otro terminal. `TEST_BASE_URL` permite cambiar el origen local; `TEST_CHROMIUM` admite un ejecutable Chromium existente y `TEST_SCREENSHOTS` una carpeta para capturas. La prueba general espera el dominio oficial como canónico: usa `TEST_SITE_ORIGIN` si configuraste otro, o `TEST_NON_INDEXABLE=1` al probar una compilación dev/preview. Para probar la analítica habilitada, configura ambos IDs, habilita la analítica en la compilación de prueba y ejecuta `npm run test:analytics` con `TEST_ANALYTICS_ENABLED=1`. Sin esa marca la prueba espera que ambos proveedores permanezcan inactivos incluso cuando el navegador guarda una aceptación anterior.

## Qué editar

| Dato | Ubicación |
| --- | --- |
| Teléfono, WhatsApp, mapa, dirección, restaurante, capacidad y RNT | `config/site.ts`. `phoneDigits` es el número para llamadas; `whatsappDigits` recibe mensajes y cotizaciones. |
| Tarifa por habitación y ocupación, precios de comidas y composición de paquetes | `config/rates.ts`. Las tarifas base son por noche; los suplementos de los paquetes se derivan de las comidas incluidas. El cotizador multiplica por huéspedes y noches según corresponda. |
| Textos, características, FAQ y metadatos | `dictionaries/site.ts` y `dictionaries/booking.ts`; edita `es` y `en`. Los nombres comerciales de habitaciones y paquetes están en `config/rates.ts`. |
| Orden de habitaciones y selección de fotos | `config/editorial.ts`; visor de cada habitación en `components/room-photos.tsx`. |
| Archivos web, tamaños y textos alternativos | `public/images/`, `public/branding/` y `config/photos.ts`. Consulta [el inventario](docs/fotos.md) para regenerarlos. |
| Sistema visual | `app/globals.css` y `components/booking/booking.css`. |

### Variables de entorno

Copia `.env.example` a `.env.local` solo si necesitas configurar valores.

- `NEXT_PUBLIC_SITE_URL`: origen HTTPS sin rutas; el respaldo es `https://hospedaje-zd.vercel.app`. En producción se utiliza en canonicals, hreflang, imágenes sociales y sitemap. Dev/preview usa `noindex`, no publica canonicals ni anuncia el sitemap en `robots.txt`; el XML solo lista URLs de producción.
- `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-9ZS7TJQH4G` y `NEXT_PUBLIC_CLARITY_PROJECT_ID=zukweh4q8c`: identificadores públicos, no son credenciales. Si falta uno, ese proveedor permanece desactivado.
- `NEXT_PUBLIC_ANALYTICS_ENABLED`: `false` o sin definir deja la analítica apagada. `true` permite habilitarla **solo en producción** y aun así requiere consentimiento del visitante. `test` es una habilitación explícita para pruebas fuera de producción; reserva ese modo para SDKs simulados o proyectos de prueba, nunca para medir tráfico de desarrollo con los IDs reales.
- `NEXT_PUBLIC_GOOGLE_MAPS_URL`: reemplazo opcional del enlace público configurado. Si cambia la ficha, actualiza también `mapsEmbed` en `config/site.ts`.
- `NEXT_PUBLIC_GOOGLE_REVIEW_URL`: reemplazo opcional del enlace directo de reseñas ya configurado. Puedes obtener otro desde **Leer reseñas → Consigue más reseñas** en el Perfil de Empresa.
- `GOOGLE_SITE_VERIFICATION`: valor opcional de la meta etiqueta de Google Search Console.

## Arquitectura y optimización

- **Next.js App Router, React y TypeScript estricto**: ambas rutas se generan como HTML estático. El menú móvil, el visor de habitaciones, los paquetes y el cotizador añaden interacción desde el cliente. La lógica de tarifas y fechas está separada en funciones puras.
- **Tailwind CSS y CSS con tokens**, **Lucide React** para iconos y **Motion** para el cambio de fotos en el visor. Añade efectos como componentes pequeños y aislados; conserva el contenido inicial visible y respeta el movimiento reducido. Antes de integrar componentes externos revisa licencia, dependencias, accesibilidad y peso.
- **Next/Font** entrega Cormorant Garamond y Manrope en WOFF2 desde el propio sitio, sin peticiones a servicios de fuentes. **Next/Image y Sharp** sirven tamaños responsivos; solo la fotografía del hero se precarga y recibe prioridad alta, y las demás imágenes se cargan de forma diferida. Los originales se conservan en `imagenes/`, excluidos del repositorio; las copias WebP sí deben versionarse.
- **SEO local**: metadata localizada, canonical por idioma, `es-CO`, `en` y `x-default`, Open Graph, Twitter Cards, favicon, sitemap, robots y JSON-LD `LodgingBusiness` con las habitaciones y el rango de tarifas en COP. No se publican `Offer` con supuesta disponibilidad, coordenadas ni reseñas.
- **Privacidad**: GA4 y Clarity son opcionales y se cargan de forma asíncrona después de aceptar. El mapa de Google tiene carga diferida y es independiente de la analítica. El mensaje de WhatsApp solo se construye para abrir ese destino y no figura en un `href` con datos de la estadía; las reseñas se publican en Google.

## Preparar publicación

1. Verifica los requisitos legales aplicables al alojamiento antes de lanzar. Confirma el RNT, los datos de formalización y los horarios del restaurante. No hay fotos verificadas del restaurante; por ahora su sección es informativa.
2. Revisa `git status`, añade los archivos del proyecto y `package-lock.json`, crea el primer commit y publica el repositorio desde tu cuenta. Conserva un respaldo separado de `imagenes/`.
3. Importa el repositorio en Vercel con el preset de Next.js y configura el dominio. El plan contratado debe [permitir uso comercial](https://vercel.com/docs/limits/fair-use-guidelines).
4. Configura `NEXT_PUBLIC_SITE_URL` para **Production**, junto con los valores confirmados. Vuelve a compilar tras modificarlos. No uses una URL de preview como dominio canónico.
5. En el dominio final prueba WhatsApp, sitio bilingüe, sitemap y canonicals. Verifica la propiedad en Search Console, envía `/sitemap.xml` y enlaza el sitio desde Google Business Profile. Mide Lighthouse y Core Web Vitals con el sitio público y una conexión móvil representativa.

### Google Search Console

- Conserva `public/googleb63cd35a82fd6ff7.html` intacto en todos los despliegues, incluso después de verificar. Debe estar disponible en `/googleb63cd35a82fd6ff7.html`, sin autenticación ni redirecciones. Si se añade un proxy de idiomas, esa ruta y las rutas `/robots.txt` y `/sitemap.xml` deben permanecer fuera de la redirección.
- Usa una propiedad de **prefijo de URL** que coincida con el origen HTTPS final. Antes de pulsar **Verificar**, abre la URL del archivo sin iniciar sesión y comprueba que responde con HTTP 200. Para una propiedad de **dominio**, usa la verificación por DNS de Google.
- Configura `NEXT_PUBLIC_SITE_URL` con ese mismo origen en **Production** antes de compilar. `robots.txt` permite el rastreo y anuncia el sitemap; `sitemap.xml` contiene las URLs canónicas `/es` y `/en` con sus alternancias de idioma. Envía `sitemap.xml` desde el informe **Sitemaps**.
- Causa del error anterior: la publicación devolvía un `<urlset>` sin hijos `<url>` cuando fallaba la condición de indexación. El esquema XML de sitemaps exige esas entradas. La generación no depende ya de que la variable esté definida: sin ella, usa el dominio oficial. Valida XML, `hreflang`, archivo de verificación, `robots.txt` y ausencia de redirecciones con `python scripts/validate-seo.py http://localhost:3000 https://hospedaje-zd.vercel.app` sobre `npm run start`. Para comprobar el sitio público cambia el primer argumento por el dominio HTTPS; agrega `--preview` para esperar que `robots.txt` no anuncie un sitemap.

### Activar analítica en Vercel

1. Revisa primero la política provisional de `/es/privacidad` y `/en/privacidad`; faltan por confirmar la identidad del responsable, su canal de privacidad, el fundamento aplicable y los plazos de conservación. No actives la medición real antes de esa revisión.
2. En el proyecto de Vercel, añade el origen `https://hospedaje-zd.vercel.app` y los dos IDs de `.env.example` en **Production**. Comprueba que se exponen las variables de sistema de entorno de Vercel. No copies la configuración a Preview ni Development.
3. Completa los ajustes de ambos proveedores que se indican abajo. Luego añade `NEXT_PUBLIC_ANALYTICS_ENABLED=true` solo a **Production** y vuelve a desplegar. El banner no carga ningún SDK antes de aceptar; rechazar deja el sitio y el cotizador operativos.
4. Después de retirar el consentimiento desde **Preferencias de privacidad**, el sitio guarda el rechazo, deshabilita la medición, informa la revocación a los SDKs cargados y recarga la página para descargarlos. Los datos de cotización de esa página no se conservan en almacenamiento. No se borran automáticamente mediciones ya recibidas por un proveedor. La preferencia es el único dato que el sitio guarda localmente para el consentimiento.

### Google Analytics 4

- En **Administrar → Flujos de datos → flujo web**, desactiva **Medición mejorada**, incluida la detección de vistas por historial, clics salientes y formularios. En **Configurar ajustes de etiqueta → Administrar detección de eventos automáticos** deshabilita también la detección de historial, formularios y clics salientes si se encuentra activa. No instales otra etiqueta ni GTM en el mismo sitio, y mantén desactivada la recogida automática de datos proporcionados por usuarios y las señales publicitarias. Configura la redacción de correos y parámetros sensibles como `text`, `email`, `phone`, `arrival` y `departure` como defensa adicional.
- La integración directa usa `gtag.js` de manera asíncrona, sin contenedor de GTM. Se aplica consentimiento básico: no se descarga la etiqueta antes de aceptar; la publicidad permanece denegada. `send_page_view: false` evita la vista inicial automática y la aplicación emite una `page_view` por navegación válida a `/es` o `/en`. No se activan los SDK en páginas de entrada con parámetros de consulta, fragmentos desconocidos o referentes más detallados que un origen externo o una ruta interna pública sin parámetros.
- En una ventana privada abre producción, comprueba que no se soliciten etiquetas antes de aceptar, acepta y abre **Informes → Tiempo real**. Cambia de idioma y prueba un único botón para confirmar que aparece el evento esperado. Puedes usar **DebugView** con una sesión de depuración separada. En DevTools comprueba que no haya dos vistas para la misma navegación ni `link_url` con mensajes, ni valores de campos o fechas exactas en las peticiones. No registres `purchase` ni reportes cotizaciones como ingresos.
- Para vincular Search Console, entra a **Administrar → Vinculaciones de productos → Vinculaciones de Search Console → Vincular**, elige la propiedad verificada y el flujo web de ese mismo dominio. Necesitas acceso de edición en GA4 y ser propietario verificado en Search Console.

| Evento | Cuándo se registra |
| --- | --- |
| `whatsapp_click`, `phone_click` | Clic explícito en el canal de contacto. |
| `directions_click`, `review_click` | Apertura voluntaria de Maps o del formulario de reseña. |
| `booking_click` | Inicio de una consulta desde un botón de reserva o cotización, no una reserva confirmada. |
| `room_selected`, `room_gallery_open` | Elección explícita de habitación o apertura de su visor. |
| `package_selected` | Cambio explícito de paquete. |
| `quote_calculated` | Estimación válida tras una pausa de 500 ms; no repite una combinación consecutiva de habitación, paquete, huéspedes, noches y total. No incluye fechas. |
| `language_change` | Clic que elige un idioma distinto; `language` es el idioma de destino. |

`lib/analytics.ts` limita los parámetros propios a `room_id`, `package_id`, `guest_count`, `nights`, `estimated_value`, `currency` (`COP`), `language` y `source_section`, cuando corresponden. No se envían mensajes de WhatsApp, nombres, correos, teléfonos de usuarios ni fechas exactas a GA4. No se registran eventos de negocio adicionales en Clarity.

### Microsoft Clarity

- Antes de habilitarlo, el administrador del proyecto debe seleccionar **Settings → Masking → Strict**. El código enmascara además el cuerpo de la página y el cotizador, incluidos sus campos. No añadas excepciones de desenmascaramiento en formularios. Mantén el consentimiento para publicidad denegado y revisa la configuración de consentimiento del proyecto. Se usa el tag web de Clarity cargado en asíncrono y `consentv2`.
- En producción, acepta en una ventana privada y verifica que se cargue únicamente el tag del proyecto `zukweh4q8c`. Navega y comprueba en **Recordings** y **Heatmaps** que llegue la sesión de prueba y que el cotizador esté enmascarado. Retira el consentimiento y comprueba tras la recarga que el tag no vuelve a cargarse. Las grabaciones pueden tardar en aparecer y los cambios de enmascaramiento aplican a sesiones nuevas.
