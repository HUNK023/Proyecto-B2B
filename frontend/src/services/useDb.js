import { useSyncExternalStore } from "react";
import { getState, subscribe } from "../data/db";

// Suscribe el componente a la base de datos simulada: se vuelve a dibujar cuando algo cambia.
export const useDb = () => useSyncExternalStore(subscribe, getState, getState);
