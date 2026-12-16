export const roomIds = ["double", "twin", "queen"] as const;
export const packageIds = ["road", "breakfast", "dinner", "full"] as const;
export const mealIds = ["breakfast", "lunch", "dinner"] as const;

export type RoomId = (typeof roomIds)[number];
export type PackageId = (typeof packageIds)[number];
export type MealId = (typeof mealIds)[number];
export type Occupancy = 1 | 2;

const meals = {
  breakfast: { name: { es: "Desayuno", en: "Breakfast" }, price: 13_000 },
  lunch: { name: { es: "Almuerzo", en: "Lunch" }, price: 17_000 },
  dinner: { name: { es: "Cena", en: "Dinner" }, price: 15_000 },
} as const;

function packageRate(name: { es: string; en: string }, included: readonly MealId[]) {
  return { name, meals: included, supplement: included.reduce((total, meal) => total + meals[meal].price, 0) };
}

// COP. Room rates are per room/night; supplements are per guest/night.
export const rates = {
  rooms: {
    double: { name: { es: "Doble Essential", en: "Essential Double Room" }, nightly: { 1: 50_000, 2: 85_000 } },
    twin: { name: { es: "Twin Comfort", en: "Twin Comfort Room" }, nightly: { 1: 60_000, 2: 95_000 } },
    queen: { name: { es: "Queen Premium", en: "Premium Queen Room" }, nightly: { 1: 75_000, 2: 120_000 } },
  },
  packages: {
    road: packageRate({ es: "Descanso en ruta", en: "Roadside Rest" }, []),
    breakfast: packageRate({ es: "Amanecer ZD", en: "ZD Bed & Breakfast" }, ["breakfast"]),
    dinner: packageRate({ es: "Noche y descanso", en: "Dinner, Bed & Breakfast" }, ["dinner", "breakfast"]),
    full: packageRate({ es: "Experiencia completa", en: "Full Board Stay" }, ["breakfast", "lunch", "dinner"]),
  },
  meals,
  corporate: { name: { es: "Estadía empresarial", en: "Corporate & Extended Stay" } },
} as const;
