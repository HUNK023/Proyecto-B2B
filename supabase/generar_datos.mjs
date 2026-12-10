// Genera supabase/02_datos.sql a partir de los datos de ejemplo (src/data/seed.js).
// Uso:  node supabase/generar_datos.mjs
import { writeFileSync } from "node:fs";
const T0 = Date.UTC(2026, 11, 4, 12, 0, 0);   // fecha fija para que los "hace X días" sean reproducibles
const realNow = Date.now;
Date.now = () => T0;
const { buildSeed } = await import("../src/data/seed.js");
const s = buildSeed();
Date.now = realNow;

const esc = (v) => `'${String(v).replace(/'/g, "''")}'`;
const lit = (col, v) => {
  if (v === null || v === undefined) return "null";
  if (col === "creado_en") return `now() - interval '${Math.max(0, Math.round((T0 - new Date(v).getTime()) / 60000))} minutes'`;
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "number") return String(v);
  if (typeof v === "object") return `${esc(JSON.stringify(v))}::jsonb`;
  return esc(v);
};
const TABLAS = {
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
let out = `-- =====================================================================
-- ABANTRA · Datos de ejemplo (simulados con fines académicos)
-- Ejecutar DESPUÉS de 01_schema.sql. Se puede ejecutar de nuevo: no duplica filas.
-- Las fechas se calculan hacia atrás desde el momento en que lo ejecutes.
-- =====================================================================\n\n`;
for (const [t, cols] of Object.entries(TABLAS)) {
  const filas = s[t].map((r) => `  (${cols.map((c) => lit(c, r[c])).join(", ")})`);
  out += `-- ${t} (${filas.length})\ninsert into public.${t} (${cols.join(", ")}) values\n${filas.join(",\n")}\non conflict (id) do nothing;\n\n`;
}
writeFileSync(new URL("./02_datos.sql", import.meta.url), out);
console.log("02_datos.sql generado:", Object.entries(TABLAS).map(([t]) => `${t}=${s[t].length}`).join(" "));
