import { useMemo } from "react";
import { setState, newId } from "../data/db";
import { SESSION } from "../data/seed";
import { useDb } from "./useDb";
import { SIGUIENTE_ESTADO } from "./selectors";

const now = () => new Date().toISOString();
const MESES_30 = 30 * 24 * 60 * 60 * 1000;

const conDatos = (db, rol) => (o) => ({
  ...o,
  proveedor: db.proveedores.find((p) => p.id === o.proveedor_id),
  comprador: db.compradores.find((p) => p.id === o.comprador_id),
  conversacion: db.conversaciones.find((c) => c.orden_id === o.id) ?? null,
  rol,
});

export function useOrdenesComprador() {
  const db = useDb();
  return useMemo(
    () => db.ordenes.filter((o) => o.comprador_id === SESSION.comprador.id).map(conDatos(db, "comprador")).sort((a, b) => b.creado_en.localeCompare(a.creado_en)),
    [db]
  );
}

export function useOrdenesProveedor() {
  const db = useDb();
  return useMemo(
    () => db.ordenes.filter((o) => o.proveedor_id === SESSION.proveedor.id).map(conDatos(db, "proveedor")).sort((a, b) => b.creado_en.localeCompare(a.creado_en)),
    [db]
  );
}

export function useCotizacionesRecibidas() {
  const db = useDb();
  return useMemo(
    () =>
      db.cotizaciones
        .filter((q) => q.proveedor_id === SESSION.proveedor.id)
        .map((q) => ({
          ...q,
          comprador: db.compradores.find((c) => c.id === q.comprador_id),
          conversacion: db.conversaciones.find((c) => c.cotizacion_id === q.id) ?? null,
        }))
        .sort((a, b) => b.creado_en.localeCompare(a.creado_en)),
    [db]
  );
}

// Monto de los últimos 30 días (sin contar canceladas)
export const montoUltimos30 = (ordenes) =>
  ordenes.filter((o) => o.estado !== "cancelada" && Date.now() - new Date(o.creado_en).getTime() <= MESES_30).reduce((s, o) => s + o.total, 0);

export const formatoCLP = (n) => `$${n.toLocaleString("es-CL")}`;

// Actividad reciente del proveedor (eventos de sus conversaciones y de su catálogo)
export function useActividadProveedor(limite = 6) {
  const db = useDb();
  return useMemo(() => {
    const misConv = new Set(db.conversaciones.filter((c) => c.proveedor_id === SESSION.proveedor.id).map((c) => c.id));
    return db.registro_auditoria
      .filter((a) => a.proveedor_id === SESSION.proveedor.id || misConv.has(a.conversacion_id))
      .sort((a, b) => b.creado_en.localeCompare(a.creado_en))
      .slice(0, limite);
  }, [db, limite]);
}

// Proveedor: avanza la orden un paso (pendiente → preparando → en camino → entregada)
export function avanzarOrden(orden_id) {
  setState((s) => {
    const o = s.ordenes.find((x) => x.id === orden_id);
    const nuevo = o && SIGUIENTE_ESTADO[o.estado];
    if (!nuevo) return s;
    const conv = s.conversaciones.find((c) => c.orden_id === orden_id);
    const etiqueta = { preparando: "en preparación", en_camino: "en camino", entregada: "entregada" }[nuevo];
    let next = { ...s, ordenes: s.ordenes.map((x) => (x.id === orden_id ? { ...x, estado: nuevo } : x)) };
    if (conv) {
      next = {
        ...next,
        mensajes: [...next.mensajes, { id: newId("m"), conversacion_id: conv.id, autor_rol: "sistema", tipo: "sistema", texto: nuevo === "entregada" ? `La orden ${orden_id} fue marcada como entregada. Ya pueden verse los datos de contacto.` : `La orden ${orden_id} está ${etiqueta}.`, version_id: null, leido: { comprador: false, proveedor: true }, creado_en: now() }],
      };
    }
    return { ...next, registro_auditoria: [...next.registro_auditoria, { id: newId("a"), conversacion_id: conv?.id ?? null, proveedor_id: o.proveedor_id, actor_rol: "proveedor", accion: nuevo === "entregada" ? "orden_entregada" : "orden_actualizada", detalle: `${orden_id} · ${etiqueta}`, creado_en: now() }] };
  });
}
