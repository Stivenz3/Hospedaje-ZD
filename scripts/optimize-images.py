"""Build the site's image assets from the untouched files in imagenes/."""
from pathlib import Path
import json

from PIL import Image, ImageChops, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "imagenes"
IMAGES = ROOT / "public" / "images"
BRANDING = ROOT / "public" / "branding"

# Explicit mapping keeps the source-to-room associations and public IDs stable.
ITEMS = [
    ("baño de la doble.jpeg", "doubleBathroom", "double", "Baño de la habitación doble", "Double room bathroom"),
    ("baño twin.jpeg", "twinBathroom", "twin", "Baño de la habitación twin", "Twin room bathroom"),
    ("bañoqueen.jpeg", "queenBathroom", "queen", "Baño de la habitación queen", "Queen room bathroom"),
    ("doble 1.jpeg", "double1", "double", "Habitación doble con pared azul", "Double room with blue wall"),
    ("doble.jpeg", "double2", "double", "Vista de la cama de la habitación doble", "View of the double room bed"),
    ("doble3.jpeg", "double3", "double", "Otra vista de la cama de la habitación doble", "Another view of the double room bed"),
    ("doble4.jpeg", "double4", "double", "Cabecera de la habitación doble", "Double room headboard"),
    ("estacion de servicio terpel.jpeg", "serviceStation", "location", "Vía cerca de la estación de servicio Terpel", "Road near the Terpel service station"),
    ("letrero.jpeg", "sign", "exterior", "Letrero exterior de Hospedaje ZD", "Hospedaje ZD exterior sign"),
    ("Logo de Casa y Hospedaje Geométrico.png", "officialLogo", "branding", "Logotipo oficial de Hospedaje ZD", "Official Hospedaje ZD logo"),
    ("pasillo.jpeg", "hallway1", "interior", "Pasillo interior del hospedaje", "Interior hallway of the lodging"),
    ("pasillo1.jpeg", "hallway2", "interior", "Otra vista del pasillo interior", "Another view of the interior hallway"),
    ("puerta de hospedaje principal.jpeg", "entrance", "exterior", "Puerta principal del hospedaje", "Main entrance to the lodging"),
    ("qeen.jpeg", "queen1", "queen", "Habitación queen con cama y televisor", "Queen room with bed and television"),
    ("queen1.jpeg", "queen2", "queen", "Vista frontal de la cama queen", "Front view of the queen bed"),
    ("queen3.jpeg", "queen3", "queen", "Vista lateral de la cama queen", "Side view of the queen bed"),
    ("queen4.jpeg", "queen4", "queen", "Televisor y silla en la habitación queen", "Television and chair in the queen room"),
    ("twin.jpeg", "twin1", "twin", "Habitación twin con dos camas", "Twin room with two beds"),
    ("twin1.jpeg", "twin2", "twin", "Habitación twin con espejo y ventilador", "Twin room with mirror and fan"),
    ("twin2.jpeg", "twin3", "twin", "Otra vista de las camas twin", "Another view of the twin beds"),
    ("twin3.jpeg", "twin4", "twin", "Detalle de las camas twin", "Detail of the twin beds"),
    ("ubicacion.jpeg", "location", "location", "Vista de la calle junto al hospedaje", "Street view near the lodging"),
]


