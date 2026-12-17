import { photos, type Photo } from "./photos";
import type { RoomId } from "./rates";

export const roomOrder = ["queen", "double", "twin"] as const;
export const roomPhotos = {
  queen: [photos.queen2, photos.queen1, photos.queen3, photos.queen4, photos.queenBathroom],
  double: [photos.double4, photos.double2, photos.double3, photos.doubleBathroom],
  twin: [photos.twin4, photos.twin1, photos.twin3, photos.twinBathroom],
} satisfies Record<RoomId, Photo[]>;

// Añadir aquí solo fotografías verificadas del restaurante.
export const restaurantPhotos: readonly Photo[] = [];
