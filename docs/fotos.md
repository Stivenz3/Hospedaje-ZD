# Inventario de imágenes

Originales intactos en `imagenes/`; cada uno tiene una copia completa en `public/images/`.
Se aplica orientación EXIF antes de guardar WebP; no se recortan ni amplían las copias.
Los nombres de habitación y baño se basan en los nombres de archivo originales.
Los pesos son bytes; dimensiones de origen tal como están codificadas y dimensiones web tras EXIF.

| Original | ID | Origen: formato, tamaño y orientación visual | Bytes origen | Copia web | Bytes web |
|---|---|---|---:|---|---:|
| `baño de la doble.jpeg` | `doubleBathroom` | JPEG 720×1280 / vertical | 47,778 | WebP 720×1280 | 32,812 |
| `baño twin.jpeg` | `twinBathroom` | JPEG 720×1279 / vertical | 37,183 | WebP 720×1279 | 30,966 |
| `bañoqueen.jpeg` | `queenBathroom` | JPEG 720×1280 / vertical | 52,065 | WebP 720×1280 | 38,104 |
| `doble 1.jpeg` | `double1` | JPEG 720×1280 / vertical | 36,261 | WebP 720×1280 | 24,010 |
| `doble.jpeg` | `double2` | JPEG 720×1280 / vertical | 31,784 | WebP 720×1280 | 19,634 |
| `doble3.jpeg` | `double3` | JPEG 720×1280 / vertical | 39,705 | WebP 720×1280 | 28,278 |
| `doble4.jpeg` | `double4` | JPEG 720×1279 / vertical | 39,804 | WebP 720×1279 | 27,914 |
| `estacion de servicio terpel.jpeg` | `serviceStation` | JPEG 720×1280 / vertical | 110,174 | WebP 720×1280 | 109,410 |
| `letrero.jpeg` | `sign` | JPEG 1280×720 / horizontal | 95,636 | WebP 1280×720 | 89,410 |
| `Logo de Casa y Hospedaje Geométrico.png` | `officialLogo` | PNG 1254×1254 / cuadrada | 820,492 | WebP 1254×1254 | 36,448 |
| `pasillo.jpeg` | `hallway1` | JPEG 720×1280 / vertical | 57,966 | WebP 720×1280 | 39,778 |
| `pasillo1.jpeg` | `hallway2` | JPEG 720×1280 / vertical | 58,846 | WebP 720×1280 | 40,202 |
| `puerta de hospedaje principal.jpeg` | `entrance` | JPEG 720×1279 / vertical | 41,453 | WebP 720×1279 | 35,082 |
| `qeen.jpeg` | `queen1` | JPEG 720×1279 / vertical | 45,486 | WebP 720×1279 | 32,900 |
| `queen1.jpeg` | `queen2` | JPEG 720×1280 / vertical | 45,899 | WebP 720×1280 | 31,764 |
| `queen3.jpeg` | `queen3` | JPEG 720×1280 / vertical | 49,154 | WebP 720×1280 | 36,774 |
| `queen4.jpeg` | `queen4` | JPEG 720×1280 / vertical | 43,081 | WebP 720×1280 | 28,866 |
| `twin.jpeg` | `twin1` | JPEG 720×1280 / vertical | 31,813 | WebP 720×1280 | 21,098 |
| `twin1.jpeg` | `twin2` | JPEG 720×1280 / vertical | 34,104 | WebP 720×1280 | 22,338 |
| `twin2.jpeg` | `twin3` | JPEG 720×1280 / vertical | 34,776 | WebP 720×1280 | 22,758 |
| `twin3.jpeg` | `twin4` | JPEG 720×1279 / vertical | 30,286 | WebP 720×1279 | 18,504 |
| `ubicacion.jpeg` | `location` | JPEG 720×1279 / vertical | 128,445 | WebP 720×1279 | 126,766 |

## Selección y recortes

- Hero: `sign` (letrero real, horizontal), punto focal `42% 50%` y recorte cercano a 16:10 para conservar el letrero.
- `branding.src`: logo oficial recortado al contenido con 24 px de margen; incluye símbolo y texto.
  Caja de recorte del original: (128, 129, 1136, 1127); resultado 1008×998.
- `app/icon.png`: recorte de la parte superior del logo (símbolo), centrado sobre blanco a 512×512.
- `branding.social`: fotografía real del letrero, recorte centrado 1200×630 a partir de 1280×720.
- En las demás fotos no se prescribe un punto focal: utilizar centro y comprobar cada recorte responsive.
- El logotipo es azul petróleo, rojo y naranja sobre blanco.
- El letrero menciona restaurante, pero ninguna foto confirma instalaciones de restaurante ni comida.
- Las copias WebP tienen compresión con pérdida; no sustituyen a los originales como respaldo de calidad.
- Los 22 originales suman 1.912.191 bytes; sus copias completas suman 893.816 bytes (53 % menos), sin contar las variantes de marca y redes.

Regeneración: `python scripts/optimize-images.py` (requiere Pillow con soporte WebP).
