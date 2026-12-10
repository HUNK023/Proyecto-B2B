import { ofertaVigente } from "../../services/selectors";

// Lista inicial de ejemplo del asistente (sku + cantidad)
export const itemsIniciales = [
  { sku: "taladro", qty: 2 },
  { sku: "esmeril", qty: 1 },
  { sku: "tornillo", qty: 2 },
  { sku: "cemento", qty: 10 },
];

/**
 * Construye la comparación entre ferreterías a partir de la base de datos.
 * Los precios son UNITARIOS; los totales siempre multiplican por la cantidad.
 * Un producto nuevo que agregue cualquier ferretería aparece aquí automáticamente.
 */
export function construirModelo(db, items) {
  const oferta = {}; // oferta[sku][proveedor_id] = fila de `productos`
  const productos = [];
  const omitidos = [];
  items.forEach((i) => {
    const base = db.catalogo.find((c) => c.id === i.sku);
    if (!base) return;
    const ofertas = db.productos.filter((p) => p.sku === i.sku && ofertaVigente(p));
    if (ofertas.length === 0) return omitidos.push(base.nombre);
    oferta[i.sku] = Object.fromEntries(ofertas.map((p) => [p.proveedor_id, p]));
    productos.push({ id: i.sku, name: base.nombre, unit: base.unidad, qty: i.qty });
  });

  const ids = new Set(productos.flatMap((p) => Object.keys(oferta[p.id])));
  const precio = (sku, pid) => oferta[sku]?.[pid]?.precio ?? null;
  const lineTotal = (p, pid) => (precio(p.id, pid) == null ? null : precio(p.id, pid) * p.qty);

  const promedioLinea = (p) => {
    const precios = Object.values(oferta[p.id]).map((o) => o.precio);
    return (precios.reduce((a, b) => a + b, 0) / precios.length) * p.qty;
  };
  const referenciaTotal = () => productos.reduce((s, p) => s + promedioLinea(p), 0);

  const resumen = (pid) => {
    let offered = 0, total = 0, ref = 0;
    productos.forEach((p) => {
      const t = lineTotal(p, pid);
      if (t != null) { offered += 1; total += t; ref += promedioLinea(p); }
    });
    return { offered, total, savingsPct: ref ? Math.max(0, ((ref - total) / ref) * 100).toFixed(1) : "0.0" };
  };

  let suppliers = db.proveedores
    .filter((p) => ids.has(p.id))
    .map((p) => ({ id: p.id, name: p.nombre, location: p.comuna, rating: p.calificacion, reviews: p.resenas, delivery: p.entrega, highlight: null }));
  // "Mejor precio": quien ofrece más de lo pedido y, entre ellos, el total más bajo
  if (suppliers.length > 1) {
    const maxOfrecidos = Math.max(...suppliers.map((s) => resumen(s.id).offered));
    const candidatos = suppliers.filter((s) => resumen(s.id).offered === maxOfrecidos);
    const mejor = candidatos.sort((a, b) => resumen(a.id).total - resumen(b.id).total)[0];
    suppliers = suppliers.map((s) => (s.id === mejor.id ? { ...s, highlight: "Mejor precio" } : s));
  }

  return { productos, suppliers, omitidos, precio, oferta: (sku, pid) => oferta[sku]?.[pid] ?? null, lineTotal, referenciaTotal, resumen };
}

// Por cada producto: lo que el usuario eligió si sigue disponible; si no, la ferretería más barata.
export function seleccionEfectiva(modelo, elegido) {
  const sel = {};
  modelo.productos.forEach((p) => {
    const e = elegido[p.id];
    if (e && modelo.precio(p.id, e) != null) return (sel[p.id] = e);
    const [pid] = modelo.suppliers
      .filter((s) => modelo.precio(p.id, s.id) != null)
      .sort((a, b) => modelo.precio(p.id, a.id) - modelo.precio(p.id, b.id));
    sel[p.id] = pid.id;
  });
  return sel;
}

// Agrupa la selección por ferretería: { proveedor_id: { count, total, lines: [...] } }
export function agrupar(modelo, selection) {
  const map = {};
  modelo.productos.forEach((p) => {
    const pid = selection[p.id];
    if (!map[pid]) map[pid] = { count: 0, total: 0, lines: [] };
    const unit = modelo.precio(p.id, pid);
    map[pid].count += 1;
    map[pid].total += unit * p.qty;
    map[pid].lines.push({ product: p, unit, total: unit * p.qty, oferta: modelo.oferta(p.id, pid) });
  });
  return map;
}
