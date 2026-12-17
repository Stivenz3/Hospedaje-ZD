"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { RoomId } from "@/config/rates";

const RoomSelection = createContext<{ room: RoomId; setRoom: (room: RoomId) => void } | null>(null);

export function RoomSelectionProvider({ children }: { children: ReactNode }) {
  const [room, setRoom] = useState<RoomId>("double");
  return <RoomSelection.Provider value={{ room, setRoom }}>{children}</RoomSelection.Provider>;
}

export function useRoomSelection() {
  const selection = useContext(RoomSelection);
  if (!selection) throw new Error("RoomSelectionProvider is required");
  return selection;
}
