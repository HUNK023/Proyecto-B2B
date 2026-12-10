/*
 * Reglas puras de sincronización entre el estado en memoria y las tablas de Supabase.
 * No hace llamadas de red (eso está en nube.js), así se puede probar por separado.
 */

// Orden en que se escriben las tablas (primero lo que otras tablas referencian)
export const ORDEN = [
  "categorias", "catalogo", "proveedores", "compradores", "productos", "favoritos",
  "cotizaciones", "versiones_cotizacion", "ordenes", "conversaciones", "mensajes", "registro_auditoria",
];

// Columnas que existen en la base (cualquier otro campo del estado se ignora al guardar)
export const COLUMNAS = {
  categorias: ["id", "nombre"],
  catalogo: ["id", "nombre", "categoria_id", "unidad", "tendencia", "creado_en"],
  proveedores: ["id", "nombre", "comuna", "categoria", "rut", "verificado", "cumplimiento", "respuesta_min", "calificacion", "resenas", "entrega", "descripcion", "lat", "lng", "contacto"],
  compradores: ["id", "nombre", "empresa", "contacto"],
  productos: ["id", "sku", "proveedor_id", "precio", "stock", "activo", "creado_en"],
  favoritos: ["id", "comprador_id", "tipo", "ref_id"],
  cotizaciones: ["id", "comprador_id", "proveedor_id", "items_solicitados", "entrega", "estado", "creado_en"],
  versiones_cotizacion: ["id", "cotizacion_id", "version", "items", "total", "estado", "creado_en"],
  ordenes: ["id", "cotizacion_id", "comprador_id", "proveedor_id", "items", "total", "estado", "creado_en"],
  conversaciones: ["id", "tipo", "visibilidad", "comprador_id", "proveedor_id", "referencia", "cotizacion_id", "orden_id", "creado_en"],
  mensajes: ["id", "conversacion_id", "autor_rol", "tipo", "texto", "version_id", "leido", "creado_en"],
  registro_auditoria: ["id", "conversacion_id", "proveedor_id", "actor_rol", "accion", "detalle", "creado_en"],
};

// Tablas que el usuario nunca modifica desde la app
const SOLO_LECTURA = new Set(["categorias"]);

export function limpiar(tabla, fila) {
  const o = {};
  for (const c of COLUMNAS[tabla]) if (fila[c] !== undefined) o[c] = fila[c];
  return o;
}

// Fila tal como llega de la base → formato que usa la app (fechas siempre en ISO con "Z")
export function normalizar(tabla, fila) {
  const o = { ...fila };
  if (o.creado_en) o.creado_en = new Date(o.creado_en).toISOString();
  return o;
}

export function estadoDesdeFilas(filasPorTabla) {
  const s = {};
  for (const t of ORDEN) s[t] = (filasPorTabla[t] ?? []).map((f) => normalizar(t, f));
  return s;
}

/** Diferencias entre dos estados: filas nuevas o cambiadas (upserts) y filas eliminadas (deletes). */
export function diff(prev, next) {
  const upserts = {};
  const deletes = {};
  for (const t of ORDEN) {
    if (SOLO_LECTURA.has(t)) continue;
    const a = prev[t] ?? [];
    const b = next[t] ?? [];
    if (a === b) continue;
    const antes = new Map(a.map((r) => [r.id, JSON.stringify(limpiar(t, r))]));
    const ahora = new Set();
    for (const r of b) {
      ahora.add(r.id);
      const limpia = limpiar(t, r);
      if (antes.get(r.id) !== JSON.stringify(limpia)) (upserts[t] ??= []).push(limpia);
    }
    for (const r of a) if (!ahora.has(r.id)) (deletes[t] ??= []).push(r.id);
  }
  return { upserts, deletes, vacio: Object.keys(upserts).length === 0 && Object.keys(deletes).length === 0 };
}