def main():
    for directory in (IMAGES, BRANDING, ROOT / "app", ROOT / "docs", ROOT / "config"):
        directory.mkdir(parents=True, exist_ok=True)
    entries = []
    lines = []
    for filename, key, category, es, en in ITEMS:
        source = SOURCE / filename
        with Image.open(source) as original:
            raw_size, fmt = original.size, original.format
            image = ImageOps.exif_transpose(original).convert("RGB")
        dest = IMAGES / f"{key}.webp"
        # Avoid a larger WebP than the source where practical, without going
        # below a reasonable quality floor for already-compressed JPEGs.
        for quality in (82, 78, 74, 70, 66, 62):
            image.save(dest, "WEBP", quality=quality, method=6)
            if dest.stat().st_size <= source.stat().st_size:
                break
        w, h = image.size
        orientation = "horizontal" if w > h else "vertical" if h > w else "cuadrada"
        entry = dict(id=key, src=f"/images/{key}.webp", width=w, height=h,
                     category=category, alt={"es": es, "en": en})
        if key == "sign":
            entry["position"] = "50% 50%"
        entries.append(entry)
        lines.append(f"| `{filename}` | `{key}` | {fmt} {raw_size[0]}×{raw_size[1]} / {orientation} | {source.stat().st_size:,} | WebP {w}×{h} | {dest.stat().st_size:,} |")

    logo = Image.open(SOURCE / "Logo de Casa y Hospedaje Geométrico.png").convert("RGB")
    # Trim near-white margin around the complete mark, retaining symbol and lettering.
    mask = ImageChops.difference(logo, Image.new("RGB", logo.size, "white")).convert("L").point(lambda p: 255 if p > 22 else 0)
    box = mask.getbbox()
    pad = 24
    box = (max(0, box[0]-pad), max(0, box[1]-pad),
           min(logo.width, box[2]+pad), min(logo.height, box[3]+pad))
    mark = logo.crop(box)
    mark.save(BRANDING / "logo.webp", "WEBP", quality=90, method=6)
    # Crop the symbol above the wordmark; retain a white background.
    symbol = logo.crop((int(logo.width*.14), int(logo.height*.08),
                        int(logo.width*.86), int(logo.height*.76)))
    icon = ImageOps.contain(symbol, (512, 512), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (512, 512), "white")
    canvas.paste(icon, ((512-icon.width)//2, (512-icon.height)//2))
    canvas.save(ROOT / "app" / "icon.png", optimize=True)
    with Image.open(SOURCE / "letrero.jpeg") as original:
        social = ImageOps.fit(ImageOps.exif_transpose(original).convert("RGB"), (1200, 630),
                              method=Image.Resampling.LANCZOS, centering=(.5, .5))
    social.save(BRANDING / "social.webp", "WEBP", quality=82, method=6)

    config = "// Generado por scripts/optimize-images.py; no editar a mano.\nexport const photos = {\n"
    for item in entries:
        config += f"  {item['id']}: {json.dumps(item, ensure_ascii=False)},\n"
    config += "} as const;\n\nexport type Photo = (typeof photos)[keyof typeof photos];\n\n"
    config += f'export const branding = {{ src: "/branding/logo.webp", width: {mark.width}, height: {mark.height}, social: "/branding/social.webp" }} as const;\n'
    (ROOT / "config" / "photos.ts").write_text(config, encoding="utf-8")
    docs = """# Inventario de imágenes

Originales intactos en `imagenes/`; cada uno tiene una copia completa en `public/images/`.
Se aplica orientación EXIF antes de guardar WebP; no se recortan ni amplían las copias.
Los nombres de habitación y baño se basan en los nombres de archivo originales.
Los pesos son bytes; dimensiones de origen tal como están codificadas y dimensiones web tras EXIF.

| Original | ID | Origen: formato, tamaño y orientación visual | Bytes origen | Copia web | Bytes web |
|---|---|---|---:|---|---:|
""" + "\n".join(lines) + f"""

## Selección y recortes

- Hero recomendado: `sign` (letrero real, horizontal), punto focal CSS `50% 50%`.
  Para pantallas estrechas el recorte puede ocultar texto; usar `contain` cuando deba leerse completo.
- `branding.src`: logo oficial recortado al contenido con 24 px de margen; incluye símbolo y texto.
  Caja de recorte del original: {box}; resultado {mark.width}×{mark.height}.
- `app/icon.png`: recorte de la parte superior del logo (símbolo), centrado sobre blanco a 512×512.
- `branding.social`: fotografía real del letrero, recorte centrado 1200×630 a partir de 1280×720.
- En las demás fotos no se prescribe un punto focal: utilizar centro y comprobar cada recorte responsive.
- El logotipo es azul petróleo, rojo y naranja sobre blanco.
- El letrero menciona restaurante, pero ninguna foto confirma instalaciones de restaurante ni comida.
- Las copias WebP tienen compresión con pérdida; no sustituyen a los originales como respaldo de calidad.

Regeneración: `python scripts/optimize-images.py` (requiere Pillow con soporte WebP).
"""
    (ROOT / "docs" / "fotos.md").write_text(docs, encoding="utf-8")


if __name__ == "__main__":
    main()
