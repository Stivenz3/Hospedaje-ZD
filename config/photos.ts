// Generado por scripts/optimize-images.py; no editar a mano.
export const photos = {
  doubleBathroom: {"id": "doubleBathroom", "src": "/images/doubleBathroom.webp", "width": 720, "height": 1280, "category": "double", "alt": {"es": "Baño de la habitación doble", "en": "Double room bathroom"}},
  twinBathroom: {"id": "twinBathroom", "src": "/images/twinBathroom.webp", "width": 720, "height": 1279, "category": "twin", "alt": {"es": "Baño de la habitación twin", "en": "Twin room bathroom"}},
  queenBathroom: {"id": "queenBathroom", "src": "/images/queenBathroom.webp", "width": 720, "height": 1280, "category": "queen", "alt": {"es": "Baño de la habitación queen", "en": "Queen room bathroom"}},
  double1: {"id": "double1", "src": "/images/double1.webp", "width": 720, "height": 1280, "category": "double", "alt": {"es": "Habitación doble con pared azul", "en": "Double room with blue wall"}},
  double2: {"id": "double2", "src": "/images/double2.webp", "width": 720, "height": 1280, "category": "double", "alt": {"es": "Vista de la cama de la habitación doble", "en": "View of the double room bed"}},
  double3: {"id": "double3", "src": "/images/double3.webp", "width": 720, "height": 1280, "category": "double", "alt": {"es": "Otra vista de la cama de la habitación doble", "en": "Another view of the double room bed"}},
  double4: {"id": "double4", "src": "/images/double4.webp", "width": 720, "height": 1279, "category": "double", "alt": {"es": "Cabecera de la habitación doble", "en": "Double room headboard"}},
  serviceStation: {"id": "serviceStation", "src": "/images/serviceStation.webp", "width": 720, "height": 1280, "category": "location", "alt": {"es": "Vía cerca de la estación de servicio Terpel", "en": "Road near the Terpel service station"}},
  sign: {"id": "sign", "src": "/images/sign.webp", "width": 1280, "height": 720, "category": "exterior", "alt": {"es": "Letrero exterior de Hospedaje ZD", "en": "Hospedaje ZD exterior sign"}, "position": "50% 50%"},
  officialLogo: {"id": "officialLogo", "src": "/images/officialLogo.webp", "width": 1254, "height": 1254, "category": "branding", "alt": {"es": "Logotipo oficial de Hospedaje ZD", "en": "Official Hospedaje ZD logo"}},
  hallway1: {"id": "hallway1", "src": "/images/hallway1.webp", "width": 720, "height": 1280, "category": "interior", "alt": {"es": "Pasillo interior del hospedaje", "en": "Interior hallway of the lodging"}},
  hallway2: {"id": "hallway2", "src": "/images/hallway2.webp", "width": 720, "height": 1280, "category": "interior", "alt": {"es": "Otra vista del pasillo interior", "en": "Another view of the interior hallway"}},
  entrance: {"id": "entrance", "src": "/images/entrance.webp", "width": 720, "height": 1279, "category": "exterior", "alt": {"es": "Puerta principal del hospedaje", "en": "Main entrance to the lodging"}},
  queen1: {"id": "queen1", "src": "/images/queen1.webp", "width": 720, "height": 1279, "category": "queen", "alt": {"es": "Habitación queen con cama y televisor", "en": "Queen room with bed and television"}},
  queen2: {"id": "queen2", "src": "/images/queen2.webp", "width": 720, "height": 1280, "category": "queen", "alt": {"es": "Vista frontal de la cama queen", "en": "Front view of the queen bed"}},
  queen3: {"id": "queen3", "src": "/images/queen3.webp", "width": 720, "height": 1280, "category": "queen", "alt": {"es": "Vista lateral de la cama queen", "en": "Side view of the queen bed"}},
  queen4: {"id": "queen4", "src": "/images/queen4.webp", "width": 720, "height": 1280, "category": "queen", "alt": {"es": "Televisor y silla en la habitación queen", "en": "Television and chair in the queen room"}},
  twin1: {"id": "twin1", "src": "/images/twin1.webp", "width": 720, "height": 1280, "category": "twin", "alt": {"es": "Habitación twin con dos camas", "en": "Twin room with two beds"}},
  twin2: {"id": "twin2", "src": "/images/twin2.webp", "width": 720, "height": 1280, "category": "twin", "alt": {"es": "Habitación twin con espejo y ventilador", "en": "Twin room with mirror and fan"}},
  twin3: {"id": "twin3", "src": "/images/twin3.webp", "width": 720, "height": 1280, "category": "twin", "alt": {"es": "Otra vista de las camas twin", "en": "Another view of the twin beds"}},
  twin4: {"id": "twin4", "src": "/images/twin4.webp", "width": 720, "height": 1279, "category": "twin", "alt": {"es": "Detalle de las camas twin", "en": "Detail of the twin beds"}},
  location: {"id": "location", "src": "/images/location.webp", "width": 720, "height": 1279, "category": "location", "alt": {"es": "Vista de la calle junto al hospedaje", "en": "Street view near the lodging"}},
} as const;

export type Photo = (typeof photos)[keyof typeof photos];

export const branding = { src: "/branding/logo.webp", width: 1008, height: 998, social: "/branding/social.webp" } as const;
