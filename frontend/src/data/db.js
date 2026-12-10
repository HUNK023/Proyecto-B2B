import { buildSeed } from "./seed";

// Almacén en memoria. Dos modos:
//  - local (demostración): se guarda en el navegador (localStorage).
//  - nube: el estado viene de Supabase y cada cambio se envía allí (ver nube.js).
const KEY = "abantra-db-v2";

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* sin almacenamiento disponible: se usa solo memoria */
  }
  return buildSeed();
}

let state = load();
let alCambiar = null; // en modo nube: función (prev, next) que envía los cambios a Supabase
const listeners = new Set();

function persist() {
  if (alCambiar) return; // en la nube no se guarda copia local
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignorar */
  }
}

export const getState = () => state;

export function setState(updater) {
  const prev = state;
  state = updater(state);
  persist();
  if (alCambiar) alCambiar(prev, state);
  listeners.forEach((l) => l());
}

// Reemplaza todo el estado sin enviarlo a la nube (carga inicial y actualizaciones en tiempo real)
export function reemplazarEstado(nuevo) {
  state = nuevo;
  listeners.forEach((l) => l());
}

export function conectarNube(fn) { alCambiar = fn; }
export function desconectarNube() { alCambiar = null; }

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function resetDb() {
  if (alCambiar) return; // restablecer solo existe en modo demostración local
  setState(() => buildSeed());
}

let counter = 0;
export const newId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}${(counter++).toString(36)}`;
