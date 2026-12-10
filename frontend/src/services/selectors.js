// Funciones puras que leen las tablas (reciben el estado `db`); no modifican nada.
export const ofertaVigente = (p) => p.activo && p.stock > 0;

export function vistaProducto(db, sku) {
  const base = db.catalogo.find((c) => c.id === sku);
  if (!base) return null;
  const ofertas = db.productos
    .filter((p) => p.sku === sku && ofertaVigente(p))
    .map((p) => ({ ...p, proveedor: db.proveedores.find((x) => x.id === p.proveedor_id) }))
    .sort((a, b) => a.precio - b.precio);
  return { ...base, categoria: db.categorias.find((c) => c.id === base.categoria_id), ofertas, mejor: ofertas[0] ?? null };
}

// Todos los productos que hoy alguien ofrece, los más nuevos primero
export function vistaCatalogo(db) {
  return db.catalogo
    .map((c) => vistaProducto(db, c.id))
    .filter((p) => p.mejor)
    .sort((a, b) => b.creado_en.localeCompare(a.creado_en));
}

export const nombreProveedor = (db, id) => db.proveedores.find((p) => p.id === id)?.nombre ?? id;
export const nombreComprador = (db, id) => db.compradores.find((p) => p.id === id)?.nombre ?? id;

export const ESTADOS_ORDEN = {
  pendiente: { label: "Pendiente", paso: 0 },
  preparando: { label: "Preparando", paso: 0 },
  en_camino: { label: "En camino", paso: 1 },
  entregada: { label: "Entregada", paso: 2 },
  cancelada: { label: "Cancelada", paso: -1 },
};
export const SIGUIENTE_ESTADO = { pendiente: "preparando", preparando: "en_camino", en_camino: "entregada" };

export const fechaLarga = (iso) =>
  new Date(iso).toLocaleDateString("es-CL", { day: "2-digit", month: "short", year: "numeric" }).replace(".", "");

export const cantidadItems = (orden) => orden.items.length;

export const ACCIONES = {
  oferta_enviada: "Oferta enviada",
  oferta_aceptada: "Oferta aceptada",
  oferta_rechazada: "Oferta rechazada",
  cotizacion_solicitada: "Cotización solicitada",
  orden_entregada: "Orden entregada",
  orden_actualizada: "Orden actualizada",
  contacto_externo_bloqueado: "Mensaje bloqueado",
  producto_creado: "Producto agregado",
  precio_actualizado: "Precio actualizado",
  stock_actualizado: "Stock actualizado",
  producto_activado: "Producto activado",
  producto_desactivado: "Producto desactivado",
  perfil_actualizado: "Perfil actualizado",
};

export function hace(iso) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ayer" : `hace ${d} días`;
}
