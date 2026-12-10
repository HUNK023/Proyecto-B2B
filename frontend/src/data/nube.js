/*
 * Conexión con Supabase. La app sigue trabajando con el estado en memoria (db.js);
 * aquí se hace lo siguiente:
 *   1) al entrar, se cargan las tablas que el usuario puede ver;
 *   2) cada cambio en el estado se guarda en Supabase (en el mismo orden en que ocurrió);
 *   3) con "tiempo real", si la otra parte cambia algo, esta pantalla se actualiza sola.
 * Si algo falla, la app sigue funcionando y se muestra "sin conexión" en la esquina.
 */
import { supabase } from "../lib/supabase";
import { conectarNube, desconectarNube, reemplazarEstado } from "./db";
import { ORDEN, diff, estadoDesdeFilas } from "./sync";
import { marcarNube } from "../services/ids";

const LOTE = 200;
let cola = Promise.resolve();
let version = 0;            // sube con cada cambio local
let canal = null;
let timer = null;
let estado = { fase: "local", error: null }; // local | ok | guardando | error
const oyentes = new Set();

function poner(nuevo) {
  estado = { ...estado, ...nuevo };
  oyentes.forEach((f) => f(estado));
}
export const estadoNube = () => estado;
export function suscribirEstado(f) { oyentes.add(f); return () => oyentes.delete(f); }

async function cargar() {
  const filas = {};
  for (const t of ORDEN) {
    const { data, error } = await supabase.from(t).select("*").range(0, 4999);
    if (error) throw new Error(`${t}: ${error.message}`);
    filas[t] = data;
  }
  return estadoDesdeFilas(filas);
}

async function aplicar({ upserts, deletes }) {
  for (const t of ORDEN) {
    const filas = upserts[t];
    if (!filas) continue;
    for (let i = 0; i < filas.length; i += LOTE) {
      const { error } = await supabase.from(t).upsert(filas.slice(i, i + LOTE), { onConflict: "id", defaultToNull: false });
      if (error) throw new Error(`${t}: ${error.message}`);
    }
  }
  for (const t of [...ORDEN].reverse()) {
    const ids = deletes[t];
    if (!ids) continue;
    const { error } = await supabase.from(t).delete().in("id", ids);
    if (error) throw new Error(`${t}: ${error.message}`);
  }
}

function alCambiar(prev, next) {
  const cambios = diff(prev, next);
  if (cambios.vacio) return;
  version += 1;
  poner({ fase: "guardando" });
  cola = cola
    .then(() => aplicar(cambios))
    .then(() => poner({ fase: "ok", error: null }))
    .catch((e) => {
      console.warn("[nube] no se pudo guardar:", e.message);
      poner({ fase: "error", error: e.message });
    });
}

function programarRefresco() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    cola = cola.then(async () => {
      const antes = version;
      try {
        const nuevo = await cargar();
        if (version === antes) reemplazarEstado(nuevo); // si hubo cambios locales mientras tanto, se omite
      } catch (e) {
        console.warn("[nube] no se pudo actualizar:", e.message);
      }
    });
  }, 600);
}

export async function iniciarNube() {
  poner({ fase: "guardando", error: null });
  const inicial = await cargar();           // si falla, lo captura quien llama (AuthGate)
  reemplazarEstado(inicial);
  marcarNube(true);
  conectarNube(alCambiar);
  canal = supabase
    .channel("abantra-tiempo-real")
    .on("postgres_changes", { event: "*", schema: "public" }, programarRefresco)
    .subscribe();
  poner({ fase: "ok", error: null });
}

export async function detenerNube() {
  clearTimeout(timer);
  desconectarNube();
  marcarNube(false);
  if (canal) { await supabase.removeChannel(canal); canal = null; }
  poner({ fase: "local", error: null });
}
