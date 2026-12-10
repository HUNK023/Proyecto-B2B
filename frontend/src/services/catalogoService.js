import { useMemo } from "react";
import { setState, getState, newId } from "../data/db";
import { SESSION, idOferta } from "../data/seed";
import { useDb } from "./useDb";
import { vistaCatalogo } from "./selectors";

const now = () => new Date().toISOString();
const normalizar = (t) => t.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ");
const slug = (t) => normalizar(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "producto";

/* ---------- Lecturas ---------- */
export const useCatalogo = () => {
  const db = useDb();
  return useMemo(() => vistaCatalogo(db), [db]);
};
export const useCategorias = () => useDb().categorias;
export const useProveedores = () => useDb().proveedores;

export function useMisProductos() {
  const db = useDb();
  return useMemo(
    () =>
      db.productos
        .filter((p) => p.proveedor_id === SESSION.proveedor.id)
        .map((p) => ({ ...p, base: db.catalogo.find((c) => c.id === p.sku) }))
        .sort((a, b) => b.creado_en.localeCompare(a.creado_en)),
    [db]
  );
}

export function useMiPerfil() {
  const db = useDb();
  return db.proveedores.find((p) => p.id === SESSION.proveedor.id);
}

export function useFavoritos() {
  const db = useDb();
  return useMemo(() => {
    const mios = db.favoritos.filter((f) => f.comprador_id === SESSION.comprador.id);
    const catalogo = vistaCatalogo(db);
    return {
      raw: mios,
      productos: mios.filter((f) => f.tipo === "producto").map((f) => catalogo.find((p) => p.id === f.ref_id)).filter(Boolean),
      proveedores: mios.filter((f) => f.tipo === "proveedor").map((f) => db.proveedores.find((p) => p.id === f.ref_id)).filter(Boolean),
    };
  }, [db]);
}

/* ---------- Escrituras ---------- */
const registrar = (s, accion, detalle) => ({
  ...s,
  registro_auditoria: [...s.registro_auditoria, { id: newId("a"), conversacion_id: null, proveedor_id: SESSION.proveedor.id, actor_rol: "proveedor", accion, detalle, creado_en: now() }],
});

/**
 * Agrega un producto a la ferretería. Si el nombre ya existe en el catálogo, se suma como
 * una oferta más de ese mismo producto (así se compara con otras ferreterías);
 * si no existe, se crea un producto nuevo en el catálogo.
 */
export function agregarProducto({ nombre, categoria_id, unidad, precio, stock }) {
  const limpio = nombre.trim();
  if (!limpio || !(precio > 0) || stock < 0) return { ok: false, error: "Completa nombre, precio y stock." };
  const s0 = getState();
  const yo = SESSION.proveedor.id;
  const existente = s0.catalogo.find((c) => normalizar(c.nombre) === normalizar(limpio));
  const sku = existente?.id ?? (s0.catalogo.some((c) => c.id === slug(limpio)) ? `${slug(limpio)}-${Date.now().toString(36)}` : slug(limpio));
  if (s0.productos.some((p) => p.proveedor_id === yo && p.sku === sku)) {
    return { ok: false, error: "Ya tienes este producto en tu catálogo. Edítalo desde la lista." };
  }
  setState((s) => {
    let next = s;
    if (!existente) {
      next = { ...next, catalogo: [...next.catalogo, { id: sku, nombre: limpio, categoria_id, unidad, tendencia: 0, creado_en: now() }] };
    }
    next = { ...next, productos: [...next.productos, { id: idOferta(sku, yo), sku, proveedor_id: yo, precio, stock, activo: true, creado_en: now() }] };
    return registrar(next, "producto_creado", `${existente?.nombre ?? limpio} · $${precio.toLocaleString("es-CL")}`);
  });
  return { ok: true, sku };
}

export function actualizarProducto(id, { precio, stock }) {
  setState((s) => {
    const p = s.productos.find((x) => x.id === id);
    const nombre = s.catalogo.find((c) => c.id === p.sku)?.nombre ?? id;
    let next = { ...s, productos: s.productos.map((x) => (x.id === id ? { ...x, precio, stock } : x)) };
    if (precio !== p.precio) next = registrar(next, "precio_actualizado", `${nombre} · $${precio.toLocaleString("es-CL")}`);
    else next = registrar(next, "stock_actualizado", `${nombre} · stock ${stock}`);
    return next;
  });
}

export function alternarActivo(id) {
  setState((s) => {
    const p = s.productos.find((x) => x.id === id);
    const nombre = s.catalogo.find((c) => c.id === p.sku)?.nombre ?? id;
    return registrar({ ...s, productos: s.productos.map((x) => (x.id === id ? { ...x, activo: !x.activo } : x)) }, p.activo ? "producto_desactivado" : "producto_activado", nombre);
  });
}

export function editarPerfil({ descripcion, entrega }) {
  setState((s) => registrar({ ...s, proveedores: s.proveedores.map((p) => (p.id === SESSION.proveedor.id ? { ...p, descripcion, entrega } : p)) }, "perfil_actualizado", "Perfil de empresa"));
}

export function alternarFavorito(tipo, ref_id) {
  setState((s) => {
    const yo = SESSION.comprador.id;
    const ya = s.favoritos.find((f) => f.comprador_id === yo && f.tipo === tipo && f.ref_id === ref_id);
    return { ...s, favoritos: ya ? s.favoritos.filter((f) => f !== ya) : [...s.favoritos, { id: newId("f"), comprador_id: yo, tipo, ref_id }] };
  });
}
