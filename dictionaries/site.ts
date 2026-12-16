import { site } from "@/config/site";

const { neighborhood, locality, region, landmark, direction } = site.address;
const checkout = site.checkOut.time === "12:00" ? { es: "las 12:00 del mediodía", en: "12:00 noon" } :
  { es: `las ${site.checkOut.time}`, en: site.checkOut.time };
const esLocation = `Barrio ${neighborhood}, ${locality}, ${region}. Sobre la vía nacional hacia ${direction}, junto a la estación de servicio ${landmark}.`;
const enLocation = `${neighborhood} neighborhood, ${locality}, ${region}, Colombia. On the national highway toward ${direction}, next to the ${landmark} service station.`;

export const anchors = ["inicio", "habitaciones", "paquetes", "servicios", "ubicacion"];
export const content = {
  es: {
    meta: {
      title: `Hospedaje ZD | Habitaciones y alojamiento en ${locality}, ${region}`,
      description: `Hospedaje familiar en ${locality}, ${region}, sobre la vía hacia ${direction}. Habitaciones privadas, Wi-Fi, parqueadero, restaurante y atención 24 horas. Consulta por WhatsApp.`,
      social: "Fotografía real de Hospedaje ZD",
    },
    nav: ["Inicio", "Habitaciones", "Paquetes", "Servicios", "Ubicación"],
    ui: { skip: "Saltar al contenido", mainNav: "Navegación principal", footerNav: "Navegación al pie", open: "Abrir menú", close: "Cerrar menú", language: "Idioma", explore: "Explorar habitaciones", quote: "Cotizar mi estadía", call: "Llamar", maps: "Cómo llegar", whatsapp: "Consultar por WhatsApp", morePhotos: "Ver fotos de la habitación y su baño", previous: "Foto anterior", next: "Foto siguiente", closePhoto: "Cerrar fotografía", photo: "Fotografía", night: "por noche", one: "1 persona", two: "2 personas", yes: "Sí", no: "No", none: "—" },
    messages: { general: "¡Hola, Hospedaje ZD! Me gustaría consultar disponibilidad para mi estadía.", room: "¡Hola, Hospedaje ZD! Me gustaría consultar disponibilidad para esta habitación:", corporate: "¡Hola, Hospedaje ZD! Me gustaría cotizar una estadía laboral o prolongada con opciones de alimentación.", directions: "¡Hola, Hospedaje ZD! ¿Podrían orientarme para llegar al hospedaje?" },
    hero: {
      label: `Hospedaje familiar · ${locality}, ${region}`,
      title: "Tu descanso", accent: "comienza aquí.",
      intro: `Habitaciones privadas, atención familiar y una ubicación estratégica sobre la vía hacia ${direction}. Todo lo que necesitas para descansar y continuar tu viaje.`,
      caption: "Una pausa en el camino", trail: `${locality} / Costa Caribe`,
      facts: ["Atención 24 h", "Parqueadero incluido", "Wi-Fi", "Restaurante"],
    },
    benefits: ["Atención 24 h", "Habitaciones privadas", "Baños independientes", "Wi-Fi incluido", "Parqueadero incluido", "Restaurante", "Admitimos mascotas", "Sobre la vía nacional"],
    about: { label: "El hospedaje", title: "Un lugar para descansar y seguir tu camino.", body: `En Hospedaje ZD ofrecemos alojamiento familiar en ${locality}, ${region}. Estamos sobre la vía nacional, junto a la estación de servicio ${landmark}, con fácil acceso para viajeros, turistas, trabajadores y transportadores que recorren la costa Caribe colombiana.`, extra: "Contamos con habitaciones privadas, parqueadero incluido y restaurante en las mismas instalaciones. Todo lo necesario para hacer una pausa, sin desviarte de tu ruta.", caption: "Acceso a las habitaciones" },
    rooms: {
      label: "Habitaciones privadas", title: "Tu espacio para descansar.", body: "Tres maneras de descansar. Todas con baño privado, Wi-Fi, parqueadero incluido y entrada independiente desde el pasillo.",
      queen: { badge: "Recomendada · Mayor comodidad", tagline: "Nuestra habitación más cómoda y espaciosa.", body: "Nuestra habitación de mayor tamaño tiene cama Queen, aire acondicionado independiente y Smart TV. Para quienes desean más espacio y comodidad durante su estadía.", features: ["Cama Queen", "Aire independiente", "Smart TV", "Baño privado", "Hasta 2 personas"] },
      double: { badge: "Opción económica", tagline: "Descanso privado al mejor precio.", body: "Una opción compacta y funcional para viajeros solos o parejas: cama doble, aire acondicionado independiente y ventilador de pared.", features: ["Cama doble", "Aire independiente", "Ventilador de pared", "Baño privado", "Hasta 2 personas"] },
      twin: { badge: "Para compañeros de viaje", tagline: "Viaja acompañado, descansa por separado.", body: "Dos camas independientes, ventilador de piso y climatización compartida desde la Queen, de intensidad variable. No tiene aire acondicionado independiente.", features: ["Dos camas", "Ventilador de piso", "Climatización compartida", "Baño privado", "Hasta 2 personas"] },
    },
    compare: {
      label: "Elige con calma", title: "Compara las habitaciones",
      labels: ["Cama", "Tamaño", "Aire independiente", "Climatización compartida", "Ventilador", "Smart TV", "Baño privado", "Capacidad", "1 persona / noche", "2 personas / noche"],
      queen: ["Queen", "Mayor", "Sí", "No", "—", "Sí"],
      double: ["Doble", "Compacta", "Sí", "No", "De pared", "—"],
      twin: ["Dos individuales", "Intermedia", "No", "Sí, desde la Queen", "De piso", "—"],
    },
    restaurant: { label: "Alojamiento y alimentación", title: "Descansa bien. Come bien.", body: `En nuestras instalaciones también encontrarás el ${site.restaurant}. Puedes contratar un paquete de alimentación o pedir tus comidas por separado.`, meals: ["Desayunos", "Almuerzos", "Cenas"], note: "La alimentación está sujeta al horario y disponibilidad del restaurante." },
    services: {
      label: "Lo esencial, incluido", title: "Comodidades que hacen la diferencia.",
      parking: "Parqueadero para tu ruta", parkingBody: "Parqueadero incluido para carros, motos y camiones. Una parada práctica para viajeros y transportadores.",
      items: [["Atención 24 h", "Recibimos huéspedes de día y de noche, según disponibilidad."], ["Wi-Fi incluido", "Conexión disponible durante tu estadía."], ["Baños privados", "Cada una de las tres habitaciones tiene su propio baño."], ["Mascotas bienvenidas", "Consulta antes de viajar si necesitas confirmar alguna condición."], ["Restaurante", "Desayuno, almuerzo y cena en las mismas instalaciones."], ["Climatización", "Independiente o compartida, según la habitación."], ["Accesos independientes", "Entrada privada para cada habitación desde el pasillo."]],
    },
    location: { label: "Sobre la vía nacional", title: "Tu próximo descanso, justo en el camino.", body: esLocation, street: `Barrio ${neighborhood}, vía nacional hacia ${direction}, junto a ${landmark}`, items: ["Fácil acceso desde la vía nacional", `Referencia visible: estación ${landmark}`, "Parada en tu recorrido por la costa Caribe", "Parqueadero para carros, motos y camiones"], directions: "Pedir indicaciones" },
    corporate: { label: "Estadías empresariales", title: "Para quienes están siempre en movimiento.", body: `Consulta opciones personalizadas de alojamiento y alimentación para empresas, contratistas, transportadores, trabajadores y estadías prolongadas. Podemos recibir hasta ${site.capacity} huéspedes en ${site.roomCount} habitaciones.`, cta: "Solicitar cotización" },
    faq: {
      label: "Antes de tu llegada", title: "Preguntas frecuentes",
      items: [
        ["¿Dónde está ubicado Hospedaje ZD?", esLocation],
        ["¿Reciben huéspedes durante la noche?", "Sí. La atención está disponible las 24 horas, sujeta a disponibilidad de habitaciones."],
        ["¿Las habitaciones tienen baño privado?", "Sí. Las tres habitaciones cuentan con baño privado."],
        ["¿El parqueadero está incluido?", "Sí. El hospedaje incluye parqueadero para carros, motos y camiones."],
        ["¿Todas las habitaciones tienen aire acondicionado independiente?", "No. Doble Essential y Queen Premium cuentan con aire acondicionado independiente. Twin Comfort tiene ventilador de piso y recibe climatización compartida."],
        ["¿Se admiten mascotas?", "Sí. Se admiten mascotas. Consulta previamente cualquier condición particular."],
        ["¿La alimentación está incluida?", "Se cobra por separado, salvo cuando contratas un paquete que incluye alimentación."],
        ["¿Puedo reservar mediante WhatsApp?", "Sí. Puedes consultar disponibilidad y solicitar una reserva directamente por WhatsApp."],
        ["¿Qué medios de pago reciben?", "Efectivo, transferencias bancarias y pagos mediante llaves Bre-B."],
        ["¿Cuál es el horario de salida?", `${site.checkOut.confirmed ? `La salida es hasta ${checkout.es}.` : `El horario propuesto es hasta ${checkout.es}, por confirmar.`} Consulta directamente los horarios de llegada, las salidas tardías y las condiciones de tu estadía.`],
      ],
    },
    mapTitle: "Ubicación de Hospedaje ZD en Google Maps",
    reviews: { label: "Reseñas en Google", title: "¿Ya nos visitaste?", body: "Cuéntanos cómo fue tu visita. Tu opinión sincera sobre la atención, el alojamiento o la comida ayuda a otros viajeros a decidir dónde parar.", cta: "Escribir una reseña en Google", openProfile: "Abrir ficha en Google Maps", instructions: "En la ficha, abre «Reseñas» y elige «Escribir una reseña»." },
    contact: { label: "Hablemos de tu viaje", title: "Tu próximo descanso está a un mensaje de distancia.", body: "Elige la habitación y el paquete que mejor se adapten a tu viaje. Escríbenos para confirmar tu estadía.", hours: "Atención 24 horas · Según disponibilidad", address: esLocation, alternate: "Línea alterna · Solo llamadas" },
    footer: { body: `Alojamiento familiar sobre la vía hacia ${direction}, en ${locality}, ${region}.`, visit: "Explora", contact: "Contacto", rights: "Todos los derechos reservados.", services: "Habitaciones privadas · Wi-Fi · Parqueadero · Restaurante" },
  },
  en: {
    meta: {
      title: `Hospedaje ZD | Private rooms in ${locality}, ${region}, Colombia`,
      description: `Family-run accommodation in ${locality}, ${region}, on the road to ${direction}. Private rooms, Wi-Fi, parking, on-site dining and 24-hour reception. Ask on WhatsApp.`,
      social: "Photo of Hospedaje ZD",
    },
    nav: ["Home", "Rooms", "Packages", "Amenities", "Location"],
    ui: { skip: "Skip to content", mainNav: "Main navigation", footerNav: "Footer navigation", open: "Open menu", close: "Close menu", language: "Language", explore: "Explore rooms", quote: "Estimate my stay", call: "Call us", maps: "Get directions", whatsapp: "Message on WhatsApp", morePhotos: "See room and bathroom photos", previous: "Previous photo", next: "Next photo", closePhoto: "Close photo", photo: "Photo", night: "per night", one: "1 guest", two: "2 guests", yes: "Yes", no: "No", none: "—" },
    messages: { general: "Hello, Hospedaje ZD! I'd like to check availability for my stay.", room: "Hello, Hospedaje ZD! I'd like to check availability for this room:", corporate: "Hello, Hospedaje ZD! Could you send me a quote for a work trip or an extended stay with meal options?", directions: "Hello, Hospedaje ZD! Could you help me with directions to the property?" },
    hero: { label: `Family-run lodging · ${locality}, ${region}`, title: "A good night’s rest", accent: "starts here.", intro: `Private rooms, friendly hosts and a convenient stop on the road to ${direction}. Everything you need to rest before getting back on the road.`, caption: "A pause along the way", trail: `${locality} / Caribbean coast`, facts: ["24-hour reception", "Parking included", "Wi-Fi", "On-site dining"] },
    benefits: ["24-hour reception", "Private rooms", "Private bathrooms", "Wi-Fi included", "Parking included", "On-site dining", "Pets welcome", "National highway access"],
    about: { label: "The property", title: "A place to rest before getting back on the road.", body: `Hospedaje ZD is a family-run guesthouse in ${locality}, ${region}. We’re right on the national highway, next to the ${landmark} service station, an easy stop for travelers, visitors and drivers crossing Colombia’s Caribbean coast.`, extra: "With private rooms, included parking and a restaurant on site, you can take a proper break without going out of your way.", caption: "Access to the guest rooms" },
    rooms: {
      label: "Private rooms", title: "Make yourself comfortable.", body: "Three ways to rest. Every room has a private bathroom, Wi-Fi, included parking and its own entrance off the hallway.",
      queen: { badge: "Recommended · Most comfortable", tagline: "Our largest and most comfortable room.", body: "Our largest room has a queen bed, its own air conditioning and a smart TV. A good choice when you want more room to unwind.", features: ["Queen bed", "Private A/C", "Smart TV", "Private bathroom", "Up to 2 guests"] },
      double: { badge: "Budget choice", tagline: "A private room at our lowest rate.", body: "A compact, practical option for solo travelers or couples, with a double bed, its own air conditioning and a wall fan.", features: ["Double bed", "Private A/C", "Wall fan", "Private bathroom", "Up to 2 guests"] },
      twin: { badge: "For travel companions", tagline: "Travel together, sleep in separate beds.", body: "Two separate beds, a floor fan and shared cooling from the Queen room, which can vary in intensity. There is no individual A/C unit.", features: ["Two beds", "Floor fan", "Shared cooling", "Private bathroom", "Up to 2 guests"] },
    },
    compare: {
      label: "Find the right fit", title: "Compare the rooms",
      labels: ["Bed", "Relative size", "Private A/C", "Shared cooling", "Fan", "Smart TV", "Private bathroom", "Capacity", "1 guest / night", "2 guests / night"],
      queen: ["Queen", "Largest", "Yes", "No", "—", "Yes"],
      double: ["Double", "Compact", "Yes", "No", "Wall fan", "—"],
      twin: ["Two singles", "Medium", "No", "Yes, from Queen room", "Floor fan", "—"],
    },
    restaurant: { label: "Stay and dine", title: "Rest well. Eat well.", body: `You’ll find ${site.restaurant} right on the property. Add a meal package to your stay or pay for meals separately.`, meals: ["Breakfast", "Lunch", "Dinner"], note: "Meals are subject to the restaurant’s hours and availability." },
    services: {
      label: "The essentials, included", title: "Amenities that make your stay easier.",
      parking: "Included roadside parking", parkingBody: "Parking for cars, motorcycles and trucks is included. A practical stop for drivers and travelers.",
      items: [["24-hour reception", "We welcome guests day and night, subject to room availability."], ["Wi-Fi included", "Stay connected while you’re here."], ["Private bathrooms", "All three rooms have their own bathroom."], ["Pets welcome", "Please check any special arrangements with us before traveling."], ["On-site dining", "Breakfast, lunch and dinner right where you’re staying."], ["Cooling", "Individual air conditioning or shared cooling, depending on the room."], ["Separate entrances", "Each room has its own entrance off the hallway."]],
    },
    location: { label: "On the national highway", title: "Your next rest stop, right on the way.", body: enLocation, street: `${neighborhood} neighborhood, national highway toward ${direction}, next to ${landmark}`, items: ["Easy access from the national highway", `Look for the ${landmark} service station`, "A stop on your journey along the Caribbean coast", "Parking for cars, motorcycles and trucks"], directions: "Ask for directions" },
    corporate: { label: "Corporate & extended stays", title: "For people who work on the move.", body: `Ask about tailored lodging and meals for companies, contractors, drivers, work trips and extended stays. We can host up to ${site.capacity} guests across ${site.roomCount} rooms.`, cta: "Request a quote" },
    faq: {
      label: "Before you arrive", title: "Frequently asked questions",
      items: [
        ["Where is Hospedaje ZD?", enLocation],
        ["Can I arrive during the night?", "Yes. Reception is available 24 hours a day, subject to room availability."],
        ["Do the rooms have private bathrooms?", "Yes. All three rooms have private bathrooms."],
        ["Is parking included?", "Yes. Parking is included for cars, motorcycles and trucks."],
        ["Does every room have its own A/C?", "No. The Essential Double and Premium Queen rooms each have their own A/C. The Twin Comfort room has a floor fan and shared cooling."],
        ["Are pets welcome?", "Yes. Please ask us in advance about any special arrangements."],
        ["Are meals included?", "Meals are charged separately unless you choose a package that includes them."],
        ["Can I book via WhatsApp?", "Yes. Message us directly to check availability and request a booking."],
        ["Which payment methods do you accept?", "Cash, bank transfers and payments using Bre-B keys."],
        ["What time is check-out?", `${site.checkOut.confirmed ? `Check-out is by ${checkout.en}.` : `Proposed check-out is by ${checkout.en}; please confirm with us.`} Ask us about arrival times, late check-out and any other terms before you travel.`],
      ],
    },
    mapTitle: "Hospedaje ZD location on Google Maps",
    reviews: { label: "Google reviews", title: "Have you visited us?", body: "Tell us about your visit. An honest review of the service, rooms or food helps other travelers decide where to stop.", cta: "Write a Google review", openProfile: "Open listing in Google Maps", instructions: "In the listing, open “Reviews” and choose “Write a review.”" },
    contact: { label: "Let’s talk about your trip", title: "Your next rest stop is a message away.", body: "Choose the room and meal package that suit your trip, then contact us directly to confirm your stay.", hours: "24-hour reception · Subject to availability", address: enLocation, alternate: "Alternate number · Calls only" },
    footer: { body: `Family-run lodging on the road to ${direction}, in ${locality}, ${region}, Colombia.`, visit: "Explore", contact: "Contact", rights: "All rights reserved.", services: "Private rooms · Wi-Fi · Parking · On-site dining" },
  },
};
